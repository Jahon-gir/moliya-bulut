// Vaqt mashinasi: birma-bir yurish (TZ-sinxronlash.md 68-band) uchun brauzer sinovi: HAQIQIY ilova (index.html, haqiqiy IndexedDB), faqat UYDIRMA ma'lumot.
// Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin
//   node tools/vaqt-yurish-brauzer-sinovi.js [rasmlar_papkasi]     (Playwright va Chromium kerak; PLAYWRIGHT_MODULE, ILOVA_MANZIL ixtiyoriy)
// 360 px kenglikda yorug' va qorong'i rejimda yuradi. Xato bo'lsa chiqish kodi 1.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'vaqt-yurish-rasmlar');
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
  p.on('pageerror', (e) => { if (!/IDBObjectStore/.test(e.message)) { xatolar++; console.log('  ✗ PAGEERROR ' + e.message); } });
  await p.goto(MANZIL);
  await p.waitForFunction(() => typeof Data !== 'undefined' && document.querySelector('#ekran h1'));
  if (await p.locator('#salom-davom').count()) { await p.click('#salom-davom'); await p.waitForSelector('#salom-ekran', { state: 'detached' }); }
  // Uydirma ma'lumot. Boshlanish: 3 kun oldin 08:00. Amallar (5 ta):
  // 1) −3 kun 09:00 daromad 300 000 (A); 2) −3 kun 12:00 o'tkazma A→B 100 000 + komissiya 2 000 (bitta qadam);
  // 3) −2 kun 10:00 xarajat 97 000 (A); 4) −2 kun 11:00 qarz olindi 200 000 (B); 5) −1 kun 09:00 xarajat 40 000 (A).
  // Boshlanishdan oldin: −3 kun 07:00 xarajat 5 000 (A).
  const s = await p.evaluate(async () => {
    const oldin = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return Calc.bugun(d); };
    const yaratilgan = new Date().toISOString();
    await Data.saqlash('hisoblar', { yaratilgan, nom: 'Karta A', tur: 'karta', belgi: 'karta', rang: '#2F5DDB', oxirgi4: '', boshlangich_qoldiq: 1000000, arxivlangan: false });
    await Data.saqlash('hisoblar', { yaratilgan: new Date(Date.now() + 1000).toISOString(), nom: 'Karta B', tur: 'karta', belgi: 'karta', rang: '#8E24AA', oxirgi4: '', boshlangich_qoldiq: 0, arxivlangan: false });
    const hisoblar = await Data.hammasi('hisoblar'), id = (nom) => hisoblar.filter((h) => h.nom === nom)[0].id;
    await Data.saqlash('kategoriyalar', { yaratilgan, nom: 'Maosh', tur: 'daromad', rang: '#2E7D32', belgi: 'wallet', arxivlangan: false });
    await Data.saqlash('kategoriyalar', { yaratilgan, nom: 'Oziq-ovqat', tur: 'xarajat', rang: '#E65100', belgi: 'oziq', arxivlangan: false });
    const kat = await Data.hammasi('kategoriyalar'), kid = (nom) => kat.filter((k) => k.nom === nom)[0].id;
    const A = id('Karta A'), B = id('Karta B'), d3 = oldin(3), d2 = oldin(2), d1 = oldin(1);
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'xarajat', summa: 5000, sana: d3, vaqt: '07:00', hisob_id: A, kategoriya_id: kid('Oziq-ovqat'), izoh: '' });
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'daromad', summa: 300000, sana: d3, vaqt: '09:00', hisob_id: A, kategoriya_id: kid('Maosh'), izoh: 'yr-daromad' });
    const oId = Data.yangiId();
    await Data.saqlash('yozuvlar', { id: oId, yaratilgan, tur: 'otkazma', summa: 100000, sana: d3, vaqt: '12:00', hisob_id: A, qabul_hisob_id: B, izoh: 'yr-otkazma' });
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'xarajat', summa: 2000, sana: d3, vaqt: '12:00', hisob_id: A, kategoriya_id: kid('Oziq-ovqat'), izoh: 'Komissiya', bog_id: oId });
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'xarajat', summa: 97000, sana: d2, vaqt: '10:00', hisob_id: A, kategoriya_id: kid('Oziq-ovqat'), izoh: 'yr-xarajat' });
    await Data.saqlash('qarzlar', { yaratilgan, yonalish: 'oldim', shaxs: 'Uydirma Tort', summa: 200000, hisob_id: B, sana: d2, vaqt: '11:00', muddat: '', izoh: '', tolovlar: [], yopilgan: false });
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'xarajat', summa: 40000, sana: d1, vaqt: '09:00', hisob_id: A, kategoriya_id: kid('Oziq-ovqat'), izoh: 'yr-oxirgi' });
    const b = Calc.bugun();
    return { d3, d2, d1, m3: Calc.sanaTugmaMatni(d3, b), m2: Calc.sanaTugmaMatni(d2, b), m1: Calc.sanaTugmaMatni(d1, b) };
  });
  await p.reload();
  await p.waitForFunction(() => document.querySelector('#ekran h1'));
  const rasm = (nom) => p.screenshot({ path: path.join(RASMLAR, tema + '-' + nom + '.png') });
  const olchov = async (izoh) => teng(await p.evaluate(() => document.documentElement.scrollWidth <= 360), true, izoh + ': gorizontal aylanish yo\'q');
  const hisob = () => p.evaluate(() => (document.getElementById('vm-hisoblagich') || {}).textContent || '');
  const tasma = async () => bo(await p.innerText('.vm-tasma-qalin'));
  const amal = async () => (await p.locator('#vm-amal').count()) ? bo(await p.innerText('#vm-amal')) : '';

  // Rejimni yoqish
  await p.click('[data-bolim="koproq"]');
  await p.click('#kp-vaqt-mashinasi');
  await p.fill('#vm-sana', s.d3); await p.fill('#vm-soat', '08:00');
  await p.click('#vm-korish');
  await p.waitForSelector('#vm-panel');

  // ---- 1) Panel: joyi, tugmalar, hisoblagich ----
  teng(await hisob(), '0 / 5 amal', 'hisoblagich 0-qadamda');
  teng(await p.evaluate(() => { const t = document.getElementById('vm-tasma'), pn = document.getElementById('vm-panel'); return [t.nextElementSibling === pn, Math.abs(t.getBoundingClientRect().bottom - pn.getBoundingClientRect().top) < 1]; }), [true, true], 'panel tasma ostida, unga yopishgan');
  if (tema === 'light') teng(await p.evaluate(() => getComputedStyle(document.getElementById('vm-panel')).backgroundColor), 'rgb(232, 238, 247)', 'panel foni #E8EEF7');
  teng(await p.$$eval('#vm-panel button', (b) => b.map((x) => x.getAttribute('aria-label'))), ['Oldingi kun', 'Oldingi amal', 'Play', 'Keyingi amal', 'Keyingi kun'], 'tugmalar tartibi');
  teng(await p.evaluate(() => { const b = [...document.querySelectorAll('#vm-panel button')].map((x) => x.getBoundingClientRect()); return [b.every((r) => r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= 360), b[2].width > b[1].width, getComputedStyle(document.getElementById('vm-ijro')).backgroundColor, Math.round(b[0].width) === Math.round(b[0].height)]; }),
    [true, true, 'rgb(46, 74, 112)', true], 'tugmalar sig\'adi, ≥ 44 px, dumaloq, markazdagisi kattaroq to\'q ko\'k');
  teng(await p.evaluate(() => [document.getElementById('vm-oldingi').disabled, document.getElementById('vm-oldingi-kun').disabled]), [true, true], '0-qadamda orqaga tugmalari o\'chiq');
  teng(await p.locator('#vm-amal, #vm-xulosa').count(), 0, '0-qadamda karta yo\'q');
  await olchov('Ko\'proq (panel)'); await rasm('1-panel');

  // ---- 2) Keyingi amal: daromad ----
  await p.click('[data-bolim="bosh"]');
  await p.click('#vm-keyingi');
  teng(await hisob(), '1 / 5 amal', 'hisoblagich 1');
  teng(await tasma(), s.m3 + ', 09:00 holati', 'tasma sanasi va soati suriladi');
  teng(await amal(), '09:00 · Daromad yr-daromad +300 000 Karta A +300 000 → 1 295 000', 'daromad kartasi');
  teng(await p.evaluate(() => [getComputedStyle(document.getElementById('vm-amal')).borderTopWidth, document.querySelector('.vm-amal-summa').classList.contains('plus'), document.querySelector('.vm-oz').classList.contains('kirim')]), ['2px', true, true], '2px ramka, yashil summa, och yashil hisob');
  teng(bo(await p.textContent('#umumiy-balans')).indexOf('1 295 000') >= 0, true, 'Asosiy balans yangilandi');
  await olchov('Asosiy (1-qadam)'); await rasm('2-daromad');

  // ---- 3) O'tkazma: ikkala hisob, "—" ----
  await p.click('#vm-keyingi');
  teng(await amal(), '12:00 · O\'tkazma yr-otkazma Komissiya 2 000 — Karta A −102 000 → 1 193 000 Karta B +100 000 → 100 000', 'o\'tkazma kartasi (komissiya bilan bitta qadam)');
  teng(await p.$$eval('.vm-oz', (r) => r.map((x) => x.className)), ['vm-oz chiqim', 'vm-oz kirim'], 'chiqim och qizil, kirim och yashil');
  await rasm('3-otkazma');

  // ---- 4) Yangi kun: kun xulosasi ----
  await p.click('#vm-keyingi');
  teng(await hisob(), '3 / 5 amal', 'hisoblagich 3');
  teng(bo(await p.innerText('#vm-xulosa')), 'Kun yakuni — ' + s.m3 + ': 3 ta amal · xarajat 7 000 · daromad 300 000', 'kun xulosasi (o\'tkazma xarajat/daromadga kirmaydi)');
  teng(await p.evaluate(() => document.getElementById('vm-xulosa').nextElementSibling.id), 'vm-amal', 'xulosa joriy karta ustida');
  await olchov('Asosiy (kun xulosasi)'); await rasm('4-kun-xulosasi');
  await p.click('#vm-keyingi');
  teng(await p.locator('#vm-xulosa').count(), 0, 'kun o\'rtasida xulosa yo\'q');
  teng(await amal(), '11:00 · Qarz olindi Uydirma Tort +200 000 Karta B +200 000 → 300 000', 'qarz kartasi');

  // ---- 5) Kun tugmalari va orqaga ----
  await p.click('#vm-oldingi-kun');
  teng(await hisob(), '1 / 5 amal', 'Oldingi kun → oldingi kunning birinchi amali');
  await p.click('#vm-keyingi-kun');
  teng(await hisob(), '3 / 5 amal', 'Keyingi kun → keyingi kunning birinchi amali');
  await p.click('#vm-oldingi');
  teng(await hisob(), '2 / 5 amal', 'Oldingi amal');

  // ---- 6) Har ekranda panel; Tarix va Hisoblar yangilanadi ----
  await p.click('[data-bolim="tarix"]');
  const tarix = await p.evaluate(() => document.getElementById('ekran').innerText);
  teng([/yr-otkazma/.test(tarix), /yr-xarajat/.test(tarix)], [true, false], 'Tarix 2-qadam holatida');
  teng(await p.locator('#vm-panel, #vm-amal').count(), 2, 'Tarix: panel va karta');
  await olchov('Tarix'); await rasm('5-tarix');
  await p.click('[data-bolim="qarzlar"]');
  teng(await p.locator('#vm-panel').count(), 1, 'Qarzlar: panel');
  await p.click('[data-bolim="koproq"]'); await p.click('#kp-hisoblar'); await p.waitForSelector('#hisob-sana');
  teng(await p.locator('#vm-panel').count(), 1, 'Hisoblar: panel');
  await p.click('#vm-keyingi');
  teng(await p.evaluate(() => [...document.querySelectorAll('.hisob-qatori.vm-yonish-chiqim, .hisob-qatori.vm-yonish-kirim')].map((q) => q.querySelector('.yozuv-nom').textContent + ':' + (q.classList.contains('vm-yonish-chiqim') ? 'chiqim' : 'kirim'))), ['Karta A:chiqim'], 'Hisoblar: o\'zgargan hisob yonadi');
  await olchov('Hisoblar'); await rasm('6-hisoblar');
  await p.click('[data-bolim="koproq"]'); await p.click('#kp-statistika');
  teng(await p.locator('#vm-panel').count(), 1, 'Statistika: panel');

  // ---- 7) Play va to'xtash ----
  await p.click('[data-bolim="bosh"]');
  await p.click('#vm-oldingi-kun');   // 1-qadam
  teng(await hisob(), '1 / 5 amal', 'Play oldidan 1-qadam');
  await p.click('#vm-ijro');
  teng([await hisob(), await p.getAttribute('#vm-ijro', 'aria-label')], ['2 / 5 amal', 'Pauza'], 'Play: darhol bitta qadam, tugma Pauza');
  await p.waitForTimeout(1500);
  teng(await hisob(), '3 / 5 amal', 'Play: 1.3 s dan keyin yana bitta qadam');
  await p.click('#vm-oldingi');
  const toxtagan = await hisob();
  await p.waitForTimeout(1800);
  teng([toxtagan, await hisob(), await p.getAttribute('#vm-ijro', 'aria-label')], ['2 / 5 amal', '2 / 5 amal', 'Play'], 'boshqa tugma bosilsa Play to\'xtaydi');
  await p.click('#vm-ijro');
  await p.click('#vm-ijro');
  const pauza = await hisob();
  await p.waitForTimeout(1600);
  teng(await hisob(), pauza, 'Pauza to\'xtatadi');
  // oxirigacha
  await p.click('#vm-ijro');
  await p.waitForFunction(() => document.getElementById('vm-hisoblagich').textContent === '5 / 5 amal', null, { timeout: 8000 });
  teng(bo(await p.textContent('.toast')), 'Hozirgi vaqtga yetdingiz', 'oxirida xabar');
  await p.waitForTimeout(1500);
  teng([await hisob(), await p.getAttribute('#vm-ijro', 'aria-label'), await p.locator('#vm-tasma').count()], ['5 / 5 amal', 'Play', 1], 'oxirida to\'xtaydi, rejim o\'chmaydi');
  teng(await amal(), '09:00 · Xarajat yr-oxirgi −40 000 Karta A −40 000 → 1 056 000', 'oxirgi amal kartasi');
  teng(await p.evaluate(() => [document.getElementById('vm-keyingi').getAttribute('aria-disabled'), getComputedStyle(document.getElementById('vm-keyingi')).opacity]), ['true', '0.4'], 'oxirida Keyingi xira');
  await p.click('#vm-keyingi', { force: true });
  teng(bo(await p.textContent('.toast')), 'Hozirgi vaqtga yetdingiz', 'oxirida Keyingi bosilsa xabar');
  await olchov('Asosiy (oxiri)'); await rasm('7-oxiri');
  // faqat ko'rish va xotira
  teng(await p.evaluate(async () => [(await Data.hammasi('yozuvlar')).length, (await Data.hammasi('qarzlar')).length]), [6, 1], 'bazada hech narsa o\'zgarmadi');
  teng(await p.evaluate(() => /vm|yurish|amal/i.test(JSON.stringify(Object.assign({}, localStorage)) + JSON.stringify(Object.assign({}, sessionStorage)))), false, 'panel holati storage da yo\'q');
  // qaytish
  await p.click('#vm-qaytish');
  await p.waitForSelector('#vm-panel', { state: 'detached' });
  teng(await p.locator('#vm-amal, #vm-xulosa').count(), 0, 'qaytishda panel va kartalar yo\'qoladi');
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch();
  try {
    await senariy(brauzer, 'light');
    await senariy(brauzer, 'dark');
  } finally { await brauzer.close(); }
  console.log((xatolar ? 'XATO: ' : 'OK: ') + (jami - xatolar) + ' / ' + jami + ' tekshiruv o\'tdi. Rasmlar: ' + RASMLAR);
  process.exit(xatolar ? 1 : 0);
})();
