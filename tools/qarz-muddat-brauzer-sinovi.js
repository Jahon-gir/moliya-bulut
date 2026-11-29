// Qarzlar: "muddatgacha jami" kartasi (TZ-sinxronlash.md 58-band) uchun brauzer sinovi: HAQIQIY ilova, faqat UYDIRMA ma'lumot.
// Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin  node tools/qarz-muddat-brauzer-sinovi.js [rasmlar_papkasi]
// (PLAYWRIGHT_MODULE, ILOVA_MANZIL ixtiyoriy). 360 px, yorug' va qorong'i rejim. Xato bo'lsa chiqish kodi 1.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'qarz-muddat-rasmlar');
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
    const k = document.querySelector('#muddat-karta');
    if (!k) return null;
    return { tugmalar: [...k.querySelectorAll('.muddat-tugma')].map((b) => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')),
      sarlavha: k.querySelector('.muddat-sarlavha').textContent, summa: k.querySelector('.muddat-summa').textContent };
  });
  const iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const OY = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
  const OYT = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const yil = new Date().getFullYear();
  const qisqa = (n) => { const s = iso(n), y = +s.slice(0, 4); return +s.slice(8) + '-' + OY[+s.slice(5, 7) - 1] + (y === yil ? '' : ' ' + y); };
  const toliq = (n) => { const s = iso(n), y = +s.slice(0, 4); return +s.slice(8) + '-' + OYT[+s.slice(5, 7) - 1] + (y === yil ? 'gacha' : ' ' + y + '-yilgacha'); };

  // ---- 0) Olingan qarz yo'q: karta chiqmaydi (berilgan qarz bor bo'lsa ham) ----
  await p.evaluate(async () => {
    await Data.saqlash('hisoblar', { yaratilgan: new Date().toISOString(), nom: 'Karta A', tur: 'karta', belgi: 'karta', rang: '#2F5DDB', oxirgi4: '', boshlangich_qoldiq: 10000000, arxivlangan: false });
  });
  const qarzYoz = (yo, sh, sum, sana, muddat, tolov) => p.evaluate(async (a) => {
    const h = (await Data.hammasi('hisoblar'))[0];
    await Data.saqlash('qarzlar', { yaratilgan: new Date().toISOString(), yonalish: a.yo, shaxs: a.sh, summa: a.sum, hisob_id: h.id, sana: a.sana, vaqt: '10:00', muddat: a.muddat, izoh: '',
      tolovlar: a.tolov ? [{ id: Data.yangiId(), sana: a.sana, vaqt: '11:00', summa: a.tolov, hisob_id: h.id }] : [], yopilgan: false });
  }, { yo, sh, sum, sana: iso(sana), muddat: muddat === null ? '' : iso(muddat), tolov });
  await qarzYoz('berdim', 'Ali', 800000, -5, 3);
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1'));
  await qarzlarga();
  teng(await karta(), null, 'olingan qarz yo\'q: karta yo\'q');

  // ---- uydirma olingan qarzlar ----
  await qarzYoz('oldim', 'Olim', 500000, -30, -3);             // muddati o'tgan
  await qarzYoz('oldim', 'Karim', 1000000, -20, 6, 400000);    // qisman qaytarilgan: qolgan 600 000
  await qarzYoz('oldim', 'Lola', 700000, -10, 6);              // xuddi shu muddat
  await qarzYoz('oldim', 'Nodir', 300000, -8, 16);
  await qarzYoz('oldim', 'Olim', 200000, -2, null);            // muddatsiz
  await qarzYoz('oldim', 'Sanjar', 900000, -15, 2, 900000);    // to'liq qaytarilgan — kirmaydi
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1'));
  await qarzlarga();

  // ---- 1) Joyi va boshlang'ich holat ----
  teng(await p.evaluate(() => { const k = document.querySelector('#muddat-karta'), s = document.querySelector('.sticky-bosh'), t = document.querySelector('.qarz-tanlov'), r = document.querySelector('#qarz-royxat');
    return [k.previousElementSibling === s, !!(k.compareDocumentPosition(t) & 4), !!(k.compareDocumentPosition(r) & 4)]; }), [true, true, true], 'joyi: sarlavhadan keyin, kartalar va ro\'yxatdan oldin');
  teng(await karta(), { tugmalar: [qisqa(-3) + '*', qisqa(6), qisqa(16), 'Hammasi'], sarlavha: toliq(-3) + ' · 1 ta qarz', summa: '500 000 so\'m' }, 'boshlang\'ich: eng yaqin muddat tanlangan');
  // ---- 2) Yig'ma ----
  await p.click('.muddat-tugma:nth-child(2)');
  teng(await karta(), { tugmalar: [qisqa(-3), qisqa(6) + '*', qisqa(16), 'Hammasi'], sarlavha: toliq(6) + ' · 3 ta qarz', summa: '1 800 000 so\'m' }, 'yig\'ma: o\'tgan + qolgan summa + shu kun');
  await p.click('.muddat-tugma:nth-child(3)');
  teng((await karta()).summa, '2 100 000 so\'m', 'uchinchi tugma');
  await p.click('.muddat-tugma[data-sana="hammasi"]');
  teng(await karta(), { tugmalar: [qisqa(-3), qisqa(6), qisqa(16), 'Hammasi*'], sarlavha: 'Hammasi · 5 ta qarz', summa: '2 300 000 so\'m' }, '"Hammasi": muddatsiz ham kiradi');
  // ---- 3) Ko'rinish ----
  const kor = await p.evaluate(() => {
    const k = document.querySelector('#muddat-karta'), cs = getComputedStyle(k), tg = document.querySelectorAll('.muddat-tugma');
    const ich = (b) => getComputedStyle(b.querySelector('.muddat-tugma-ich'));
    const r = k.getBoundingClientRect(), q = k.querySelector('.muddat-tugmalar');
    return { fon: cs.backgroundColor, rang: cs.color, radius: cs.borderTopLeftRadius, tanlangan: [ich(tg[3]).backgroundColor, ich(tg[3]).color], oddiy: [ich(tg[0]).backgroundColor, ich(tg[0]).color],
      bosish: [...tg].every((b) => b.getBoundingClientRect().height >= 44), surilish: getComputedStyle(q).overflowX, summaShrift: parseFloat(getComputedStyle(k.querySelector('.muddat-summa')).fontSize) >= 24,
      sigadi: r.left >= 0 && r.right <= 360 && document.documentElement.scrollWidth <= 360, aria: [k.getAttribute('aria-label'), tg[0].getAttribute('aria-label')] };
  });
  teng([kor.fon, kor.rang, kor.radius, kor.tanlangan, kor.oddiy, kor.bosish, kor.surilish, kor.summaShrift, kor.sigadi, kor.aria[0]],
    ['rgb(83, 74, 183)', 'rgb(255, 255, 255)', '16px', ['rgb(255, 255, 255)', 'rgb(83, 74, 183)'], ['rgba(255, 255, 255, 0.2)', 'rgb(255, 255, 255)'], true, 'auto', true, true, 'Olingan qarzlar: muddatgacha jami'], 'ko\'rinish (' + tema + ')');
  teng(kor.aria[1], toliq(-3), 'tugma aria-label');
  await rasm('1-karta');
  // Gorizontal surilish: ko'p muddat bo'lsa tugmalar qatori suriladi, sahifa emas
  for (let i = 20; i < 30; i++) await qarzYoz('oldim', 'Uydirma ' + i, 10000, -1, i);
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1')); await qarzlarga();
  teng(await p.evaluate(() => { const q = document.querySelector('.muddat-tugmalar'); return [q.scrollWidth > q.clientWidth, document.documentElement.scrollWidth <= 360]; }), [true, true], 'ko\'p tugma: qator suriladi, sahifa surilmaydi');
  await p.evaluate(() => { document.querySelector('.muddat-tugmalar').scrollLeft = 10000; });
  await p.click('.muddat-tugma[data-sana="hammasi"]');
  teng(await p.evaluate(() => document.querySelector('.muddat-tugmalar').scrollLeft > 0), true, 'tanlaganda surilgan joy saqlanadi');
  await rasm('2-kop-tugma');
  await p.evaluate(async () => { for (const q of await Data.hammasi('qarzlar')) if (/^Uydirma/.test(q.shaxs)) await Data.ochirish('qarzlar', q.id); });
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1')); await qarzlarga();

  // ---- 4) Darhol yangilanish ----
  // a) qarz qo'shish (formadan)
  await p.click('.muddat-tugma:nth-child(2)');
  await p.click('#qarz-qoshish'); await p.waitForSelector('#q-shaxs');
  await p.click('[data-yonalish="oldim"]');
  await p.fill('#q-shaxs', 'Yangi Odam'); await p.fill('#q-summa', '50000');
  if (await p.locator('[data-kom="yoq"]').count()) await p.click('[data-kom="yoq"]');
  await p.fill('#q-muddat', iso(1));
  await p.click('form button[type="submit"]'); await p.waitForSelector('#muddat-karta');
  let k = await karta();
  teng([k.tugmalar.length, k.tugmalar.includes(qisqa(1)), k.tugmalar.includes(qisqa(6) + '*'), k.summa], [5, true, true, '1 850 000 so\'m'], 'qo\'shilgandan keyin: yangi tugma, tanlov saqlandi, summa yangilandi');
  // b) qisman qaytarish (to'lov)
  await p.click('[data-tanlov="oldim"]');
  await p.click('.odam-qator[data-shaxs="Yangi Odam"]'); await p.waitForSelector('.xavfli-tugma');
  await p.click('button:has-text("Qaytardim (to")'); await p.waitForSelector('#t-summa');
  await p.fill('#t-summa', '20000'); await p.click('form button[type="submit"]');
  await p.waitForSelector('.xavfli-tugma'); await p.click('.orqaga-tugma, button:has-text("Orqaga")'); await p.waitForSelector('#muddat-karta');
  teng((await karta()).summa, '1 830 000 so\'m', 'qisman qaytarilgandan keyin');
  // c) o'chirish
  await p.click('.odam-qator[data-shaxs="Yangi Odam"]'); await p.waitForSelector('.xavfli-tugma');
  await p.click('.xavfli-tugma'); await p.waitForSelector('#muddat-karta');
  k = await karta();
  teng([k.tugmalar.length, k.tugmalar.includes(qisqa(1)), k.summa], [4, false, '1 800 000 so\'m'], 'o\'chirilgandan keyin');
  // d) sinxron: serverdan yangi qarz keldi (haqiqiy "tortildi" yo'li)
  await qarzYoz('oldim', 'Server Odam', 100000, -1, 6);
  await p.evaluate(() => window.__tortildi(1));
  await p.waitForFunction(() => /1 900 000/.test(document.querySelector('.muddat-summa').textContent));
  teng(await karta(), { tugmalar: [qisqa(-3), qisqa(6) + '*', qisqa(16), 'Hammasi'], sarlavha: toliq(6) + ' · 4 ta qarz', summa: '1 900 000 so\'m' }, 'sinxrondan keyin darhol, tanlov saqlandi');
  // e) boshqa bo'limga o'tib qaytilsa: yana eng yaqin muddat
  await p.click('[data-bolim="bosh"]'); await qarzlarga();
  teng((await karta()).tugmalar[0], qisqa(-3) + '*', 'sahifa qayta ochilganda eng yaqin muddat');
  // f) hamma olingan qarz yopilsa karta yo'qoladi
  await p.evaluate(async () => { for (const q of await Data.hammasi('qarzlar')) if (q.yonalish === 'oldim') await Data.ochirish('qarzlar', q.id); });
  await p.evaluate(() => window.__tortildi(1));
  await p.waitForFunction(() => !document.querySelector('#muddat-karta'));
  teng(await karta(), null, 'olingan qarz qolmasa karta yo\'qoladi');
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch();
  try { for (const t of ['light', 'dark']) await senariy(brauzer, t); }
  finally { await brauzer.close(); }
  console.log((xatolar ? '✗ ' : '✓ ') + (jami - xatolar) + ' / ' + jami + ' tekshiruv o\'tdi. Rasmlar: ' + RASMLAR);
  process.exit(xatolar ? 1 : 0);
})();
