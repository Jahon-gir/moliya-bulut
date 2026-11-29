// Qarzlar arxivi: yangi ko'rinish (TZ-sinxronlash.md 61-band), tarix va qayta ochish (62-band) uchun brauzer sinovi: HAQIQIY ilova, faqat UYDIRMA ma'lumot.
// Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin  node tools/qarz-arxiv-brauzer-sinovi.js [rasmlar_papkasi]
// (PLAYWRIGHT_MODULE, ILOVA_MANZIL ixtiyoriy). 360 px, yorug' va qorong'i rejim. Xato bo'lsa chiqish kodi 1.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'qarz-arxiv-rasmlar');
fs.mkdirSync(RASMLAR, { recursive: true });
let jami = 0, xatolar = 0;
function teng(h, k, izoh) { jami++; if (JSON.stringify(h) !== JSON.stringify(k)) { xatolar++; console.log('  ✗ ' + izoh + ' — kutilgan: ' + JSON.stringify(k) + ', chiqdi: ' + JSON.stringify(h)); } }

async function senariy(brauzer, tema) {
  console.log('== ' + tema + ' rejim, 360 px ==');
  const kontekst = await brauzer.newContext({ viewport: { width: 360, height: 780 }, colorScheme: tema, serviceWorkers: 'block', deviceScaleFactor: 2 });
  const p = await kontekst.newPage();
  p.on('pageerror', (e) => { if (!/IDBObjectStore/.test(e.message)) { xatolar++; console.log('  ✗ PAGEERROR ' + e.message); } });
  await p.goto(MANZIL);
  await p.waitForFunction(() => typeof Data !== 'undefined' && document.querySelector('#ekran h1'));
  if (await p.locator('#salom-davom').count()) { await p.click('#salom-davom'); await p.waitForSelector('#salom-ekran', { state: 'detached' }); }
  const rasm = (n) => p.screenshot({ path: path.join(RASMLAR, tema + '-' + n + '.png'), fullPage: true });
  const iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const bugun = iso(0), oy = bugun.slice(0, 7);
  const OYQ = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
  const qoldiqA = () => p.evaluate(async () => { const h = (await Data.hammasi('hisoblar')).find((x) => x.nom === 'Karta A'); return Calc.hisobQoldigi(h, (await Data.hammasi('yozuvlar')).filter((y) => !y.deleted), (await Data.hammasi('qarzlar')).filter((q) => !q.deleted).map(Calc.jonliQarz)); });
  // Shu oyda yopilgan qarzlar uchun sanalar: bugun va (oy boshida bo'lmasa) kecha
  const kecha = bugun.slice(8) === '01' ? bugun : iso(-1);

  await p.evaluate(async () => {
    await Data.saqlash('hisoblar', { yaratilgan: new Date().toISOString(), nom: 'Karta A', tur: 'karta', belgi: 'karta', rang: '#2F5DDB', oxirgi4: '', boshlangich_qoldiq: 10000000, arxivlangan: false });
  });
  const qarzYoz = (yo, sh, sum, sana, muddat, tolovlar) => p.evaluate(async (a) => {
    const h = (await Data.hammasi('hisoblar')).find((x) => x.nom === 'Karta A');
    await Data.saqlash('qarzlar', { yaratilgan: new Date().toISOString(), yonalish: a.yo, shaxs: a.sh, summa: a.sum, hisob_id: h.id, sana: a.sana, vaqt: '08:00', muddat: a.muddat, izoh: '',
      tolovlar: a.tolovlar.map((t) => ({ id: Data.yangiId(), sana: t[0], vaqt: t[1], summa: t[2], hisob_id: h.id })), yopilgan: true });
  }, { yo, sh, sum, sana, muddat, tolovlar });
  // Uydirma: "Tez Karta" — bitta umumiy to'lov bilan 4 ta qarz yopilgan; "Ali" berilgan, kech; "Vali" muddatsiz; o'tgan oyda bitta
  for (const [s, m] of [[300000, iso(5)], [200000, iso(-2)], [100000, ''], [400000, iso(3)]]) await qarzYoz('oldim', 'Tez Karta', s, '2025-10-02', m, [[bugun, '00:01', s]]);
  await qarzYoz('berdim', 'Ali', 250000, '2025-11-01', iso(-4), [[kecha, '00:00', 250000]]);
  await qarzYoz('oldim', 'Vali', 80000, '2025-09-01', '', [[kecha, '00:00', 80000]]);
  const otganOy = iso(-40);
  await qarzYoz('oldim', 'Sardor', 90000, '2025-09-01', '', [[otganOy, '10:00', 90000]]);
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1'));
  await p.click('[data-bolim="qarzlar"]'); await p.waitForSelector('.qarz-tanlov');
  await p.click('.arxiv-tugma'); await p.waitForSelector('.arxiv-karta');

  const holat = () => p.evaluate(() => ({
    h1: document.querySelector('#ekran h1').textContent,
    orqaga: (document.querySelector('.arxiv-orqaga') || {}).getAttribute ? document.querySelector('.arxiv-orqaga').getAttribute('aria-label') : null,
    oy: document.querySelector('.arxiv-oy-nom').textContent,
    keyingi: document.querySelector('[data-oy="keyingi"]').disabled,
    summa: document.querySelector('.arxiv-karta-summa').textContent,
    soni: document.querySelector('.arxiv-karta-soni').textContent,
    muddatida: document.querySelector('.arxiv-karta-muddatida').textContent,
    filtr: [...document.querySelectorAll('.arxiv-filtr .qarz-chip')].map((b) => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')),
    kunlar: [...document.querySelectorAll('.arxiv-kun')].map((k) => k.querySelector('.arxiv-kun-nom').textContent + ' | ' + k.querySelector('.arxiv-kun-summa').textContent),
    umumiy: [...document.querySelectorAll('.arxiv-umumiy-bosh')].map((x) => x.textContent),
    korinadi: [...document.querySelectorAll('.arxiv-qator')].filter((x) => x.offsetParent).map((x) => x.querySelector('.arxiv-ism').textContent + ' ' + x.querySelector('.arxiv-sana').textContent + ' ' + x.querySelector('.arxiv-summa').textContent + ' ' + x.querySelector('.arxiv-belgi').textContent),
    yana: (document.querySelector('.arxiv-yana') || {}).textContent || null,
    kenglik: document.documentElement.scrollWidth
  }));
  let h = await holat();
  const OYLAR = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
  teng([h.h1, h.orqaga], ['Yopilgan qarzlar', 'Orqaga'], 'sarlavha va orqaga');
  teng([h.oy, h.keyingi], [OYLAR[+oy.slice(5) - 1] + ' ' + oy.slice(0, 4), true], 'bu oy, kelajakka o\'tilmaydi');
  teng([h.summa, h.soni, h.muddatida], ['1 330 000 so\'m', '6 ta qarz yopildi', '2 tasi muddatida'], 'karta');
  teng(h.filtr, ['Hammasi*', 'Olingan', 'Berilgan'], 'filtr');
  teng(h.umumiy, ['Umumiy to\'lov · Tez Karta · 4 ta'], 'umumiy guruh');
  teng(h.yana, '+ yana 2 ta qarz', 'yig\'ilgan qatorlar');
  teng(h.korinadi.filter((x) => /Tez Karta/.test(x)).length, 2, 'guruhda 2 tasi ko\'rinadi');
  teng(h.korinadi.some((x) => x === 'Ali Berilgan · 1-noy 2025 +250 000 so\'m 4 kun kechikdi') || h.korinadi.some((x) => /^Ali Berilgan · 1-noy 2025 \+250 000 so'm \d kun kechikdi$/.test(x)), true, 'berilgan qator: yashil +, kech');
  teng(h.korinadi.some((x) => x === 'Vali Olingan · 1-sen 2025 80 000 so\'m muddatsiz'), true, 'muddatsiz qator');
  teng(h.kenglik <= 360, true, 'gorizontal surilish yo\'q');
  const rang = await p.evaluate(() => ({
    karta: getComputedStyle(document.querySelector('.arxiv-karta')).backgroundColor, kartaMatn: getComputedStyle(document.querySelector('.arxiv-karta')).color,
    tanlangan: getComputedStyle(document.querySelector('.arxiv-filtr .qarz-chip[aria-pressed="true"] .qarz-chip-ich')).backgroundColor,
    plus: getComputedStyle(document.querySelector('.arxiv-summa.plus')).color, oddiy: getComputedStyle(document.querySelector('.arxiv-summa:not(.plus)')).color,
    kunSumma: getComputedStyle(document.querySelector('.arxiv-kun-summa')).color,
    tugmaBalandlik: Math.min(...[...document.querySelectorAll('.arxiv-filtr .qarz-chip, .arxiv-oy-tugma, .arxiv-orqaga, .arxiv-yana, .arxiv-qator')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().height))
  }));
  teng([rang.karta, rang.kartaMatn], ['rgb(15, 139, 109)', 'rgb(255, 255, 255)'], 'yashil karta, oq matn');
  teng(rang.plus !== rang.oddiy && rang.kunSumma === rang.plus, true, 'berilgan va kun summasi yashil');
  teng(rang.tugmaBalandlik >= 44, true, 'tugmalar ≥ 44 px');
  await rasm('1-arxiv');
  await p.click('.arxiv-yana');
  h = await holat();
  teng([h.yana, h.korinadi.filter((x) => /Tez Karta/.test(x)).length], [null, 4], '"+ yana" ochildi');
  await rasm('2-ochilgan');
  // Filtr
  await p.click('.arxiv-filtr [data-filtr="berdim"]');
  h = await holat();
  teng([h.filtr[2], h.korinadi.length, h.summa, h.soni, h.muddatida], ['Berilgan*', 1, '250 000 so\'m', '1 ta qarz yopildi', '0 tasi muddatida'], 'Berilgan filtri (karta ham filtr bo\'yicha)');
  await p.click('.arxiv-filtr [data-filtr="oldim"]');
  h = await holat();
  teng(h.korinadi.every((x) => !/^Ali/.test(x)) && h.umumiy.length === 1, true, 'Olingan filtri');
  teng([h.summa, h.soni, h.muddatida], ['1 080 000 so\'m', '5 ta qarz yopildi', '2 tasi muddatida'], 'Olingan: karta');

  // ======== Tarix va "Qayta ochish" (62-band) ========
  await p.click('.arxiv-filtr [data-filtr="hammasi"]');
  let dialog = 0; p.on('dialog', (d) => { dialog++; d.dismiss(); });
  const qisqaSana = (s) => +s.slice(8) + '-' + OYQ[+s.slice(5, 7) - 1] + (s.slice(0, 4) === bugun.slice(0, 4) ? '' : ' ' + s.slice(0, 4));
  const qator1 = p.locator('.arxiv-umumiy .arxiv-qator').first();
  const qid = await qator1.getAttribute('data-id');
  const qz = await p.evaluate(async (id) => (await Data.hammasi('qarzlar')).find((q) => q.id === id), qid);
  const panel = () => p.evaluate((id) => { const x = document.getElementById('arxiv-tarix-' + id); return x && !x.hidden ? [...x.querySelectorAll('.arxiv-tarix-qator')].map((l) => l.innerText.replace(/\s+/g, ' ').trim()) : null; }, qid);
  teng(await panel(), null, 'boshida yopiq');
  await qator1.click();
  const kutilgan = ['2-okt 2025 · olindi ' + qz.summa.toLocaleString('ru-RU').replace(/\s/g, ' '), qisqaSana(bugun) + ' · umumiy to\'lov −' + qz.summa.toLocaleString('ru-RU').replace(/\s/g, ' ')].concat(qz.muddat ? ['Muddat: ' + qisqaSana(qz.muddat)] : []);
  teng(await panel(), kutilgan, 'tarix: olindi, umumiy to\'lov, muddat');
  teng(await qator1.getAttribute('aria-expanded'), 'true', 'aria-expanded');
  const tugmaUslub = await p.evaluate((id) => { const b = document.querySelector('.arxiv-qayta-ochish[data-id="' + id + '"]'), c = getComputedStyle(b), l = getComputedStyle(b.previousElementSibling); return [b.textContent, b.getBoundingClientRect().height >= 44, c.borderTopWidth, c.borderTopColor, l.borderLeftWidth]; }, qid);
  teng(tugmaUslub, ['Qayta ochish', true, '2px', tema === 'dark' ? 'rgb(255, 179, 71)' : 'rgb(224, 138, 0)', '3px'], '"Qayta ochish" to\'q sariq chegara, chap chiziq');
  await rasm('3-tarix');
  await qator1.click();
  teng(await panel(), null, 'qayta bosilsa yopiladi');
  await qator1.click();
  const oldinQ = await qoldiqA();
  // sinxron yoqilgan holatni taqlid qilamiz: navbat faqat shunda yoziladi (serverga ulanmaydi)
  await p.evaluate(async () => { const s = (await Data.hammasi('sozlamalar')).find((x) => x.kalit === 'sinxron') || { kalit: 'sinxron' }; await Data.saqlash('sozlamalar', Object.assign({}, s, { navbat: true })); });
  await p.click('.arxiv-qayta-ochish[data-id="' + qid + '"]'); await p.waitForSelector('#qayta-ochish-ha');
  teng([(await p.textContent('.sheet h2')).trim(), (await p.textContent('.sheet .tolov-tasdiq-matn')).trim()], ['Qarz qayta ochilsinmi?', 'Oxirgi to\'lov bekor qilinadi.'], 'ilova tasdiq oynasi');
  await rasm('4-tasdiq');
  await p.click('#qayta-ochish-yoq'); await p.waitForTimeout(100);
  teng([await p.locator('.sheet-parda').count(), await p.locator('.arxiv-qator[data-id="' + qid + '"]').count()], [0, 1], '"Yo\'q": hech narsa o\'zgarmadi');
  await p.click('.arxiv-qayta-ochish[data-id="' + qid + '"]'); await p.click('#qayta-ochish-ha'); await p.waitForSelector('.toast-tugma');
  teng((await p.textContent('.toast')).includes('Qarz qayta ochildi'), true, 'xabar');
  teng(dialog, 0, 'brauzer confirm chiqmadi');
  h = await holat();
  teng([await p.locator('.arxiv-qator[data-id="' + qid + '"]').count(), h.umumiy, h.soni], [0, ['Umumiy to\'lov · Tez Karta · 3 ta'], '5 ta qarz yopildi'], 'arxivdan chiqdi, guruhning boshqalari joyida');
  const bz = await p.evaluate(async (id) => { const q = (await Data.hammasiniOqish()).qarzlar.find((x) => x.id === id); return [q.tolovlar.length, q.tolovlar.filter((t) => t.deleted === true).length, q.yopilgan, Object.keys((await Data.navbatniOl()).qatorlar.qarzlar || {})]; }, qid);
  teng(bz, [1, 1, false, [qid]], 'bazada to\'lov deleted = true, qarz ochiq, faqat shu qarz sinxron navbatida');
  teng((await qoldiqA()) - oldinQ, qz.summa, 'Karta A qoldig\'i tiklandi');
  const boshqalar = await p.evaluate(async (id) => (await Data.hammasi('qarzlar')).filter((q) => q.shaxs === 'Tez Karta' && q.id !== id).every((q) => Calc.qarzYopilganmi(q) && q.tolovlar.every((t) => t.deleted !== true)), qid);
  teng(boshqalar, true, 'umumiy to\'lovning boshqa qismlariga tegilmadi');
  await p.click('.arxiv-orqaga'); await p.waitForSelector('.qarz-tanlov'); await p.click('[data-tanlov="oldim"]');
  teng(await p.locator('.odam-qator[data-shaxs="Tez Karta"]').count(), 1, 'faol ro\'yxatga qaytdi');
  await p.click('.arxiv-tugma'); await p.waitForSelector('.arxiv-karta');
  // Qarzga kirib qaytish: oy va filtr saqlanadi
  await p.click('.arxiv-filtr [data-filtr="hammasi"]');
  await p.click('[data-oy="oldingi"]');
  h = await holat();
  teng(h.keyingi, false, 'oldingi oy: endi oldinga o\'tish mumkin');
  // Sardor 40 kun oldin yopilgan: uning oyiga yetguncha orqaga
  for (let i = 0; i < 2 && !(await p.locator('.arxiv-qator[data-shaxs="Sardor"]').count()); i++) await p.click('[data-oy="oldingi"]');
  teng(await p.locator('.arxiv-qator[data-shaxs="Sardor"]').count(), 1, 'o\'tgan oydagi qarz');
  const oyNom = (await holat()).oy;
  await p.click('.arxiv-qator[data-shaxs="Sardor"]');
  teng(await p.evaluate(() => [...document.querySelectorAll('.arxiv-tarix:not([hidden]) .arxiv-tarix-qator')].map((l) => l.className.split(' ').pop())), ['olindi', 'tolov'], 'muddatsiz: muddat qatori yo\'q, oddiy to\'lov');
  await p.click('.arxiv-filtr [data-filtr="oldim"]');
  teng([(await holat()).oy, await p.evaluate(() => !document.querySelector('.arxiv-qator[data-shaxs="Sardor"]').nextElementSibling.hidden)], [oyNom, true], 'qayta chizilganda oy va ochiq tarix saqlanadi');
  await p.click('.arxiv-orqaga');
  await p.waitForSelector('.qarz-tanlov');
  await p.click('.arxiv-tugma'); await p.waitForSelector('.arxiv-karta');
  teng((await holat()).oy, OYLAR[+oy.slice(5) - 1] + ' ' + oy.slice(0, 4), 'qayta ochilganda bu oy');
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch();
  try { await senariy(brauzer, 'light'); await senariy(brauzer, 'dark'); } finally { await brauzer.close(); }
  console.log((xatolar ? 'XATO: ' + xatolar : 'Hammasi o\'tdi') + ' (' + jami + ' tekshiruv). Rasmlar: ' + RASMLAR);
  process.exit(xatolar ? 1 : 0);
})();
