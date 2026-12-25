// Pul yo'li, "Pul boshqa kartadan keldi" (TZ-sinxronlash.md 69-band) uchun brauzer sinovi: HAQIQIY ilova (index.html, haqiqiy IndexedDB), faqat UYDIRMA ma'lumot.
// Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin
//   node tools/pul-yoli-brauzer-sinovi.js [rasmlar_papkasi]     (Playwright va Chromium kerak; PLAYWRIGHT_MODULE, CHROMIUM_PATH, ILOVA_MANZIL ixtiyoriy)
// 360 px kenglikda yorug' va qorong'i rejimda yuradi. Xato bo'lsa chiqish kodi 1.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'pul-yoli-rasmlar');
fs.mkdirSync(RASMLAR, { recursive: true });

let jami = 0, xatolar = 0;
function teng(haqiqiy, kutilgan, izoh) {
  jami++;
  if (JSON.stringify(haqiqiy) !== JSON.stringify(kutilgan)) { xatolar++; console.log('  ✗ ' + izoh + ' — kutilgan: ' + JSON.stringify(kutilgan) + ', chiqdi: ' + JSON.stringify(haqiqiy)); }
}
const bo = (s) => String(s).replace(/\s+/g, ' ').trim();

async function senariy(brauzer, tema) {
  console.log('== ' + tema + ' rejim, 360 px ==');
  const kontekst = await brauzer.newContext({ viewport: { width: 360, height: 780 }, colorScheme: tema, serviceWorkers: 'block' });
  const p = await kontekst.newPage();
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => { if (!/IDBObjectStore/.test(e.message)) { xatolar++; console.log('  ✗ PAGEERROR ' + e.message); } });
  await p.goto(MANZIL);
  await p.waitForFunction(() => typeof Data !== 'undefined' && document.querySelector('#ekran h1'));
  if (await p.locator('#salom-davom').count()) { await p.click('#salom-davom'); await p.waitForSelector('#salom-ekran', { state: 'detached' }); }
  await p.evaluate(async () => {
    for (const [nom, rang, q] of [['Karta A', '#B7791F', 450000], ['Karta B', '#C0392B', 20000], ['Karta C', '#2F5DDB', 5000]]) {
      await Data.saqlash('hisoblar', { yaratilgan: new Date().toISOString(), nom, tur: 'karta', belgi: 'karta', rang, oxirgi4: '', boshlangich_qoldiq: q, arxivlangan: false });
    }
  });
  await p.reload();
  await p.waitForSelector('.nav-qoshish');
  const rasm = (nom, toliq) => p.screenshot({ path: path.join(RASMLAR, tema + '-' + nom + '.png'), fullPage: !!toliq });
  const olchov = async (izoh) => teng(await p.evaluate(() => [document.documentElement.scrollWidth <= 360, [...document.querySelectorAll('.yol-qism button, .yol-oynasi button, .yol-tarix button')].every((b) => !b.offsetParent || b.getBoundingClientRect().height >= 43.5)]), [true, true], izoh + ': aylanish yo\'q, tugmalar 44 px');
  const qoldiq = () => p.evaluate(async () => { const [h, y, q] = await Promise.all([Data.hammasi('hisoblar'), Data.hammasi('yozuvlar'), Data.hammasi('qarzlar')]); return ['Karta A', 'Karta B', 'Karta C'].map((n) => Calc.hisobQoldigi(h.filter((x) => x.nom === n)[0], y, q)); });
  const qatorlar = () => p.$$eval('.yol-qator', (r) => r.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const tartib = () => p.evaluate(() => Data.hammasi('yozuvlar').then((y) => y.length));
  async function oxirgiQadam(summa) {
    await p.click('.nav-qoshish'); await p.click('#yy-tranzaksiya'); await p.waitForSelector('#w-summa');
    await p.fill('#w-summa', summa); await p.click('button:has-text("Davom etish")');
    await p.locator('.katak').first().click();
    await p.click('button.hisob-qator:has-text("Karta C")');
    await p.click('#w-keyingi'); await p.waitForSelector('#yol-toggle');
  }
  const tanla = (nom) => p.click('.yol-oynasi .yol-hisob:has-text("' + nom + '")');

  // 1) Boshi o'chiq, joyi: xulosa ostida, komissiyadan oldin
  await oxirgiQadam('100000');
  teng(await p.evaluate(() => { const y = document.querySelector('.yol-qism'); return [y.previousElementSibling.classList.contains('xulosa'), y.nextElementSibling.classList.contains('kom-qism'), document.getElementById('yol-toggle').getAttribute('aria-checked')]; }), [true, true, 'false'], 'joyi va o\'chiq holat');
  await rasm('1-ochiq');
  // 2) Oyna: to'lov hisobi yo'q; tanlanmay yopilsa o'chadi
  await p.click('#yol-toggle');
  teng(bo(await p.innerText('.yol-oynasi h2')), 'Pul qaysi kartadan keldi?', 'oyna sarlavhasi');
  teng(await p.locator('.yol-hisob:has-text("Karta C")').count(), 0, 'to\'lov hisobi ro\'yxatda yo\'q');
  teng(/450 000/.test(bo(await p.innerText('.yol-hisob:has-text("Karta A")'))), true, 'qoldiq ko\'rinadi');
  await olchov('hisob oynasi'); await rasm('2-tanlash');
  await p.keyboard.press('Escape');
  teng(await p.getAttribute('#yol-toggle', 'aria-checked'), 'false', 'tanlanmasa switch o\'chadi');
  // 3) A → B → C
  await p.click('#yol-toggle'); await tanla('Karta A');
  await p.click('#yol-qosh');
  teng(bo(await p.innerText('.yol-oynasi h2')), 'Keyin qaysi kartaga o\'tdi?', 'ikkinchi oyna');
  teng(await p.locator('.yol-hisob:has-text("Karta A")').count(), 0, 'yo\'ldagi hisob takrorlanmaydi');
  await tanla('Karta B');
  let q = await qatorlar();
  teng([/^Karta A → Karta B .*Komissiyasiz$/.test(q[0]), /^Karta B → Karta C .*Komissiyasiz$/.test(q[1])], [true, true], 'zanjir tartibi');
  // 4) Qator oynasi: komissiya 1%, vaqt
  await p.click('#yol-qator-0'); await p.click('.yol-oynasi [data-kom="p1"]');
  await p.click('#yol-vaqt'); await p.waitForSelector('.g-parda');
  teng(await p.evaluate(() => { const g = document.querySelector('.g-parda').getBoundingClientRect(); return document.elementFromPoint(180, g.bottom - 20).closest('.g-parda') !== null; }), true, 'g\'ildirak oyna ustida');
  await p.locator('.g-parda button:has-text("Tasdiqlash")').click();
  await olchov('qator oynasi'); await rasm('3-qator');
  await p.click('#yol-tayyor');
  teng(/Komissiya 1%$/.test((await qatorlar())[0]), true, 'komissiya qatorda');
  await olchov('tayyor yo\'l'); await rasm('4-tayyor', true);
  // 5) Saqlash: 4 yozuv, qoldiqlar (Karta C da 5 000 bo'lsa ham o'tadi)
  await p.click('#w-saqlash'); await p.waitForSelector('.yol-tarix');
  teng(await qoldiq(), [349000, 20000, 5000], 'qoldiqlar'); teng(await tartib(), 4, '4 yozuv');
  // 6) Tarix: bitta qator, bosilsa ochiladi
  teng(await p.locator('.kun .yozuv-kv:not(.kom-ichki)').count(), 1, 'Tarixda bitta asosiy qator');
  teng(bo(await p.innerText('.yol-tarix-bosh')), 'Karta A → Karta B → Karta C', 'yo\'l qatori');
  teng(await p.isVisible('.yol-tarix-ich'), false, 'yig\'ilgan');
  await p.click('.yol-tarix-bosh');
  teng(await p.locator('.yol-tarix-satr').count(), 3, 'ichida 2 o\'tkazma va komissiya');
  await olchov('Tarix'); await rasm('5-tarix');
  // 7) Tahrir: to'ldirilgan; summa 50 000, B olib tashlanadi
  await p.locator('.yol-tarix-satr').nth(1).click(); await p.waitForSelector('#f-summa');
  teng([await p.inputValue('#f-summa'), (await qatorlar()).length], ['100 000', 2], 'xarajat tahriri ochildi, yo\'l to\'ldirilgan');
  await p.fill('#f-summa', '50000');
  await p.click('#yol-qator-1'); await p.click('#yol-olib');
  teng(/^Karta A → Karta C .*Komissiya 1%$/.test((await qatorlar())[0]), true, 'qisqargan yo\'l');
  await rasm('6-tahrir', true);
  await p.locator('form.karta button[type=submit]').click(); await p.waitForSelector('.yol-tarix');
  teng(await qoldiq(), [399500, 20000, 5000], 'tahrirdan keyin qoldiqlar'); teng(await tartib(), 3, '3 yozuv');
  // 8) O'chirish va "Bekor qilish"
  await p.locator('.kun .yozuv-kv:not(.kom-ichki)').first().click(); await p.click('button:has-text("O\'chirish")');
  await p.waitForSelector('.toast button'); teng(await qoldiq(), [450000, 20000, 5000], 'hammasi o\'chdi');
  await p.click('.toast button'); await p.waitForSelector('.yol-tarix');
  teng(await qoldiq(), [399500, 20000, 5000], 'hammasi qaytdi');
  // 9) Eslab qolish: keyingi safar yo'l va komissiya o'zi chiqadi, switch o'zi yoqilmaydi
  await oxirgiQadam('900000');
  teng(await p.getAttribute('#yol-toggle', 'aria-checked'), 'false', 'switch o\'zi yoqilmaydi');
  await p.click('#yol-toggle');
  teng((await qatorlar()).map((x) => /^Karta A → Karta C .*Komissiya 1%$/.test(x)), [true], 'oxirgi yo\'l');
  // 10) §50: birinchi hisobda yetmaydi — bloklanadi, hech narsa yozilmaydi
  await p.click('#w-saqlash'); await p.waitForSelector('.manfiy-oyna');
  teng(/«Karta A»/.test(await p.innerText('.manfiy-oyna')), true, '§50: Karta A'); teng(await tartib(), 3, 'yozilmadi');
  await p.click('#manfiy-yopish');
  // 11) Switch o'chirilsa yo'l ketadi
  await p.click('#yol-toggle'); teng(await p.locator('.yol-qator').count(), 0, 'o\'chirildi');
  // 12) Bo'lib to'lash bilan birga: o'tkazma to'liq summada; tahrirda farq saqlanadi
  await p.click('.nav [data-bolim="bosh"], [data-bolim="bosh"]');
  await oxirgiQadam('80000');
  if (await p.getAttribute('#yol-toggle', 'aria-checked') === 'false') await p.click('#yol-toggle');
  await p.click('#bolish-toggle'); await p.fill('#bolish-ism-0', 'Uydirma Ali');
  await p.click('#w-saqlash'); await p.waitForSelector('.yol-tarix');
  teng(await qoldiq(), [318700, 20000, 5000], 'bo\'lib to\'lash: Karta A −80 800');
  await p.locator('.kun .yozuv-kv:has-text("−40 000")').first().click();
  await p.waitForSelector('#f-summa');
  await p.locator('form.karta button[type=submit]').click(); await p.waitForSelector('.yol-tarix'); teng(await qoldiq(), [318700, 20000, 5000], 'o\'zgarishsiz qayta saqlash qoldiqni buzmaydi');
  // 13) Boshqa kun: avval noto'g'ri tartib (xato, yozilmaydi), keyin to'g'ri. Oyning 1-kunida o'tkazib yuboriladi (kecha boshqa oyda)
  const kecha = new Date().getDate() - 1;
  if (kecha >= 1) {
    const kechaga = async (i) => {
      await p.click('#yol-qator-' + i); await p.click('#yol-vaqt'); await p.waitForSelector('.g-parda');
      await p.click('.g-ustun[data-ustun="kun"] .g-element[data-q="' + kecha + '"]'); await p.waitForTimeout(500);
      await p.locator('.g-parda button:has-text("Tasdiqlash")').click(); await p.click('#yol-tayyor');
    };
    const oldin = await tartib(), q0 = await qoldiq();
    await p.click('[data-bolim="bosh"]');
    await oxirgiQadam('10000');
    await p.click('#yol-toggle'); await p.click('#yol-qosh'); await tanla('Karta B');
    await kechaga(1); await p.click('#w-saqlash');
    teng([bo(await p.innerText('.yol-xato')), await p.locator('#yol-qator-1.xatoli').count(), await tartib()], ['Bu o\'tkazma oldingisidan erta bo\'lmasin', 1, oldin], 'noto\'g\'ri tartib rad etiladi');
    await kechaga(0);
    teng(new RegExp('^Karta A → Karta B ' + kecha + '-').test((await qatorlar())[0]), true, 'qatorda sana');
    await p.click('#w-saqlash'); await p.waitForSelector('.yol-tarix');
    teng(await tartib(), oldin + 4, 'saqlandi'); teng(await qoldiq(), [q0[0] - 10100, q0[1], q0[2]], 'boshqa kun: qoldiqlar');
    teng(await p.locator('.kun').nth(1).locator('.yozuv-kv:not(.kom-ichki)').count(), 2, 'kechagi o\'tkazmalar o\'z kunida');
    await p.locator('.yol-tarix-bosh').first().click(); await olchov('boshqa kun'); await rasm('7-boshqa-kun');
  }
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try { for (const t of ['light', 'dark']) await senariy(brauzer, t); } catch (e) { xatolar++; console.log('  ✗ TO\'XTADI: ' + e.stack.split('\n').slice(0, 12).join(' | ')); }
  await brauzer.close();
  console.log(xatolar ? 'XATO: ' + xatolar + ' / ' + jami : 'Hammasi o\'tdi: ' + jami + ' / ' + jami);
  process.exit(xatolar ? 1 : 0);
})();
