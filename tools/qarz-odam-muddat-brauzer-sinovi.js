// Qarzlar: kishi sahifasidagi "muddatgacha jami" kartasi (TZ-sinxronlash.md 59-band, 59.7) uchun brauzer sinovi: HAQIQIY ilova, faqat UYDIRMA ma'lumot.
// Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin  node tools/qarz-odam-muddat-brauzer-sinovi.js [rasmlar_papkasi]
// (PLAYWRIGHT_MODULE, ILOVA_MANZIL ixtiyoriy). 360 px, yorug' va qorong'i rejim. Xato bo'lsa chiqish kodi 1.
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'qarz-odam-muddat-rasmlar');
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
  const qarzYoz = (yo, sh, sum, sana, muddat, tolov) => p.evaluate(async (a) => {
    const h = (await Data.hammasi('hisoblar'))[0];
    await Data.saqlash('qarzlar', { yaratilgan: new Date().toISOString(), yonalish: a.yo, shaxs: a.sh, summa: a.sum, hisob_id: h.id, sana: a.sana, vaqt: '10:00', muddat: a.muddat, izoh: '',
      tolovlar: a.tolov ? [{ id: Data.yangiId(), sana: a.sana, vaqt: '11:00', summa: a.tolov, hisob_id: h.id }] : [], yopilgan: false });
  }, { yo, sh, sum, sana: iso(sana), muddat: muddat === null ? '' : iso(muddat), tolov });
  // Uydirma kishilar: "Tez Karta" (olingan, 4 ochiq qarz), "Muddatsiz Odam" (olingan, 2 ta muddatsiz), "Ali" (berilgan, 2 ta muddatli)
  await qarzYoz('oldim', 'Tez Karta', 500000, -30, -3);            // muddati o'tgan
  await qarzYoz('oldim', 'Tez Karta', 1000000, -20, 6, 400000);    // qisman: qolgan 600 000
  await qarzYoz('oldim', 'Tez Karta', 700000, -10, 6);
  await qarzYoz('oldim', 'Tez Karta', 200000, -2, null);           // muddatsiz
  await qarzYoz('oldim', 'Tez Karta', 900000, -15, 2, 900000);     // to'liq qaytarilgan
  await qarzYoz('oldim', 'Boshqa Odam', 300000, -8, 1);            // boshqa kishi — kirmaydi
  await qarzYoz('oldim', 'Boshqa Odam', 300000, -8, 2);
  await qarzYoz('oldim', 'Muddatsiz Odam', 100000, -5, null);
  await qarzYoz('oldim', 'Muddatsiz Odam', 100000, -4, null);
  await qarzYoz('berdim', 'Ali', 800000, -5, 3);
  await qarzYoz('berdim', 'Ali', 100000, -5, 4);
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1'));
  await qarzlarga();
  const umumiyOldin = await p.evaluate(() => document.querySelector('#muddat-karta').outerHTML.replace(/ data-toli="[^"]*"| style="[^"]*"/g, ''));
  const kishiga = async (ism) => { await p.click('[data-tanlov="oldim"]'); await p.click('.odam-qator[data-shaxs="' + ism + '"]'); await p.waitForSelector('.odam-ekran-bosh'); };

  // ---- 1) Joyi va boshlang'ich holat ----
  await kishiga('Tez Karta');
  teng(await p.evaluate(() => { const k = document.querySelector('#odam-muddat-karta'), j = document.querySelector('.odam-jami'), r = document.querySelector('.odam-qarzlar');
    return [k.previousElementSibling === j, !!(k.compareDocumentPosition(r) & 4), !document.querySelector('#muddat-karta')]; }), [true, true, true], 'joyi: "Jami qolgan" ostida, ro\'yxatdan oldin; umumiy karta bu yerda yo\'q');
  teng(await karta(), { tugmalar: [qisqa(-3) + '*', qisqa(6), 'Jami'], sarlavha: toliq(-3) + ' · 1 ta qarz', summa: '500 000 so\'m' }, 'boshlang\'ich: eng yaqin muddat, oxirida "Jami"');
  await p.click('#odam-muddat-karta .muddat-tugma:nth-child(2)');
  teng(await karta(), { tugmalar: [qisqa(-3), qisqa(6) + '*', 'Jami'], sarlavha: toliq(6) + ' · 2 ta qarz', summa: '1 300 000 so\'m' }, 'alohida: faqat shu kun (qisman qaytarilganda qolgan summa), o\'tgan qo\'shilmaydi');
  await p.click('#odam-muddat-karta .muddat-tugma[data-sana="hammasi"]');
  teng(await karta(), { tugmalar: [qisqa(-3), qisqa(6), 'Jami*'], sarlavha: 'Jami · 3 ta qarz', summa: '1 800 000 so\'m' }, '"Jami": hamma muddatli qarzlar, muddatsiz kirmaydi');
  const kor = await p.evaluate(() => {
    const k = document.querySelector('#odam-muddat-karta'), cs = getComputedStyle(k), tg = k.querySelectorAll('.muddat-tugma'), ich = (b) => getComputedStyle(b.querySelector('.muddat-tugma-ich'));
    return [cs.backgroundColor, cs.color, cs.borderTopLeftRadius, [ich(tg[2]).backgroundColor, ich(tg[2]).color], [ich(tg[0]).backgroundColor, ich(tg[0]).color], [...tg].every((b) => b.getBoundingClientRect().height >= 44),
      getComputedStyle(k.querySelector('.muddat-tugmalar')).overflowX, document.documentElement.scrollWidth <= 360, k.getAttribute('aria-label')];
  });
  teng(kor, ['rgb(83, 74, 183)', 'rgb(255, 255, 255)', '16px', ['rgb(255, 255, 255)', 'rgb(83, 74, 183)'], ['rgba(255, 255, 255, 0.2)', 'rgb(255, 255, 255)'], true, 'auto', true, 'Shu kishidan olingan qarzlar: muddatlar bo\'yicha'], 'ko\'rinish (' + tema + ')');
  await rasm('1-kishi');

  // ---- 2) Darhol yangilanish (tanlov saqlanadi) ----
  // a) qarz qo'shish ("Yangi qarz" formasi)
  await p.click('#odam-yangi-qarz'); await p.waitForSelector('#q-shaxs');
  await p.fill('#q-summa', '50000');
  if (await p.locator('[data-kom="yoq"]').count()) await p.click('[data-kom="yoq"]');
  await p.fill('#q-muddat', iso(1));
  await p.click('form button[type="submit"]');
  await p.waitForSelector('#odam-muddat-karta');
  if (!(await p.locator('.odam-ekran-bosh').count())) await kishiga('Tez Karta');
  let k = await karta();
  teng([k.tugmalar.length, k.tugmalar.includes(qisqa(1)), k.summa], [4, true, '1 850 000 so\'m'], 'qo\'shilgandan keyin: yangi tugma, summa yangilandi');
  teng(k.tugmalar.includes('Jami*'), true, 'tanlov saqlandi');
  // b) qisman qaytarish
  await p.click('.odam-qarz:has-text("50 000")'); await p.waitForSelector('.xavfli-tugma');
  await p.click('button:has-text("Qaytardim (to")'); await p.waitForSelector('#t-summa');
  await p.fill('#t-summa', '20000'); await p.click('form button[type="submit"]');
  await p.waitForSelector('.xavfli-tugma'); await p.click('.orqaga-tugma'); await p.waitForSelector('#odam-muddat-karta');
  teng((await karta()).summa, '1 830 000 so\'m', 'qisman qaytarilgandan keyin');
  // c) o'chirish
  await p.click('.odam-qarz:has-text("30 000")'); await p.waitForSelector('.xavfli-tugma');
  await p.click('.xavfli-tugma'); await p.waitForSelector('#odam-muddat-karta');
  k = await karta();
  teng([k.tugmalar.length, k.summa], [3, '1 800 000 so\'m'], 'o\'chirilgandan keyin');
  // d) sinxron (haqiqiy "tortildi" yo'li)
  await qarzYoz('oldim', 'Tez Karta', 100000, -1, 6);
  await p.evaluate(() => window.__tortildi(1));
  await p.waitForFunction(() => /1 900 000/.test(document.querySelector('#odam-muddat-karta .muddat-summa').textContent));
  teng(await karta(), { tugmalar: [qisqa(-3), qisqa(6), 'Jami*'], sarlavha: 'Jami · 4 ta qarz', summa: '1 900 000 so\'m' }, 'sinxrondan keyin darhol, tanlov saqlandi');
  await p.click('#odam-muddat-karta .muddat-tugma:nth-child(2)');
  teng(await karta(), { tugmalar: [qisqa(-3), qisqa(6) + '*', 'Jami'], sarlavha: toliq(6) + ' · 3 ta qarz', summa: '1 400 000 so\'m' }, 'sinxrondan keyin: sana tugmasi alohida');
  // e) orqaga va qayta ochilsa: yana eng yaqin muddat
  await p.click('.orqaga-tugma'); await p.waitForSelector('#muddat-karta');
  await kishiga('Tez Karta');
  teng((await karta()).tugmalar[0], qisqa(-3) + '*', 'kishi sahifasi qayta ochilganda eng yaqin muddat');
  await p.click('.orqaga-tugma'); await p.waitForSelector('#muddat-karta');

  // ---- 3) Karta chiqmaydigan holatlar ----
  await kishiga('Muddatsiz Odam');
  teng(await karta(), null, 'faqat muddatsiz qarzlar: karta yo\'q');
  await p.click('.orqaga-tugma'); await p.waitForSelector('#muddat-karta');
  await p.click('[data-tanlov="berdim"]'); await p.click('.odam-qator[data-shaxs="Ali"]'); await p.waitForSelector('.odam-ekran-bosh');
  teng(await karta(), null, 'berilgan qarzlar kishisi: karta yo\'q');
  await p.click('.orqaga-tugma'); await p.waitForSelector('#muddat-karta');
  // Tez Karta: muddatli qarzlar yopilsa (faqat muddatsiz va boshqa qarzlar qolsa) karta yo'qoladi
  await kishiga('Tez Karta');
  await p.evaluate(async () => { for (const q of await Data.hammasi('qarzlar')) if (q.shaxs === 'Tez Karta' && q.muddat) await Data.ochirish('qarzlar', q.id); await Data.saqlash('qarzlar', Object.assign({}, (await Data.hammasi('qarzlar')).find((x) => x.shaxs === 'Boshqa Odam'), { id: Data.yangiId(), shaxs: 'Tez Karta', muddat: '' })); });
  await p.evaluate(() => window.__tortildi(1));
  await p.waitForFunction(() => !document.querySelector('#odam-muddat-karta'));
  teng([await karta(), await p.locator('.odam-ekran-bosh').count()], [null, 1], 'muddatli qarz qolmasa karta yo\'qoladi, sahifa qoladi');

  // ---- 4) Umumiy Qarzlar sahifasidagi karta o'zgarmagan (58-band) ----
  await p.click('.orqaga-tugma'); await p.waitForSelector('#muddat-karta');
  teng(await p.evaluate(() => [...document.querySelectorAll('#muddat-karta .muddat-tugma')].pop().textContent), 'Hammasi', 'umumiy kartada "Hammasi" bor');
  teng(umumiyOldin.includes('muddat-tugma'), true, 'umumiy karta chizilgan edi');
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch();
  try { for (const t of ['light', 'dark']) await senariy(brauzer, t); }
  finally { await brauzer.close(); }
  console.log((xatolar ? '✗ ' : '✓ ') + (jami - xatolar) + ' / ' + jami + ' tekshiruv o\'tdi. Rasmlar: ' + RASMLAR);
  process.exit(xatolar ? 1 : 0);
})();
