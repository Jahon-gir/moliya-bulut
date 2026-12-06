// Vaqt mashinasi (TZ-sinxronlash.md 66-band) uchun brauzer sinovi: HAQIQIY ilova (index.html, haqiqiy IndexedDB), faqat UYDIRMA ma'lumot.
// Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin
//   node tools/vaqt-mashinasi-brauzer-sinovi.js [rasmlar_papkasi]     (Playwright va Chromium kerak; PLAYWRIGHT_MODULE, ILOVA_MANZIL ixtiyoriy)
// 360 px kenglikda yorug' va qorong'i rejimda yuradi. Xato bo'lsa chiqish kodi 1.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'vaqt-mashinasi-rasmlar');
fs.mkdirSync(RASMLAR, { recursive: true });

let jami = 0, xatolar = 0;
function teng(haqiqiy, kutilgan, izoh) {
  jami++;
  if (JSON.stringify(haqiqiy) !== JSON.stringify(kutilgan)) { xatolar++; console.log('  ✗ ' + izoh + ' — kutilgan: ' + JSON.stringify(kutilgan) + ', chiqdi: ' + JSON.stringify(haqiqiy)); }
}
const bo = (s) => String(s).replace(/\s+/g, ' ').trim();
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

async function senariy(brauzer, tema) {
  console.log('== ' + tema + ' rejim, 360 px ==');
  const kontekst = await brauzer.newContext({ viewport: { width: 360, height: 780 }, colorScheme: tema, serviceWorkers: 'block' });
  const p = await kontekst.newPage();
  p.on('pageerror', (e) => { if (!/IDBObjectStore/.test(e.message)) { xatolar++; console.log('  ✗ PAGEERROR ' + e.message); } });
  await p.goto(MANZIL);
  await p.waitForFunction(() => typeof Data !== 'undefined' && document.querySelector('#ekran h1'));
  if (await p.locator('#salom-davom').count()) { await p.click('#salom-davom'); await p.waitForSelector('#salom-ekran', { state: 'detached' }); }
  // Uydirma ma'lumot. Chegara: KECHA 08:00. Karta A 1 000 000, Karta B 200 000.
  // Kecha 07:00 daromad 500 000 (A), kecha 08:00 xarajat 30 000 (A, aynan chegara — kiradi), kecha 12:00 xarajat 40 000 (A, keyin),
  // 2 kun oldin o'tkazma A→B 100 000, kecha 09:00 qarz olindi 400 000 (B, keyin), 3 kun oldin qarz berildi 300 000 (A) va to'lovlari:
  // kecha 08:00 100 000 (kiradi), kecha 10:00 50 000 (keyin).
  const s = await p.evaluate(async () => {
    const oldin = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return Calc.bugun(d); };
    const yaratilgan = new Date().toISOString();
    await Data.saqlash('hisoblar', { yaratilgan, nom: 'Karta A', tur: 'karta', belgi: 'karta', rang: '#2F5DDB', oxirgi4: '', boshlangich_qoldiq: 1000000, arxivlangan: false });
    await Data.saqlash('hisoblar', { yaratilgan, nom: 'Karta B', tur: 'karta', belgi: 'karta', rang: '#8E24AA', oxirgi4: '', boshlangich_qoldiq: 200000, arxivlangan: false });
    const hisoblar = await Data.hammasi('hisoblar'), id = (nom) => hisoblar.filter((h) => h.nom === nom)[0].id;
    await Data.saqlash('kategoriyalar', { yaratilgan, nom: 'Maosh', tur: 'daromad', rang: '#2E7D32', belgi: 'wallet', arxivlangan: false });
    await Data.saqlash('kategoriyalar', { yaratilgan, nom: 'Oziq-ovqat', tur: 'xarajat', rang: '#E65100', belgi: 'oziq', arxivlangan: false });
    const kat = await Data.hammasi('kategoriyalar'), kid = (nom) => kat.filter((k) => k.nom === nom)[0].id;
    const kecha = oldin(1);
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'daromad', summa: 500000, sana: kecha, vaqt: '07:00', hisob_id: id('Karta A'), kategoriya_id: kid('Maosh'), izoh: 'vm-oldin' });
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'xarajat', summa: 30000, sana: kecha, vaqt: '08:00', hisob_id: id('Karta A'), kategoriya_id: kid('Oziq-ovqat'), izoh: 'vm-chegara' });
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'xarajat', summa: 40000, sana: kecha, vaqt: '12:00', hisob_id: id('Karta A'), kategoriya_id: kid('Oziq-ovqat'), izoh: 'vm-keyin' });
    await Data.saqlash('yozuvlar', { yaratilgan, tur: 'otkazma', summa: 100000, sana: oldin(2), vaqt: '12:00', hisob_id: id('Karta A'), qabul_hisob_id: id('Karta B'), izoh: '' });
    await Data.saqlash('qarzlar', { yaratilgan, yonalish: 'oldim', shaxs: 'Uydirma Bir', summa: 400000, hisob_id: id('Karta B'), sana: kecha, vaqt: '09:00', muddat: '', izoh: '', tolovlar: [], yopilgan: false });
    await Data.saqlash('qarzlar', { yaratilgan, yonalish: 'berdim', shaxs: 'Uydirma Ikki', summa: 300000, hisob_id: id('Karta A'), sana: oldin(3), vaqt: '10:00', muddat: '', izoh: '', yopilgan: false,
      tolovlar: [{ id: Data.yangiId(), yaratilgan, summa: 100000, hisob_id: id('Karta A'), sana: kecha, vaqt: '08:00' }, { id: Data.yangiId(), yaratilgan, summa: 50000, hisob_id: id('Karta A'), sana: kecha, vaqt: '10:00' }] });
    return { kecha, bugun: Calc.bugun(), ertaga: (() => { const d = new Date(); d.setDate(d.getDate() + 1); return Calc.bugun(d); })(), matn: Calc.vaqtMashinasiMatni({ sana: kecha, vaqt: '08:00' }, Calc.bugun()) };
  });
  await p.reload();
  await p.waitForFunction(() => document.querySelector('#ekran h1'));
  const rasm = (nom) => p.screenshot({ path: path.join(RASMLAR, tema + '-' + nom + '.png') });
  const olchov = async (izoh) => teng(await p.evaluate(() => document.documentElement.scrollWidth <= 360), true, izoh + ': gorizontal aylanish yo\'q');
  const balans = async () => bo(await p.textContent('#umumiy-balans'));
  // Hozirgi: A = 1 000 000 + 500 000 − 30 000 − 40 000 − 100 000 − 300 000 + 100 000 + 50 000 = 1 180 000; B = 200 000 + 100 000 + 400 000 = 700 000
  // Chegarada: A = 1 000 000 + 500 000 − 30 000 − 100 000 − 300 000 + 100 000 = 1 170 000; B = 300 000
  const HOZIR = 1180000 + 700000, CHEGARADA = 1170000 + 300000;

  // ---- 1) Oddiy holat, Ko'proq kartasi ----
  teng((await balans()).indexOf(fmt(HOZIR)) >= 0, true, 'oddiy balans ' + fmt(HOZIR));
  teng(await p.locator('#vm-tasma').count(), 0, 'oddiy holatda tasma yo\'q');
  await p.click('[data-bolim="koproq"]');
  await p.waitForSelector('#kp-vaqt-mashinasi');
  teng(await p.evaluate(() => { const k = document.getElementById('kp-vaqt-mashinasi').closest('.karta'), r = document.getElementById('kp-kategoriyalar').closest('.karta'); return k !== r && !!(r.compareDocumentPosition(k) & Node.DOCUMENT_POSITION_FOLLOWING); }), true, 'alohida karta, ro\'yxatdan keyin');
  teng(bo(await p.innerText('#kp-vaqt-mashinasi')), 'Vaqt mashinasi O\'tgan paytdagi holatni ko\'rish ›', 'band matni (o\'chiq)');
  teng(await p.evaluate(() => { const i = document.querySelector('#kp-vaqt-mashinasi .vm-ikon'); const c = getComputedStyle(i); return [c.backgroundColor, c.color, !!i.querySelector('svg')]; }), ['rgb(46, 74, 112)', 'rgb(255, 255, 255)', true], 'ikon: to\'q ko\'k kvadrat, oq history');
  await olchov('Ko\'proq'); await rasm('1-koproq');

  // ---- 2) Tanlash oynasi ----
  await p.click('#kp-vaqt-mashinasi');
  await p.waitForSelector('.vm-oyna');
  teng(await p.textContent('.vm-oyna h2'), 'Vaqt mashinasi', 'sarlavha');
  teng(bo(await p.textContent('.vm-oyna .vm-izoh')), 'Ilova shu paytdagi holatda ko\'rinadi. Keyingi yozuvlar vaqtincha yashiriladi.', 'izoh');
  teng(await p.evaluate(() => { const a = document.getElementById('vm-sana').getBoundingClientRect(), b = document.getElementById('vm-soat').getBoundingClientRect(); return [Math.abs(a.top - b.top) < 2, a.right <= b.left, a.height >= 44]; }), [true, true, true], 'Sana va Soat yonma-yon, ≥ 44 px');
  teng(await p.$$eval('.vm-oyna label', (l) => l.map((x) => x.textContent)), ['Sana', 'Soat'], 'yorliqlar');
  teng(await p.evaluate(() => [document.getElementById('vm-bekor').textContent, document.getElementById('vm-korish').textContent, getComputedStyle(document.getElementById('vm-korish')).backgroundColor]),
    ['Bekor qilish', 'Ko\'rish', tema === 'dark' ? 'rgb(43, 181, 143)' : 'rgb(15, 139, 109)'], 'tugmalar, Ko\'rish yashil');
  await p.fill('#vm-sana', s.ertaga);
  teng(bo(await p.textContent('#vm-xato')), 'Kelajakdagi vaqtni tanlab bo\'lmaydi', 'kelajak: maydon ostida xato');
  await p.click('#vm-korish');
  teng(await p.locator('.vm-oyna').count(), 1, 'kelajakda Ko\'rish oynani yopmaydi');
  teng(await p.locator('#vm-tasma').count(), 0, 'rejim yoqilmadi');
  await rasm('2-oyna-xato');
  await p.click('#vm-bekor');
  teng(await p.locator('.vm-oyna').count(), 0, 'Bekor qilish yopadi');
  await p.click('#kp-vaqt-mashinasi');
  await p.fill('#vm-sana', s.kecha);
  await p.fill('#vm-soat', '08:00');
  teng(bo(await p.textContent('#vm-xato')), '', 'o\'tgan vaqt: xato yo\'q');
  await rasm('3-oyna');
  await p.click('#vm-korish');
  await p.waitForSelector('#vm-tasma');

  // ---- 3) Faol rejim: tasma ----
  teng(bo(await p.innerText('#vm-tasma')), 'Vaqt mashinasi ' + s.matn + ' holati Hozirgi vaqtga qaytish', 'tasma matni');
  teng(await p.evaluate(() => { const t = document.getElementById('vm-tasma'), q = document.getElementById('vm-qaytish'); return [getComputedStyle(t).backgroundColor, getComputedStyle(q).backgroundColor, q.getBoundingClientRect().height >= 44, q.getBoundingClientRect().right <= t.getBoundingClientRect().right]; }),
    ['rgb(46, 74, 112)', 'rgb(255, 255, 255)', true, true], 'tasma to\'q ko\'k, qaytish oq, ≥ 44 px, sig\'adi');
  teng(await p.evaluate(() => { const q = document.getElementById('vm-qaytish'); return Math.round(q.getBoundingClientRect().height / parseFloat(getComputedStyle(q).lineHeight)) >= 2; }), true, 'tor ekranda qaytish tugmasi 2 qator');
  teng(bo(await p.innerText('#kp-vaqt-mashinasi')), 'Vaqt mashinasi Yoqilgan · ' + s.matn + ' ›', 'band matni (yoqilgan)');
  teng(await p.evaluate(() => !!document.querySelector('.sticky-bosh #vm-tasma') && document.querySelector('.sticky-bosh .bosh-qator').nextElementSibling.id === 'vm-tasma'), true, 'Ko\'proq: sarlavha ostida');
  await olchov('Ko\'proq (faol)'); await rasm('4-koproq-faol');

  // ---- 4) Har bir ekran: tasma va filtrlangan ma'lumot ----
  await p.click('[data-bolim="bosh"]');
  await p.waitForSelector('#vm-tasma');
  teng((await balans()).indexOf(fmt(CHEGARADA)) >= 0, true, 'Asosiy: balans chegara paytidagi ' + fmt(CHEGARADA));
  teng(await p.evaluate(() => document.querySelector('.sticky-bosh .bosh-qator').nextElementSibling.id), 'vm-tasma', 'Asosiy: tasma sarlavha ostida');
  await olchov('Asosiy'); await rasm('5-asosiy');
  await p.click('[data-bolim="tarix"]');
  await p.waitForSelector('#vm-tasma');
  const tarix = await p.evaluate(() => document.getElementById('ekran').innerText);
  teng([/vm-oldin/.test(tarix), /vm-chegara/.test(tarix), /vm-keyin/.test(tarix)], [true, true, false], 'Tarix: chegaradagi kiradi, keyingisi yo\'q');
  await olchov('Tarix'); await rasm('6-tarix');
  await p.click('[data-bolim="qarzlar"]');
  await p.waitForSelector('#vm-tasma');
  const qarz = await p.evaluate(() => document.getElementById('ekran').innerText);
  teng([/Uydirma Ikki/.test(qarz), /Uydirma Bir/.test(qarz)], [true, false], 'Qarzlar: keyin olingan qarz yo\'q');
  teng(/200 000/.test(qarz), true, 'Qarzlar: qoldiq chegara paytidagi (300 000 − 100 000)');
  await olchov('Qarzlar'); await rasm('7-qarzlar');
  for (const [id, nom] of [['kp-hisobot', 'Hisobot'], ['kp-statistika', 'Statistika'], ['kp-byudjet', 'Byudjet'], ['kp-hisoblar', 'Hisoblar'], ['kp-kategoriyalar', 'Kategoriyalar']]) {
    await p.click('[data-bolim="koproq"]');
    await p.click('#' + id);
    await p.waitForTimeout(150);
    teng(await p.evaluate(() => { const t = document.getElementById('vm-tasma'); if (!t) return 'yo\'q'; const h = document.querySelector('#ekran h1'); return !!(h.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) && document.querySelectorAll('#vm-tasma').length === 1; }), true, nom + ': tasma bitta, sarlavhadan keyin');
    if (id === 'kp-hisoblar') {
      const t = await p.evaluate(() => document.getElementById('ekran').innerText);
      teng([/1 170 000/.test(t), /300 000/.test(t)], [true, true], 'Hisoblar: qoldiqlar chegara paytidagi (o\'tkazma ikkala hisobda)');
      // 67-band: sana tugmasida "Bugun" emas, mashina sanasi
      teng(bo(await p.innerText('#hisob-sana')), s.matn.replace(/, \d\d:\d\d$/, ''), 'Hisoblar: sana tugmasida tanlangan sana');
      teng(await p.getAttribute('#hisob-sana', 'aria-label'), 'Sana: ' + s.matn.replace(/, \d\d:\d\d$/, '') + '. Boshqa sanani tanlash', 'Hisoblar: sana tugmasi aria-label');
    }
    await olchov(nom);
    if (id === 'kp-hisoblar' || id === 'kp-statistika') await rasm('8-' + nom.toLowerCase());
    await p.click('.orqaga, [aria-label^="Orqaga"]').catch(() => {});
  }

  // ---- 5) Faqat ko'rish ----
  await p.click('[data-bolim="bosh"]');
  await p.waitForSelector('#vm-tasma');
  teng(await p.evaluate(() => { const b = document.querySelector('.nav-qoshish'); return [b.getAttribute('aria-disabled'), getComputedStyle(b).opacity]; }), ['true', '0.4'], '+ tugmasi xira');
  await p.click('.nav-qoshish', { force: true });
  teng(bo(await p.textContent('.toast')), 'Vaqt mashinasida yozib bo\'lmaydi', '+ bosilsa xabar');
  teng(await p.locator('.tanlov-oynasi').count(), 0, '+ oynasi ochilmadi');
  teng(await p.evaluate(() => [...document.querySelectorAll('.tez-karta')].every((b) => getComputedStyle(b).opacity === '0.4' && b.getAttribute('aria-disabled') === 'true')), true, 'Tez qo\'shish xira');
  await p.click('.tez-karta[data-tez="xarajat"]', { force: true });
  teng(await p.evaluate(() => document.querySelector('[data-bolim="bosh"]').classList.contains('faol') && !document.querySelector('.wizard, form')), true, 'Tez qo\'shish ochilmadi');
  teng(await p.evaluate(() => { const g = document.getElementById('gap-tugma'); return !g || (g.getAttribute('aria-disabled') === 'true' && getComputedStyle(g).opacity === '0.4'); }), true, '"Gap bilan" xira (ko\'rinsa)');
  await p.evaluate(() => Gap.ochish());
  teng(await p.evaluate(() => Gap.ochiqmi()), false, '"Gap bilan" ochilmaydi');
  await p.click('[data-bolim="tarix"]');
  await p.waitForSelector('#vm-tasma');
  await p.locator('#ekran .yozuv', { hasText: 'vm-chegara' }).last().click();
  teng(await p.evaluate(() => !!document.querySelector('#ekran form')), false, 'yozuvni bosish tahrirni ochmaydi');
  teng(bo(await p.textContent('.toast')), 'Vaqt mashinasida yozib bo\'lmaydi', 'tahrir: xabar');
  await p.click('[data-bolim="qarzlar"]');
  await p.locator('#ekran', { hasText: 'Uydirma Ikki' }).locator('text=Uydirma Ikki').first().click();
  await p.waitForTimeout(150);
  for (const matn of ['Tahrirlash', 'O\'chirish']) {
    const b = p.locator('#ekran button.yozish-amal', { hasText: matn });
    if (await b.count()) {
      teng(await b.first().evaluate((x) => getComputedStyle(x).opacity), '0.4', 'qarz: ' + matn + ' xira');
      await b.first().click({ force: true });
      teng(await p.evaluate(() => !!document.querySelector('#ekran form') || !!document.querySelector('.sheet-parda')), false, 'qarz: ' + matn + ' ishlamaydi');
    } else { teng(matn, '', 'qarz tafsiloti ochilmadi'); }
  }
  // Baza o'zgarmadi
  teng(await p.evaluate(async () => [(await Data.hammasi('yozuvlar')).length, (await Data.hammasi('qarzlar')).length]), [4, 2], 'bazada hech narsa o\'chmadi');
  teng(await p.evaluate(() => JSON.stringify(Object.assign({}, localStorage)) + JSON.stringify(Object.assign({}, sessionStorage))).then((x) => /08:00|vaqt-?mashina|vaqtM/i.test(x)), false, 'localStorage/sessionStorage da yo\'q');

  // ---- 6) Tasmani bosish va qaytish ----
  await p.click('.vm-tasma-ochish');
  await p.waitForSelector('.vm-oyna');
  teng([await p.inputValue('#vm-sana'), await p.inputValue('#vm-soat')], [s.kecha, '08:00'], 'tasma bosilsa oyna joriy chegara bilan ochiladi');
  await p.click('#vm-bekor');
  await p.click('#vm-qaytish');
  await p.waitForSelector('#vm-tasma', { state: 'detached' });
  teng(await p.evaluate(() => document.body.classList.contains('vaqt-mashinasi') || document.querySelector('.nav-qoshish').hasAttribute('aria-disabled')), false, 'qaytish: rejim o\'chdi');
  await p.click('[data-bolim="tarix"]');
  await p.waitForTimeout(150);
  const tarix2 = await p.evaluate(() => document.getElementById('ekran').innerText);
  teng(/vm-keyin/.test(tarix2), true, 'qaytish: barcha yozuvlar yana ko\'rinadi');
  await p.click('[data-bolim="bosh"]');
  teng((await balans()).indexOf(fmt(HOZIR)) >= 0, true, 'qaytish: balans hozirgi');
  await p.click('[data-bolim="koproq"]'); await p.click('#kp-hisoblar'); await p.waitForSelector('#hisob-sana');
  teng(bo(await p.innerText('#hisob-sana')), 'Bugun', 'qaytish: Hisoblar sana tugmasi yana "Bugun" (67-band)');

  // ---- 7) Sahifa yangilansa rejim o'chadi ----
  await p.click('[data-bolim="koproq"]');
  await p.click('#kp-vaqt-mashinasi');
  await p.fill('#vm-sana', s.kecha); await p.fill('#vm-soat', '08:00');
  await p.click('#vm-korish');
  await p.waitForSelector('#vm-tasma');
  await p.reload();
  await p.waitForFunction(() => document.querySelector('#ekran h1'));
  teng(await p.locator('#vm-tasma').count(), 0, 'yangilangandan keyin rejim o\'chiq');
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
