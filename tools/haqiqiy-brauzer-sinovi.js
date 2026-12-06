// "Hammasi | Haqiqiy | Taqqoslash" almashtirgichi (TZ-sinxronlash.md 64-band) uchun brauzer sinovi: HAQIQIY ilova (index.html, haqiqiy IndexedDB),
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
  const olchov = async (izoh) => {
    teng(await p.evaluate(() => document.documentElement.scrollWidth <= 360 && document.getElementById('ekran').scrollWidth <= 360), true, izoh + ': gorizontal aylanish yo\'q');
    teng(await p.evaluate(() => [...document.querySelectorAll('.rejim-tugma')].every((b) => b.getBoundingClientRect().height >= 44 && b.scrollWidth <= b.clientWidth + 1)), true, izoh + ': tugmalar ≥ 44 px, matn sig\'adi');
  };
  // 1) Hammasi (boshlang'ich)
  teng(await p.evaluate(() => localStorage.getItem('moliya-oqim-rejim')), null, 'boshida tanlov yo\'q');
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="hammasi"]', 'aria-pressed'), 'true', 'boshlang\'ich: Hammasi');
  teng(await oqim(), ['8000000', '5865000', '+2 135 000'], 'Hammasi: qarz daromad va xarajatga kiradi, o\'tkazma kirmaydi');
  await olchov('Hammasi');
  await p.screenshot({ path: path.join(RASMLAR, tema + '-1-hammasi.png'), fullPage: false });
  // 2) Haqiqiy
  await p.click('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]');
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]', 'aria-pressed'), 'true', 'Haqiqiy tanlandi');
  teng(await oqim(), ['3000000', '865000', '+2 135 000'], 'Haqiqiy: qarzsiz, komissiyalar xarajatda');
  teng(await p.textContent('#oqim-qarz-chiqarildi .rj-sarlavha'), 'Qarzlar (hisobga kirmadi)', 'qarzlar bloki');
  teng(await p.$$eval('#oqim-qarz-chiqarildi .rj-summa', (a) => a.map((x) => x.textContent)), ['5 000 000', '5 000 000', '0', '0'], 'olingan, qaytarilgan, berilgan, qaytarib olingan');
  teng(await p.evaluate(() => [...document.querySelectorAll('.kategoriyalar-karta .dona-nom')].some((x) => /qarz/i.test(x.textContent))), false, 'Kategoriyalar doirasida qarz yo\'q');
  await olchov('Haqiqiy');
  await p.locator('.oqim-karta').screenshot({ path: path.join(RASMLAR, tema + '-2-haqiqiy.png') });
  // Eslab qolinadi
  await p.reload(); await p.waitForFunction(() => document.querySelector('#asosiy-rejim'));
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]', 'aria-pressed'), 'true', 'qayta ochilganda Haqiqiy eslab qolingan');
  // 3) Taqqoslash
  await p.click('#asosiy-rejim [data-rejim-tanlov="taqqoslash"]');
  teng(await p.locator('#oqim-taqqoslash .rj-aylana svg').count(), 2, 'ikki kichik aylana');
  teng(await p.$$eval('#oqim-taqqoslash tbody tr', (a) => a.map((r) => [...r.children].map((x) => x.textContent).join(' | '))), ['Daromad | 8 000 000 | 3 000 000', 'Xarajat | 5 865 000 | 865 000', 'Sof natija | +2 135 000 | +2 135 000'], 'jadval');
  teng(await p.textContent('#oqim-taqqoslash [data-rj-blok="farq"] .rj-sarlavha'), 'Farqi — qarzlar', 'farq bloki');
  teng(await p.evaluate(() => { const a = document.querySelectorAll('#oqim-taqqoslash .rj-aylana'); return Math.round(a[0].getBoundingClientRect().top) === Math.round(a[1].getBoundingClientRect().top); }), true, 'aylanalar yonma-yon');
  await olchov('Taqqoslash');
  await p.locator('.oqim-karta').screenshot({ path: path.join(RASMLAR, tema + '-3-taqqoslash.png') });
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
  await p.click('#stat-rejim [data-rejim-tanlov="hammasi"]');
  teng(raqamlar(await p.textContent('#stat-jami-daromad')), '8000000', 'Statistika Hammasi');
  teng(await p.locator('.st-rejim').count(), 0, 'Hammasi: qo\'shimcha karta yo\'q');
  await p.click('[data-bolim="bosh"]');
  await p.waitForFunction(() => document.querySelector('#asosiy-rejim'));
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="hammasi"]', 'aria-pressed'), 'true', 'Asosiyda ham Hammasi (bitta umumiy tanlov)');
  // 5) Baza va zaxira tanlovni bilmaydi; hisob qoldig'i o'zgarmaydi
  teng(await p.evaluate(async () => { const m = await Data.hammasiniOqish(); return JSON.stringify(m).indexOf('oqim-rejim') < 0 && JSON.stringify(m).indexOf('taqqoslash') < 0; }), true, 'IndexedDB da tanlov yo\'q');
  const qoldiq1 = await p.textContent('#umumiy-balans');
  await p.click('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]');
  teng(await p.textContent('#umumiy-balans'), qoldiq1, 'umumiy balans o\'zgarmaydi');
  // 6) Xotira ishlamasa (shu kalitni o'qish/yozish xato beradi): Hammasi, tugma bosilsa ham ekran ishlaydi
  await p.addInitScript(() => { const g = Storage.prototype.getItem, s = Storage.prototype.setItem;
    Storage.prototype.getItem = function (k) { if (k === 'moliya-oqim-rejim') throw new Error('yopiq'); return g.call(this, k); };
    Storage.prototype.setItem = function (k, v) { if (k === 'moliya-oqim-rejim') throw new Error('yopiq'); return s.call(this, k, v); }; });
  await p.reload(); await p.waitForFunction(() => document.querySelector('#asosiy-rejim'));
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="hammasi"]', 'aria-pressed'), 'true', 'xotira ishlamasa Hammasi');
  await p.click('#asosiy-rejim [data-rejim-tanlov="haqiqiy"]');
  teng(await p.getAttribute('#asosiy-rejim [data-rejim-tanlov="hammasi"]', 'aria-pressed'), 'true', 'xotira ishlamasa: xato yo\'q, Hammasi qoladi');
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch();
  try { await senariy(brauzer, 'light'); await senariy(brauzer, 'dark'); } finally { await brauzer.close(); }
  console.log((xatolar ? 'XATO: ' : 'O\'tdi: ') + (jami - xatolar) + ' / ' + jami + ' tekshiruv. Rasmlar: ' + RASMLAR);
  process.exit(xatolar ? 1 : 0);
})();
