// Umumiy to'lov: sana tanlash, Tarixda guruh va sanani o'zgartirish (TZ-sinxronlash.md 63-band) uchun brauzer sinovi: HAQIQIY ilova, faqat UYDIRMA ma'lumot.
// Faqat ishlab chiqish vaqtida; ilovaning o'zi uni ishlatmaydi.
// Ishga tushirish: avval  python3 -m http.server 8000  (repozitoriy papkasida), keyin  node tools/umumiy-guruh-brauzer-sinovi.js [rasmlar_papkasi]
// (PLAYWRIGHT_MODULE, ILOVA_MANZIL ixtiyoriy). 360 px, yorug' va qorong'i rejim. Xato bo'lsa chiqish kodi 1.
// Eslatma: sinov oyning 8-kunidan oldin ishga tushirilsa, sana tanlash qadamlari o'tkazib yuboriladi (tanlanadigan kun shu oy ichida bo'lishi kerak).
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const MANZIL = process.env.ILOVA_MANZIL || 'http://localhost:8000/index.html';
const RASMLAR = process.argv[2] || path.join(os.tmpdir(), 'umumiy-guruh-rasmlar');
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
  const dmy = (s) => s.slice(8) + '.' + s.slice(5, 7) + '.' + s.slice(0, 4);
  const OYQ = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
  const bugun = iso(0), qisqa = (s) => +s.slice(8) + '-' + OYQ[+s.slice(5, 7) - 1] + (s.slice(0, 4) === bugun.slice(0, 4) ? '' : ' ' + s.slice(0, 4));
  const kunBor = +bugun.slice(8) >= 8;   // kecha va 7 kun oldin shu oyda

  await p.evaluate(async () => {
    const y = new Date().toISOString();
    await Data.saqlash('hisoblar', { yaratilgan: y, nom: 'Humo', tur: 'karta', belgi: 'karta', rang: '#2F5DDB', oxirgi4: '', boshlangich_qoldiq: 10000000, arxivlangan: false });
    // sinxron yoqilgan holatni taqlid qilamiz: navbat faqat shunda yoziladi (serverga ulanmaydi)
    const s = (await Data.hammasi('sozlamalar')).find((x) => x.kalit === 'sinxron') || { kalit: 'sinxron' };
    await Data.saqlash('sozlamalar', Object.assign({}, s, { navbat: true }));
  });
  for (const [sum, kun, muddat] of [[1200000, -58, ''], [500000, -50, iso(-6)], [300000, -40, ''], [200000, -30, ''], [100000, -20, '']]) {
    await p.evaluate(async (a) => {
      const h = (await Data.hammasi('hisoblar')).find((x) => x.nom === 'Humo');
      await Data.saqlash('qarzlar', { yaratilgan: new Date().toISOString(), yonalish: 'oldim', shaxs: 'Tez Karta', summa: a.sum, hisob_id: h.id, sana: a.sana, vaqt: '10:00', muddat: a.muddat, izoh: '', tolovlar: [], yopilgan: false });
    }, { sum, sana: iso(kun), muddat });
  }
  await p.reload(); await p.waitForFunction(() => document.querySelector('#ekran h1'));
  await p.click('[data-bolim="qarzlar"]'); await p.waitForSelector('.qarz-tanlov'); await p.click('[data-tanlov="oldim"]');
  await p.click('.odam-qator[data-shaxs="Tez Karta"]'); await p.waitForSelector('#umumiy-tolash'); await p.click('#umumiy-tolash'); await p.waitForSelector('#ut-sana');

  // ======== A) Sana va vaqt maydonlari ========
  const sv = await p.evaluate(() => {
    const s = document.querySelector('#ut-sana'), v = document.querySelector('#ut-vaqt'), a = s.getBoundingClientRect(), b = v.getBoundingClientRect(), su = document.querySelector('#ut-summa').getBoundingClientRect();
    return { sana: s.querySelector('.umumiy-sv-matn').textContent, vaqt: v.querySelector('.umumiy-sv-matn').textContent, nomlar: [s.querySelector('.umumiy-sv-nom').textContent, v.querySelector('.umumiy-sv-nom').textContent],
      ustun: Math.abs(a.top - b.top) < 1 && b.left > a.right - 1, ostida: a.top > su.bottom, svg: !!s.querySelector('svg') && !!v.querySelector('svg'), fon: getComputedStyle(s).backgroundColor, rang: getComputedStyle(s).color,
      balandlik: Math.min(a.height, b.height), hozir: Calc.hozir().vaqt, kenglik: document.documentElement.scrollWidth };
  });
  teng([sv.sana, sv.nomlar, sv.ustun, sv.ostida, sv.svg, sv.fon, sv.rang, sv.balandlik >= 44, sv.kenglik <= 360], [dmy(bugun), ['Sana', 'Vaqt'], true, true, true, 'rgba(255, 255, 255, 0.16)', 'rgb(255, 255, 255)', true, true], 'ikki ustun, summa ostida, belgilar, yarim shaffof oq fon');
  teng(Math.abs((+sv.vaqt.slice(0, 2) * 60 + +sv.vaqt.slice(3)) - (+sv.hozir.slice(0, 2) * 60 + +sv.hozir.slice(3))) <= 1, true, 'boshida hozirgi vaqt');
  await p.fill('#ut-summa', '2 250 000');
  await rasm('1-umumiy-tolov');
  let tanlanganSana = bugun, tanlanganVaqt = null;
  const tanla = async (kun, soat, daqiqa) => {
    await p.waitForSelector('.g-oyna');
    if (kun) { await p.click('.g-ustun[data-ustun="kun"] .g-element[data-q="' + kun + '"]'); await p.waitForTimeout(400); }
    await p.click('.g-ustun[data-ustun="soat"] .g-element[data-q="' + soat + '"]'); await p.waitForTimeout(400);
    await p.click('.g-ustun[data-ustun="daqiqa"] .g-element[data-q="' + daqiqa + '"]'); await p.waitForTimeout(400);
    await p.click('.g-tugmalar .asosiy-tugma'); await p.waitForSelector('.g-oyna', { state: 'detached' });
  };
  if (kunBor) {
    await p.click('#ut-sana');
    await p.waitForSelector('.g-oyna');
    teng(await p.evaluate((k) => { const e = document.querySelector('.g-ustun[data-ustun="kun"] .g-element[data-q="' + k + '"]'); return e ? e.getAttribute('aria-disabled') : 'yo\'q'; }, String(+iso(1).slice(8))), iso(1).slice(0, 7) === bugun.slice(0, 7) ? 'true' : 'yo\'q', 'ertangi kun tanlanmaydi (kulrang)');
    await tanla(+iso(-1).slice(8), 14, 30);
    tanlanganSana = iso(-1); tanlanganVaqt = '14:30';
    teng([await p.textContent('#ut-sana .umumiy-sv-matn'), await p.textContent('#ut-vaqt .umumiy-sv-matn')], [dmy(tanlanganSana), '14:30'], 'tanlangan sana va vaqt ko\'rinadi');
  }
  await p.selectOption('#ut-hisob', { label: 'Humo' });
  await p.click('#ut-tasdiq'); await p.waitForSelector('.toast');
  const db = await p.evaluate(async () => (await Data.hammasiniOqish()).qarzlar.flatMap((q) => q.tolovlar.filter((t) => !t.deleted).map((t) => [q.summa, t.summa, t.sana, t.vaqt, t.guruh_id === undefined])));
  teng(db.length, 5, '5 ta bo\'lak yozildi');
  teng(db.every((x) => x[2] === tanlanganSana && (!tanlanganVaqt || x[3] === tanlanganVaqt) && x[3] === db[0][3]), true, 'barcha bo\'laklar aynan shu sana va vaqt bilan');
  teng(db.every((x) => x[4]), true, 'yangi maydon yo\'q');
  const vaqt0 = db[0][3];

  // ======== C) Tarix: bitta qator ========
  await p.click('[data-bolim="tarix"]'); await p.waitForSelector('.oy-yorliq');
  await p.click('.oy-yorliq[data-oy="' + tanlanganSana.slice(0, 7) + '"]').catch(() => {});
  const tq = await p.evaluate(() => {
    const r = document.querySelector('.umumiy-satr');
    if (!r) return null;
    return { soni: document.querySelectorAll('.umumiy-satr').length, nom: r.querySelector('.yozuv-nom').textContent, izoh: r.querySelector('.yozuv-izoh').textContent, summa: r.querySelector('.yozuv-summa').textContent,
      chevron: !!r.querySelector('.umumiy-satr-ong svg'), belgi: getComputedStyle(r.querySelector('.umumiy-belgi')).backgroundColor, tolovlar: document.querySelectorAll('.qarz-satr[data-turi="tolov"]').length,
      topildi: (document.body.innerText.match(/(\d+) ta yozuv topildi/) || [])[1], kenglik: document.documentElement.scrollWidth };
  });
  teng(tq && [tq.soni, tq.nom, tq.izoh, tq.summa, tq.chevron, tq.belgi, tq.tolovlar], [1, 'Umumiy to\'lov · Tez Karta', '5 ta qarz · Humo · ' + vaqt0, '−2 250 000 so\'m', true, 'rgb(83, 74, 183)', 0], 'Tarixda bitta qator (binafsha belgi, ">"), bo\'laklar alohida yo\'q');
  teng(tq && tq.kenglik <= 360, true, 'Tarix: gorizontal surilish yo\'q');
  await rasm('2-tarix');

  // ======== C) Guruh oynasi ========
  await p.click('.umumiy-satr'); await p.waitForSelector('.umumiy-guruh-karta');
  const go = async () => p.evaluate(() => ({
    h1: document.querySelector('#ekran h1').textContent, nom: document.querySelector('.umumiy-guruh-karta .umumiy-sarlavha').textContent,
    summa: document.querySelector('.umumiy-guruh-summa').textContent, sana: document.querySelector('.umumiy-guruh-sana').textContent,
    korinadi: [...document.querySelectorAll('.umumiy-bolak')].filter((x) => x.offsetParent).map((x) => x.innerText.replace(/\s+/g, ' ').trim()),
    yana: (document.querySelector('.umumiy-yana') || {}).textContent || null, tugma: (document.querySelector('#umumiy-sana-ozgartir') || {}).textContent }));
  let g = await go();
  teng([g.h1, g.nom, g.summa, g.sana, g.yana, g.tugma], ['Umumiy to\'lov', 'Tez Karta', '2 250 000 so\'m', dmy(tanlanganSana) + ' · ' + vaqt0 + ' · Humo', '+ yana 2 ta', 'Sana va vaqtni o\'zgartirish'], 'binafsha karta va tugma');
  teng(g.korinadi, ['Olingan ' + qisqa(iso(-58)) + ' · yopildi 1 200 000', 'Olingan ' + qisqa(iso(-50)) + ' · yopildi 500 000', 'Olingan ' + qisqa(iso(-40)) + ' · yopildi 300 000'], '3 ta bo\'lak ko\'rinadi');
  await p.click('.umumiy-yana');
  g = await go();
  teng(g.korinadi.slice(3), ['Olingan ' + qisqa(iso(-30)) + ' · yopildi 200 000', 'Olingan ' + qisqa(iso(-20)) + ' · qisman 50 000'], '"+ yana" ochildi: qisman bo\'lak');
  await rasm('3-guruh');

  // ======== C) Sanani o'zgartirish ========
  if (kunBor) {
    // arxiv: oldin — kecha yopilgan, muddat 6 kun oldin edi: "5 kun kechikdi"
    await p.click('#umumiy-sana-ozgartir'); await p.waitForSelector('.g-oyna');
    teng(await p.evaluate((k) => { const e = document.querySelector('.g-ustun[data-ustun="kun"] .g-element[data-q="' + k + '"]'); return e ? e.getAttribute('aria-disabled') : 'yo\'q'; }, String(+iso(1).slice(8))), iso(1).slice(0, 7) === bugun.slice(0, 7) ? 'true' : 'yo\'q', 'o\'zgartirishda ham kelajak tanlanmaydi');
    await tanla(+iso(-7).slice(8), 10, 15);
    await p.waitForSelector('.toast');
    g = await go();
    teng(g.sana, dmy(iso(-7)) + ' · 10:15 · Humo', 'karta yangilandi');
    const db2 = await p.evaluate(async () => (await Data.hammasiniOqish()).qarzlar.flatMap((q) => q.tolovlar.filter((t) => !t.deleted).map((t) => [t.summa, t.sana, t.vaqt, t.hisob_id])));
    teng([db2.length, db2.every((x) => x[1] === db2[0][1] && x[2] === '10:15'), db2.map((x) => x[0]).sort((a, b) => a - b), db2.every((x) => x[3] === db2[0][3])], [5, true, [50000, 200000, 300000, 500000, 1200000], true], 'BARCHA bo\'laklar sanasi birga o\'zgardi; summa va hisob o\'zgarmadi');
    teng(db2[0][1], iso(-7), 'yangi sana');
    const navbat = await p.evaluate(async () => Object.keys((await Data.navbatniOl()).qatorlar.qarzlar || {}).length);
    teng(navbat, 5, 'sinxron navbatida 5 qarz');
    // Tarix: yangi kunda, eski kunda yo'q
    await p.click('[data-bolim="tarix"]'); await p.waitForSelector('.oy-yorliq');
    teng(await p.evaluate(() => [...document.querySelectorAll('.umumiy-satr .yozuv-izoh')].map((x) => x.textContent)), ['5 ta qarz · Humo · 10:15'], 'Tarix yangilandi');
    // Arxiv: yopilgan kun va muddat belgisi
    await p.click('[data-bolim="qarzlar"]'); await p.waitForSelector('.qarz-tanlov'); await p.click('.arxiv-tugma'); await p.waitForSelector('.arxiv-karta');
    const ar = await p.evaluate(() => ({ kunlar: [...document.querySelectorAll('.arxiv-kun-nom')].map((x) => x.textContent), belgilar: [...document.querySelectorAll('.arxiv-belgi')].map((x) => x.textContent).sort() }));
    teng(ar.kunlar.length === 1 && ar.kunlar[0].startsWith(+iso(-7).slice(8) + '-'), true, 'arxiv: yopilgan kun yangilandi');
    teng(ar.belgilar.includes('muddatida') && !ar.belgilar.some((x) => /kechikdi/.test(x)), true, 'arxiv: endi "muddatida"');
  } else console.log('  (oyning boshi: sana tanlash qadamlari o\'tkazib yuborildi)');
  await kontekst.close();
}

(async () => {
  const brauzer = await chromium.launch();
  try { await senariy(brauzer, 'light'); await senariy(brauzer, 'dark'); } finally { await brauzer.close(); }
  console.log((xatolar ? 'XATO: ' + xatolar : 'Hammasi o\'tdi') + ' (' + jami + ' tekshiruv). Rasmlar: ' + RASMLAR);
  process.exit(xatolar ? 1 : 0);
})();
