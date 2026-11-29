// Qarzlar: umumiy to'lov — eng eski qarzdan yopish (TZ-sinxronlash.md 60-band) uchun brauzer sinovi: HAQIQIY ilova, faqat UYDIRMA ma'lumot.
// Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin  node tools/umumiy-tolov-brauzer-sinovi.js [rasmlar_papkasi]
// (PLAYWRIGHT_MODULE, ILOVA_MANZIL ixtiyoriy). 360 px, yorug' va qorong'i rejim. Xato bo'lsa chiqish kodi 1.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'umumiy-tolov-rasmlar');
fs.mkdirSync(RASMLAR, { recursive: true });
let jami = 0, xatolar = 0;
function teng(h, k, izoh) { jami++; if (JSON.stringify(h) !== JSON.stringify(k)) { xatolar++; console.log('  ✗ ' + izoh + ' — kutilgan: ' + JSON.stringify(k) + ', chiqdi: ' + JSON.stringify(h)); } }

async function senariy(brauzer, tema) {
  console.log('== ' + tema + ' rejim, 360 px ==');
  const kontekst = await brauzer.newContext({ viewport: { width: 360, height: 780 }, colorScheme: tema, serviceWorkers: 'block' });
  const p = await kontekst.newPage();
  p.on('pageerror', (e) => { if (!/IDBObjectStore/.test(e.message)) { xatolar++; console.log('  ✗ PAGEERROR ' + e.message); } });
  // Sinxron "tortildi" kuzatuvchisini ushlab olamiz: serverdan ma'lumot kelgandagi HAQIQIY yangilash yo'lini chaqirish uchun
  await p.addInitScript(() => {
    let s;
    Object.defineProperty(window, 'Sinxron', { configurable: true, get: () => s, set: (v) => { const asl = v.tortildiKuzat; v.tortildiKuzat = (f) => { window.__tortildi = f; return asl(f); }; s = v; } });
  });
  await p.goto(MANZIL);
  await p.waitForFunction(() => typeof Data !== 'undefined' && document.querySelector('#ekran h1'));
  if (await p.locator('#salom-davom').count()) { await p.click('#salom-davom'); await p.waitForSelector('#salom-ekran', { state: 'detached' }); }
  const rasm = (n) => p.screenshot({ path: path.join(RASMLAR, tema + '-' + n + '.png'), fullPage: false });
  const qarzlarga = async () => { await p.click('[data-bolim="qarzlar"]'); await p.waitForSelector('.qarz-tanlov'); };
  const karta = () => p.evaluate(() => {
    const k = document.querySelector('#odam-muddat-karta');
    if (!k) return null;
    return { tugmalar: [...k.querySelectorAll('.muddat-tugma')].map((b) => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')),
      sarlavha: k.querySelector('.muddat-sarlavha').textContent, summa: k.querySelector('.muddat-summa').textContent };
  });
  const iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const OY = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
  const OYT = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const yil = new Date().getFullYear();
  const qisqa = (n) => { const s = iso(n), y = +s.slice(0, 4); return +s.slice(8) + '-' + OY[+s.slice(5, 7) - 1] + (y === yil ? '' : ' ' + y); };
  const toliq = (n) => { const s = iso(n), y = +s.slice(0, 4); return +s.slice(8) + '-' + OYT[+s.slice(5, 7) - 1] + (y === yil ? '' : ' ' + y); };

  await p.evaluate(async () => {
    await Data.saqlash('hisoblar', { yaratilgan: new Date().toISOString(), nom: 'Karta A', tur: 'karta', belgi: 'karta', rang: '#2F5DDB', oxirgi4: '', boshlangich_qoldiq: 10000000, arxivlangan: false });
  });
  const qarzYoz = (yo, sh, sum, sana, muddat, tolov, yaratilgan) => p.evaluate(async (a) => {
    const h = (await Data.hammasi('hisoblar')).find((x) => x.nom === 'Karta A');
    await Data.saqlash('qarzlar', { yaratilgan: a.yaratilgan || new Date().toISOString(), yonalish: a.yo, shaxs: a.sh, summa: a.sum, hisob_id: h.id, sana: a.sana, vaqt: '10:00', muddat: a.muddat, izoh: '',
      tolovlar: a.tolov ? [{ id: Data.yangiId(), sana: a.sana, vaqt: '11:00', summa: a.tolov, hisob_id: h.id }] : [], yopilgan: false });
  }, { yo, sh, sum, sana: iso(sana), muddat: muddat === null ? '' : iso(muddat), tolov, yaratilgan });
  // Uydirma: "Tez Karta" — 4 ochiq olingan qarz (eng eskisi qisman qaytarilgan), 1 yopilgan; "Ali" — berilgan
  await qarzYoz('oldim', 'Tez Karta', 1000000, -30, -3, 400000);   // qolgan 600 000, muddati o'tgan
  await qarzYoz('oldim', 'Tez Karta', 500000, -20, 6, null, '2026-01-01T00:00:00Z');   // bir kunda: oldin kiritilgan
  await qarzYoz('oldim', 'Tez Karta', 200000, -20, 6, null, '2026-01-02T00:00:00Z');   // bir kunda: keyin kiritilgan
  await qarzYoz('oldim', 'Tez Karta', 300000, -10, null);
  await qarzYoz('oldim', 'Tez Karta', 900000, -40, 2, 900000);     // yopilgan
  await qarzYoz('berdim', 'Ali', 800000, -5, 3);
  await qarzYoz('berdim', 'Ali', 100000, -5, 4);
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1'));
  await qarzlarga();
  const kishiga = async (ism, tab) => { await p.click('[data-tanlov="' + (tab || 'oldim') + '"]'); await p.click('.odam-qator[data-shaxs="' + ism + '"]'); await p.waitForSelector('.odam-ekran-bosh'); };
  const qoldiq = () => p.evaluate(async () => { const h = (await Data.hammasi('hisoblar')).find((x) => x.nom === 'Karta A'); return Calc.hisobQoldigi(h, (await Data.hammasi('yozuvlar')).filter((y) => !y.deleted), (await Data.hammasi('qarzlar')).filter((q) => !q.deleted).map(Calc.jonliQarz)); });
  const holat = () => p.evaluate(() => ({ qatorlar: [...document.querySelectorAll('.umumiy-qator')].map((r) => r.getAttribute('data-holat') + ':' + (r.querySelector('.umumiy-holat') ? r.querySelector('.umumiy-holat').textContent : '')),
    kichik: [...document.querySelectorAll('.umumiy-kichik')].map((x) => x.textContent), ortiqcha: document.querySelector('.umumiy-ortiqcha').textContent, tasdiq: !document.querySelector('#ut-tasdiq').disabled }));
  const yoz = async (v) => { await p.fill('#ut-summa', ''); await p.type('#ut-summa', v); };

  // ---- 1) Tugma joyi; berilgan kishida yo'q ----
  await kishiga('Tez Karta');
  teng(await p.evaluate(() => { const b = document.querySelector('#umumiy-tolash'), k = document.querySelector('#odam-muddat-karta'), r = document.querySelector('.odam-qarzlar');
    return [!!b, b.previousElementSibling === k, !!(b.compareDocumentPosition(r) & 4), b.getBoundingClientRect().height >= 44, b.textContent]; }), [true, true, true, true, 'Umumiy to\'lash'], 'tugma: binafsha karta ostida, ro\'yxatdan oldin');
  const oldinQoldiq = await qoldiq();
  await p.click('.orqaga-tugma'); await p.waitForSelector('.qarz-tanlov');
  await kishiga('Ali', 'berdim');
  teng(await p.locator('#umumiy-tolash').count(), 0, 'berilgan qarzlar kishisida tugma yo\'q');
  await p.click('.orqaga-tugma'); await p.waitForSelector('.qarz-tanlov');

  // ---- 2) Oyna ----
  await kishiga('Tez Karta');
  await p.click('#umumiy-tolash'); await p.waitForSelector('#ut-summa');
  const kor = await p.evaluate(() => { const k = document.querySelector('.umumiy-karta'), cs = getComputedStyle(k);
    return [cs.backgroundColor, cs.color, cs.borderTopLeftRadius, k.querySelector('.umumiy-sarlavha').textContent, k.querySelector('.umumiy-izoh').textContent, document.activeElement.id, document.querySelector('#ut-summa').inputMode, document.documentElement.scrollWidth <= 360]; });
  teng(kor, ['rgb(83, 74, 183)', 'rgb(255, 255, 255)', '16px', 'Tez Kartaga umumiy to\'lov', 'Eng birinchi olingan qarzdan boshlab yopiladi', 'ut-summa', 'numeric', true], 'binafsha karta (' + tema + ')');
  teng(await holat(), { qatorlar: ['tegilmaydi:', 'tegilmaydi:', 'tegilmaydi:', 'tegilmaydi:'], kichik: ['Yopiladi: 0 ta qarz', 'Qarz qoladi: 1 600 000 so\'m'], ortiqcha: '', tasdiq: false }, 'bo\'sh summa: Tasdiqlash o\'chiq');
  teng(await p.evaluate(() => [...document.querySelectorAll('.umumiy-qator .xira')].map((x) => x.textContent)), ['Qolgan: 600 000 so\'m', 'Qolgan: 500 000 so\'m', 'Qolgan: 200 000 so\'m', 'Qolgan: 300 000 so\'m'], 'ro\'yxat: eng eskisi tepada, bir kunda oldin kiritilgani oldin, qolgan summa');
  await yoz('700000');
  teng(await p.inputValue('#ut-summa'), '700 000', 'mingliklar ajratiladi');
  teng(await holat(), { qatorlar: ['yopildi:Yopildi', 'qisman:400 000 so\'m qoldi', 'tegilmaydi:', 'tegilmaydi:'], kichik: ['Yopiladi: 1 ta qarz', 'Qarz qoladi: 900 000 so\'m'], ortiqcha: '', tasdiq: true }, 'jonli: yopildi, qisman, tegilmaydi');
  const rang = await p.evaluate(() => { const r = document.querySelectorAll('.umumiy-qator'); return [getComputedStyle(r[0]).backgroundColor, getComputedStyle(r[1]).backgroundColor, getComputedStyle(r[2]).backgroundColor]; });
  teng([rang[0] !== rang[1], rang[2], rang[0] !== 'rgba(0, 0, 0, 0)'], [true, 'rgba(0, 0, 0, 0)', true], 'yashil / sariq / oddiy fon');
  await rasm('1-oyna');
  await yoz('2000000');
  teng(await holat(), { qatorlar: ['yopildi:Yopildi', 'yopildi:Yopildi', 'yopildi:Yopildi', 'yopildi:Yopildi'], kichik: ['Yopiladi: 4 ta qarz', 'Qarz qoladi: 0 so\'m'], ortiqcha: 'Ortiqcha 400 000 so\'m — summani kamaytiring', tasdiq: false }, 'ortiqcha: ogohlantirish, Tasdiqlash o\'chiq');
  await rasm('2-ortiqcha');
  await yoz('0');
  teng((await holat()).tasdiq, false, '0: Tasdiqlash o\'chiq');
  await p.evaluate(() => document.querySelector('#ut-tasdiq').click());
  teng(await p.locator('#ut-summa').count(), 1, 'o\'chiq Tasdiqlash hech narsa qilmaydi');

  // ---- 3) Saqlash ----
  // sinxron yoqilgan holatni taqlid qilamiz: navbat faqat shunda yoziladi (serverga ulanmaydi)
  await p.evaluate(async () => { const s = (await Data.hammasi('sozlamalar')).find((x) => x.kalit === 'sinxron') || { kalit: 'sinxron' }; await Data.saqlash('sozlamalar', Object.assign({}, s, { navbat: true })); });
  teng(await p.evaluate(() => document.querySelector('#ut-hisob').selectedOptions[0].textContent), 'Karta A', 'boshlang\'ich hisob: eng eski qarz hisobi');
  await yoz('1 100 000');
  await p.click('#ut-tasdiq'); await p.waitForSelector('.odam-ekran-bosh');
  const baza = await p.evaluate(async () => (await Data.hammasi('qarzlar')).filter((q) => q.shaxs === 'Tez Karta' && !q.deleted).sort((a, b) => (a.sana + a.yaratilgan < b.sana + b.yaratilgan ? -1 : 1))
    .map((q) => [q.summa, q.tolovlar.filter((t) => !t.deleted).map((t) => t.summa), q.yopilgan]));
  teng(baza, [[900000, [900000], true],   // sinov uchun yopilgan=false bilan yozilgan yopiq qarz: ilova ochilganda tuzatildi (61-band)
    [1000000, [400000, 600000], true], [500000, [500000], true], [200000, [], false], [300000, [], false]], 'bazada: har tegilgan qarzga bitta to\'lov, yopilgan belgisi');
  const t = await p.evaluate(async () => { const q = (await Data.hammasi('qarzlar')).filter((x) => x.shaxs === 'Tez Karta' && x.summa === 500000)[0].tolovlar[0]; const h = (await Data.hammasi('hisoblar')).find((x) => x.nom === 'Karta A'); return [Object.keys(t2(q)).sort(), q.hisob_id === h.id]; function t2(x) { const y = Object.assign({}, x); return y; } });
  teng(t[0].filter((k) => ['id', 'summa', 'hisob_id', 'sana', 'vaqt', 'updated_at', 'deleted', 'yaratilgan'].indexOf(k) === -1), [], 'to\'lovda yangi maydon yo\'q');
  teng(t[1], true, 'to\'lov tanlangan hisobdan');
  teng(oldinQoldiq - (await qoldiq()), 1100000, 'hisob qoldig\'i 1 100 000 ga kamaydi (oddiy qaytarishdagidek)');
  teng(await p.evaluate(async () => { const n = await Data.navbatniOl(), q = Object.keys(n.qatorlar.qarzlar || {}); const id = (sum) => (window.__q.find((x) => x.shaxs === 'Tez Karta' && x.summa === sum).id); window.__q = await Data.hammasi('qarzlar'); return [q.length, q.indexOf(id(1000000)) >= 0, q.indexOf(id(500000)) >= 0]; }), [2, true, true], 'faqat tegilgan 2 qarz sinxron navbatiga tushdi');
  // ---- 4) Sahifa darhol yangilandi ----
  teng(await p.evaluate(() => [document.querySelector('.odam-jami .qj-summa').textContent, document.querySelector('.odam-jami .qj-summa.nol, .odam-jami .qj-summa.otgan').textContent, document.querySelectorAll('.odam-qarzlar .odam-qarz').length,
    [...document.querySelectorAll('#odam-muddat-karta .muddat-tugma')].map((b) => b.textContent).length]), ['500 000 so\'m', '0', 2, 2], 'Jami qolgan, Muddati o\'tgan (yopildi), ro\'yxat, binafsha karta (bitta sana + Jami)');
  teng(await p.evaluate(() => document.querySelector('#odam-muddat-karta .muddat-summa').textContent), '200 000 so\'m', 'binafsha karta yangilandi');
  await rasm('3-keyin');
  // ---- 5) Arxiv (61-band): umumiy to'lov bilan to'liq yopilganlar arxivda, qisman yopilgan faol ----
  await p.click('.orqaga-tugma'); await p.waitForSelector('.qarz-tanlov');
  const arxiv = async () => { await p.click('.arxiv-tugma'); await p.waitForSelector('#ekran h1'); const r = await p.evaluate(() => [...document.querySelectorAll('.qarz-qator')].map((x) => x.querySelector('.yozuv-summa').textContent)); await p.click('.orqaga-tugma'); await p.waitForSelector('.qarz-tanlov'); return r; };
  teng((await arxiv()).sort(), ['1 000 000 so\'m', '500 000 so\'m', '900 000 so\'m'], 'arxivda: umumiy to\'lov bilan yopilgan 2 ta + avvalgi yopilgan');
  // Qayta ochilsa ham (sinxron yangilashidan keyin ham) arxivda
  await p.evaluate(() => window.__tortildi(1)); await p.waitForTimeout(300);
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1')); await qarzlarga();
  teng((await arxiv()).length, 3, 'qayta ochilgandan keyin ham arxivda');
  teng(await p.evaluate(async () => (await Data.hammasi('qarzlar')).filter((q) => q.shaxs === 'Tez Karta' && !q.deleted).map((q) => [q.summa, q.yopilgan]).sort((a, b) => a[0] - b[0])),
    [[200000, false], [300000, false], [500000, true], [900000, true], [1000000, true]], 'bazada yopilgan belgisi: yopilganlar true, qolganlar false');
  // ---- 6) Eski xato ma'lumotini tuzatish: qolgan 0, yopilgan=false (ilova ochilganda bir marta) ----
  await qarzYoz('oldim', 'Eski Odam', 250000, -12, null, 250000);   // to'liq to'langan, lekin yopilgan=false
  await qarzYoz('oldim', 'Eski Odam', 100000, -11, null, 40000);    // qisman: faol qoladi
  teng(await p.evaluate(async () => (await Data.hammasi('qarzlar')).filter((q) => q.shaxs === 'Eski Odam').map((q) => q.yopilgan).sort()), [false, false], 'oldin: ikkalasi yopilmagan');
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1')); await p.waitForTimeout(300);
  const eski = () => p.evaluate(async () => (await Data.hammasi('qarzlar')).filter((q) => q.shaxs === 'Eski Odam').sort((a, b) => b.summa - a.summa).map((q) => [q.summa, q.yopilgan, q.tolovlar.length, q.updated_at]));
  const e1 = await eski();
  teng(e1.map((x) => x.slice(0, 3)), [[250000, true, 1], [100000, false, 1]], 'ochilganda: to\'liq to\'langani belgilandi, qismaniga tegilmadi');
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1')); await p.waitForTimeout(300);
  teng((await eski()).map((x) => x[3]), e1.map((x) => x[3]), 'ikkinchi ochilishda hech narsa qayta yozilmadi (bir marta)');
  teng(await p.evaluate(async () => { const n = await Data.navbatniOl(), q = (await Data.hammasi('qarzlar')).filter((x) => x.shaxs === 'Eski Odam' && x.summa === 250000)[0]; return q.id in ((n.qatorlar || {}).qarzlar || {}) && n.qatorlar.qarzlar[q.id] === q.updated_at; }), true, 'tuzatilgan qarz sinxron navbatiga tuzatish vaqti bilan tushdi');
  await qarzlarga();
  teng((await arxiv()).includes('250 000 so\'m'), true, 'tuzatilgan qarz arxivda');
  await kishiga('Tez Karta');
  // Hammasi yopilsa: kishi sahifasi ro'yxatga qaytadi (45.4)
  await p.click('#umumiy-tolash'); await p.waitForSelector('#ut-summa');
  await yoz('500000'); await p.click('#ut-tasdiq'); await p.waitForSelector('.qarz-tanlov');
  teng(await p.locator('.odam-qator[data-shaxs="Tez Karta"]').count(), 0, 'hammasi yopildi: ro\'yxatga qaytdi');
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch();
  try { for (const t of ['light', 'dark']) await senariy(brauzer, t); }
  finally { await brauzer.close(); }
  console.log((xatolar ? '✗ ' : '✓ ') + (jami - xatolar) + ' / ' + jami + ' tekshiruv o\'tdi. Rasmlar: ' + RASMLAR);
  process.exit(xatolar ? 1 : 0);
})();
