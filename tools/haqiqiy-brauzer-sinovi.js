// "Umumiy | Haqiqiy | Taqqoslash" almashtirgichi (TZ-sinxronlash.md 64/65-band: Asosiy "Kategoriyalar" kartasi va Statistika) uchun brauzer sinovi: HAQIQIY ilova (index.html, haqiqiy IndexedDB),
// faqat UYDIRMA yozuvlar va ismlar. Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin
//   node tools/haqiqiy-brauzer-sinovi.js [rasmlar_papkasi]      (Playwright va Chromium kerak; PLAYWRIGHT_MODULE, ILOVA_MANZIL ixtiyoriy)
// Yorug' va qorong'i rejimda 360 px kenglikda yuradi, ekran rasmlari papkaga yoziladi. Xato bo'lsa chiqish kodi 1.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'haqiqiy-rasmlar');
fs.mkdirSync(RASMLAR, { recursive: true });

let jami = 0, xatolar = 0;
function teng(haqiqiy, kutilgan, izoh) {
  jami++;
  if (JSON.stringify(haqiqiy) !== JSON.stringify(kutilgan)) { xatolar++; console.log('  ✗ ' + izoh + ' — kutilgan: ' + JSON.stringify(kutilgan) + ', chiqdi: ' + JSON.stringify(haqiqiy)); }
}
const raqamlar = (s) => String(s).replace(/[^0-9]/g, '');

async function senariy(brauzer, tema) {
  console.log('== ' + tema + ' rejim, 360 px ==');
  const kontekst = await brauzer.newContext({ viewport: { width: 360, height: 740 }, colorScheme: tema, serviceWorkers: 'block' });
  const p = await kontekst.newPage();
  p.on('pageerror', (e) => { if (!/IDBObjectStore/.test(e.message)) { xatolar++; console.log('  ✗ PAGEERROR ' + e.message); } });
  await p.goto(MANZIL);
  await p.waitForFunction(() => typeof Data !== 'undefined' && document.querySelector('#ekran h1'));
  // Joriy oyning 1-kuni: daromad 3 000 000, xarajat 800 000; o'tkazma 1 500 000 + komissiya 15 000; 5 mln qarz olindi va qaytarildi (komissiya 50 000)
  await p.evaluate(async () => {
    const kx = (await Data.hammasi('kategoriyalar')).filter((k) => k.tur === 'xarajat'), kd = (await Data.hammasi('kategoriyalar')).filter((k) => k.tur === 'daromad')[0];
    const his = await Data.hammasi('hisoblar'), h = his[0];
    const b = new Date(), sana = b.getFullYear() + '-' + String(b.getMonth() + 1).padStart(2, '0') + '-01', id = () => Data.yangiId(), yr = new Date().toISOString();
    const h2 = his[1] || h;
    const o1 = id(), q1 = id();
    await Data.saqlash('yozuvlar', { id: id(), yaratilgan: yr, tur: 'daromad', summa: 3000000, sana, vaqt: '09:00', hisob_id: h.id, kategoriya_id: kd.id, izoh: '' });
    await Data.saqlash('yozuvlar', { id: id(), yaratilgan: yr, tur: 'xarajat', summa: 800000, sana, vaqt: '09:10', hisob_id: h.id, kategoriya_id: kx[0].id, izoh: '' });
    await Data.saqlash('yozuvlar', { id: o1, yaratilgan: yr, tur: 'otkazma', summa: 1500000, sana, vaqt: '09:20', hisob_id: h.id, qabul_hisob_id: h2.id, izoh: '' });
    await Data.saqlash('yozuvlar', { id: id(), yaratilgan: yr, tur: 'xarajat', summa: 15000, sana, vaqt: '09:20', hisob_id: h.id, kategoriya_id: kx[1].id, izoh: '', bog_id: o1 });
    await Data.saqlash('yozuvlar', { id: id(), yaratilgan: yr, tur: 'xarajat', summa: 50000, sana, vaqt: '08:00', hisob_id: h.id, kategoriya_id: kx[1].id, izoh: '', qarz_bog_id: q1 });
    await Data.saqlash('qarzlar', { id: q1, yaratilgan: yr, yonalish: 'oldim', shaxs: 'Test A', summa: 5000000, hisob_id: h.id, sana, vaqt: '08:00', muddat: '', izoh: '', tolovlar: [{ id: id(), sana, vaqt: '10:00', summa: 5000000, hisob_id: h.id }], yopilgan: true });
  });
  await p.reload();
  await p.waitForFunction(() => document.querySelector('#ekran h1'));
  const oqim = async () => [raqamlar(await p.textContent('.oqim-daromad .oqim-raqam')), raqamlar(await p.textContent('.oqim-xarajat .oqim-raqam')), (await p.textContent('.oqim-sof-raqam')).trim()];
  const OQIM_066 = ['8000000', '5865000', '+2 135 000'];   // "Naqd pul oqimi" 0.66 qoidasi: qarz amallari bilan, o'tkazma yo'q — tanlovga bog'liq emas
  const olchov = async (izoh) => {
    teng(await p.evaluate(() => document.documentElement.scrollWidth <= 360 && document.getElementById('ekran').scrollWidth <= 360), true, izoh + ': gorizontal aylanish yo\'q');
    teng(await p.evaluate(() => [...document.querySelectorAll('.rejim-tugma')].every((b) => b.getBoundingClientRect().height >= 44 && b.scrollWidth <= b.clientWidth + 1)), true, izoh + ': tugmalar ≥ 44 px, matn sig\'adi');
  };
  const qatorlar = () => p.$$eval('.kategoriyalar-karta .dona-qator', (a) => a.map((x) => x.querySelector('.dona-nom').textContent + '=' + x.getAttribute('data-summa')));
  const foizJami = () => p.$$eval('.kategoriyalar-karta .dona-qator', (a) => Math.round(a.reduce((s, x) => s + parseFloat(x.getAttribute('data-foiz').replace(',', '.')), 0)));
  const turTanla = async (t) => { await p.click('.kategoriyalar-karta [data-turi="' + t + '"]'); await p.waitForFunction((t) => document.querySelector('.kategoriyalar-karta [data-turi="' + t + '"]').getAttribute('aria-pressed') === 'true', t); };
  // 0) Joy: "Naqd pul oqimi" da tugma yo'q; Kategoriyalar kartasida "Xarajat | Daromadlar" ostida
  teng(await p.locator('.oqim-karta .rejim-tugmalari, .oqim-karta .rj-blok, .oqim-karta .rj-taqqoslash').count(), 0, '"Naqd pul oqimi" da almashtirgich va bloklar yo\'q');
  teng(await p.evaluate(() => { const t = document.querySelector('.kategoriyalar-karta .tur-tugmalari'), r = document.querySelector('.kategoriyalar-karta #asosiy-rejim'); return !!(t && r && t.nextElementSibling === r && r.getBoundingClientRect().top >= t.getBoundingClientRect().bottom); }), true, 'tugma Xarajat | Daromadlar ostida');
  teng(await p.$$eval('#asosiy-rejim button', (a) => a.map((b) => b.textContent)), ['Umumiy', 'Haqiqiy', 'Taqqoslash'], 'nomlar');
  // 1) Umumiy (boshlang'ich)
  teng(await p.evaluate(() => localStorage.getItem('moliya-oqim-rejim')), null, 'boshida tanlov yo\'q');
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="hammasi"]', 'aria-pressed'), 'true', 'boshlang\'ich: Umumiy');
  teng(await oqim(), OQIM_066, 'Naqd pul oqimi 0.66 dagidek');
  const umumiyX = await qatorlar();
  teng(umumiyX.some((x) => x === 'Berilgan qarz=5000000'), true, 'Umumiy Xarajat: Berilgan qarz bor (avvalgidek)');
  teng(await p.locator('#kategoriya-chiqarildi').count(), 0, 'Umumiy: izoh yo\'q');
  await olchov('Umumiy');
  await p.locator('.kategoriyalar-karta').screenshot({ path: path.join(RASMLAR, tema + '-1-umumiy.png') });
  // 2) Haqiqiy — Xarajat
  await p.click('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]');
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]', 'aria-pressed'), 'true', 'Haqiqiy tanlandi');
  teng(await oqim(), OQIM_066, 'Haqiqiy: Naqd pul oqimi o\'zgarmaydi');
  const haqX = await qatorlar();
  teng(haqX.some((x) => /qarz/i.test(x)), false, 'Haqiqiy Xarajat: qarz kategoriyasi yo\'q');
  teng(haqX.map((x) => +x.split('=')[1]).reduce((a, b) => a + b, 0), 865000, 'qolganlari: 800 000 + komissiyalar 65 000');
  teng(haqX.length, umumiyX.length - 1, 'faqat qarz qatori chiqdi (komissiya qoldi)');
  teng(await foizJami(), 100, 'foizlar 100%');
  teng(await p.evaluate(() => [...document.querySelectorAll('.kategoriyalar-karta .dona-tilim')].some((e) => /qarz/.test(e.getAttribute('data-kategoriya')))), false, 'aylanada ham yo\'q');
  teng(await p.textContent('#kategoriya-chiqarildi'), 'Berilgan qarz 5 000 000 so\'m hisobga kirmadi', 'izoh');
  await olchov('Haqiqiy Xarajat');
  await p.locator('.kategoriyalar-karta').screenshot({ path: path.join(RASMLAR, tema + '-2-haqiqiy-xarajat.png') });
  // Haqiqiy — Daromadlar
  await turTanla('daromad');
  teng((await qatorlar()).some((x) => /qarz/i.test(x)), false, 'Haqiqiy Daromadlar: Olingan qarz yo\'q');
  teng((await qatorlar()).length, 1, 'faqat oddiy daromad'); teng(await foizJami(), 100, 'daromad foizi 100%');
  teng(await p.textContent('#kategoriya-chiqarildi'), 'Olingan qarz 5 000 000 so\'m hisobga kirmadi', 'daromad izohi');
  await olchov('Haqiqiy Daromadlar');
  // Eslab qolinadi
  await p.reload(); await p.waitForFunction(() => document.querySelector('#asosiy-rejim'));
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]', 'aria-pressed'), 'true', 'qayta ochilganda Haqiqiy eslab qolingan');
  // 3) Taqqoslash (Daromadlar, keyin Xarajat)
  await p.click('#asosiy-rejim [data-rejim-tanlov="taqqoslash"]');
  teng(await p.locator('#kategoriya-taqqoslash .kd-quti svg').count(), 2, 'ikki kichik aylana');
  teng(await p.$$eval('#kategoriya-taqqoslash .kd-nom', (a) => a.map((x) => x.textContent)), ['Umumiy', 'Haqiqiy'], 'aylana nomlari');
  teng(await p.evaluate(() => { const a = document.querySelectorAll('#kategoriya-taqqoslash .kd-quti'); return Math.round(a[0].getBoundingClientRect().top) === Math.round(a[1].getBoundingClientRect().top); }), true, 'aylanalar yonma-yon');
  teng(await p.$$eval('#kategoriya-taqqoslash .kd-markaz', (a) => a.map((x) => x.textContent)), ['8 mln', '3 mln'], 'markazda jami');
  teng(await p.$$eval('.kt-jadval tbody tr', (a) => a.map((r) => [...r.children].map((x) => x.textContent).join(' | '))).then((r) => r.some((x) => /^Olingan qarz \| 5 000 000 \| —$/.test(x))), true, 'qarz kategoriyasida Haqiqiy "—"');
  teng(await p.$$eval('.kt-jadval thead th', (a) => a.map((x) => x.textContent)), ['Kategoriya', 'Umumiy', 'Haqiqiy'], 'ustunlar');
  await turTanla('xarajat');
  const kt = await p.$$eval('.kt-jadval tbody tr', (a) => a.map((r) => [...r.children].slice(1).map((x) => x.textContent).join('|')));
  teng(kt[0], '5 000 000|—', 'Xarajat: Berilgan qarz birinchi, Haqiqiy "—"'); teng(kt.slice(1).every((x) => x.split('|')[0] === x.split('|')[1]), true, 'boshqa kategoriyalar ikki ustunda bir xil');
  teng(await oqim(), OQIM_066, 'Taqqoslash: Naqd pul oqimi o\'zgarmaydi');
  teng(await p.isVisible('#kategoriyalar-hisobot'), true, 'Hisobotni ochish tugmasi joyida');
  await olchov('Taqqoslash');
  await p.locator('.kategoriyalar-karta').screenshot({ path: path.join(RASMLAR, tema + '-3-taqqoslash.png') });
  // 4) Statistika: bir xil tanlov
  await p.click('[data-bolim="koproq"]'); await p.click('#kp-statistika');
  teng(await p.getAttribute('#stat-rejim [data-rejim-tanlov="taqqoslash"]', 'aria-pressed'), 'true', 'Statistikada ham Taqqoslash');
  teng(await p.locator('#stat-taqqoslash .rj-aylana').count(), 2, 'Statistika: taqqoslash kartasi');
  await olchov('Statistika Taqqoslash');
  await p.screenshot({ path: path.join(RASMLAR, tema + '-4-stat-taqqoslash.png'), fullPage: true });
  await p.click('#stat-rejim [data-rejim-tanlov="haqiqiy"]');
  teng(raqamlar(await p.textContent('#stat-jami-daromad')) + '|' + raqamlar(await p.textContent('#stat-jami-xarajat')), '3000000|865000', 'Statistika Haqiqiy: jami qarzsiz');
  teng(await p.$$eval('#stat-qarz-chiqarildi .rj-summa', (a) => a.map((x) => x.textContent)), ['5 000 000', '5 000 000', '0', '0'], 'Statistika: qarzlar bloki');
  await olchov('Statistika Haqiqiy');
  await p.screenshot({ path: path.join(RASMLAR, tema + '-5-stat-haqiqiy.png'), fullPage: true });
  teng(await p.$$eval('#stat-rejim button', (a) => a.map((b) => b.textContent)), ['Umumiy', 'Haqiqiy', 'Taqqoslash'], 'Statistika: nomlar');
  await p.click('#stat-rejim [data-rejim-tanlov="hammasi"]');
  teng(raqamlar(await p.textContent('#stat-jami-daromad')), '8000000', 'Statistika Umumiy');
  teng(await p.locator('.st-rejim').count(), 0, 'Umumiy: qo\'shimcha karta yo\'q');
  await p.click('[data-bolim="bosh"]');
  await p.waitForFunction(() => document.querySelector('#asosiy-rejim'));
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="hammasi"]', 'aria-pressed'), 'true', 'Asosiyda ham Umumiy (bitta umumiy tanlov)');
  // 5) Baza va zaxira tanlovni bilmaydi; hisob qoldig'i o'zgarmaydi
  teng(await p.evaluate(async () => { const m = await Data.hammasiniOqish(); return JSON.stringify(m).indexOf('oqim-rejim') < 0 && JSON.stringify(m).indexOf('taqqoslash') < 0; }), true, 'IndexedDB da tanlov yo\'q');
  const qoldiq1 = await p.textContent('#umumiy-balans');
  await p.click('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]');
  teng(await p.textContent('#umumiy-balans'), qoldiq1, 'umumiy balans o\'zgarmaydi');
  // 6) Xotira ishlamasa (shu kalitni o'qish/yozish xato beradi): Umumiy, tugma bosilsa ham ekran ishlaydi
  await p.addInitScript(() => { const g = Storage.prototype.getItem, s = Storage.prototype.setItem;
    Storage.prototype.getItem = function (k) { if (k === 'moliya-oqim-rejim') throw new Error('yopiq'); return g.call(this, k); };
    Storage.prototype.setItem = function (k, v) { if (k === 'moliya-oqim-rejim') throw new Error('yopiq'); return s.call(this, k, v); }; });
  await p.reload(); await p.waitForFunction(() => document.querySelector('#asosiy-rejim'));
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="hammasi"]', 'aria-pressed'), 'true', 'xotira ishlamasa Umumiy');
  await p.click('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]');
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="hammasi"]', 'aria-pressed'), 'true', 'xotira ishlamasa: xato yo\'q, Umumiy qoladi');
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch();
  try { await senariy(brauzer, 'light'); await senariy(brauzer, 'dark'); } finally { await brauzer.close(); }
  console.log((xatolar ? 'XATO: ' : 'O\'tdi: ') + (jami - xatolar) + ' / ' + jami + ' tekshiruv. Rasmlar: ' + RASMLAR);
  process.exit(xatolar ? 1 : 0);
})();
