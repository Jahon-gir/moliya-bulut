// Hisob-kitoblar. Bu faylda ekran bilan ishlaydigan kod bo'lmaydi.
// Summa va sana yordamchilari, kiritilgan ma'lumotni tekshirish, hisob qoldig'i, yozuvlarni kunlar bo'yicha guruhlash.
(function (global) {
  'use strict';

  // 1250000 -> "1 250 000 so'm" (butun son, mingliklar oddiy bo'sh joy bilan)
  function sumFormat(n) {
    var manfiy = n < 0;
    var s = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (manfiy ? '−' : '') + s + ' so\'m';
  }

  // "2026-10-03" -> "03.10.2026"
  function sanaKorsat(iso) {
    var q = String(iso).split('-');
    return q[2] + '.' + q[1] + '.' + q[0];
  }

  // Qurilmaning mahalliy sanasi "YYYY-MM-DD" ko'rinishida
  function bugun(d) {
    d = d || new Date();
    var oy = ('0' + (d.getMonth() + 1)).slice(-2);
    var kun = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + oy + '-' + kun;
  }

  // ---- Yozuv vaqti (soat:daqiqa, qurilmaning mahalliy vaqti) ----
  function vaqtFormatiTogrimi(v) {
    return typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  }

  // Hozirgi mahalliy sana va soat, daqiqa aniqligida: { sana: "YYYY-MM-DD", vaqt: "HH:MM" }
  function hozir(d) {
    d = d || new Date();
    return { sana: bugun(d), vaqt: ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) };
  }

  // Yozuvning soati; yozuvda yo'q yoki noto'g'ri bo'lsa "00:00"
  function yozuvVaqti(y) {
    return vaqtFormatiTogrimi(y && y.vaqt) ? y.vaqt : '00:00';
  }

  // Sana va soat hozirgi vaqtdan keyinmi (daqiqa aniqligida: hozir 21:00 bo'lsa, 21:00 mumkin, 21:01 mumkin emas)
  function kelajakmi(sana, vaqt, h) {
    h = h || hozir();
    return sana > h.sana || (sana === h.sana && vaqt > h.vaqt);
  }

  // Yozuvning sanasi va soatini tekshiradi. h — hozirgi vaqt (hozir()), har safar yangidan olinadi.
  // Natija: { xato: "xabar" } yoki {}
  function vaqtTekshir(sana, vaqt, h) {
    if (!sana) return { xato: 'Sanani kiriting' };
    if (!vaqt) return { xato: 'Soatni kiriting' };
    if (!vaqtFormatiTogrimi(vaqt)) return { xato: 'Soatni SS:DD ko\'rinishida kiriting' };
    if (kelajakmi(sana, vaqt, h)) return { xato: 'Yozuv vaqti hozirgi vaqtdan keyin bo\'lishi mumkin emas' };
    return {};
  }

  // Sxema 1 -> 2: yozuvga `vaqt` qo'shadi, boshqa hech narsaga tegmaydi.
  // Yaratilgan sanasi (mahalliy vaqtda) yozuv sanasi bilan bir xil bo'lsa, yaratilgan soati olinadi, aks holda "00:00".
  // Yozuvda to'g'ri `vaqt` allaqachon bo'lsa, o'sha obyektning o'zi qaytadi (ikkinchi marta ishlasa ham buzilmaydi).
  function yozuvniYangilash(y) {
    if (vaqtFormatiTogrimi(y.vaqt)) return y;
    var vaqt = '00:00';
    var d = new Date(y.yaratilgan);
    if (y.yaratilgan && !isNaN(d.getTime())) {
      var h = hozir(d);
      if (h.sana === y.sana) vaqt = h.vaqt;
    }
    var yangi = {};
    Object.keys(y).forEach(function (k) { yangi[k] = y[k]; });
    yangi.vaqt = vaqt;
    return yangi;
  }

  // ---- Yozuv qo'shish qadamlari (wizard): holat obyekti o'zgartirilmaydi, har safar yangi nusxa qaytadi ----
  var QADAMLAR = {
    xarajat: ['summa', 'kategoriya', 'hisob', 'vaqt', 'izoh'],
    daromad: ['summa', 'kategoriya', 'hisob', 'vaqt', 'izoh'],
    otkazma: ['summa', 'qayerdan', 'qayerga', 'vaqt', 'izoh']   // kategoriya va hisob o'rniga "Qayerdan" va "Qayerga"
  };

  // Tur bo'yicha qadamlar tartibi (har doim 5 ta)
  function qadamlar(tur) { return QADAMLAR[tur] || QADAMLAR.xarajat; }

  function nusxa(h, ozgarish) {
    var r = {};
    Object.keys(h).forEach(function (k) { r[k] = h[k]; });
    Object.keys(ozgarish || {}).forEach(function (k) { r[k] = ozgarish[k]; });
    return r;
  }

  // Yangi wizard holati. hisob — oxirgi ishlatilgan hisob (oldindan tanlangan), qabul — o'tkazmada "Qayerga"
  function wizardBoshlash(hisob, qabul) {
    return { qadam: 0, tur: 'xarajat', summa: '', kategoriya: null, hisob: hisob || '', qabul: qabul || '',
      vaqt: null, izoh: '', xato: null };   // vaqt null = "Hozir"
  }
  // Keyingi qadam (oxirgisidan keyin o'zgarmaydi). Kiritilgan qiymatlar saqlanadi.
  function wizardKeyingi(h) { return nusxa(h, { qadam: Math.min(h.qadam + 1, 4), xato: null }); }
  // Oldingi qadam; birinchi qadamda null (shakl yopiladi va tozalanadi). Kiritilgan qiymatlar saqlanadi.
  function wizardOrqaga(h) { return h.qadam === 0 ? null : nusxa(h, { qadam: h.qadam - 1, xato: null }); }
  // Turni almashtirish: kategoriya tozalanadi (turga qarab ro'yxat almashadi), o'tkazmada "Qayerga" "Qayerdan" dan farq qiladi
  function wizardTurAlmashtir(h, tur, faolIdlar) {
    if (h.tur === tur) return h;
    var o = { tur: tur, kategoriya: null, xato: null };
    if (tur === 'otkazma' && (!h.qabul || h.qabul === h.hisob)) {
      o.qabul = (faolIdlar || []).filter(function (id) { return id !== h.hisob; })[0] || '';
    }
    return nusxa(h, o);
  }

  // Wizard holatidan yozuv yasaydi (to'liq yoki tezkor saqlash uchun). Hali kirilmagan qadamlar standart qiymat oladi:
  // hisob — oldindan tanlangan (oxirgi ishlatilgani), sana va vaqt — hozirgi (`vaqt` null bo'lsa), izoh — bo'sh.
  // Tekshiruvlar avvalgidek: summa, kategoriya, hisob, o'tkazmada ikki hisob va yozuv vaqti (hozirgi vaqt hozirgi
  // bilan solishtiriladi, ya'ni g'ildirakdan keyingi ikkinchi himoya). Natija: { yozuv } yoki { xato, qadam }.
  function yozuvniTayyorlash(h, hozirgi) {
    var t = summaTekshir(h.summa);
    if (t.xato) return { xato: t.xato, qadam: 'summa' };
    var otkazma = h.tur === 'otkazma';
    if (!otkazma && !h.kategoriya) return { xato: 'Kategoriyani tanlang', qadam: 'kategoriya' };
    if (!h.hisob) return { xato: 'Hisobni tanlang', qadam: otkazma ? 'qayerdan' : 'hisob' };
    if (otkazma) {
      var ox = otkazmaTekshir(h.hisob, h.qabul);
      if (ox) return { xato: ox, qadam: 'qayerga' };
    }
    var v = h.vaqt || { sana: hozirgi.sana, vaqt: hozirgi.vaqt };
    var vt = vaqtTekshir(v.sana, v.vaqt, hozirgi);
    if (vt.xato) return { xato: vt.xato, qadam: 'vaqt' };
    var y = { tur: h.tur, summa: t.summa, sana: v.sana, vaqt: v.vaqt, hisob_id: h.hisob,
      kategoriya_id: otkazma ? null : h.kategoriya, izoh: izohTozala(h.izoh, Infinity) };
    if (otkazma) y.qabul_hisob_id = h.qabul;
    return { yozuv: y };
  }

  // Shu turdagi oxirgi ishlatilgan (faol) kategoriya. Hisobdagi kabi tartib: yangi yozuv birinchi.
  function oxirgiKategoriyaId(yozuvlar, tur, faolIdlar) {
    var royxat = yozuvlar.filter(function (y) { return y.tur === tur && y.kategoriya_id && !y.bog_id && !y.qarz_bog_id; }).sort(yangiTartib);   // bog'langan (o'tkazma komissiyasi) yozuvlar "oxirgi kategoriya" bo'lmaydi
    for (var i = 0; i < royxat.length; i++) {
      if (faolIdlar.indexOf(royxat[i].kategoriya_id) !== -1) return royxat[i].kategoriya_id;
    }
    return undefined;
  }

  // Rang ustidagi matn rangi: qora yoki oq, qaysi biri bilan kontrast kattaroq bo'lsa (WCAG).
  // Tayyor kategoriya ranglarida qora matn kamida 5.7:1 kontrast beradi
  function matnRangi(hex) {
    function nur(r, g, b) {
      return [r, g, b].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
        .reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
    }
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex));
    if (!m) return '#000000';
    var L = nur(parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16));
    // qora matn bilan kontrast (L+0.05)/0.05, oq matn bilan 1.05/(L+0.05)
    return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? '#000000' : '#ffffff';
  }

  // ---- Sana va vaqt g'ildiragi: qaysi qiymatlar tanlanadi, qaysilari kulrang (kelajak) ----
  var GLIDIRAK_BOSHI = 2000;   // g'ildirakdagi eng erta yil

  function oyKunlari(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  // "2026-10-03", "21:00" -> { y: 2026, m: 10, d: 3, H: 21, M: 0 }
  function vaqtdanTanlov(sana, vaqt) {
    var p = sanaQismlari(sana), q = String(vaqt || '00:00').split(':');
    return { y: p.y, m: p.m, d: p.d, H: parseInt(q[0], 10) || 0, M: parseInt(q[1], 10) || 0 };
  }
  // { y, m, d, H, M } -> { sana: "YYYY-MM-DD", vaqt: "HH:MM" }
  function tanlovdanVaqt(t) {
    return { sana: t.y + '-' + ikki(t.m) + '-' + ikki(t.d), vaqt: ikki(t.H) + ':' + ikki(t.M) };
  }

  // Har ustun uchun eng katta ruxsat etilgan qiymat (boshqa ustunlardagi tanlovga qarab). hozirgi — hozir() natijasi.
  function glidirakChegarasi(t, hozirgi) {
    var n = vaqtdanTanlov(hozirgi.sana, hozirgi.vaqt);
    var buOy = t.y === n.y && t.m === n.m, bugun = buOy && t.d === n.d;
    return {
      yil: n.y,
      oy: t.y >= n.y ? n.m : 12,
      kun: Math.min(oyKunlari(t.y, t.m), buOy ? n.d : 31),
      soat: bugun ? n.H : 23,
      daqiqa: bugun && t.H === n.H ? n.M : 59
    };
  }

  // Tanlovni ruxsat etilgan eng yaqin qiymatga keltiradi: kelajak qiymatlar hozirgi vaqtga qaytariladi,
  // oyning kunlari soniga (28/29/30/31) moslanadi. Takror chaqirilsa o'zgarmaydi.
  // past (ixtiyoriy) — eng erta ruxsat etilgan sana "YYYY-MM-DD" (faqat sana tanlagichi uchun: erkin davrning tugash sanasi)
  function glidirakTuzat(t, hozirgi, past) {
    var n = vaqtdanTanlov(hozirgi.sana, hozirgi.vaqt);
    var r = { y: Math.max(GLIDIRAK_BOSHI, Math.min(t.y, n.y)) };
    r.m = Math.max(1, Math.min(t.m, r.y === n.y ? n.m : 12));
    r.d = Math.max(1, Math.min(t.d, glidirakChegarasi({ y: r.y, m: r.m, d: 1 }, hozirgi).kun));
    var bugun = r.y === n.y && r.m === n.m && r.d === n.d;
    r.H = Math.max(0, Math.min(t.H, bugun ? n.H : 23));
    r.M = Math.max(0, Math.min(t.M, bugun && r.H === n.H ? n.M : 59));
    if (past) {
      var q = sanaQismlari(past);
      if (r.y < q.y) r.y = q.y;
      if (r.y === q.y && r.m < q.m) r.m = q.m;
      if (r.y === q.y && r.m === q.m && r.d < q.d) r.d = q.d;
    }
    return r;
  }

  // Ustun qiymatlari ro'yxati: [{ qiymat, ochiq }], ochiq=false — kulrang, tanlanmaydi.
  // ustun: 'yil' | 'oy' | 'kun' | 'soat' | 'daqiqa'
  function glidirakQiymatlari(ustun, t, hozirgi, past) {
    var n = vaqtdanTanlov(hozirgi.sana, hozirgi.vaqt), ch = glidirakChegarasi(t, hozirgi), r = [], i;
    var boshi = { yil: GLIDIRAK_BOSHI, oy: 1, kun: 1, soat: 0, daqiqa: 0 }[ustun];
    var oxiri = { yil: n.y, oy: 12, kun: oyKunlari(t.y, t.m), soat: 23, daqiqa: 59 }[ustun];
    var q = past ? sanaQismlari(past) : null, pastChegara = !q ? boshi : ustun === 'yil' ? q.y
      : ustun === 'oy' ? (t.y <= q.y ? q.m : 1) : ustun === 'kun' ? (t.y === q.y && t.m === q.m ? q.d : 1) : boshi;
    for (i = boshi; i <= oxiri; i++) r.push({ qiymat: i, ochiq: i <= ch[ustun] && i >= pastChegara });
    return r;
  }

  // ---- Diagrammalar uchun hisob-kitoblar (ekran bilan ishlamaydi) ----
  var OY_QISQA = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
  var HAFTA_KUNI_QISQA = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];   // dushanbadan yakshanbagacha

  // Katta summalarni qisqartiradi (o'qlar uchun): 1200000 -> "1,2 mln", 5000 -> "5 ming", 2500000000 -> "2,5 mlrd"
  // Kun sarlavhasidagi belgi uchun qisqa ko'rinish (TZ 22.4): 2 750 000 -> "2,75 mln", 6 114 594 -> "6,11 mln", 12 300 000 -> "12,3 mln", 100 mln va ko'pi butun
  // ("100 mln"), 1 mln dan kichik bo'lsa "ming" ("850 ming"), 1000 dan kichik bo'lsa o'z holida. Belgi: manfiy "−", belgili=true bo'lsa musbat "+".
  function qisqaBelgi(n, belgili) {
    var a = Math.abs(Math.round(n)), birliklar = [[1e12, 'trln'], [1e9, 'mlrd'], [1e6, 'mln'], [1e3, 'ming']];
    var belgi = n < 0 ? '−' : (belgili && n > 0 ? '+' : '');
    function format(v) {
      var r = v >= 100 ? Math.round(v) : v >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100;
      return { r: r, t: String(r).replace('.', ',') };
    }
    for (var i = 0; i < birliklar.length; i++) {
      if (a < birliklar[i][0]) continue;
      var f = format(a / birliklar[i][0]);
      if (f.r >= 1000 && i > 0) { f = format(a / birliklar[i - 1][0]); return belgi + f.t + ' ' + birliklar[i - 1][1]; }   // 999 960 -> "1000 ming" emas, "1 mln"
      return belgi + f.t + ' ' + birliklar[i][1];
    }
    return belgi + String(a);
  }

  // Hafta kuni (mahalliy sana bo'yicha): "2026-10-09" -> "Juma"
  var HAFTA_KUNLARI = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  function haftaKuni(iso) {
    var q = String(iso).split('-');
    return HAFTA_KUNLARI[new Date(Date.UTC(+q[0], +q[1] - 1, +q[2])).getUTCDay()];
  }
  // Kun sarlavhasi uchun: bugun — "Bugun · Juma", kecha — "Kecha · Payshanba", boshqa kun — "Chorshanba"
  function kunBelgisi(iso, bugunIso) {
    var h = haftaKuni(iso);
    if (iso === bugunIso) return 'Bugun · ' + h;
    var q = String(bugunIso).split('-'), kecha = new Date(Date.UTC(+q[0], +q[1] - 1, +q[2] - 1)).toISOString().slice(0, 10);
    return iso === kecha ? 'Kecha · ' + h : h;
  }

  function qisqaSum(n) {
    var manfiy = n < 0, a = Math.abs(Math.round(n)), birliklar = [[1e12, 'trln'], [1e9, 'mlrd'], [1e6, 'mln'], [1e3, 'ming']];
    function yoz(v, nom) { return String(v).replace('.', ',') + ' ' + nom; }
    var natija = String(a);
    for (var i = 0; i < birliklar.length; i++) {
      if (a < birliklar[i][0]) continue;
      var r = Math.round(a / birliklar[i][0] * 10) / 10;
      if (r >= 1000 && i > 0) {   // 999 950 -> "1000 ming" emas, "1 mln"
        natija = yoz(Math.round(a / birliklar[i - 1][0] * 10) / 10, birliklar[i - 1][1]);
      } else natija = yoz(r, birliklar[i][1]);
      break;
    }
    return (manfiy && a ? '−' : '') + natija;
  }

  // O'q uchun "chiroyli" qadamlar: eng katta qiymatni qoplaydigan 0, q, 2q, ... (q = 1, 2, 2.5, 5 × 10^k, butun so'm).
  // Natija: { tiklar: [0, ...], eng: oxirgi tik }
  function chiroyliTiklar(eng, soni) {
    soni = soni || 4;
    if (!(eng > 0)) return { tiklar: [0, 1], eng: 1 };
    var xom = eng / soni, daraja = Math.pow(10, Math.floor(Math.log10(xom))), qadam = daraja * 10;
    [1, 2, 2.5, 5, 10].some(function (m) { if (m * daraja >= xom) { qadam = m * daraja; return true; } return false; });
    qadam = Math.max(1, Math.round(qadam));
    var n = Math.ceil(eng / qadam - 1e-9), tiklar = [];
    for (var i = 0; i <= n; i++) tiklar.push(i * qadam);
    return { tiklar: tiklar, eng: tiklar[n] };
  }

  // Vaqt bo'yicha ustunli diagramma ma'lumoti: hafta va oyda kunlar, yilda oylar (kun davri uchun null).
  // Har ustunda daromad va xarajat. Yig'indilar hisobot (hisobot()) bilan bir xil qoidada: faqat daromad va xarajat,
  // o'tkazma kirmaydi, hisobId berilsa shu hisob bo'yicha. Natija: { bucketlar, jami, eng, davrNomi }
  function diagrammaVaqt(yozuvlar, tur, sana, hisobId) {
    if (tur === 'kun') return null;
    var c = davrChegarasi(tur, sana), bucketlar = [], indeks = {};
    function qosh(kalit, dan, gacha, qisqa, qisqa2, toliq) {
      indeks[kalit] = bucketlar.length;
      bucketlar.push({ kalit: kalit, dan: dan, gacha: gacha, qisqa: qisqa, qisqa2: qisqa2, toliq: toliq, daromad: 0, xarajat: 0, soni: 0 });
    }
    if (tur === 'yil') {
      var yil = sanaQismlari(c.dan).y;
      for (var m = 1; m <= 12; m++) {
        var oyChegara = davrChegarasi('oy', yil + '-' + ikki(m) + '-01');
        qosh(yil + '-' + ikki(m), oyChegara.dan, oyChegara.gacha, OY_QISQA[m - 1], '', OY_NOMLARI[m - 1] + ' ' + yil);
      }
    } else {
      for (var kun = c.dan; kun <= c.gacha; kun = kunQosh(kun, 1)) {
        var q = sanaQismlari(kun);
        qosh(kun, kun, kun, tur === 'hafta' ? HAFTA_KUNI_QISQA[(sanaUTC(kun).getUTCDay() + 6) % 7] : String(q.d),
          tur === 'hafta' ? ikki(q.d) + '.' + ikki(q.m) : '', sanaKorsat(kun));
      }
    }
    var jami = { daromad: 0, xarajat: 0 }, eng = 0;
    yozuvlar.forEach(function (y) {
      if (y.tur !== 'daromad' && y.tur !== 'xarajat') return;
      if (y.sana < c.dan || y.sana > c.gacha) return;
      if (hisobId && y.hisob_id !== hisobId) return;
      var b = bucketlar[indeks[tur === 'yil' ? y.sana.slice(0, 7) : y.sana]];
      if (!b) return;
      b[y.tur] += y.summa; b.soni++; jami[y.tur] += y.summa;
    });
    bucketlar.forEach(function (b) { eng = Math.max(eng, b.daromad, b.xarajat); });
    return { tur: tur, dan: c.dan, gacha: c.gacha, bucketlar: bucketlar, jami: jami, eng: eng, davrNomi: davrNomi(tur, sana) };
  }

  // Doira tilimlari burchaklari: taqsimot [{ kategoriya_id, summa, foiz }] -> har tilimga a0, a1 (radian), ulush.
  // Burchak summaga aniq mutanosib (foiz yaxlitlanadi, burchak yaxlitlanmaydi). Boshlanish — tepada (−90°), soat mili bo'yicha.
  function tilimBurchaklari(taqsimot, boshBurchak) {
    var jami = taqsimot.reduce(function (a, x) { return a + x.summa; }, 0), a = boshBurchak === undefined ? -Math.PI / 2 : boshBurchak;
    if (!jami) return [];
    return taqsimot.map(function (x) {
      var burchak = 2 * Math.PI * x.summa / jami, r = { kategoriya_id: x.kategoriya_id, summa: x.summa, foiz: x.foiz, ulush: x.summa / jami, a0: a, a1: a + burchak };
      a += burchak;
      return r;
    });
  }

  // Halqa (donut) tilimining SVG yo'li: tashqi radius r2, ichki r1, a0 dan a1 gacha (radian, soat mili bo'yicha)
  function yoyYoli(cx, cy, r1, r2, a0, a1) {
    var katta = (a1 - a0) > Math.PI ? 1 : 0;
    function n(r, a) { return (Math.round((cx + r * Math.cos(a)) * 100) / 100) + ' ' + (Math.round((cy + r * Math.sin(a)) * 100) / 100); }
    return 'M' + n(r2, a0) + ' A' + r2 + ' ' + r2 + ' 0 ' + katta + ' 1 ' + n(r2, a1) + ' L' + n(r1, a1) +
      ' A' + r1 + ' ' + r1 + ' 0 ' + katta + ' 0 ' + n(r1, a0) + ' Z';
  }

  // Ustun balandligi: qiymatga mutanosib, lekin 0 dan katta qiymat ko'rinmay qolmasligi uchun kamida `minimal` piksel
  function ustunBalandligi(qiymat, eng, balandlik, minimal) {
    if (!(qiymat > 0) || !(eng > 0)) return 0;
    return Math.max(minimal === undefined ? 2 : minimal, Math.min(balandlik, qiymat / eng * balandlik));
  }

  // ---- Doira (TZ-sinxronlash.md 43-band): HAMMA kategoriya o'z bo'lagida, "Boshqalar" yo'q ----
  // Bo'lak o'lchami haqiqiy foizga to'liq mutanosib EMAS: kichik kategoriyalar ham ko'rinishi uchun har bo'lakka kamida m (3,6%) joy beriladi.
  // k ni bisection bilan shunday topamiz: yig'indi max(m, p_i * k) = 100. Haqiqiy foiz va summa ro'yxatda.
  var DONA_MIN = 3.6, DONA_OCHIQ_ENG = 0.6, DONA_OCHIQ_KOEF = 0.1, DONA_R = 128, DONA_QALINLIK = 20;
  var DONA_CAP = DONA_QALINLIK / (2 * Math.PI * DONA_R) * 100;   // yumaloq uchining halqa foizidagi uzunligi (≈2,49)
  // taqsimot — [{ kategoriya_id, summa, foiz }] kattasidan kichigiga. Summasi 0 yoki manfiylar chiqarilmaydi.
  // Natija: { m, k, bolaklar: [{ kategoriya_id, summa, p (haqiqiy foiz), x (halqadagi ulush), g (ochiq joy), d (chiziq uzunligi), bosh }] }
  // d va bosh — pathLength=100 aylanasida stroke-dasharray / stroke-dashoffset uchun.
  function donaBolaklari(taqsimot) {
    var royxat = taqsimot.filter(function (x) { return x.summa > 0; });
    var jami = royxat.reduce(function (a, x) { return a + x.summa; }, 0), n = royxat.length;
    if (!n || !jami) return { m: DONA_MIN, k: 0, bolaklar: [] };
    if (n === 1) return { m: DONA_MIN, k: 1, bolaklar: [{ kategoriya_id: royxat[0].kategoriya_id, summa: royxat[0].summa, p: 100, x: 100, g: 0, d: 100, bosh: 0 }] };
    var m = DONA_MIN, p = royxat.map(function (x) { return x.summa / jami * 100; }), k = 1, hamma = false;
    if (n * m > 100) { m = 100 / n; hamma = true; }   // N > 27: hamma bo'lak teng, ochiq joysiz
    if (!hamma) {
      var lo = 0, hi = 1, i, f;
      for (i = 0; i < 60; i++) {
        k = (lo + hi) / 2;
        f = p.reduce(function (a, q) { return a + Math.max(m, q * k); }, 0);
        if (f > 100) hi = k; else lo = k;
      }
      k = (lo + hi) / 2;
    }
    var pos = 0;
    return {
      m: m, k: k,
      bolaklar: royxat.map(function (x, j) {
        var u = hamma ? m : Math.max(m, p[j] * k);
        var g = hamma ? 0 : Math.min(DONA_OCHIQ_ENG, Math.max(0, (u - m) * DONA_OCHIQ_KOEF));
        var r = { kategoriya_id: x.kategoriya_id, summa: x.summa, p: p[j], x: u, g: g, d: Math.max(0.01, u - g - DONA_CAP), bosh: pos + g / 2 + DONA_CAP / 2 };
        pos += u;
        return r;
      })
    };
  }

  // Haqiqiy foiz, bir o'nli kasr, vergul bilan: 12,5
  function foizMatn(p) { return (Math.round(p * 10) / 10).toFixed(1).replace('.', ','); }

  // ---- Byudjet (TZ F7): joriy kalendar oyi xarajatlari bo'yicha oylik chegaralar ----
  var BYUDJET_OGOHLANTIRISH = 80;   // foiz: shundan oshsa sariq, 100 dan oshsa qizil

  // Chegara holati. sarflangan va limit — butun so'm. Chegaralar aniq (butun sonlarda) solishtiriladi:
  // 80% dan oshsa (aynan 80% emas) — 'sariq', 100% dan oshsa (aynan 100% emas) — 'qizil', aks holda 'yaxshi'.
  // foiz — ko'rsatish uchun butun son, u hech qachon rangga zid kelmaydi (sariqda kamida 81, qizilda kamida 101).
  // chiziq — to'lish chizig'ining kengligi (0..100, aniq nisbat).
  function byudjetHolati(sarflangan, limit) {
    var daraja = sarflangan > limit ? 'qizil' : sarflangan * 5 > limit * 4 ? 'sariq' : 'yaxshi';
    var foiz = limit > 0 ? Math.round(sarflangan * 100 / limit) : 0;
    if (daraja === 'qizil' && foiz < 101) foiz = 101;
    else if (daraja === 'sariq' && foiz < 81) foiz = 81;
    return {
      sarflangan: sarflangan, limit: limit, daraja: daraja, foiz: foiz,
      qolgan: Math.max(0, limit - sarflangan), oshgan: Math.max(0, sarflangan - limit),
      chiziq: limit > 0 ? Math.min(100, sarflangan * 100 / limit) : 0
    };
  }

  // Joriy oy byudjet hisoboti. byudjetlar — [{ kategoriya_id | 'umumiy', oylik_limit }]; kategoriyalar — hamma kategoriyalar;
  // bugunSana — bugungi sana (joriy kalendar oyi shundan olinadi). Sarflangan summalar hisobot() bilan bir xil (shu oy, barcha
  // hisoblar, faqat xarajat; o'tkazma kirmaydi). Arxivlangan kategoriyalar ko'rsatilmaydi.
  // Natija: { oy, umumiy | null, chegarali: [...], chegarasiz: [...], ogohlantirishlar: [...] } (ogohlantirishlar: sariq va qizil, ko'pi bilan to'lganlari birinchi)
  function byudjetHisobi(byudjetlar, kategoriyalar, yozuvlar, bugunSana) {
    var oy = davrChegarasi('oy', bugunSana), h = hisobot(yozuvlar, oy.dan, oy.gacha, ''), sarf = {}, limitlar = {};
    h.xarajatTaqsimoti.forEach(function (x) { sarf[x.kategoriya_id] = x.summa; });
    byudjetlar.forEach(function (b) { if (b.oylik_limit > 0) limitlar[b.kategoriya_id] = b.oylik_limit; });
    function nisbat(a, b) { return b.holat.sarflangan * a.holat.limit - a.holat.sarflangan * b.holat.limit; }   // kattasi birinchi
    var chegarali = [], chegarasiz = [];
    kategoriyalar.forEach(function (k) {
      if (k.tur !== 'xarajat' || k.arxivlangan) return;
      var sarflangan = sarf[k.id] || 0;
      if (limitlar[k.id]) chegarali.push({ kategoriya: k, holat: byudjetHolati(sarflangan, limitlar[k.id]) });
      else chegarasiz.push({ kategoriya: k, sarflangan: sarflangan });
    });
    chegarali.sort(nisbat);
    var umumiy = limitlar.umumiy ? { umumiy: true, holat: byudjetHolati(h.xarajat, limitlar.umumiy) } : null;
    var ogoh = chegarali.concat(umumiy ? [umumiy] : []).filter(function (x) { return x.holat.daraja !== 'yaxshi'; }).sort(nisbat);
    return { oy: oy, oyNomi: davrNomi('oy', bugunSana), umumiy: umumiy, chegarali: chegarali, chegarasiz: chegarasiz, ogohlantirishlar: ogoh, jami: h.xarajat };
  }

  // ---- Hisobot filtri: davr (kun/hafta/oy/yil yoki erkin oraliq), filtr oynasi, ustunli diagramma guruhlari ----
  // Kunlar soni (ikkala chekka ham kiradi)
  function kunlarSoni(dan, gacha) { return Math.round((sanaUTC(gacha) - sanaUTC(dan)) / 86400000) + 1; }

  // "01.10.2026 – 07.10.2026"; bitta kun bo'lsa "01.10.2026"
  function oraliqNomi(dan, gacha) { return dan === gacha ? sanaKorsat(dan) : sanaKorsat(dan) + ' – ' + sanaKorsat(gacha); }

  // Erkin davr tekshiruvi: tugash boshlanishdan oldin bo'lmasin, ikkalasi ham bugundan keyin bo'lmasin.
  // Natija: { soni } yoki { xato }
  function oraliqTekshir(dan, gacha, bugunSana) {
    if (!dan || !gacha) return { xato: 'Boshlanish va tugash sanasini tanlang' };
    if (dan > bugunSana) return { xato: 'Boshlanish sanasi bugundan keyin bo\'lmasin' };
    if (gacha > bugunSana) return { xato: 'Tugash sanasi bugundan keyin bo\'lmasin' };
    if (gacha < dan) return { xato: 'Tugash sanasi boshlanishdan oldin bo\'lmasin' };
    return { soni: kunlarSoni(dan, gacha) };
  }

  // Erkin davrni n davr uzunligiga suradi (n = -1: xuddi shuncha kunlik oldingi oraliq)
  function oraliqSur(dan, gacha, n) {
    var k = kunlarSoni(dan, gacha) * n;
    return { dan: kunQosh(dan, k), gacha: kunQosh(gacha, k) };
  }

  // Hisobot davri va taqqoslash uchun oldingi davr. tur: 'kun' | 'hafta' | 'oy' | 'yil' | 'davr'.
  // 'davr' uchun dan va gacha beriladi, oldingi davr — xuddi shuncha kunlik oldingi oraliq; boshqalarda sana tushgan davr.
  // Natija: { dan, gacha, nom, soni, oldingi: { dan, gacha, nom } }
  function hisobotDavri(tur, sana, dan, gacha) {
    if (tur === 'davr') {
      var o = oraliqSur(dan, gacha, -1);
      return { tur: tur, dan: dan, gacha: gacha, nom: oraliqNomi(dan, gacha), soni: kunlarSoni(dan, gacha),
        oldingi: { dan: o.dan, gacha: o.gacha, nom: oraliqNomi(o.dan, o.gacha) } };
    }
    var c = davrChegarasi(tur, sana), oldSana = davrniSur(tur, sana, -1), oc = davrChegarasi(tur, oldSana);
    return { tur: tur, dan: c.dan, gacha: c.gacha, nom: davrNomi(tur, sana), soni: kunlarSoni(c.dan, c.gacha),
      oldingi: { dan: oc.dan, gacha: oc.gacha, nom: davrNomi(tur, oldSana) } };
  }

  // Filtr oynasi: yilning 12 oyi, kelajak oylar ochiq emas (kulrang). Natija: [{ oy: 1..12, ochiq }]
  function filtrOylari(yil, bugunSana) {
    var b = sanaQismlari(bugunSana), r = [];
    for (var m = 1; m <= 12; m++) r.push({ oy: m, ochiq: yil < b.y || (yil === b.y && m <= b.m) });
    return r;
  }
  // Filtr oynasi: yillar ro'yxati — eng erta yozuv yilidan (yoki oxirgi 4 yildan) bugungi yilgacha; kelajak yillar yo'q
  function filtrYillari(birinchiSana, bugunSana) {
    var bu = sanaQismlari(bugunSana).y, boshi = bu - 3, r = [];
    if (birinchiSana) boshi = Math.min(boshi, sanaQismlari(birinchiSana).y);
    for (var y = boshi; y <= bu; y++) r.push(y);
    return r;
  }
  // Filtr oynasidagi tanlovni hisobot holatiga aylantiradi (yoki xato). chastota: 'oy' | 'yil' | 'davr'
  function filtrQollash(t, bugunSana) {
    var b = sanaQismlari(bugunSana);
    if (t.chastota === 'oy') {
      if (t.yil > b.y || (t.yil === b.y && t.oy > b.m)) return { xato: 'Kelajak oyni tanlab bo\'lmaydi' };
      return { tur: 'oy', sana: t.yil + '-' + ikki(t.oy) + '-01' };
    }
    if (t.chastota === 'yil') {
      if (t.yil > b.y) return { xato: 'Kelajak yilni tanlab bo\'lmaydi' };
      return { tur: 'yil', sana: t.yil + '-01-01' };
    }
    var r = oraliqTekshir(t.dan, t.gacha, bugunSana);
    return r.xato ? r : { tur: 'davr', dan: t.dan, gacha: t.gacha };
  }

  // Erkin davr uchun ustunli diagramma ma'lumoti (diagrammaVaqt bilan bir xil tuzilma va hisoblash qoidasi).
  // 31 kungacha — kunlar, 366 kungacha (1 yil) — haftalar (dushanba–yakshanba, davr chetlarida qisqartiriladi),
  // undan uzunda — oylar. Natija: { tur: 'oraliq', birlik: 'kun'|'hafta'|'oy', birlikNomi, bucketlar, jami, eng, davrNomi, dan, gacha }
  function diagrammaOraliq(yozuvlar, dan, gacha, hisobId) {
    var soni = kunlarSoni(dan, gacha), birlik = soni <= 31 ? 'kun' : soni <= 366 ? 'hafta' : 'oy', bucketlar = [];
    function qosh(kalit, d1, d2, qisqa, qisqa2, toliq) {
      bucketlar.push({ kalit: kalit, dan: d1, gacha: d2, qisqa: qisqa, qisqa2: qisqa2, toliq: toliq, daromad: 0, xarajat: 0, soni: 0 });
    }
    var haftaBoshi = kunQosh(dan, -((sanaUTC(dan).getUTCDay() + 6) % 7)), pb = sanaQismlari(dan);
    if (birlik === 'kun') {
      for (var k = dan; k <= gacha; k = kunQosh(k, 1)) {
        var q = sanaQismlari(k);
        qosh(k, k, k, String(q.d), (k === dan || q.d === 1) ? OY_QISQA[q.m - 1] : '', sanaKorsat(k));
      }
    } else if (birlik === 'hafta') {
      for (var h = haftaBoshi; h <= gacha; h = kunQosh(h, 7)) {
        var d1 = h < dan ? dan : h, e = kunQosh(h, 6), d2 = e > gacha ? gacha : e, p1 = sanaQismlari(d1);
        qosh(d1, d1, d2, ikki(p1.d) + '.' + ikki(p1.m), '', oraliqNomi(d1, d2));
      }
    } else {
      var y = pb.y, m = pb.m;
      while (y + '-' + ikki(m) + '-01' <= gacha) {
        var oc = davrChegarasi('oy', y + '-' + ikki(m) + '-01');
        qosh(y + '-' + ikki(m), oc.dan < dan ? dan : oc.dan, oc.gacha > gacha ? gacha : oc.gacha, OY_QISQA[m - 1],
          (m === 1 || (y === pb.y && m === pb.m)) ? String(y) : '', OY_NOMLARI[m - 1] + ' ' + y);
        if (++m > 12) { m = 1; y++; }
      }
    }
    function indeks(sana) {
      if (birlik === 'kun') return kunlarSoni(dan, sana) - 1;
      if (birlik === 'hafta') return Math.floor((kunlarSoni(haftaBoshi, sana) - 1) / 7);
      var q = sanaQismlari(sana);
      return (q.y - pb.y) * 12 + q.m - pb.m;
    }
    var jami = { daromad: 0, xarajat: 0 }, eng = 0;
    yozuvlar.forEach(function (y) {
      if (y.tur !== 'daromad' && y.tur !== 'xarajat') return;
      if (y.sana < dan || y.sana > gacha) return;
      if (hisobId && y.hisob_id !== hisobId) return;
      var b = bucketlar[indeks(y.sana)];
      if (!b) return;
      b[y.tur] += y.summa; b.soni++; jami[y.tur] += y.summa;
    });
    bucketlar.forEach(function (b) { eng = Math.max(eng, b.daromad, b.xarajat); });
    return { tur: 'oraliq', birlik: birlik, birlikNomi: { kun: 'kunlar', hafta: 'haftalar', oy: 'oylar' }[birlik], dan: dan, gacha: gacha,
      bucketlar: bucketlar, jami: jami, eng: eng, davrNomi: oraliqNomi(dan, gacha) };
  }

  // ---- Qarzlar (TZ F8) ----
  // Qarz: { id, yonalish: 'berdim' | 'oldim', shaxs, summa, hisob_id, sana, vaqt, muddat ('' yoki sana), izoh,
  //         tolovlar: [{ id, sana, vaqt, summa, hisob_id }], yopilgan }. Qolgan summa va "yopilgan" holati to'lovlardan hisoblanadi.
  function tolanganSumma(q) {
    return (q.tolovlar || []).reduce(function (a, t) { return t.deleted === true ? a : a + t.summa; }, 0);   // mantiqiy o'chirilgan to'lov (deleted) hisobga kirmaydi
  }
  function qarzQolgan(q) { return Math.max(0, q.summa - tolanganSumma(q)); }
  function qarzYopilganmi(q) { return tolanganSumma(q) >= q.summa; }
  // ---- Bo'lib to'lash (TZ-sinxronlash.md 54-band) ----
  // Bir saqlashda: foydalanuvchi ulushi — oddiy xarajat, har boshqa odam ulushi — alohida "Men berdim" qarz. Hammasi sof funksiya.
  var BOLISH = { eng: 11, engKam: 2, izohXarajat: 'Bo\'lib to\'langan', izohQarz: 'Bo\'lib to\'lash', izohBelgi: ' (bo\'lib to\'lash)' };
  // Teng bo'lish: har boshqa odamga floor(jami / n); qoldiq yaxlitlash foydalanuvchiga tushadi (siz = jami − boshqalar yig'indisi)
  function bolishTeng(jami, n) {
    var b = Math.floor(jami / n);
    return { boshqa: b, siz: jami - b * (n - 1) };
  }
  function bolishIsmi(ism) { return String(ism == null ? '' : ism).replace(/\s+/g, ' ').trim(); }
  // p: { jami (matn), n (2..11), rejim: 'teng' | 'qolda', sizMatn, ismlar: [matn], summalar: [matn] }.
  // Natija: { siz, boshqalar: [{ shaxs, summa }], jami, qoldi: 0 } yoki { xato, maydon: 'jami' | 'siz' | 'ism<i>' | 'summa<i>' | 'yigindi' }.
  // Tekshiruv tartibi: jami, ismlar (bo'sh, takror), summalar (qo'lda: butun, >= 1), sizning ulush (>= 1), yig'indi (qo'lda).
  function bolishTekshir(p) {
    var jt = summaTekshir(p.jami);
    if (jt.xato) return { xato: 'Jami summa: ' + jt.xato.charAt(0).toLowerCase() + jt.xato.slice(1), maydon: 'jami' };
    var jami = jt.summa, n = p.n, k = n - 1;
    if (!(n >= BOLISH.engKam && n <= BOLISH.eng)) return { xato: 'Kishilar soni 2 dan 11 gacha bo\'lsin', maydon: 'jami' };
    var ismlar = [], korilgan = {}, i;
    for (i = 0; i < k; i++) {
      var ism = bolishIsmi((p.ismlar || [])[i]);
      if (!ism) return { xato: 'Ismni kiriting', maydon: 'ism' + i };
      if (korilgan[nomKaliti(ism)]) return { xato: 'Ismlar har xil bo\'lsin', maydon: 'ism' + i };
      korilgan[nomKaliti(ism)] = true; ismlar.push(ism);
    }
    var siz, summalar = [];
    if (p.rejim === 'qolda') {
      var yigindi = 0;
      for (i = 0; i < k; i++) {
        var t = summaTekshir((p.summalar || [])[i]);
        if (t.xato || t.summa < 1) return { xato: 'Har bir odam summasi kamida 1 so\'m bo\'lsin', maydon: 'summa' + i };
        summalar.push(t.summa); yigindi += t.summa;
      }
      var st = summaTekshir(p.sizMatn);
      if (st.xato || st.summa < 1) return { xato: 'Sizning ulushingiz kamida 1 so\'m bo\'lsin. Butunlay boshqalar uchun to\'langan bo\'lsa, Qarz bo\'limidan foydalaning', maydon: 'siz' };
      siz = st.summa; yigindi += siz;
      if (yigindi !== jami) return { xato: 'Yig\'indi jami summaga teng bo\'lsin (qoldi: ' + sumFormat(jami - yigindi) + ')', maydon: 'yigindi' };
    } else {
      var tg = bolishTeng(jami, n);
      if (tg.boshqa < 1) return { xato: 'Har bir odam summasi kamida 1 so\'m bo\'lsin: jami summa kishilar sonidan kam', maydon: 'jami' };
      if (tg.siz < 1) return { xato: 'Sizning ulushingiz kamida 1 so\'m bo\'lsin. Butunlay boshqalar uchun to\'langan bo\'lsa, Qarz bo\'limidan foydalaning', maydon: 'siz' };
      siz = tg.siz;
      for (i = 0; i < k; i++) summalar.push(tg.boshqa);
    }
    return { siz: siz, jami: jami, qoldi: 0, boshqalar: ismlar.map(function (x, j) { return { shaxs: x, summa: summalar[j] }; }) };
  }
  // Qo'lda rejimda hisoblagich: jami − (sizning ulush + boshqalar); to'ldirilmagan/yaroqsiz maydon 0 deb olinadi. null — jami yaroqsiz
  function bolishQoldi(p) {
    var jt = summaTekshir(p.jami);
    if (jt.xato) return null;
    function son(m) { var t = summaTekshir(m); return t.xato ? 0 : t.summa; }
    var yig = son(p.sizMatn);
    (p.summalar || []).slice(0, p.n - 1).forEach(function (m) { yig += son(m); });
    return jt.summa - yig;
  }
  // Izohlar: xarajat — kiritilgan izoh yoki "Bo'lib to'langan: 5 kishi"; qarz — "<izoh yoki Bo'lib to'lash> (bo'lib to'lash)"
  function bolishIzohlari(izoh, n) {
    var t = String(izoh == null ? '' : izoh).trim();
    return { xarajat: t || (BOLISH.izohXarajat + ': ' + n + ' kishi'), qarz: (t || BOLISH.izohQarz) + BOLISH.izohBelgi };
  }
  // Ism tavsiyalari: mavjud (o'chirilmagan) qarzlardagi shaxslar, eng ko'p ishlatilgani birinchi (teng bo'lsa — oxirgi ishlatilgani), eng ko'pi limit ta.
  // Katta-kichik harf va apostrof turlariga befarq birlashtiriladi; ko'rsatiladigan imlo — oxirgi ishlatilgani.
  function bolishTavsiyalari(qarzlar, limit) {
    var x = {};
    (qarzlar || []).forEach(function (q) {
      if (!q || q.deleted === true || !bolishIsmi(q.shaxs)) return;
      var k = nomKaliti(q.shaxs), e = x[k] || (x[k] = { nom: '', soni: 0, oxirgi: '' }), kalit = (q.sana || '') + ' ' + (q.vaqt || '');
      e.soni++;
      if (kalit >= e.oxirgi) { e.oxirgi = kalit; e.nom = bolishIsmi(q.shaxs); }
    });
    return Object.keys(x).map(function (k) { return x[k]; }).sort(function (a, b) { return b.soni - a.soni || (a.oxirgi < b.oxirgi ? 1 : a.oxirgi > b.oxirgi ? -1 : 0) || (a.nom < b.nom ? -1 : 1); }).slice(0, limit || 5).map(function (e) { return e.nom; });
  }
  // ---- Bo'lib to'lash: kim darhol qaytardi (TZ-sinxronlash.md 57-band; 57.8 — qaytgan pul hisobini tanlash, 0.59.1) ----
  // Har boshqa odam qatorida IKKI holat: 'qarz' (boshlang'ich) <-> 'berdi'. Berdi bo'lsa pul tushgan hisobni foydalanuvchi o'zi tanlaydi.
  var BOLISH_HOLAT_NOMI = { qarz: 'qarz', berdi: 'berdi' };
  function bolishKeyingiHolat(holat) { return holat === 'berdi' ? 'qarz' : 'berdi'; }
  // Hisob "tushdi" sifatida yaroqlimi: bor, o'chirilmagan, arxivlanmagan
  function bolishHisobYaroqli(hisoblar, id) {
    if (id === undefined || id === null || id === '') return null;
    return (hisoblar || []).filter(function (h) { return h && h.id === id && h.deleted !== true && !h.arxivlangan; })[0] || null;
  }
  // 'naqd' turidagi eng ko'p ishlatilgan hisob (boshlang'ich tanlov zanjirining (c) bosqichi).
  // Ishlatilish: o'chirilmagan yozuvlar (hisob_id va qabul_hisob_id), o'chirilmagan qarzlar va ularning o'chirilmagan to'lovlari (hisob_id);
  // teng bo'lsa eng eskisi (`yaratilgan` kichigi), keyin id. Yo'q bo'lsa null.
  function bolishNaqdHisobi(hisoblar, yozuvlar, qarzlar) {
    var nomzod = (hisoblar || []).filter(function (h) { return h && h.tur === 'naqd' && !h.arxivlangan && h.deleted !== true; });
    if (!nomzod.length) return null;
    var son = {};
    nomzod.forEach(function (h) { son[h.id] = 0; });
    function sana(id) { if (id !== undefined && id !== null && son.hasOwnProperty(id)) son[id]++; }
    (yozuvlar || []).forEach(function (y) { if (y && y.deleted !== true) { sana(y.hisob_id); if (y.qabul_hisob_id !== y.hisob_id) sana(y.qabul_hisob_id); } });
    (qarzlar || []).forEach(function (q) {
      if (!q || q.deleted === true) return;
      sana(q.hisob_id);
      (q.tolovlar || []).forEach(function (t) { if (t && t.deleted !== true) sana(t.hisob_id); });
    });
    return nomzod.slice().sort(function (a, b) {
      return son[b.id] - son[a.id] || (String(a.yaratilgan || '') < String(b.yaratilgan || '') ? -1 : String(a.yaratilgan || '') > String(b.yaratilgan || '') ? 1 : 0) || (String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0);
    })[0];
  }
  // Odam 'berdi' ga o'tkazilganda boshlang'ich "tushdi" hisobi (id): (a) shu forma ochiq paytida oxirgi tanlangan;
  // (b) shu qurilmada oxirgi bo'lib to'lashda tanlangan (localStorage); (c) 'naqd' turidagi eng ko'p ishlatilgani; (d) xarajat to'langan hisob.
  // (a) va (b) o'chirilgan yoki arxivlangan bo'lsa e'tiborsiz. p: { formada, eslab, hisoblar, yozuvlar, qarzlar, xarajatHisobId }
  function bolishTushdiBoshlangich(p) {
    var a = bolishHisobYaroqli(p.hisoblar, p.formada); if (a) return a.id;
    var b = bolishHisobYaroqli(p.hisoblar, p.eslab); if (b) return b.id;
    var c = bolishNaqdHisobi(p.hisoblar, p.yozuvlar, p.qarzlar); if (c) return c.id;
    return p.xarajatHisobId || null;
  }
  // Oynada hisob tanlandi: i-odamning hisobi; "Hammasi shu hisobga" belgilangan bo'lsa hamma 'berdi' holatidagi odamlarniki. Yangi massiv qaytadi.
  function bolishTushdiTanla(holatlar, tushdi, i, hisobId, hammasi) {
    var chiq = (tushdi || []).slice();
    if (hammasi) (holatlar || []).forEach(function (h, j) { if (h === 'berdi') chiq[j] = hisobId; });
    chiq[i] = hisobId;
    return chiq;
  }
  // Xulosa: "Saqlansa: xarajat 57 835, 5 ta qarz. Darhol yopiladi: 3 ta (Naqd pul hisobiga +115 666, Karta B hisobiga +57 833). Ochiq qoladi: 2 ta (115 666)."
  // boshqalar: [{ summa, holat, hisob: { id, nom } | null }]. Darhol yopiladiganlar hisob bo'yicha guruhlanadi, summa bo'yicha kattadan kichikka
  // (teng bo'lsa birinchi uchragani oldin); nomga qo'shimcha yopishtirilmaydi: doim "<nom> hisobiga". Nol qismlar yozilmaydi.
  function bolishXulosa(siz, boshqalar) {
    boshqalar = boshqalar || [];
    var matn = 'Saqlansa: xarajat ' + raqamFormat(String(siz)) + ', ' + boshqalar.length + ' ta qarz.';
    var guruh = [], gid = {}, yopiq = 0, ochiq = 0, ochiqSumma = 0;
    boshqalar.forEach(function (b) {
      if (b.holat === 'berdi' && b.hisob) {
        yopiq++;
        var g = gid[b.hisob.id];
        if (!g) { g = gid[b.hisob.id] = { nom: b.hisob.nom, summa: 0, tartib: guruh.length }; guruh.push(g); }
        g.summa += b.summa;
      } else { ochiq++; ochiqSumma += b.summa; }
    });
    guruh.sort(function (a, b) { return b.summa - a.summa || a.tartib - b.tartib; });
    if (yopiq) matn += ' Darhol yopiladi: ' + yopiq + ' ta (' + guruh.map(function (g) { return g.nom + ' hisobiga +' + raqamFormat(String(g.summa)); }).join(', ') + ').';
    if (ochiq) matn += ' Ochiq qoladi: ' + ochiq + ' ta (' + raqamFormat(String(ochiqSumma)) + ').';
    return matn;
  }
  // Saqlash uchun qarzlar (sof): har boshqa odam — 'berdim' qarz (qarzniTekshir, 18.3); holati 'berdi' bo'lsa shu qarzga BITTA to'lov
  // (summa = to'liq ulush, sana va vaqt = xarajatniki, hisob = shu odam uchun tanlangan "tushdi" hisobi) mavjud tolovniTekshir bilan, `yopilgan` qarzniYangilash bilan.
  // p: { boshqalar: [{ shaxs, summa }], holatlar: [], tushdi: [hisob id], hisob_id, sana, vaqt, izoh, hozir, idFn, yaratilgan }.
  // Natija: { qarzlar } yoki { xato, maydon: 'ism<i>' } (birinchi xato; hech narsa yozilmasin).
  function bolishQarzlari(p) {
    var chiq = [];
    for (var i = 0; i < p.boshqalar.length; i++) {
      var b = p.boshqalar[i];
      var qr = qarzniTekshir({ yonalish: 'berdim', shaxs: b.shaxs, summa: String(b.summa), hisob: p.hisob_id, sana: p.sana, vaqt: p.vaqt, muddat: '', izoh: p.izoh }, p.hozir);
      if (qr.xato) return { xato: b.shaxs + ': ' + qr.xato, maydon: 'ism' + i };
      var q = Object.assign({ id: p.idFn(), yaratilgan: p.yaratilgan, tolovlar: [] }, qr.qarz);
      if ((p.holatlar || [])[i] === 'berdi') {
        var hid = (p.tushdi || [])[i];
        var tr = hid ? tolovniTekshir(q, { summa: String(q.summa), hisob: hid, sana: q.sana, vaqt: q.vaqt }, p.hozir) : { xato: 'Pul tushgan hisobni tanlang' };
        if (tr.xato) return { xato: b.shaxs + ': ' + tr.xato, maydon: 'ism' + i };
        q = Object.assign({}, q, { tolovlar: [Object.assign({ id: p.idFn(), yaratilgan: p.yaratilgan }, tr.tolov)] });
      }
      chiq.push(qarzniYangilash(q));
    }
    return { qarzlar: chiq };
  }
  // Saqlangandan keyingi xabar: "1 xarajat, 5 ta qarz (3 tasi yopildi) yozildi"; hech biri yopilmasa avvalgi "1 xarajat va 5 ta qarz yozildi"
  function bolishXabari(qarzSoni, yopildi) {
    return yopildi ? '1 xarajat, ' + qarzSoni + ' ta qarz (' + yopildi + ' tasi yopildi) yozildi' : '1 xarajat va ' + qarzSoni + ' ta qarz yozildi';
  }

  // ---- O'chirilganlar ekrani (TZ-sinxronlash.md 52-band) ----
  var OCHIRILGAN_KUN = 90, OCHIRILGAN_SAHIFA = 50;
  // O'chirilgan paytning (updated_at, ISO) mahalliy sanasi "YYYY-MM-DD"
  function ochirilganSana(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  // Qaytarib bo'lmaydigan sabab (null — mumkin). m: { hisoblar, kategoriyalar } (o'chirilganlari bilan). Arxivlangan hisob/kategoriya to'siq EMAS.
  function qaytarishTosigi(tur, x, m) {
    function oladi(royxat, id) { return (royxat || []).filter(function (r) { return r.id === id; })[0]; }
    function yoq(royxat, id) { var r = oladi(royxat, id); return !r || r.deleted === true; }
    if (yoq(m.hisoblar, x.hisob_id) || (tur === 'yozuv' && x.tur === 'otkazma' && yoq(m.hisoblar, x.qabul_hisob_id))) return 'Hisobi o\'chirilgan';
    if (tur === 'yozuv' && x.tur !== 'otkazma' && yoq(m.kategoriyalar, x.kategoriya_id)) return 'Kategoriyasi o\'chirilgan';
    return null;
  }
  // Ro'yxat. m: { yozuvlar, qarzlar, hisoblar, kategoriyalar } — o'chirilganlari bilan (Data.hammasiniOqish). hozirISO — hozirgi vaqt.
  // Faqat deleted = true va updated_at oxirgi 90 kun ichida (90 kunning o'zi kiradi); yangisi tepada. Alohida ko'rsatilmaydi: ota yozuvi/qarzi ham
  // shu ro'yxatda bo'lgan komissiya (ular ota bilan birga qaytadi), qarz to'lovlari (ular qarz ichida), hisob va kategoriya.
  // Element: { tur: 'yozuv' | 'qarz', obj, vaqt (o'chirilgan paytdagi updated_at), tosiq }
  function ochirilganlarRoyxati(m, hozirISO) {
    var chegara = new Date(hozirISO).getTime() - OCHIRILGAN_KUN * 86400000;
    function oynada(x) { var t = new Date(x.updated_at).getTime(); return x.deleted === true && !isNaN(t) && t >= chegara; }
    var yozuvlar = (m.yozuvlar || []).filter(oynada), qarzlar = (m.qarzlar || []).filter(oynada), yid = {}, qid = {}, tirik = {};
    (m.yozuvlar || []).forEach(function (y) { if (y.deleted !== true) tirik[y.id] = y; });
    yozuvlar.forEach(function (y) { yid[y.id] = true; });
    qarzlar.forEach(function (q) { qid[q.id] = true; });
    var r = [];
    yozuvlar.forEach(function (y) {
      var ota = y.bog_id && tirik[y.bog_id];
      if (ota && (y.tur === 'otkazma' || (ota.tur === 'otkazma' && ota.bog_id))) return;   // tirik xarajat yo'lidan olib tashlangan o'tkazma yoki uning komissiyasi (69-band): xarajatni tahrirlab qayta qo'shiladi
      if ((y.bog_id && yid[y.bog_id]) || (y.qarz_bog_id && qid[y.qarz_bog_id])) return;
      r.push({ tur: 'yozuv', obj: y, vaqt: y.updated_at, tosiq: qaytarishTosigi('yozuv', y, m) });
    });
    qarzlar.forEach(function (q) { r.push({ tur: 'qarz', obj: q, vaqt: q.updated_at, tosiq: qaytarishTosigi('qarz', q, m) }); });
    return r.sort(function (a, b) { return a.vaqt < b.vaqt ? 1 : a.vaqt > b.vaqt ? -1 : (a.obj.id < b.obj.id ? 1 : -1); });
  }
  // Pul yo'li (69-band): xarajat bilan BIRGA o'chirilgan o'tkazmalar va ularning komissiyalari. Yo'ldan avvalroq olib tashlangan o'tkazma qaytmasin
  // uchun updated_at farqi 1 daqiqadan oshmasin (birga o'chirilganlarda bir xil; sinxrondan keyin server vaqti biroz farq qilishi mumkin).
  function yolQaytarish(m, x) {
    var t = new Date(x.updated_at).getTime(), r = [];
    function birga(y) { return y.deleted === true && Math.abs(new Date(y.updated_at).getTime() - t) <= 60000; }
    var otk = yolZanjiri((m.yozuvlar || []).filter(function (y) { return y.bog_id === x.id && y.tur === 'otkazma' && birga(y); }), x.hisob_id);
    if (otk.some(function (o) { return qaytarishTosigi('yozuv', o, m); })) return [];   // yo'ldagi hisob o'chirilgan: faqat xarajat qaytadi
    otk.forEach(function (o) {
      r.push(o);
      (m.yozuvlar || []).forEach(function (y) { if (y.bog_id === o.id && y.tur === 'xarajat' && birga(y)) r.push(y); });
    });
    return r;
  }
  // Qaytarish rejasi (sof; Data shuni bitta tranzaksiyada yozadi). Yozuv: o'zi + unga bog'langan (bog_id) o'chirilgan komissiya. Qarz: o'zi
  // (to'lovlari: faqat HOZIR TIRIK bo'lganlari beriladi — qarz o'chirilganda to'lovlarga tegilmaydi, avval bekor qilingan (51-band) to'lovlar
  // deleted bo'lib qoladi) + unga bog'langan (qarz_bog_id) o'chirilgan komissiya. Natija: { yozuvlar: [qaytariladigan yozuvlar, ota birinchi], qarz | null }
  // yoki { xato }. §50 (manfiy qoldiq) qaytarishda tekshirilmaydi.
  function qaytarishRejasi(m, tur, id) {
    var x = ((tur === 'qarz' ? m.qarzlar : m.yozuvlar) || []).filter(function (r) { return r.id === id; })[0];
    if (!x || x.deleted !== true) return { xato: 'Bu o\'chirilgan narsa topilmadi' };
    var tosiq = qaytarishTosigi(tur, x, m);
    if (tosiq) return { xato: tosiq };
    var bolalar = (m.yozuvlar || []).filter(function (y) { return y.tur === 'xarajat' && y.deleted === true && (tur === 'qarz' ? y.qarz_bog_id === id : y.bog_id === id); });
    if (tur !== 'qarz' && x.tur === 'xarajat') bolalar = bolalar.concat(yolQaytarish(m, x));   // pul yo'li (69-band)
    if (tur === 'qarz') return { qarz: Object.assign({}, x, { deleted: false, tolovlar: (x.tolovlar || []).filter(function (t) { return t.deleted !== true; }) }), yozuvlar: bolalar };
    return { qarz: null, yozuvlar: [x].concat(bolalar) };
  }

  // ---- Qarz to'lovini bekor qilish va tahrirlash (TZ-sinxronlash.md 51-band) ----
  // Ko'rinadigan (o'chirilmagan) to'lovlar: yangisi tepada (sana, vaqt; teng bo'lsa id bo'yicha barqaror)
  function tolovlarRoyxati(q) {
    function kalit(t) { return (t.sana || '') + ' ' + (t.vaqt || '00:00') + ' ' + (t.id || ''); }
    return (q.tolovlar || []).filter(function (t) { return t && t.deleted !== true; }).sort(function (a, b) { return kalit(a) < kalit(b) ? 1 : kalit(a) > kalit(b) ? -1 : 0; });
  }
  // To'lovni bekor qiladi: to'lov ro'yxatdan olinadi (Data.saqlash uni deleted = true qiladi, qator o'chmaydi), `yopilgan` qolgan summadan qayta
  // hisoblanadi (qarzniYangilash). Qarzning o'zi, komissiyasi va boshqa to'lovlari o'zgarmaydi. To'lov topilmasa — o'sha qarz.
  function tolovniBekorQil(q, tolovId) {
    if (!(q.tolovlar || []).some(function (t) { return t.id === tolovId; })) return q;
    return qarzniYangilash(Object.assign({}, q, { tolovlar: q.tolovlar.filter(function (t) { return t.id !== tolovId; }) }));
  }
  // "Bekor qilish" (undo): bekor qilingan to'lovni qaytaradi. To'lovlar yig'indisi qarzdan oshib ketadigan bo'lsa (orada boshqa to'lov yozilgan) — null.
  function tolovniQaytar(q, tolov) {
    if ((q.tolovlar || []).some(function (t) { return t.id === tolov.id; })) return q;
    if (tolanganSumma(q) + tolov.summa > q.summa) return null;
    return qarzniYangilash(Object.assign({}, q, { tolovlar: (q.tolovlar || []).concat([tolov]) }));
  }
  // Bekor qilish izohi: pul qaysi tomonga qaytishi qarz yo'nalishiga bog'liq. "oldim" — to'lov hisobdan chiqqan edi (pul hisobga qaytadi);
  // "berdim" — to'lov hisobga tushgan edi (pul hisobdan chiqadi).
  function tolovBekorMatni(yonalish) {
    return 'Qarz yana ochiq bo\'ladi, pul ' + (yonalish === 'berdim' ? 'hisobdan chiqadi' : 'hisobga qaytadi');
  }

  // Muddati o'tgan: muddat bor, qarz yopilmagan va muddat sanasi bugundan oldin (muddat kuni o'zi hali o'tmagan)
  function qarzMuddatiOtdimi(q, bugunSana) { return !!q.muddat && !qarzYopilganmi(q) && q.muddat < bugunSana; }

  // Sxema 2 -> 3 va saqlashdan oldin: qarzda tushib qolgan maydonlarni to'ldiradi, hech narsani o'chirmaydi.
  // Hamma narsa joyida bo'lsa, o'sha obyektning o'zi qaytadi (ikkinchi marta ishlasa ham buzilmaydi).
  function qarzniYangilash(q) {
    var yangi = {}, ozgardi = false;
    Object.keys(q).forEach(function (k) { yangi[k] = q[k]; });
    if (!Array.isArray(q.tolovlar)) { yangi.tolovlar = []; ozgardi = true; }
    else if (q.tolovlar.some(function (t) { return !t.id; })) {   // to'lovni tahrirlash/o'chirish uchun har to'lovda id bo'lsin
      yangi.tolovlar = q.tolovlar.map(function (t, i) { return t.id ? t : Object.assign({}, t, { id: (q.id || 'q') + '-t' + (i + 1) }); });
      ozgardi = true;
    }
    if (!vaqtFormatiTogrimi(q.vaqt)) { yangi.vaqt = '00:00'; ozgardi = true; }
    if (q.muddat === undefined || q.muddat === null) { yangi.muddat = ''; ozgardi = true; }
    if (q.izoh === undefined || q.izoh === null) { yangi.izoh = ''; ozgardi = true; }
    var yopilgan = qarzYopilganmi(yangi);
    if (q.yopilgan !== yopilgan) { yangi.yopilgan = yopilgan; ozgardi = true; }
    return ozgardi ? yangi : q;
  }

  function sanaVaqtKaliti(sana, vaqt) { return sana + ' ' + (vaqt || '00:00'); }

  // Qarz shaklini tekshiradi. h: { yonalish, shaxs, summa (matn), hisob, sana, vaqt, muddat, izoh }.
  // mavjud — tahrirlanayotgan qarz (summa to'langandan kam bo'lmasin, vaqt to'lovlardan keyin bo'lmasin).
  // Natija: { qarz: {yonalish, shaxs, summa, hisob_id, sana, vaqt, muddat, izoh} } yoki { xato, maydon }
  function qarzniTekshir(h, hozirgi, mavjud) {
    if (h.yonalish !== 'berdim' && h.yonalish !== 'oldim') return { xato: 'Yo\'nalishni tanlang', maydon: 'yonalish' };
    var shaxs = String(h.shaxs == null ? '' : h.shaxs).replace(/\s+/g, ' ').trim();
    if (!shaxs) return { xato: 'Shaxs ismini kiriting', maydon: 'shaxs' };
    var t = summaTekshir(h.summa);
    if (t.xato) return { xato: t.xato, maydon: 'summa' };
    if (mavjud && t.summa < tolanganSumma(mavjud)) {
      return { xato: 'Summa to\'langan ' + sumFormat(tolanganSumma(mavjud)) + 'dan kam bo\'lmasin', maydon: 'summa' };
    }
    if (!h.hisob) return { xato: 'Hisobni tanlang', maydon: 'hisob' };
    var v = vaqtTekshir(h.sana, h.vaqt, hozirgi);
    if (v.xato) return { xato: v.xato.replace('Yozuv vaqti', 'Qarz vaqti'), maydon: 'vaqt' };
    var muddat = h.muddat ? String(h.muddat) : '';
    // Qaytarish muddati kelajakda bo'lishi mumkin (vaqt qoidasi unga tegmaydi), lekin qarz sanasidan oldin bo'lmaydi
    if (muddat && (!/^\d{4}-\d{2}-\d{2}$/.test(muddat))) return { xato: 'Qaytarish muddatini to\'g\'ri kiriting', maydon: 'muddat' };
    if (muddat && muddat < h.sana) return { xato: 'Qaytarish muddati qarz sanasidan oldin bo\'lmasin', maydon: 'muddat' };
    if (mavjud) {
      var kalit = sanaVaqtKaliti(h.sana, h.vaqt), oldin = (mavjud.tolovlar || []).filter(function (x) { return sanaVaqtKaliti(x.sana, x.vaqt) < kalit; })[0];
      if (oldin) return { xato: 'Qarz vaqti to\'lovlardan (' + sanaKorsat(oldin.sana) + ' ' + oldin.vaqt + ') keyin bo\'lmasin', maydon: 'vaqt' };
    }
    return { qarz: { yonalish: h.yonalish, shaxs: shaxs, summa: t.summa, hisob_id: h.hisob, sana: h.sana, vaqt: h.vaqt,
      muddat: muddat, izoh: izohTozala(h.izoh, Infinity) } };
  }

  // To'lovni tekshiradi. h: { summa (matn), hisob, sana, vaqt }. istisnoId — tahrirlanayotgan to'lovning o'zi.
  // Summa qolgan qarzdan oshmasin; vaqt qarz vaqtidan oldin ham, hozirdan keyin ham bo'lmasin.
  // Natija: { tolov: {summa, hisob_id, sana, vaqt} } yoki { xato, maydon }
  function tolovniTekshir(q, h, hozirgi, istisnoId) {
    var t = summaTekshir(h.summa);
    if (t.xato) return { xato: t.xato, maydon: 'summa' };
    var boshqa = (q.tolovlar || []).filter(function (x) { return x.id !== istisnoId; }).reduce(function (a, x) { return a + x.summa; }, 0);
    var qolgan = Math.max(0, q.summa - boshqa);
    if (t.summa > qolgan) return { xato: 'To\'lov summasi qolgan qarzdan oshmasin (qolgan: ' + sumFormat(qolgan) + ')', maydon: 'summa' };
    if (!h.hisob) return { xato: 'Hisobni tanlang', maydon: 'hisob' };
    var v = vaqtTekshir(h.sana, h.vaqt, hozirgi);
    if (v.xato) return { xato: v.xato.replace('Yozuv vaqti', 'To\'lov vaqti'), maydon: 'vaqt' };
    if (sanaVaqtKaliti(h.sana, h.vaqt) < sanaVaqtKaliti(q.sana, q.vaqt)) {
      return { xato: 'To\'lov vaqti qarz vaqtidan (' + sanaKorsat(q.sana) + ' ' + (q.vaqt || '00:00') + ') oldin bo\'lmasin', maydon: 'vaqt' };
    }
    return { tolov: { summa: t.summa, hisob_id: h.hisob, sana: h.sana, vaqt: h.vaqt } };
  }

  // Qarz va to'lov yig'indilari: { olishKerak: menga qaytarilishi kerak, qaytarishKerak: men qaytarishim kerak }
  function qarzlarJami(qarzlar) {
    var j = { olishKerak: 0, qaytarishKerak: 0 };
    qarzlar.forEach(function (q) { j[q.yonalish === 'berdim' ? 'olishKerak' : 'qaytarishKerak'] += qarzQolgan(q); });
    return j;
  }

  // Ko'rsatiladigan foiz rangga o'xshab ziddiyatsiz: 0 dan katta to'langan 1% dan kam ko'rinmaydi, to'liq bo'lmaganda 100% ko'rinmaydi
  function tolashFoizi(tolangan, summa) {
    if (!summa) return 0;
    var f = Math.round(tolangan * 100 / summa);
    if (tolangan > 0 && f < 1) f = 1;
    if (tolangan < summa && f > 99) f = 99;
    return f;
  }

  // Ro'yxat uchun: ochiq qarzlar shaxs va yo'nalish bo'yicha guruhlanadi (nom katta-kichik harf va apostrofga e'tiborsiz),
  // yopilganlar alohida. Guruh: { kalit, shaxs, yonalish, summa, tolangan, qolgan, foiz, chiziq, muddatiOtgan, qarzlar }.
  // Guruhlar: muddati o'tganlar birinchi, keyin qolgan summasi kattasi.
  function qarzlarShaxsBoyicha(qarzlar, bugunSana) {
    var xarita = {}, tartib = [], yopilgan = [];
    qarzlar.slice().sort(function (a, b) {
      return sanaVaqtKaliti(b.sana, b.vaqt) < sanaVaqtKaliti(a.sana, a.vaqt) ? -1 : sanaVaqtKaliti(b.sana, b.vaqt) > sanaVaqtKaliti(a.sana, a.vaqt) ? 1 : 0;
    }).forEach(function (q) {
      if (qarzYopilganmi(q)) { yopilgan.push(q); return; }
      var kalit = nomKaliti(q.shaxs) + '|' + q.yonalish, g = xarita[kalit];
      if (!g) {
        g = xarita[kalit] = { kalit: kalit, shaxs: q.shaxs, yonalish: q.yonalish, summa: 0, tolangan: 0, qolgan: 0, muddatiOtgan: false, qarzlar: [] };
        tartib.push(g);
      }
      g.summa += q.summa; g.tolangan += tolanganSumma(q); g.qolgan += qarzQolgan(q);
      if (qarzMuddatiOtdimi(q, bugunSana)) g.muddatiOtgan = true;
      g.qarzlar.push(q);
    });
    tartib.forEach(function (g) { g.foiz = tolashFoizi(g.tolangan, g.summa); g.chiziq = g.summa ? g.tolangan * 100 / g.summa : 0; });
    tartib.sort(function (a, b) { return (b.muddatiOtgan ? 1 : 0) - (a.muddatiOtgan ? 1 : 0) || b.qolgan - a.qolgan; });
    return { ochiq: tartib, yopilgan: yopilgan };
  }

  // ---- Qarzlar ro'yxati tartibi (TZ-sinxronlash.md 44-band) ----
  var QARZ_TARTIBLARI = ['sana', 'muddat', 'summa'];
  var QARZ_TARTIBI_BOSHI = 'muddat';
  // Saqlangan matn yaroqsiz bo'lsa boshlang'ich tartib
  function qarzTartibi(matn) { return QARZ_TARTIBLARI.indexOf(matn) !== -1 ? matn : QARZ_TARTIBI_BOSHI; }

  function matnTaqqos(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  // Bitta qarzning tartib kaliti: sana — (yangisi tepada) teskari; muddat — yaqini tepada, muddatsiz/yopilgan oxirida; summa — kattasi tepada
  function qarzTartibTaqqosi(tartib) {
    return function (a, b) {
      var r = 0;
      if (tartib === 'sana') r = matnTaqqos(sanaVaqtKaliti(b.sana, b.vaqt), sanaVaqtKaliti(a.sana, a.vaqt));
      else if (tartib === 'summa') r = qarzQolgan(b) - qarzQolgan(a);
      else {
        var ma = a.muddat && !qarzYopilganmi(a) ? a.muddat : '', mb = b.muddat && !qarzYopilganmi(b) ? b.muddat : '';
        r = ma && mb ? matnTaqqos(ma, mb) : ma ? -1 : mb ? 1 : 0;
      }
      return r || matnTaqqos(sanaVaqtKaliti(b.sana, b.vaqt), sanaVaqtKaliti(a.sana, a.vaqt)) || matnTaqqos(String(a.id), String(b.id));
    };
  }

  // Qarzlar shaxs va yo'nalish bo'yicha guruhlanadi (nom katta-kichik harf va apostrofga e'tiborsiz), guruhlar va ichidagi qarzlar
  // tanlangan tartibda: 'sana' (guruhning eng oxirgi qarzi, yangisi tepada), 'muddat' (yopilmagan qarzlarning eng yaqin muddati,
  // o'tib ketgani eng tepada, muddatsizlar oxirida), 'summa' (jami qolgan summa, kattasi tepada). Teng bo'lsa: ism, keyin id.
  // Hammasi yopilgan guruhlar (qolgan 0) har doim oxirida. Sof funksiya (kiritilgan massivga tegmaydi).
  // Guruh: { kalit, shaxs, yonalish, summa, tolangan, qolgan, yopilgan, muddat ('' bo'lsa yo'q), oxirgi, muddatiOtgan, qarzlar }.
  function qarzlarniTartibla(qarzlar, tartib, bugunSana) {
    tartib = qarzTartibi(tartib);
    var xarita = {}, guruhlar = [];
    (qarzlar || []).forEach(function (q) {
      var kalit = nomKaliti(q.shaxs) + '|' + q.yonalish, g = xarita[kalit];
      if (!g) {
        g = xarita[kalit] = { kalit: kalit, shaxs: q.shaxs, yonalish: q.yonalish, summa: 0, tolangan: 0, qolgan: 0, yopilgan: true, muddat: '', oxirgi: '', muddatiOtgan: false, qarzlar: [], birinchiId: String(q.id) };
        guruhlar.push(g);
      }
      g.summa += q.summa; g.tolangan += tolanganSumma(q); g.qolgan += qarzQolgan(q);
      var yopiq = qarzYopilganmi(q), sv = sanaVaqtKaliti(q.sana, q.vaqt);
      if (!yopiq) g.yopilgan = false;
      if (sv > g.oxirgi) g.oxirgi = sv;
      if (!yopiq && q.muddat && (!g.muddat || q.muddat < g.muddat)) g.muddat = q.muddat;
      if (qarzMuddatiOtdimi(q, bugunSana)) g.muddatiOtgan = true;
      if (String(q.id) < g.birinchiId) g.birinchiId = String(q.id);
      g.qarzlar.push(q);
    });
    var qTaqqos = qarzTartibTaqqosi(tartib);
    guruhlar.forEach(function (g) { g.qarzlar.sort(qTaqqos); });
    guruhlar.sort(function (a, b) {
      if (a.yopilgan !== b.yopilgan) return a.yopilgan ? 1 : -1;
      var r = 0;
      if (tartib === 'sana') r = matnTaqqos(b.oxirgi, a.oxirgi);
      else if (tartib === 'summa') r = b.qolgan - a.qolgan;
      else r = a.muddat && b.muddat ? matnTaqqos(a.muddat, b.muddat) : a.muddat ? -1 : b.muddat ? 1 : 0;
      return r || matnTaqqos(nomKaliti(a.shaxs), nomKaliti(b.shaxs)) || matnTaqqos(a.birinchiId, b.birinchiId);
    });
    return guruhlar;
  }

  // ---- Qarzlar ekrani: odam qatorlari, jami, filtr, qidiruv (TZ-sinxronlash.md 45-band) ----
  var QARZ_FILTRLARI = ['hammasi', 'otgan', 'hafta'];
  var ODAM_RANGLARI = ['#0F8F6F', '#2F5DDB', '#B400D0', '#E08A00', '#E5483D', '#00A3A3'];
  function kunFarqi(a, b) { return Math.round((sanaUTC(b) - sanaUTC(a)) / 86400000); }   // b - a, kunlarda
  function qarzOchiqmi(q) { return !!q && q.deleted !== true && !qarzYopilganmi(q); }
  function odamKaliti(q) { return nomKaliti(q.shaxs) + '|' + q.yonalish; }
  // Ochiq qarzning muddat holati: 'otgan' (muddat < bugun), 'hafta' (bugun <= muddat <= bugun + 6; bugun kiradi), 'oddiy' (keyinroq), 'yoq'.
  // kun = muddat - bugun (manfiy bo'lsa necha kun o'tgan).
  function qarzMuddatHolati(q, bugunSana) {
    if (!q.muddat) return { tur: 'yoq' };
    var kun = kunFarqi(bugunSana, q.muddat);
    return { tur: kun < 0 ? 'otgan' : kun <= 6 ? 'hafta' : 'oddiy', kun: kun, sana: q.muddat };
  }
  function qarzFiltrigaMosmi(q, filtr, bugunSana) {
    if (filtr !== 'otgan' && filtr !== 'hafta') return true;
    return qarzMuddatHolati(q, bugunSana).tur === filtr;
  }
  // Ism bo'yicha "ichida bor": katta-kichik harf, apostrof turlari va bo'shliqlarga befarq
  function qarzQidiruvgaMosmi(shaxs, qidiruv) {
    var k = nomKaliti(qidiruv);
    return !k || nomKaliti(shaxs).indexOf(k) !== -1;
  }
  // Odam qatoridagi belgi (ustuvorlik bo'yicha BITTASI): muddati o'tgan soni, bo'lmasa shu haftadagi eng yaqini, bo'lmasa muddatli eng yaqini, bo'lmasa muddatsiz
  function odamBelgisi(qarzlar, bugunSana) {
    var otgan = 0, hafta = null, muddat = null;
    qarzlar.forEach(function (q) {
      var h = qarzMuddatHolati(q, bugunSana);
      if (h.tur === 'otgan') otgan++;
      else if (h.tur === 'hafta') { if (!hafta || h.kun < hafta.kun) hafta = h; }
      else if (h.tur === 'oddiy') { if (!muddat || h.kun < muddat.kun) muddat = h; }
    });
    if (otgan) return { tur: 'otgan', soni: otgan };
    if (hafta) return { tur: 'hafta', sana: hafta.sana, kun: hafta.kun };
    if (muddat) return { tur: 'muddat', sana: muddat.sana, kun: muddat.kun };
    return { tur: 'yoq' };
  }
  // Avatar: ism bosh harfi va ismdan barqaror aniqlanadigan rang
  function odamHarfi(shaxs) { var c = Array.from(String(shaxs == null ? '' : shaxs).trim())[0]; return c ? c.toUpperCase() : '?'; }
  function odamRangi(shaxs) {
    var k = nomKaliti(shaxs), h = 0;
    for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 1000003;
    return ODAM_RANGLARI[h % ODAM_RANGLARI.length];
  }
  // Tab (Berilgan/Olingan) almashsa chip "Hammasi"ga va qidiruv bo'shga qaytadi; xuddi shu tab bosilsa holat o'zgarmaydi
  function qarzHolatiniAlmashtir(holat, tur) {
    if (holat.tur === tur) return holat;
    return { tur: tur, filtr: 'hammasi', qidiruv: '', qidiruvOchiq: false };
  }
  // Ro'yxat ko'rinishi (faqat ochiq qarzlar). holat: { tur, filtr, qidiruv }. Jami va chip sonlari butun tur bo'yicha (filtr va qidiruvsiz).
  // Odam qatori: filtr va qidiruvga mos qarzlar bo'yicha (qolgan, soni, belgi). togridan — odamning jami OCHIQ qarzi bitta: qator to'g'ri qarz tafsilotini ochadi.
  // Tartib: 44-band (qarzlarniTartibla).
  function qarzlarKorinishi(qarzlar, holat, bugunSana, tartib) {
    var ochiq = (qarzlar || []).filter(function (q) { return q.yonalish === holat.tur && qarzOchiqmi(q); });
    var jami = { qolgan: 0, otgan: 0 }, chip = { hammasi: ochiq.length, otgan: 0, hafta: 0 }, odamdaSoni = {};
    ochiq.forEach(function (q) {
      var h = qarzMuddatHolati(q, bugunSana), ql = qarzQolgan(q), k = odamKaliti(q);
      jami.qolgan += ql;
      if (h.tur === 'otgan') { jami.otgan += ql; chip.otgan++; } else if (h.tur === 'hafta') chip.hafta++;
      odamdaSoni[k] = (odamdaSoni[k] || 0) + 1;
    });
    var mos = ochiq.filter(function (q) { return qarzFiltrigaMosmi(q, holat.filtr, bugunSana) && qarzQidiruvgaMosmi(q.shaxs, holat.qidiruv); });
    var odamlar = qarzlarniTartibla(mos, tartib, bugunSana).map(function (g) {
      return { kalit: g.kalit, shaxs: g.shaxs, yonalish: g.yonalish, qolgan: g.qolgan, soni: g.qarzlar.length, jamiOchiq: odamdaSoni[g.kalit],
        togridan: odamdaSoni[g.kalit] === 1, qarzId: g.qarzlar[0].id, belgi: odamBelgisi(g.qarzlar, bugunSana), qarzlar: g.qarzlar };
    });
    return { jami: jami, chip: chip, odamlar: odamlar, ochiqSoni: ochiq.length };
  }
  // Odam ekrani: shu odamning (kalit = odamKaliti) HAMMA ochiq qarzlari tanlangan tartibda; ochiq qarz qolmasa null (ekran ro'yxatga qaytadi).
  // Jami asosiy summa = qarz summalari (komissiyali qarzda qaytariladigan jami), qaytarilgan = to'lovlar yig'indisi.
  function odamKorinishi(qarzlar, kalit, bugunSana, tartib) {
    var ochiq = (qarzlar || []).filter(function (q) { return qarzOchiqmi(q) && odamKaliti(q) === kalit; });
    if (!ochiq.length) return null;
    var g = qarzlarniTartibla(ochiq, tartib, bugunSana)[0];
    var r = { kalit: kalit, shaxs: g.shaxs, yonalish: g.yonalish, summa: g.summa, tolangan: g.tolangan, qolgan: g.qolgan, otgan: 0, otganSoni: 0, foiz: tolashFoizi(g.tolangan, g.summa), qarzlar: [] };
    g.qarzlar.forEach(function (q) {
      var h = qarzMuddatHolati(q, bugunSana), ql = qarzQolgan(q), t = tolanganSumma(q);
      if (h.tur === 'otgan') { r.otgan += ql; r.otganSoni++; }
      r.qarzlar.push({ qarz: q, qolgan: ql, tolangan: t, foiz: tolashFoizi(t, q.summa), holat: h });
    });
    return r;
  }

  // ---- Qarzlar: muddatgacha jami kartasi (TZ-sinxronlash.md 58-band) ----
  // Faqat OLINGAN (yonalish 'oldim'), ochiq (o'chirilmagan, to'liq qaytarilmagan) qarzlar; summa = qolgan summa (qisman qaytarishdan keyin).
  // tugmalar: har xil muddatlar, eng erta sanadan boshlab; har biri YIG'MA: muddati shu kungacha (shu kun ham) bo'lgan hamma qarzlar
  // (muddati o'tganlar ham). hammasi: barcha ochiq olingan qarzlar (muddatsizlar faqat shu yerda). Olingan ochiq qarz bo'lmasa null.
  function muddatgachaJami(qarzlar) {
    var ochiq = (qarzlar || []).filter(function (q) { return q.yonalish === 'oldim' && qarzOchiqmi(q); });
    if (!ochiq.length) return null;
    var hammasi = { summa: 0, soni: 0 }, kunlar = {};
    ochiq.forEach(function (q) {
      var ql = qarzQolgan(q);
      hammasi.summa += ql; hammasi.soni++;
      if (q.muddat) { var k = kunlar[q.muddat] || (kunlar[q.muddat] = { summa: 0, soni: 0 }); k.summa += ql; k.soni++; }
    });
    var summa = 0, soni = 0;
    var tugmalar = Object.keys(kunlar).sort(matnTaqqos).map(function (sana) {
      summa += kunlar[sana].summa; soni += kunlar[sana].soni;
      return { sana: sana, summa: summa, soni: soni };
    });
    return { tugmalar: tugmalar, hammasi: hammasi };
  }
  // Kishi sahifasi (59-band, 0.62.0 dan 59.7): faqat shu kishidan (kalit = odamKaliti) OLINGAN ochiq qarzlar, qolgan summa.
  // Har sana tugmasi ALOHIDA: faqat muddati aynan shu kun bo'lgan qarzlar (yig'ma emas). hammasi = "Jami": hamma MUDDATLI qarzlar.
  // Muddatsizlar hech qayerga kirmaydi. Muddatli ochiq qarz bo'lmasa null (karta chiqmaydi).
  function odamMuddatgachaJami(qarzlar, kalit) {
    var kunlar = {}, jami = { summa: 0, soni: 0 };
    (qarzlar || []).forEach(function (q) {
      if (q.yonalish !== 'oldim' || !qarzOchiqmi(q) || odamKaliti(q) !== kalit || !q.muddat) return;
      var ql = qarzQolgan(q), k = kunlar[q.muddat] || (kunlar[q.muddat] = { summa: 0, soni: 0 });
      k.summa += ql; k.soni++; jami.summa += ql; jami.soni++;
    });
    var tugmalar = Object.keys(kunlar).sort(matnTaqqos).map(function (sana) { return { sana: sana, summa: kunlar[sana].summa, soni: kunlar[sana].soni }; });
    return tugmalar.length ? { tugmalar: tugmalar, hammasi: jami } : null;
  }
  // Kishi kartasidagi sana yozuvi (59.7): "30-noyabr" (boshqa yilda "15-yanvar 2027")
  function muddatKunSarlavhasi(sana, bugunSana) {
    var p = sanaQismlari(sana), b = sanaQismlari(bugunSana);
    return p.d + '-' + OY_NOMLARI[p.m - 1].toLowerCase() + (p.y === b.y ? '' : ' ' + p.y);
  }
  // ---- Qarzlar: umumiy to'lov — eng eski qarzdan yopish (TZ-sinxronlash.md 60-band) ----
  // Shu kishidan (kalit = odamKaliti) OLINGAN ochiq qarzlar navbati: olingan sana va vaqt bo'yicha, teng bo'lsa oldin kiritilgani
  // (yaratilgan), keyin id. Summa navbat bilan taqsimlanadi; har qarzga uning QOLGAN summasidan ko'p tushmaydi.
  // Natija: { qatorlar: [{ qarz, qolgan, tolov, keyin, holat: 'yopildi' | 'qisman' | 'tegilmaydi' }], summa, jamiQarz, yopiladi (soni),
  //   qoladi (to'lovdan keyin jami qarz), ortiqcha, tayyor (Tasdiqlash ishlaydimi) }
  function umumiyTolovRejasi(qarzlar, kalit, summaMatn) {
    var navbat = (qarzlar || []).filter(function (q) { return q.yonalish === 'oldim' && qarzOchiqmi(q) && odamKaliti(q) === kalit; });
    navbat.sort(function (a, b) {
      return matnTaqqos(sanaVaqtKaliti(a.sana, a.vaqt), sanaVaqtKaliti(b.sana, b.vaqt)) || matnTaqqos(a.yaratilgan || '', b.yaratilgan || '') || matnTaqqos(String(a.id), String(b.id));
    });
    var t = summaTekshir(summaMatn), summa = t.xato ? 0 : t.summa, qoldiq = summa, jamiQarz = 0, yopiladi = 0;
    var qatorlar = navbat.map(function (q) {
      var ql = qarzQolgan(q), tolov = Math.min(ql, qoldiq);
      qoldiq -= tolov; jamiQarz += ql;
      var holat = tolov === 0 ? 'tegilmaydi' : tolov === ql ? 'yopildi' : 'qisman';
      if (holat === 'yopildi') yopiladi++;
      return { qarz: q, qolgan: ql, tolov: tolov, keyin: ql - tolov, holat: holat };
    });
    var ortiqcha = Math.max(0, summa - jamiQarz);
    return { qatorlar: qatorlar, summa: summa, jamiQarz: jamiQarz, yopiladi: yopiladi, qoladi: Math.max(0, jamiQarz - summa), ortiqcha: ortiqcha,
      tayyor: summa > 0 && ortiqcha === 0 && qatorlar.length > 0 };
  }
  // ---- Qarzlar arxivi: yangi ko'rinish (61-band). Hammasi mavjud maydonlardan hisoblanadi (yangi maydon yo'q) ----
  // Qarzni yopgan to'lov: o'chirilmagan to'lovlar sana+vaqt (teng bo'lsa id) tartibida yig'ilib, jami qarz summasiga yetgan to'lov. Yopilmagan yoki to'lovsiz bo'lsa null.
  function qarzniYopganTolov(q) {
    if (!q || !qarzYopilganmi(q)) return null;
    function kalit(t) { return sanaVaqtKaliti(t.sana || '', t.vaqt) + ' ' + (t.id || ''); }
    var tl = (q.tolovlar || []).filter(function (t) { return t && t.deleted !== true; }).sort(function (a, b) { return matnTaqqos(kalit(a), kalit(b)); });
    var yigindi = 0;
    for (var i = 0; i < tl.length; i++) { yigindi += tl[i].summa; if (yigindi >= q.summa) return tl[i]; }
    return null;
  }
  // Yopilgan sana: yopgan to'lov sanasi; to'lov bo'lmasa (summa 0) qarz sanasi
  function qarzYopilganSana(q) { var t = qarzniYopganTolov(q); return t ? t.sana : q.sana; }
  // Belgi: muddat yo'q — 'muddatsiz'; yopilgan sana muddatdan kech emas — 'muddatida'; aks holda 'kech' va necha kun
  function arxivMuddatHolati(q, yopSana) {
    if (!q.muddat) return { tur: 'muddatsiz', kun: 0 };
    var kun = kunFarqi(q.muddat, yopSana);
    return kun > 0 ? { tur: 'kech', kun: kun } : { tur: 'muddatida', kun: 0 };
  }
  // Oy tanlagich: n oy suradi; bugungi oydan keyingi (kelajak) oyga o'tilmaydi — null
  function arxivOySur(oy, n, bugunSana) {
    var y = oyKalitiSur(oy, n);
    return y > bugunSana.slice(0, 7) ? null : y;
  }
  function arxivOyNomi(oy) { return OY_NOMLARI[parseInt(oy.slice(5, 7), 10) - 1] + ' ' + oy.slice(0, 4); }
  // Guruh sarlavhasi: "29-noyabr, yakshanba"; boshqa yilda yil qo'shiladi: "29-noyabr 2025, shanba"
  function arxivKunSarlavhasi(sana, bugunSana) {
    var p = sanaQismlari(sana);
    return p.d + '-' + OY_NOMLARI[p.m - 1].toLowerCase() + (sana.slice(0, 4) === bugunSana.slice(0, 4) ? '' : ' ' + p.y) + ', ' + haftaKuni(sana).toLowerCase();
  }
  // ---- Umumiy to'lov guruhi (63-band). Guruh belgisi saqlanmaydi (60.4; server ustuni qo'shilmadi, 63.2): bitta umumiy to'lovning bo'laklari —
  // shu kishidan OLINGAN qarzlarning o'chirilmagan to'lovlari, bir xil sana, vaqt (daqiqa) va hisobda, kamida 2 ta. Arxiv (61), qarz tarixi (62),
  // Tarix va sanani o'zgartirish shu bitta kalitdan foydalanadi.
  function umumiyGuruhKaliti(q, t) {
    if (!q || !t || q.deleted === true || t.deleted === true || q.yonalish !== 'oldim') return null;
    return [odamKaliti(q), t.sana, t.vaqt || '00:00', t.hisob_id].join('\u0001');
  }
  // Barcha guruhlar (2+ bo'lak): { kalit: { kalit, shaxs, sana, vaqt, hisob_id, summa, bolaklar: [{ qarz, tolov }] } }. Bo'laklar qarz sanasi bo'yicha (eskisi oldin).
  function umumiyTolovGuruhlari(qarzlar) {
    var x = {};
    (qarzlar || []).forEach(function (q) {
      (q && q.tolovlar || []).forEach(function (t) {
        var k = umumiyGuruhKaliti(q, t);
        if (!k) return;
        var g = x[k] || (x[k] = { kalit: k, shaxs: q.shaxs, sana: t.sana, vaqt: t.vaqt || '00:00', hisob_id: t.hisob_id, summa: 0, bolaklar: [] });
        g.summa += t.summa;
        g.bolaklar.push({ qarz: q, tolov: t });
      });
    });
    var r = {};
    Object.keys(x).forEach(function (k) {
      if (x[k].bolaklar.length < 2) return;
      x[k].bolaklar.sort(function (a, b) {
        return matnTaqqos(sanaVaqtKaliti(a.qarz.sana, a.qarz.vaqt), sanaVaqtKaliti(b.qarz.sana, b.qarz.vaqt)) || matnTaqqos(a.qarz.yaratilgan || '', b.qarz.yaratilgan || '') || matnTaqqos(String(a.qarz.id), String(b.qarz.id));
      });
      r[k] = x[k];
    });
    return r;
  }
  function umumiyTolovGuruhi(qarzlar, kalit) { return umumiyTolovGuruhlari(qarzlar)[kalit] || null; }
  // To'lov umumiy to'lovning qismimi (62-band qarz tarixi uchun)
  function umumiyTolovQismimi(qarzlar, q, t) {
    var k = umumiyGuruhKaliti(q, t);
    return !!k && !!umumiyTolovGuruhlari(qarzlar)[k];
  }
  // Guruh ekrani bo'laklari: { qarz, tolov, holat: 'yopildi' (shu to'lov qarzni yopgan) | 'qisman' }
  function umumiyGuruhBolaklari(g) {
    return g.bolaklar.map(function (b) {
      var yop = qarzniYopganTolov(b.qarz);
      return { qarz: b.qarz, tolov: b.tolov, holat: yop && yop.id === b.tolov.id ? 'yopildi' : 'qisman' };
    });
  }
  // Tarix: filtrdan o'tgan qarz satrlarida bitta umumiy to'lovning to'lov satrlari BITTA satrga birlashadi (birinchisi turgan joyda):
  // { turi: 'umumiy', kalit, shaxs, yonalish: 'oldim', sana, vaqt, hisob_id, summa: jami, soni, bolaklar: [satr], yaratilgan }.
  // Summa bir marta (jami) qo'shiladi, bo'laklar alohida qolmaydi — kun jamida ikki marta sanalmaydi.
  function qarzSatrlariniGuruhla(satrlar) {
    function kalit(x) { return x.turi === 'tolov' && x.yonalish === 'oldim' ? [nomKaliti(x.shaxs) + '|oldim', x.sana, x.vaqt || '00:00', x.hisob_id].join('\u0001') : null; }
    var soni = {};
    satrlar.forEach(function (x) { var k = kalit(x); if (k) soni[k] = (soni[k] || 0) + 1; });
    var g = {}, r = [];
    satrlar.forEach(function (x) {
      var k = kalit(x);
      if (!k || soni[k] < 2) { r.push(x); return; }
      if (!g[k]) {
        g[k] = { turi: 'umumiy', id: 'u:' + k, kalit: k, shaxs: x.shaxs, yonalish: 'oldim', sana: x.sana, vaqt: x.vaqt || '00:00', hisob_id: x.hisob_id, summa: 0, soni: 0, bolaklar: [], izoh: '', yaratilgan: '' };
        r.push(g[k]);
      }
      g[k].summa += x.summa; g[k].soni++; g[k].bolaklar.push(x);
      if ((x.yaratilgan || '') > g[k].yaratilgan) g[k].yaratilgan = x.yaratilgan || '';
    });
    return r;
  }
  // Guruh sanasini o'zgartirish: BARCHA bo'laklarning sana va vaqti birga; summa, hisob va id o'zgarmaydi. Har bo'lak oddiy to'lov kabi
  // tekshiriladi (Calc.tolovniTekshir: kelajak emas, qarz vaqtidan oldin emas). Natija: { qarzlar: yangilangan qarzlar, kalit: yangi kalit } yoki { xato }.
  function umumiyGuruhSanasiniOzgartir(qarzlar, kalit, sana, vaqt, hozirgi) {
    var g = umumiyTolovGuruhi(qarzlar, kalit);
    if (!g) return { xato: 'Umumiy to\'lov topilmadi' };
    var yangilar = [], xato = null;
    g.bolaklar.forEach(function (b) {
      if (xato) return;
      var r = tolovniTekshir(b.qarz, { summa: String(b.tolov.summa), hisob: b.tolov.hisob_id, sana: sana, vaqt: vaqt }, hozirgi, b.tolov.id);
      if (r.xato) { xato = b.qarz.shaxs + ' (' + sanaKorsat(b.qarz.sana) + '): ' + r.xato; return; }
      yangilar.push(qarzniYangilash(Object.assign({}, b.qarz, { tolovlar: b.qarz.tolovlar.map(function (t) { return t.id === b.tolov.id ? Object.assign({}, t, { sana: sana, vaqt: vaqt }) : t; }) })));
    });
    if (xato) return { xato: xato };
    return { qarzlar: yangilar, kalit: umumiyGuruhKaliti(g.bolaklar[0].qarz, { sana: sana, vaqt: vaqt, hisob_id: g.hisob_id }) };
  }
  // Arxivdagi qarz tarixi (62-band), vaqt tartibida: olindi/berildi, har o'chirilmagan qaytarish (umumiy to'lov qismi alohida), oxirida muddat (bo'lsa).
  // Qator: { tur: 'olindi' | 'berildi' | 'tolov' | 'umumiy' | 'muddat', sana, summa (muddatda 0) }.
  function arxivTarixi(qarzlar, q) {
    function kalit(t) { return sanaVaqtKaliti(t.sana || '', t.vaqt) + ' ' + (t.id || ''); }
    var r = [{ tur: q.yonalish === 'berdim' ? 'berildi' : 'olindi', sana: q.sana, summa: q.summa }];
    (q.tolovlar || []).filter(function (t) { return t && t.deleted !== true; }).sort(function (a, b) { return matnTaqqos(kalit(a), kalit(b)); }).forEach(function (t) {
      r.push({ tur: umumiyTolovQismimi(qarzlar, q, t) ? 'umumiy' : 'tolov', sana: t.sana, summa: t.summa });
    });
    if (q.muddat) r.push({ tur: 'muddat', sana: q.muddat, summa: 0 });
    return r;
  }
  // Arxiv ko'rinishi. oy: 'YYYY-MM' (yopilgan oy), filtr: 'hammasi' | 'oldim' | 'berdim'.
  // jami — tanlangan oyda yopilgan, filtrga mos qarzlar (62-band): { summa, soni, muddatida }.
  // kunlar — filtrga mos qarzlar yopilgan kuni bo'yicha, yangisi tepada: { sana, summa, bloklar }.
  // Blok: { tur: 'qator', qator } yoki { tur: 'umumiy', shaxs, qatorlar } — bitta umumiy to'lov (60-band) bilan yopilgan 2+ qarz:
  // olingan, bir kishi, yopgan to'lovlari bir xil sana, vaqt va hisobda (umumiy to'lov izohi saqlanmaydi, 60.4 — shuning uchun shu belgilar bo'yicha).
  // Qator: { qarz, yopSana, yopVaqt, holat }.
  function yopilganArxiv(qarzlar, oy, filtr) {
    var hammasi = [];
    (qarzlar || []).forEach(function (q) {
      if (!q || q.deleted === true || !qarzYopilganmi(q)) return;
      var t = qarzniYopganTolov(q), yopSana = t ? t.sana : q.sana;
      if (String(yopSana).slice(0, 7) !== oy) return;
      hammasi.push({ qarz: q, yopSana: yopSana, yopVaqt: t ? (t.vaqt || '00:00') : (q.vaqt || '00:00'), tolov: t, holat: arxivMuddatHolati(q, yopSana) });
    });
    var mos = hammasi.filter(function (r) { return !filtr || filtr === 'hammasi' || r.qarz.yonalish === filtr; });
    var jami = { summa: 0, soni: mos.length, muddatida: 0 };   // 62-band: karta ham tanlangan filtr bo'yicha
    mos.forEach(function (r) { jami.summa += r.qarz.summa; if (r.holat.tur === 'muddatida') jami.muddatida++; });
    mos.sort(function (a, b) {
      return matnTaqqos(sanaVaqtKaliti(b.yopSana, b.yopVaqt), sanaVaqtKaliti(a.yopSana, a.yopVaqt)) ||
        matnTaqqos(sanaVaqtKaliti(b.qarz.sana, b.qarz.vaqt), sanaVaqtKaliti(a.qarz.sana, a.qarz.vaqt)) || matnTaqqos(String(a.qarz.id), String(b.qarz.id));
    });
    function umumiyKalit(r) { return umumiyGuruhKaliti(r.qarz, r.tolov); }   // 63-band: umumiy to'lov kaliti bitta joyda
    var soni = {};
    mos.forEach(function (r) { var k = umumiyKalit(r); if (k) soni[k] = (soni[k] || 0) + 1; });
    var kunlar = [], kunXarita = {}, guruhXarita = {};
    mos.forEach(function (r) {
      var kun = kunXarita[r.yopSana];
      if (!kun) { kun = kunXarita[r.yopSana] = { sana: r.yopSana, summa: 0, bloklar: [] }; kunlar.push(kun); }
      kun.summa += r.qarz.summa;
      var k = umumiyKalit(r);
      if (k && soni[k] >= 2) {
        if (!guruhXarita[k]) {
          guruhXarita[k] = { tur: 'umumiy', shaxs: r.qarz.shaxs, qatorlar: [] };
          kun.bloklar.push(guruhXarita[k]);
        }
        guruhXarita[k].qatorlar.push(r);
      } else kun.bloklar.push({ tur: 'qator', qator: r });
    });
    return { oy: oy, jami: jami, kunlar: kunlar };
  }
  // Tanlov: avvalgi tanlov (sana yoki 'hammasi') hali bor bo'lsa o'sha, aks holda eng yaqin muddat (birinchi tugma), muddat yo'q bo'lsa 'hammasi'
  function muddatgachaTanlov(m, oldingi) {
    if (!m) return null;
    if ((oldingi === 'hammasi' && m.hammasi) || m.tugmalar.some(function (t) { return t.sana === oldingi; })) return oldingi;
    return m.tugmalar.length ? m.tugmalar[0].sana : 'hammasi';
  }
  // Tugma matni "5-dek", sarlavha "5-dekabrgacha"; boshqa yilda yil qo'shiladi: "5-dek 2027", "5-dekabr 2027-yilgacha"
  function muddatTugmaNomi(sana, bugunSana) {
    var p = sanaQismlari(sana), b = sanaQismlari(bugunSana);
    return p.d + '-' + OY_QISQA[p.m - 1].toLowerCase() + (p.y === b.y ? '' : ' ' + p.y);
  }
  function muddatSarlavhasi(sana, bugunSana) {
    var p = sanaQismlari(sana), b = sanaQismlari(bugunSana);
    return p.d + '-' + OY_NOMLARI[p.m - 1].toLowerCase() + (p.y === b.y ? 'gacha' : ' ' + p.y + '-yilgacha');
  }

  // Hisobga bog'langan ochiq qarzlar (hisobni arxivlashdan oldin ogohlantirish uchun): shu hisobdan berilgan/olingan
  // yoki shu hisobga to'lov qilingan, hali yopilmagan qarzlar
  function hisobgaBogliqQarzlar(qarzlar, hisobId) {
    return qarzlar.filter(function (q) {
      return !qarzYopilganmi(q) && (q.hisob_id === hisobId || (q.tolovlar || []).some(function (t) { return t.hisob_id === hisobId; }));
    });
  }

  // ---- Zaxira va eksport (TZ F9) ----
  // Mavzu (sozlamalarda `tema`): qurilma sozlamasi, yorug' yoki qorong'i
  var TEMALAR = ['qurilma', 'yorug', 'qorongi'];
  function temaTogrimi(t) { return TEMALAR.indexOf(t) !== -1; }

  // ---- Mahalliy ID lar UUID ga o'tadi, har qatorda updated_at va deleted (S3, sxema 7) ----
  var UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  function uuidTogrimi(s) { return typeof s === 'string' && UUID_RE.test(s); }
  // v4 UUID. crypto.randomUUID bo'lmasa (oddiy http), getRandomValues dan yig'iladi: ID har doim UUID bo'ladi.
  function uuidYarat() {
    var k = global.crypto;
    if (k && typeof k.randomUUID === 'function') return k.randomUUID();
    var b = new Uint8Array(16), i;
    if (k && k.getRandomValues) k.getRandomValues(b); else for (i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    var h = ''; for (i = 0; i < 16; i++) h += (b[i] + 256).toString(16).slice(1);
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  // sozlamalar to'plamidagi faqat shu qurilmaga tegishli yozuvlar: zaxiraga kirmaydi, tiklash ularni o'chirmaydi
  var YEREL_KALITLAR = ['pin', 'migratsiya-zaxira', 'yuklash', 'sinxron', 'sinxron-navbat', 'rozilik', 'import-tarixi'];   // 'yuklash' (S4): serverga yuklash holati (faqat shu qurilmada)
  function yerelKalitmi(x) { return !!x && YEREL_KALITLAR.indexOf(x.kalit) !== -1; }

  // Mantiqiy o'chirilgan (deleted) qatorlar ko'rinmaydi. Qarzning o'chirilgan to'lovlari ham.
  function jonliQarz(q) {
    if (!q || !Array.isArray(q.tolovlar) || !q.tolovlar.some(function (t) { return t && t.deleted === true; })) return q;
    var y = Object.assign({}, q); y.tolovlar = q.tolovlar.filter(function (t) { return !(t && t.deleted === true); });
    return y;
  }
  function jonlilar(toplam, qatorlar) {
    var r = (qatorlar || []).filter(function (x) { return !(x && x.deleted === true); });
    return toplam === 'qarzlar' ? r.map(jonliQarz) : r;
  }

  // Qarz saqlanganda to'lovlar ro'yxatini bazadagi bilan birlashtiradi: yangi to'lov — updated_at, o'zgargani — updated_at yangilanadi,
  // ro'yxatdan olib tashlangani butunlay o'chmaydi: deleted = true (mantiqiy o'chirish). Sof funksiya.
  function tolovlarniBirlashtir(mavjud, yangi, hozirISO, yangiIdFn) {
    mavjud = mavjud || [];
    var mid = {}, korilgan = {}, chiq = [];
    mavjud.forEach(function (t) { if (t && t.id !== undefined) mid[t.id] = t; });
    function mazmun(t) { var o = Object.assign({}, t); delete o.updated_at; delete o.deleted; return JSON.stringify(Object.keys(o).sort().map(function (k) { return [k, o[k]]; })); }
    (yangi || []).forEach(function (t) {
      var id = t.id || (yangiIdFn || uuidYarat)();
      var eski = mid[id], o = Object.assign({}, t, { id: id, deleted: false });
      korilgan[id] = true;
      o.updated_at = eski && eski.deleted !== true && mazmun(eski) === mazmun(o) && eski.updated_at ? eski.updated_at : hozirISO;
      chiq.push(o);
    });
    mavjud.forEach(function (t) {
      if (!t || korilgan[t.id]) return;
      chiq.push(t.deleted === true ? t : Object.assign({}, t, { deleted: true, updated_at: hozirISO }));
    });
    return chiq;
  }

  // Sxema 6 -> 7. Sof funksiya (kiritilgan obyektlarga tegmaydi). m: { hisoblar, kategoriyalar, yozuvlar, byudjetlar, qarzlar, sozlamalar }.
  // - UUID bo'lmagan ID lar yangi UUID ga almashtiriladi (eski qiymat `eski_id` da qoladi: eksportdagi Y-000123 raqamlari tartibi o'zgarmasin);
  //   to'g'ri UUID lar o'zgarmaydi (kichik harfga keltiriladi). Takror ishlasa ham hech narsa o'zgarmaydi.
  // - Bog'lovchi maydonlar (hisob_id, qabul_hisob_id, kategoriya_id, to'lovdagi hisob_id) yangi ID larga o'tkaziladi. Topilmagan (avvaldan
  //   uzilgan) havola o'zgarishsiz qoladi va hisobotda sanaladi.
  // - Har qatorga updated_at (bo'lmasa yaratilgan vaqtidan, u yo'q bo'lsa hozirgi) va deleted = false qo'shiladi.
  // - Byudjetga id, sozlamalarning `asosiy` yozuviga id beriladi. Hech narsa o'chirilmaydi.
  function uuidgaOtkazish(m, opts) {
    opts = opts || {};
    var yangiIdFn = opts.yangiId || uuidYarat, hozirISO = opts.hozir || new Date().toISOString();
    var ishlatilgan = {}, hisobot = { ozgargan: { hisoblar: 0, kategoriyalar: 0, yozuvlar: 0, qarzlar: 0, tolovlar: 0 }, uzilgan: 0 };
    function yangiIdOl(eski) {
      var kichik = typeof eski === 'string' ? eski.toLowerCase() : '', id = uuidTogrimi(kichik) && !ishlatilgan[kichik] ? kichik : null;
      while (!id || ishlatilgan[id]) id = yangiIdFn();
      ishlatilgan[id] = true;
      return id;
    }
    function xarita(qatorlar) { var x = {}; (qatorlar || []).forEach(function (q) { if (q && q.id !== undefined && !Object.prototype.hasOwnProperty.call(x, q.id)) x[q.id] = yangiIdOl(q.id); }); return x; }
    function havola(xr, v) {
      if (v === null || v === undefined || v === '') return v;
      if (Object.prototype.hasOwnProperty.call(xr, v)) return xr[v];
      hisobot.uzilgan++;
      return v;
    }
    function vaqtBelgisi(x) {
      if (typeof x.updated_at === 'string' && x.updated_at) return x.updated_at;
      var d = new Date(x.yaratilgan);
      return x.yaratilgan && !isNaN(d.getTime()) ? d.toISOString() : hozirISO;
    }
    function qator(q, id, hisoblagich) {
      var y = Object.assign({}, q);
      if (q.id !== undefined && id !== q.id) { y.eski_id = q.eski_id !== undefined ? q.eski_id : q.id; if (hisoblagich) hisobot.ozgargan[hisoblagich]++; }
      y.id = id; y.updated_at = vaqtBelgisi(q); y.deleted = q.deleted === true;
      return y;
    }
    var H = xarita(m.hisoblar), K = xarita(m.kategoriyalar), Y = xarita(m.yozuvlar), Q = xarita(m.qarzlar);
    var n = Object.assign({}, m);
    n.hisoblar = (m.hisoblar || []).map(function (h) { return qator(h, H[h.id] !== undefined ? H[h.id] : yangiIdOl(), 'hisoblar'); });
    n.kategoriyalar = (m.kategoriyalar || []).map(function (k) { return qator(k, K[k.id] !== undefined ? K[k.id] : yangiIdOl(), 'kategoriyalar'); });
    n.yozuvlar = (m.yozuvlar || []).map(function (y) {
      var z = qator(y, Y[y.id] !== undefined ? Y[y.id] : yangiIdOl(), 'yozuvlar');
      z.hisob_id = havola(H, y.hisob_id);
      if (y.qabul_hisob_id !== undefined) z.qabul_hisob_id = havola(H, y.qabul_hisob_id);
      if (y.kategoriya_id !== undefined) z.kategoriya_id = havola(K, y.kategoriya_id);
      return z;
    });
    n.byudjetlar = (m.byudjetlar || []).map(function (b) {
      var z = Object.assign({}, b);
      z.id = yangiIdOl(b.id); z.updated_at = vaqtBelgisi(b); z.deleted = b.deleted === true;
      z.kategoriya_id = b.kategoriya_id === 'umumiy' ? 'umumiy' : havola(K, b.kategoriya_id);
      return z;
    });
    n.qarzlar = (m.qarzlar || []).map(function (q) {
      var z = qator(q, Q[q.id] !== undefined ? Q[q.id] : yangiIdOl(), 'qarzlar');
      z.hisob_id = havola(H, q.hisob_id);
      z.tolovlar = (q.tolovlar || []).map(function (t) {
        var id = yangiIdOl(t.id), w = Object.assign({}, t);
        if (t.id !== undefined && id !== t.id) { w.eski_id = t.eski_id !== undefined ? t.eski_id : t.id; hisobot.ozgargan.tolovlar++; }
        w.id = id; w.updated_at = vaqtBelgisi(t); w.deleted = t.deleted === true; w.hisob_id = havola(H, t.hisob_id);
        return w;
      });
      return z;
    });
    n.sozlamalar = (m.sozlamalar || []).map(function (s) {
      if (!s || s.kalit !== 'asosiy') return s;
      return Object.assign({}, s, { id: uuidTogrimi(s.id) ? s.id : yangiIdOl(), updated_at: typeof s.updated_at === 'string' && s.updated_at ? s.updated_at : hozirISO, deleted: s.deleted === true });
    });
    return { malumot: n, hisobot: hisobot };
  }

  // Mahalliy ma'lumotni eski versiyadan joriyga o'tkazadi (1 -> 2 ... 8 -> 9). Sof funksiya; hech narsa o'chirilmaydi.
  // opts: { yangiId, hozir, sxema }. Natija: { malumot, hisobot }
  function malumotniYangilash(m, eski, opts) {
    opts = opts || {};
    var n = {
      hisoblar: (m.hisoblar || []).map(hisobniYangilash),
      kategoriyalar: (m.kategoriyalar || []).map(kategoriyaniYangilash),
      yozuvlar: eski < 2 ? (m.yozuvlar || []).map(yozuvniYangilash) : (m.yozuvlar || []).slice(),
      byudjetlar: (m.byudjetlar || []).slice(),
      qarzlar: (m.qarzlar || []).map(qarzniYangilash),
      sozlamalar: (m.sozlamalar || []).map(function (s) {
        return s && s.kalit === 'asosiy' ? Object.assign({}, s, { balans_yashirin: typeof s.balans_yashirin === 'boolean' ? s.balans_yashirin : false, tema: temaTogrimi(s.tema) ? s.tema : 'qurilma' }) : s;
      })
    };
    var hisobot = null;
    if (eski < 7) { var r = uuidgaOtkazish(n, opts); n = r.malumot; hisobot = r.hisobot; }
    // 8 -> 9: yozuvlarga ixtiyoriy `qarz_bog_id` (qarz komissiyasi -> qarz): eski yozuvlarda yo'q, hech narsa yozilmaydi.
    // 7 -> 8: yozuvlarga ixtiyoriy `bog_id` (komissiya -> o'tkazma). Eski yozuvlarda u yo'q va yozilmaydi: hech narsa o'zgarmaydi.
    if (opts.sxema) n.sozlamalar = n.sozlamalar.map(function (s) { return s && s.kalit === 'asosiy' ? Object.assign({}, s, { sxema_versiyasi: opts.sxema }) : s; });
    return { malumot: n, hisobot: hisobot };
  }

  var ZAXIRA_TOPLAMLARI = ['hisoblar', 'yozuvlar', 'kategoriyalar', 'byudjetlar', 'qarzlar', 'sozlamalar'];

  function sanaYaroqli(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return d.getUTCFullYear() === +p[0] && d.getUTCMonth() === +p[1] - 1 && d.getUTCDate() === +p[2];
  }

  // Zaxira fayli obyekti: hamma to'plam, sxema versiyasi va har to'plam soni (fayl butunligini tekshirish uchun).
  // malumot: { hisoblar, yozuvlar, kategoriyalar, byudjetlar, qarzlar, sozlamalar }; sxema — joriy sxema versiyasi
  function zaxiraYasash(malumot, sxema, hozirgi) {
    var f = { ilova: 'moliya', sxema_versiyasi: sxema, zaxira_vaqti: (hozirgi || new Date()).toISOString(), soni: {} };
    ZAXIRA_TOPLAMLARI.forEach(function (t) { f[t] = (malumot[t] || []).filter(function (x) { return !(t === 'sozlamalar' && yerelKalitmi(x)); }); f.soni[t] = f[t].length; });   // PIN va ichki nusxa zaxiraga kirmaydi
    return f;
  }

  // Zaxira matnini tekshiradi va joriy sxemaga o'tkazadi. HECH NARSAGA TEGMAYDI (faqat yangi obyekt qaytaradi).
  // Rad etiladi: JSON emas / yarim, boshqa ilovaniki, noma'lum yoki yangi sxema, to'plam yetishmaydi, sonlar mos emas, buzuq yozuvlar,
  // yo'q hisob/kategoriyaga havolalar, takroriy id, ortiqcha to'lov. Vaqti hozirdan keyin bo'lgan yozuv rad etilmaydi (TZ F9): sanaladi,
  // ro'yxatda "Kelajak" belgisi bilan ko'rinadi. Natija: { malumot, soni, kelajak: { yozuv, qarz, tolov }, eskiSxema } yoki { xato }
  function zaxiraniTekshir(matn, sxema, hozirgi) {
    try { return zaxiraniTekshirIch(matn, sxema, hozirgi || hozir()); } catch (e) {
      return { xato: e && e.zaxira ? e.message : 'Zaxira fayli buzuq: ' + (e && e.message ? e.message : e) };
    }
  }
  function rad(xabar) { var e = new Error(xabar); e.zaxira = true; throw e; }
  function zaxiraniTekshirIch(matn, sxema, h) {
    if (typeof matn !== 'string' || !matn.trim()) rad('Fayl bo\'sh');
    var f;
    try { f = JSON.parse(matn.charCodeAt(0) === 0xFEFF ? matn.slice(1) : matn); } catch (e) { rad('Fayl buzuq yoki yarim (JSON o\'qilmadi)'); }
    if (!f || typeof f !== 'object' || Array.isArray(f)) rad('Bu ' + ILOVA.nom + ' zaxira fayli emas');
    if (f.ilova !== 'moliya') rad('Bu ' + ILOVA.nom + ' zaxira fayli emas');   // 'moliya' — zaxira faylidagi ichki belgi (eski zaxiralar uchun o'zgarmaydi)
    var v = f.sxema_versiyasi;
    if (typeof v !== 'number' || v !== Math.floor(v) || v < 1) rad('Zaxira faylida sxema versiyasi yo\'q yoki noto\'g\'ri');
    if (v > sxema) rad('Zaxira yangiroq versiyadagi ilovadan olingan (sxema ' + v + '). Avval ilovani yangilang');
    ZAXIRA_TOPLAMLARI.forEach(function (t) {
      if (!Array.isArray(f[t])) rad('Zaxira to\'liq emas: "' + t + '" bo\'limi yo\'q');
      f[t].forEach(function (x, i) { if (!x || typeof x !== 'object' || Array.isArray(x)) rad('"' + t + '" ' + (i + 1) + '-qatori buzuq'); });
    });
    if (f.soni) ZAXIRA_TOPLAMLARI.forEach(function (t) { if (f.soni[t] !== undefined && f.soni[t] !== f[t].length) rad('Zaxira to\'liq emas: "' + t + '" da ' + f.soni[t] + ' ta bo\'lishi kerak edi, ' + f[t].length + ' ta bor'); });

    function butun(x) { return typeof x === 'number' && isFinite(x) && x === Math.floor(x); }
    function musbat(x) { return butun(x) && x > 0 && x <= 999999999999999; }
    function matnli(x) { return typeof x === 'string' && x.trim() !== ''; }
    var ids = {};
    ZAXIRA_TOPLAMLARI.forEach(function (t) {
      if (t === 'sozlamalar' || t === 'byudjetlar') return;
      ids[t] = {};
      f[t].forEach(function (x, i) {
        if (!matnli(x.id)) rad('"' + t + '" ' + (i + 1) + '-qatorida id yo\'q');
        if (ids[t][x.id]) rad('"' + t + '" da takroriy id: ' + x.id);
        ids[t][x.id] = x;
      });
    });
    // S3: mantiqiy o'chirish belgisi va o'zgarish vaqti (zaxirada bo'lsa, to'g'ri turda bo'lishi kerak)
    ['hisoblar', 'kategoriyalar', 'yozuvlar', 'byudjetlar', 'qarzlar'].forEach(function (t) {
      f[t].forEach(function (x, i) {
        if (x.deleted !== undefined && typeof x.deleted !== 'boolean') rad('"' + t + '" ' + (i + 1) + '-qatorida o\'chirilgan belgisi noto\'g\'ri');
        if (x.updated_at !== undefined && (typeof x.updated_at !== 'string' || !x.updated_at)) rad('"' + t + '" ' + (i + 1) + '-qatorida o\'zgarish vaqti noto\'g\'ri');
      });
    });
    f.hisoblar.forEach(function (x, i) {
      var n = (i + 1) + '-hisobda ';
      if (!matnli(x.nom)) rad(n + 'nom yo\'q');
      if (HISOB_TURLARI.indexOf(x.tur) === -1) rad(n + 'tur noto\'g\'ri');
      if (x.belgi !== undefined && (typeof x.belgi !== 'string' || !x.belgi)) rad(n + 'belgi noto\'g\'ri');
      if (x.rang !== undefined && (typeof x.rang !== 'string' || !x.rang)) rad(n + 'rang noto\'g\'ri');
      if (x.oxirgi4 !== undefined && (typeof x.oxirgi4 !== 'string' || (x.oxirgi4 !== '' && !/^\d{4}$/.test(x.oxirgi4)))) rad(n + 'karta raqamining oxirgi 4 raqami noto\'g\'ri');
      if (!butun(x.boshlangich_qoldiq)) rad(n + 'boshlang\'ich qoldiq noto\'g\'ri');
      if (x.arxivlangan !== undefined && typeof x.arxivlangan !== 'boolean') rad(n + 'arxiv belgisi noto\'g\'ri');
    });
    if (!f.hisoblar.some(function (x) { return !x.arxivlangan && x.deleted !== true; })) rad('Zaxirada bitta ham faol hisob yo\'q');
    f.kategoriyalar.forEach(function (x, i) {
      var n = (i + 1) + '-kategoriyada ';
      if (!matnli(x.nom)) rad(n + 'nom yo\'q');
      if (x.tur !== 'daromad' && x.tur !== 'xarajat') rad(n + 'tur noto\'g\'ri');
      if (x.belgi !== undefined && (typeof x.belgi !== 'string' || !x.belgi)) rad(n + 'belgi noto\'g\'ri');
    });
    var kelajak = { yozuv: 0, qarz: 0, tolov: 0 };
    f.yozuvlar.forEach(function (x, i) {
      var n = (i + 1) + '-yozuvda ';
      if (['daromad', 'xarajat', 'otkazma'].indexOf(x.tur) === -1) rad(n + 'tur noto\'g\'ri');
      if (!musbat(x.summa)) rad(n + 'summa noto\'g\'ri');
      if (!sanaYaroqli(x.sana)) rad(n + 'sana noto\'g\'ri');
      if (x.vaqt !== undefined && !vaqtFormatiTogrimi(x.vaqt)) rad(n + 'vaqt noto\'g\'ri');
      if (!ids.hisoblar[x.hisob_id]) rad(n + 'hisob topilmadi');
      if (x.tur === 'otkazma') {
        if (!ids.hisoblar[x.qabul_hisob_id]) rad(n + 'qabul qiluvchi hisob topilmadi');
        if (x.qabul_hisob_id === x.hisob_id) rad(n + 'o\'tkazma bir hisobning o\'zida');
      } else {
        var k = ids.kategoriyalar[x.kategoriya_id];
        if (!k) rad(n + 'kategoriya topilmadi');
        if (k.tur !== x.tur) rad(n + 'kategoriya turi yozuv turiga mos emas');
      }
      if (x.izoh !== undefined && typeof x.izoh !== 'string') rad(n + 'izoh noto\'g\'ri');
      if (x.qarz_bog_id !== undefined && x.qarz_bog_id !== null && !matnli(x.qarz_bog_id)) rad(n + 'bog\'langan qarz belgisi noto\'g\'ri');   // sxema 9: qarz komissiyasi qarzga bog'lanadi
      if (x.bog_id !== undefined && x.bog_id !== null && (!matnli(x.bog_id) || x.bog_id === x.id)) rad(n + 'bog\'langan yozuv belgisi noto\'g\'ri');   // sxema 8: komissiya o\'tkazmaga bog\'lanadi (o\'tkazma topilmasa ham yozuv oddiy xarajat bo\'lib qoladi)
    });
    var kalitlar = {};
    f.byudjetlar.forEach(function (x, i) {
      var n = (i + 1) + '-byudjetda ';
      if (x.kategoriya_id !== 'umumiy' && !(ids.kategoriyalar[x.kategoriya_id] && ids.kategoriyalar[x.kategoriya_id].tur === 'xarajat')) rad(n + 'kategoriya topilmadi');
      if (!musbat(x.oylik_limit)) rad(n + 'limit noto\'g\'ri');
      if (kalitlar[x.kategoriya_id]) rad('Byudjetda takroriy kategoriya');
      kalitlar[x.kategoriya_id] = 1;
    });
    f.qarzlar.forEach(function (x, i) {
      var n = (i + 1) + '-qarzda ';
      if (x.yonalish !== 'berdim' && x.yonalish !== 'oldim') rad(n + 'yo\'nalish noto\'g\'ri');
      if (!matnli(x.shaxs)) rad(n + 'shaxs yo\'q');
      if (!musbat(x.summa)) rad(n + 'summa noto\'g\'ri');
      if (!sanaYaroqli(x.sana)) rad(n + 'sana noto\'g\'ri');
      if (x.vaqt !== undefined && !vaqtFormatiTogrimi(x.vaqt)) rad(n + 'vaqt noto\'g\'ri');
      if (x.muddat && !sanaYaroqli(x.muddat)) rad(n + 'muddat noto\'g\'ri');
      if (!ids.hisoblar[x.hisob_id]) rad(n + 'hisob topilmadi');
      if (x.tolovlar !== undefined && !Array.isArray(x.tolovlar)) rad(n + 'to\'lovlar noto\'g\'ri');
      var jami = 0, tid = {};
      (x.tolovlar || []).forEach(function (t, j) {
        var m = (i + 1) + '-qarzning ' + (j + 1) + '-to\'lovida ';
        if (!t || typeof t !== 'object') rad(m + 'xato');
        if (!musbat(t.summa)) rad(m + 'summa noto\'g\'ri');
        if (!sanaYaroqli(t.sana)) rad(m + 'sana noto\'g\'ri');
        if (t.vaqt !== undefined && !vaqtFormatiTogrimi(t.vaqt)) rad(m + 'vaqt noto\'g\'ri');
        if (!ids.hisoblar[t.hisob_id]) rad(m + 'hisob topilmadi');
        if (t.id !== undefined) { if (tid[t.id]) rad(m + 'takroriy id'); tid[t.id] = 1; }
        if (t.deleted === true) return;   // mantiqiy o'chirilgan to'lov yig'indiga va "kelajak" sanoqqa kirmaydi
        jami += t.summa;
        if (kelajakmi(t.sana, t.vaqt || '00:00', h)) kelajak.tolov++;
      });
      if (jami > x.summa) rad(n + 'to\'lovlar yig\'indisi qarz summasidan oshib ketgan');
      if (x.deleted !== true && kelajakmi(x.sana, x.vaqt || '00:00', h)) kelajak.qarz++;
    });
    f.yozuvlar.forEach(function (x) { if (x.deleted !== true && kelajakmi(x.sana, yozuvVaqti(x), h)) kelajak.yozuv++; });
    f.sozlamalar.forEach(function (x, i) { if (!matnli(x.kalit)) rad((i + 1) + '-sozlamada kalit yo\'q'); });

    // Joriy sxemaga o'tkazish (hech narsa o'chirilmaydi): yozuvlarga vaqt (1 -> 2), qarzlarda tushib qolgan maydonlar (2 -> 3)
    var m = {
      hisoblar: f.hisoblar.map(function (x) { return hisobniYangilash(x.arxivlangan === undefined ? Object.assign({}, x, { arxivlangan: false }) : x); }),
      kategoriyalar: f.kategoriyalar.map(function (x) { return kategoriyaniYangilash(x.arxivlangan === undefined ? Object.assign({}, x, { arxivlangan: false }) : x); }),
      yozuvlar: f.yozuvlar.map(yozuvniYangilash), byudjetlar: f.byudjetlar.slice(), qarzlar: f.qarzlar.map(qarzniYangilash),
      sozlamalar: f.sozlamalar.filter(function (x) { return !yerelKalitmi(x); })   // zaxirada PIN yoki ichki nusxa bo'lsa ham e'tiborga olinmaydi
    };
    var asosiy = m.sozlamalar.filter(function (x) { return x.kalit === 'asosiy'; })[0];
    if (!asosiy) { asosiy = { kalit: 'asosiy', oxirgi_zaxira_sanasi: null, balans_yashirin: false, tema: 'qurilma' }; m.sozlamalar.push(asosiy); }
    else if (asosiy.oxirgi_zaxira_sanasi && !sanaYaroqli(asosiy.oxirgi_zaxira_sanasi)) rad('Oxirgi zaxira sanasi noto\'g\'ri');
    if (asosiy.balans_yashirin !== undefined && typeof asosiy.balans_yashirin !== 'boolean') rad('Sozlamalarda balansni yashirish belgisi noto\'g\'ri');
    if (asosiy.tema !== undefined && !temaTogrimi(asosiy.tema)) rad('Sozlamalarda mavzu noto\'g\'ri (qurilma, yorug yoki qorongi bo\'lishi kerak)');
    m.sozlamalar = m.sozlamalar.map(function (x) { return x.kalit === 'asosiy' ? Object.assign({}, x, { sxema_versiyasi: sxema, balans_yashirin: x.balans_yashirin === true, tema: temaTogrimi(x.tema) ? x.tema : 'qurilma' }) : x; });
    // S3 (sxema 7): eski zaxirada UUID, updated_at va deleted yo'q: tiklash vaqtida beriladi (bog'lanishlar yangi ID larga o'tadi, hech narsa o'chmaydi)
    var uuidHisobot = null;
    if (v < 7) { var uu = uuidgaOtkazish(m, { hozir: new Date().toISOString() }); m = uu.malumot; uuidHisobot = uu.hisobot; }
    // Ko'rsatiladigan sonlar: mantiqiy o'chirilganlar (deleted) hisobga kirmaydi
    var soni = {}; ZAXIRA_TOPLAMLARI.forEach(function (t) { soni[t] = t === 'sozlamalar' ? m[t].length : m[t].filter(function (x) { return x.deleted !== true; }).length; });
    return { malumot: m, soni: soni, kelajak: kelajak, eskiSxema: v < sxema, fayldagiSxema: v, uuid: uuidHisobot };
  }

  // CSV: ajratuvchi nuqtali vergul, qatorlar CRLF, boshida UTF-8 BOM (Excel o'zbekcha harflarni to'g'ri ochishi uchun).
  // Maydon ; " yoki qator oxiri belgisi bo'lsa, qo'sh tirnoqqa o'raladi (ichidagi " ikkilanadi).
  // Formula in'ektsiyasidan saqlanish: matn = + - @ yoki tab/CR bilan boshlansa, oldiga bitta tirnoq (') qo'yiladi.
  function csvMatn(x) {
    var s = x === undefined || x === null ? '' : String(x);
    if (/^[=+\-@\t\r]/.test(s)) s = '\'' + s;
    return csvMaydon(s);
  }
  function csvMaydon(s) {
    return /[;"\r\n,]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function csvQator(maydonlar) { return maydonlar.join(';'); }
  function csvFayl(sarlavha, qatorlar) {
    return '﻿' + [csvQator(sarlavha)].concat(qatorlar.map(csvQator)).join('\r\n') + '\r\n';
  }
  // ---- Ko'p qatorli izoh (TZ-sinxronlash.md 48-band) ----
  var IZOH_MAX = 1000;   // izoh maydonining chegarasi (TZ 55: 500 -> 1000, chek izohi sig'sin; AI/ovoz izohi 200 belgi bo'lib qoladi: GapSof.IZOH_MAX)
  // Saqlash uchun: \r\n va \r -> \n, qator oxiridagi bo'shliq olinadi, boshi/oxiri trim, ketma-ket 3 va undan ko'p bo'sh qator 2 tagacha qisqaradi.
  // max — uzunlik chegarasi (boshlang'ich IZOH_MAX); forma o'zi maxlength bilan cheklaydi, shuning uchun saqlashda Infinity beriladi
  // (import qilingan chegaradan uzun izoh tahrirlanganda kesilib ma'lumot yo'qolmasin).
  function izohTozala(s, max) {
    var t = String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{4,}/g, '\n\n\n').trim();
    var m = max === undefined ? IZOH_MAX : max;
    return t.length > m ? t.slice(0, m).trim() : t;
  }
  // Tarix qatori uchun: { qisqa: birinchi qator (+ " …" ko'p qatorli bo'lsa), kop: izoh bir nechta qatordan iboratmi }
  function izohQisqasi(s) {
    var t = izohTozala(s, Infinity), qatorlar = t.split('\n').map(function (q) { return q.trim(); }).filter(Boolean);
    var kop = qatorlar.length > 1;
    return { qisqa: (qatorlar[0] || '') + (kop ? ' …' : ''), kop: kop };
  }
  // Qidiruv uchun: yangi qator va ketma-ket bo'shliqlar bitta bo'shliq, kichik harf
  function izohQidiruvMatni(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); }

  function sanaDMY(iso) { var p = iso.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }

  // Eksport davri: { tur: 'hammasi' } | { tur: 'oy', yil, oy } | { tur: 'yil', yil } -> { dan, gacha } yoki null (hammasi)
  function eksportDavri(d) {
    if (!d || d.tur === 'hammasi') return null;
    if (d.tur === 'yil') return { dan: d.yil + '-01-01', gacha: d.yil + '-12-31' };
    return davrChegarasi('oy', d.yil + '-' + ikki(d.oy) + '-01');
  }
  function davrdami(sana, c) { return !c || (sana >= c.dan && sana <= c.gacha); }

  // ---- Eksport (F9): bitta jadval — yozuvlar va qarz amallari birga, eng yangisi tepada ----
  var EKSPORT_SARLAVHA = ['Sana va vaqt', 'ID', 'Tur', 'Hisob', 'Qayerga', 'Kategoriya', 'Summa', 'Valyuta', 'Qarz nomi', 'Qarz turi', 'Izoh', 'Qaytarish muddati'];
  var EKSPORT_TURI = { daromad: 'Daromad', xarajat: 'Xarajat', otkazma: 'O\'tkazma' };
  function eksportRaqam(prefiks, n) { return prefiks + '-' + ('000000' + n).slice(-6); }
  function eksportTartib(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  // Tartib kaliti: UUID ga o'tgan qatorlar uchun eski ID (`eski_id`): Y-000123 raqamlari migratsiyadan keyin ham o'zgarmaydi
  function eksportKaliti(x) { return (x.yaratilgan || '') + ' ' + (x.eski_id !== undefined ? x.eski_id : x.id); }

  // Natija: { sarlavha, qatorlar: [{ sana, vaqt, id, tur, hisob, qayerga, kategoriya, summa, valyuta, qarzNomi, qarzTuri, izoh, muddat }], soni }
  // Qarz amallari: Tur = "Qarz" (asosiy summa) yoki "Qarz to'lovi" (qaytarish), "Qarz nomi" (shaxs), "Qarz turi" = Berilgan / Olingan; muddat faqat "Qarz" qatorida.
  // ID: ilovadagi yaratilish tartibi bo'yicha raqam (Y-000001 yozuv, Q-000001 qarz, T-000001 qarz to'lovi); davr tanlashga bog'liq emas.
  // Summa har doim musbat: yo'nalishni "Tur" (va "Qarz turi") aytadi.
  function eksport(malumot, davr) {
    var c = eksportDavri(davr), hn = {}, kn = {}, qatorlar = [];
    (malumot.hisoblar || []).forEach(function (x) { hn[x.id] = x.nom; });
    (malumot.kategoriyalar || []).forEach(function (x) { kn[x.id] = x.nom; });
    var yozuvlar = (malumot.yozuvlar || []).slice().sort(function (a, b) { return eksportTartib(eksportKaliti(a), eksportKaliti(b)); });
    var yozuvRaqami = {}, qarzRaqami = {}, yozuvTuri = {};   // komissiya izohida o'tkazma/xarajat/qarzning ID si ko'rinishi uchun (40, 42, 53-band)
    (malumot.qarzlar || []).slice().sort(function (a, b) { return eksportTartib(eksportKaliti(a), eksportKaliti(b)); }).forEach(function (z, i) { qarzRaqami[z.id] = eksportRaqam('Q', i + 1); });
    yozuvlar.forEach(function (y, i) { yozuvRaqami[y.id] = eksportRaqam('Y', i + 1); yozuvTuri[y.id] = y.tur; });
    yozuvlar.forEach(function (y, i) {
      if (!davrdami(y.sana, c)) return;
      var o = y.tur === 'otkazma';
      qatorlar.push({ sana: y.sana, vaqt: yozuvVaqti(y), ord: eksportKaliti(y), id: eksportRaqam('Y', i + 1), tur: EKSPORT_TURI[y.tur] || y.tur,
        hisob: hn[y.hisob_id] || '', qayerga: o ? (hn[y.qabul_hisob_id] || '') : '', kategoriya: o ? '' : (kn[y.kategoriya_id] || ''),
        summa: y.summa, valyuta: 'UZS', qarzNomi: '', qarzTuri: '', izoh: (y.izoh || '') + (y.bog_id && yozuvRaqami[y.bog_id] ? ((y.izoh ? ' · ' : '') + yozuvRaqami[y.bog_id] + (yozuvTuri[y.bog_id] === 'xarajat' ? ' xarajatiga bog\'langan' : ' o\'tkazmasiga bog\'langan')) : '') + (y.qarz_bog_id && qarzRaqami[y.qarz_bog_id] ? ((y.izoh ? ' · ' : '') + qarzRaqami[y.qarz_bog_id] + ' qarziga bog\'langan') : '') });
    });
    var qarzlar = (malumot.qarzlar || []).slice().sort(function (a, b) { return eksportTartib(eksportKaliti(a), eksportKaliti(b)); }), tn = 0;
    qarzlar.forEach(function (z, i) {
      var turi = z.yonalish === 'berdim' ? 'Berilgan' : 'Olingan';
      if (davrdami(z.sana, c)) {
        qatorlar.push({ sana: z.sana, vaqt: z.vaqt || '00:00', ord: eksportKaliti(z), id: eksportRaqam('Q', i + 1), tur: 'Qarz', hisob: hn[z.hisob_id] || '', qayerga: '', kategoriya: '',
          summa: z.summa, valyuta: 'UZS', qarzNomi: z.shaxs || '', qarzTuri: turi, izoh: z.izoh || '', muddat: z.muddat || '' });
      }
      (z.tolovlar || []).slice().sort(function (a, b) { return eksportTartib(a.sana + ' ' + (a.vaqt || '') + ' ' + (a.eski_id !== undefined ? a.eski_id : a.id), b.sana + ' ' + (b.vaqt || '') + ' ' + (b.eski_id !== undefined ? b.eski_id : b.id)); }).forEach(function (t) {
        tn++;
        if (!davrdami(t.sana, c)) return;
        qatorlar.push({ sana: t.sana, vaqt: t.vaqt || '00:00', ord: t.sana + ' ' + (t.vaqt || '') + ' ' + (t.eski_id !== undefined ? t.eski_id : t.id), id: eksportRaqam('T', tn), tur: 'Qarz to\'lovi', hisob: hn[t.hisob_id] || '', qayerga: '', kategoriya: '',
          summa: t.summa, valyuta: 'UZS', qarzNomi: z.shaxs || '', qarzTuri: turi, izoh: '' });
      });
    });
    // eng yangisi tepada: sana va vaqt kamayish tartibida, teng bo'lsa — keyin yaratilgani tepada
    qatorlar.sort(function (a, b) { var x = a.sana + ' ' + a.vaqt, y = b.sana + ' ' + b.vaqt; return x !== y ? (x < y ? 1 : -1) : (a.ord < b.ord ? 1 : a.ord > b.ord ? -1 : 0); });
    return { sarlavha: EKSPORT_SARLAVHA, qatorlar: qatorlar, soni: qatorlar.length };
  }

  // CSV: xuddi shu ustunlar. Sana va vaqt "KK.OO.YYYY SS:DD" matni, summa mingliksiz butun son; matnlarda formula himoyasi (csvMatn).
  function eksportCSV(e) {
    var q = e.qatorlar.map(function (r) {
      return [sanaDMY(r.sana) + ' ' + r.vaqt, r.id, csvMatn(r.tur), csvMatn(r.hisob), csvMatn(r.qayerga), csvMatn(r.kategoriya), String(r.summa), r.valyuta, csvMatn(r.qarzNomi), r.qarzTuri, csvMatn(r.izoh), r.muddat ? sanaDMY(r.muddat) : ''];
    });
    return csvFayl(e.sarlavha, q);
  }

  // ---- Asosiy sahifa va Tarix: faqat ko'rsatish uchun yordamchilar (hisob-kitob qoidalari o'zgarmagan) ----
  function oyKalitiSur(kalit, n) {
    var p = kalit.split('-'), j = parseInt(p[0], 10) * 12 + parseInt(p[1], 10) - 1 + n;
    return Math.floor(j / 12) + '-' + ikki(j % 12 + 1);
  }
  // "Naqd pul oqimi" oy ro'yxati: eng yangisi birinchi, bu oydan KELAJAKKA chiqmaydi. Eng erta yozuv oyidan (kamida 12 oy) bugungi oygacha.
  function oqimOylari(birinchiSana, bugunSana) {
    var bu = bugunSana.slice(0, 7), boshi = oyKalitiSur(bu, -11);
    if (birinchiSana && birinchiSana.slice(0, 7) < boshi) boshi = birinchiSana.slice(0, 7);
    var r = [];
    for (var k = bu; k >= boshi; k = oyKalitiSur(k, -1)) r.push(k);
    return r;
  }
  // Tarix oy yorliqlari: eng eskisidan boshlab o'sish tartibida, OXIRGISI joriy oy. Faqat bazada oldindan qolgan kelajak yozuvlari
  // bo'lgan kelajak oylar ham qo'shiladi (ular ko'rinmay qolmasligi uchun).
  function tarixOylari(sanalar, bugunSana) {
    var bu = bugunSana.slice(0, 7), eng = bu, bor = {};
    sanalar.forEach(function (s) { var k = s.slice(0, 7); bor[k] = true; if (k < eng) eng = k; });
    var r = [];
    for (var k = eng; k <= bu; k = oyKalitiSur(k, 1)) r.push(k);
    Object.keys(bor).filter(function (k) { return k > bu; }).sort().forEach(function (k) { r.push(k); });
    return r;
  }
  // Oy jami (hisobot() bilan bir xil qoida): { daromad, xarajat, qoldiq, soni }
  function oyJami(yozuvlar, kalit) {
    var c = davrChegarasi('oy', kalit + '-01'), h = hisobot(yozuvlar, c.dan, c.gacha, '');
    return { daromad: h.daromad, xarajat: h.xarajat, qoldiq: h.qoldiq, soni: h.soni };
  }
  // Tarixda ko'rinadigan qarz amallari: har qarz va har to'lov alohida qator (qator soni va ro'yxat o'zgarmaydi). Oy va kun jamlariga ular
  // Asosiy sahifadagi bilan AYNAN bir xil qoida bilan qo'shiladi (TZ 27-band): oy jami — oyJami(hisobotYozuvlari), kun jami — tarixGuruhlari.
  function qarzSatrlari(qarzlar) {
    var r = [];
    qarzlar.forEach(function (z) {
      r.push({ turi: 'qarz', id: 'q:' + z.id, qarz_id: z.id, sana: z.sana, vaqt: z.vaqt || '00:00', summa: z.summa, hisob_id: z.hisob_id, shaxs: z.shaxs, yonalish: z.yonalish, izoh: z.izoh || '', yaratilgan: z.yaratilgan || '' });
      (z.tolovlar || []).forEach(function (t) {
        if (t.deleted === true) return;   // mantiqiy o'chirilgan qaytarish ko'rinmaydi va sanalmaydi
        r.push({ turi: 'tolov', id: 't:' + (t.id || '') + ':' + z.id, qarz_id: z.id, sana: t.sana, vaqt: t.vaqt || '00:00', summa: t.summa, hisob_id: t.hisob_id, shaxs: z.shaxs, yonalish: z.yonalish, izoh: '', yaratilgan: t.yaratilgan || '' });
      });
    });
    return r;
  }
  // Qarz qatorlarini Tarix filtri/qidiruvi bo'yicha suzadi (yozuvlarniSuz bilan bir xil mantiq): tur va kategoriya tanlangan bo'lsa qarz
  // qatorlari chiqmaydi; hisob — shu hisobdagi amal; qidiruv — izoh yoki shaxs ismi. oyKalit berilsa, faqat shu oy.
  function qarzSatrlariniSuz(satrlar, f, oyKalit) {
    f = f || {};
    var q = izohQidiruvMatni(f.qidiruv);
    return satrlar.filter(function (x) {
      if (oyKalit && x.sana.slice(0, 7) !== oyKalit) return false;
      if (f.tur || f.kategoriya || (f.kategoriyalar && f.kategoriyalar.length)) return false;
      if (f.hisob && x.hisob_id !== f.hisob) return false;
      if (f.dan && x.sana < f.dan) return false;
      if (f.gacha && x.sana > f.gacha) return false;
      if (q && (izohQidiruvMatni(x.izoh) + ' ' + String(x.shaxs || '').toLowerCase()).indexOf(q) === -1) return false;
      return true;
    });
  }
  // Tarix: yozuvlar va qarz qatorlari kunlar bo'yicha (eng yangi kun birinchi; kun ichida soat bo'yicha kamayish).
  // Kun jami (xarajat, daromad): oddiy yozuvlar + shu kundagi (filtrdan o'tgan) qarz amallari — qarzKirdimi() qoidasi bilan (Asosiy sahifa bilan bir xil);
  // o'tkazma kirmaydi. Filtrdan o'tmagan qarz qatori (masalan kategoriya filtri) ro'yxatda ham, jamda ham yo'q.
  // Natija: [{ sana, xarajat, daromad, elementlar: [{ turi: 'yozuv', yozuv } | { turi: 'qarz' | 'tolov' | 'umumiy' (63-band), satr }] }]
  function tarixGuruhlari(yozuvlar, qarzQatorlari) {
    var el = [];
    yozuvlar.forEach(function (y) { el.push({ turi: 'yozuv', yozuv: y, sana: y.sana, vaqt: yozuvVaqti(y), yaratilgan: y.yaratilgan || '', t: 0 }); });
    qarzQatorlari.forEach(function (x) { el.push({ turi: x.turi, satr: x, sana: x.sana, vaqt: x.vaqt, yaratilgan: x.yaratilgan || '', t: 1 }); });
    el.sort(function (a, b) {
      if (a.sana !== b.sana) return a.sana < b.sana ? 1 : -1;
      if (a.vaqt !== b.vaqt) return a.vaqt < b.vaqt ? 1 : -1;
      if (a.yaratilgan !== b.yaratilgan) return a.yaratilgan < b.yaratilgan ? 1 : -1;
      return a.t - b.t;
    });
    var guruhlar = [];
    el.forEach(function (e) {
      var g = guruhlar[guruhlar.length - 1];
      if (!g || g.sana !== e.sana) { g = { sana: e.sana, xarajat: 0, daromad: 0, elementlar: [] }; guruhlar.push(g); }
      g.elementlar.push(e);
      if (e.turi === 'yozuv') { if (e.yozuv.tur === 'xarajat') g.xarajat += e.yozuv.summa; else if (e.yozuv.tur === 'daromad') g.daromad += e.yozuv.summa; }
      else if (qarzKirdimi(e.satr.yonalish, e.turi === 'umumiy' ? 'tolov' : e.turi)) g.daromad += e.satr.summa;   // umumiy to'lov (63): jami bir marta
      else g.xarajat += e.satr.summa;
    });
    return guruhlar;
  }

  // ---- Belgi (ikonka), hisob turlari va yangi maydonlar (sxema 5) ----
  var HISOB_TURLARI = ['karta', 'bank', 'naqd', 'boshqa'];
  var HISOB_TURI_NOMI = { karta: 'Karta', bank: 'Bank hisobi', naqd: 'Naqd pul', boshqa: 'Boshqa' };
  var HISOB_RANGLARI = { naqd: '#43a047', karta: '#1e88e5', bank: '#7e57c2', boshqa: '#78909c' };
  var HISOB_BELGISI = { naqd: 'naqd', karta: 'karta', bank: 'bank', boshqa: 'hamyon' };

  function belgiTaxmin(nom, guruh) { return global.Belgilar ? global.Belgilar.taxmin(nom, guruh) : 'umumiy'; }
  // Eski hisobga tur berish: faqat tur yo'q yoki noto'g'ri bo'lsa. Nomida "naqd" bo'lsa naqd pul, bo'lmasa karta.
  function hisobTuriTaxmin(nom) { return /naqd/i.test(String(nom || '')) ? 'naqd' : 'karta'; }

  // Sxema 4 -> 5: hisobga tur (bo'lsa saqlanadi), belgi, rang va oxirgi4 beriladi. Hech narsa o'chirilmaydi; hammasi joyida bo'lsa
  // o'sha obyektning o'zi qaytadi (ikkinchi marta ishlasa ham buzilmaydi).
  function hisobniYangilash(h) {
    var yangi = {}, o = false;
    Object.keys(h).forEach(function (k) { yangi[k] = h[k]; });
    if (HISOB_TURLARI.indexOf(h.tur) === -1) { yangi.tur = hisobTuriTaxmin(h.nom); o = true; }
    if (typeof h.belgi !== 'string' || !h.belgi) { yangi.belgi = HISOB_BELGISI[yangi.tur]; o = true; }
    if (typeof h.rang !== 'string' || !h.rang) { yangi.rang = HISOB_RANGLARI[yangi.tur]; o = true; }
    if (typeof h.oxirgi4 !== 'string') { yangi.oxirgi4 = ''; o = true; }
    return o ? yangi : h;
  }
  // Sxema 4 -> 5: kategoriyaga belgi nomiga qarab beriladi (topilmasa umumiy belgi)
  function kategoriyaniYangilash(k) {
    if (typeof k.belgi === 'string' && k.belgi) return k;
    var yangi = {};
    Object.keys(k).forEach(function (x) { yangi[x] = k[x]; });
    yangi.belgi = belgiTaxmin(k.nom, k.tur);
    return yangi;
  }
  // Ko'rsatish uchun: hisobning belgisi va rangi (maydon yo'q bo'lsa turga qarab)
  function hisobBelgisiOl(h) { return h.belgi || HISOB_BELGISI[h.tur] || 'hamyon'; }
  function hisobRangiOl(h) { return h.rang || HISOB_RANGLARI[h.tur] || HISOB_RANGLARI.boshqa; }
  // Kartaning OXIRGI 4 raqami: bo'sh (ixtiyoriy) yoki aynan 4 ta raqam. To'liq karta raqami qabul qilinmaydi va saqlanmaydi.
  function oxirgi4Tekshir(matn) {
    var s = String(matn == null ? '' : matn).replace(/\s+/g, '');
    if (s === '') return { oxirgi4: '' };
    if (!/^\d+$/.test(s)) return { xato: 'Faqat raqam kiriting (kartaning oxirgi 4 raqami)' };
    if (s.length > 4) return { xato: 'To\'liq karta raqamini kiritmang: faqat oxirgi 4 raqam' };
    if (s.length < 4) return { xato: 'Aynan 4 ta raqam kiriting' };
    return { oxirgi4: s };
  }
  // "•••• 1234" (faqat kartada va raqam berilgan bo'lsa), aks holda ''
  function hisobMaskasi(h) { return h.tur === 'karta' && /^\d{4}$/.test(h.oxirgi4 || '') ? '•••• ' + h.oxirgi4 : ''; }
  // Hisoblar ekrani filtri: faqat faol hisoblar; tur '' yoki 'hammasi' bo'lsa hammasi
  function hisoblarniSuz(hisoblar, tur) {
    return hisoblar.filter(function (h) { return !h.arxivlangan && (!tur || tur === 'hammasi' || h.tur === tur); });
  }
  // Standart kategoriyalar: har biriga "bor" (shu turda faol kategoriya shu nom bilan allaqachon bor — apostrof va harf kattaligiga e'tiborsiz)
  function standartHolati(standart, kategoriyalar, tur) {
    var bor = {};
    kategoriyalar.forEach(function (k) { if (!k.arxivlangan) bor[k.tur + '|' + nomKaliti(k.nom)] = true; });
    return standart.filter(function (x) { return !tur || x.tur === tur; }).map(function (x) {
      return { nom: x.nom, tur: x.tur, belgi: x.belgi, rang: x.rang, bor: !!bor[x.tur + '|' + nomKaliti(x.nom)] };
    });
  }
  // Oy strelkalari: oylar — oqimOylari() natijasi (eng yangisi birinchi). n = -1 oldingi oy, +1 keyingi oy. Chegarada joyida qoladi.
  // Natija: { oy, oldingiBor, keyingiBor }
  function oyKochir(oylar, joriy, n) {
    var i = oylar.indexOf(joriy);
    if (i === -1) i = 0;
    var yangi = Math.max(0, Math.min(oylar.length - 1, i - n));   // ro'yxat yangidan eskiga: keyingi oy = indeks - 1
    return { oy: oylar[yangi], oldingiBor: yangi < oylar.length - 1, keyingiBor: yangi > 0 };
  }

  // Kiritilayotgan matndagi mingliklarni ajratadi: "1250000" -> "1 250 000".
  // Boshidagi minus saqlanadi (keyin tekshiruvda xato bo'lib chiqishi uchun), boshqa belgilar tashlanadi.
  function raqamFormat(matn) {
    var minus = String(matn).trim().charAt(0) === '-';
    var raqam = String(matn).replace(/\D/g, '');
    return (minus ? '-' : '') + raqam.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  // Summani tekshiradi. Natija: { summa: butun son } yoki { xato: "xabar" }
  function summaTekshir(matn) {
    var s = String(matn == null ? '' : matn).replace(/\s/g, '');
    if (s === '') return { xato: 'Summani kiriting' };
    if (s.charAt(0) === '-') return { xato: 'Summa manfiy bo\'lishi mumkin emas' };
    if (!/^\d+$/.test(s)) return { xato: 'Summa faqat raqamlardan iborat bo\'lsin' };
    if (s.replace(/^0+/, '').length > 15) return { xato: 'Summa juda katta' };
    var n = parseInt(s, 10);
    if (n === 0) return { xato: 'Summa noldan katta bo\'lsin' };
    return { summa: n };
  }

  // ---- O'tkazma komissiyasi (TZ-sinxronlash.md 40-band) ----
  // Komissiya — o'tkazmaga `bog_id` bilan bog'langan oddiy XARAJAT yozuvi ("Komissiya" kategoriyasi). Bu bo'limdagi hammasi sof funksiya.
  var KOMISSIYA = { nom: 'Komissiya', belgi: 'percentage', rang: '#5C6BC0', izoh: 'O\'tkazma komissiyasi', xarajatIzohi: 'Xarajat komissiyasi', foizEngKam: 0.01, foizEngKop: 20, tezkorFoizlar: { p05: '0,5', p1: '1' } };
  // Komissiya izohining boshi: o'tkazma (40-band) yoki xarajat (53-band) komissiyasi; qolgan mantiq (foiz, yaxlitlash, bog'lash) bir xil
  function komissiyaIzohBoshi(tur) { return tur === 'xarajat' ? KOMISSIYA.xarajatIzohi : KOMISSIYA.izoh; }

  // Foiz matni ("0,5", "1.25", "1%") -> { foiz: 0.5, matn: "0,5" } yoki { xato }. Oraliq 0,01–20 (ikkala chegara ham mumkin).
  function komissiyaFoiziniTekshir(matn, eng) {
    var s = String(matn == null ? '' : matn).replace(/\s/g, '').replace(/%$/, ''), yuqori = eng || KOMISSIYA.foizEngKop;
    if (s === '') return { xato: 'Foizni kiriting' };
    if (!/^\d+([.,]\d{1,4})?$/.test(s)) return { xato: 'Foiz raqam bo\'lsin (masalan 1 yoki 0,5)' };
    var n = parseFloat(s.replace(',', '.'));
    if (n < KOMISSIYA.foizEngKam || n > yuqori) return { xato: 'Foiz 0,01 dan ' + yuqori + ' gacha bo\'lsin' };
    return { foiz: n, matn: s.replace('.', ',').replace(/^0+(?=\d)/, '') };
  }
  // round(summa × foiz / 100), butun so'm (0,5 dan yuqori yaxlitlanadi). Kasr xatosi bo'lmasin uchun foiz matni butun songa o'tkaziladi: 0,5 -> 5 / 10.
  function komissiyaHisobla(summa, foizMatn, eng) {
    var t = komissiyaFoiziniTekshir(foizMatn, eng);
    if (t.xato || !(summa > 0)) return 0;
    var q = t.matn.split(','), kasr = q[1] || '', son = parseInt(q[0] + kasr, 10), bolinuvchi = Math.pow(10, kasr.length) * 100;
    if (typeof BigInt === 'function') {
      var B = BigInt, a = B(Math.round(summa)) * B(son) * B(2) + B(bolinuvchi);
      return Number(a / (B(bolinuvchi) * B(2)));
    }
    return Math.round(summa * son / bolinuvchi);
  }
  // Forma holati: { chip: 'yoq' | 'p05' | 'p1' | 'foiz' | 'summa', foizMatn, summaMatn }. Natija:
  // { yoq: true } (komissiya yo'q) | { summa, foiz (matn yoki null), izoh, jami } | { xato, maydon: 'foiz' | 'summa' }
  // tur (ixtiyoriy): 'xarajat' — izoh "Xarajat komissiyasi (1%)"; berilmasa o'tkazma. otkazmaSumma — komissiyasi hisoblanadigan yozuvning summasi.
  function komissiyaTekshir(holat, otkazmaSumma, tur) {
    var chip = holat && holat.chip ? holat.chip : 'yoq';
    if (chip === 'yoq') return { yoq: true };
    if (chip === 'summa') {
      var t = summaTekshir(holat.summaMatn);
      if (t.xato) return { xato: 'Komissiya summasi: ' + t.xato.charAt(0).toLowerCase() + t.xato.slice(1), maydon: 'summa' };
      if (t.summa > 999999999999999) return { xato: 'Komissiya summasi juda katta', maydon: 'summa' };
      return { summa: t.summa, foiz: null, izoh: komissiyaIzohBoshi(tur), jami: (otkazmaSumma || 0) + t.summa };
    }
    var f = komissiyaFoiziniTekshir(chip === 'foiz' ? holat.foizMatn : KOMISSIYA.tezkorFoizlar[chip]);
    if (f.xato) return { xato: f.xato, maydon: 'foiz' };
    var k = komissiyaHisobla(otkazmaSumma, f.matn);
    if (k < 1) return { xato: 'Komissiya 1 so\'mdan kam chiqdi. Foizni oshiring yoki "Yo\'q" ni tanlang', maydon: 'foiz' };
    return { summa: k, foiz: f.matn, izoh: komissiyaIzohBoshi(tur) + ' (' + f.matn + '%)', jami: (otkazmaSumma || 0) + k };
  }
  // Komissiya yozuvidagi foiz (izohdan): "O'tkazma komissiyasi (1%)" -> "1"; foiz bo'lmasa null
  function komissiyaFoiziIzohdan(izoh) {
    var m = /\((\d+(?:[.,]\d+)?)%\)\s*$/.exec(String(izoh || ''));
    return m ? m[1].replace('.', ',') : null;
  }
  // Tarix qatori yorlig'i: "Komissiya · 1%" (foiz bo'lmasa — "Komissiya")
  function komissiyaYorligi(y) {
    var f = komissiyaFoiziIzohdan(y && y.izoh);
    return f ? KOMISSIYA.nom + ' · ' + f + '%' : KOMISSIYA.nom;
  }
  // Mavjud komissiya yozuvidan forma holati (o'tkazmani tahrirlashda): izohdagi foiz summaga aniq mos kelsa — foiz, aks holda — summa
  function komissiyaHolatiYozuvdan(komissiya, otkazmaSumma) {
    if (!komissiya) return { chip: 'yoq', foizMatn: '', summaMatn: '' };
    var f = komissiyaFoiziIzohdan(komissiya.izoh);
    if (f && komissiyaFoiziniTekshir(f).foiz !== undefined && komissiyaHisobla(otkazmaSumma, f) === komissiya.summa) {
      return { chip: f === '0,5' ? 'p05' : f === '1' ? 'p1' : 'foiz', foizMatn: f, summaMatn: '' };
    }
    return { chip: 'summa', foizMatn: '', summaMatn: raqamFormat(String(komissiya.summa)) };
  }
  // Shu qurilmada "Qayerdan" hisob uchun eslab qolingan oxirgi foiz (0 = "Yo'q"). oxirgi: { hisobId: son }. Natija: forma holati
  function komissiyaHolatiEslabqolingandan(oxirgi, hisobId) {
    var v = oxirgi && typeof oxirgi === 'object' && Object.prototype.hasOwnProperty.call(oxirgi, hisobId) ? oxirgi[hisobId] : 0;
    if (typeof v !== 'number' || !isFinite(v) || v < KOMISSIYA.foizEngKam || v > KOMISSIYA.foizEngKop) return { chip: 'yoq', foizMatn: '', summaMatn: '' };
    var m = String(v).replace('.', ',');
    return { chip: v === 0.5 ? 'p05' : v === 1 ? 'p1' : 'foiz', foizMatn: m, summaMatn: '' };
  }
  // Saqlangan tanlov -> eslab qolinadigan qiymat: foiz yoki "Yo'q" (0). Summa tanlovi eslab qolinmaydi (null: o'zgartirma)
  function komissiyaEslabQolish(tekshirilgan, holat) {
    if (!holat || holat.chip === 'summa') return null;
    if (tekshirilgan && tekshirilgan.yoq) return 0;
    if (tekshirilgan && tekshirilgan.foiz) return parseFloat(tekshirilgan.foiz.replace(',', '.'));
    return null;
  }
  // Kategoriya nomini moslash uchun normallashtirish (41-band): kichik harf, apostrof turlari bitta ('), kirill harflari lotinga o'tkaziladi.
  var KIRILL = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '\'', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': 'o\'', 'қ': 'q', 'ғ': 'g\'', 'ҳ': 'h' };
  function nomLotinga(nom) {
    return String(nom == null ? '' : nom).toLowerCase().replace(/[ʻʼ‘’`´]/g, '\'')
      .replace(/[Ѐ-ӿ]/g, function (h) { return KIRILL[h] !== undefined ? KIRILL[h] : h; });
  }
  // Komissiya so'zi: ildiz + ruxsat etilgan qo'shimcha. Nomning BIRINCHI so'zi shulardan biriga aynan teng bo'lsa mos ("Komissiyalar", "Komissiya to'lovlari",
  // "Kommissiya", "Комиссия"); "Komissiyasiz", "Komissiyachi" kabi boshqa qo'shimchalar yoki so'z o'rtasidagi "komissiya" ("Bank komissiyasi") mos EMAS.
  var KOMISSIYA_ILDIZLARI = ['komissiya', 'kommissiya', 'komisiya', 'komissii'], KOMISSIYA_QOSHIMCHALARI = ['', 'lar', 'lari', 'si', 'ni', 'ning', 'ga', 'dan', 'da'];
  function komissiyaNomimi(nom) {
    var s = nomLotinga(nom).trim(), m = /^[a-z']+/.exec(s);
    if (!m) return false;
    return KOMISSIYA_ILDIZLARI.some(function (r) { return KOMISSIYA_QOSHIMCHALARI.some(function (q) { return m[0] === r + q; }); });
  }
  // Foydalanuvchining mavjud komissiya kategoriyasini topadi (faqat xarajat turida, mantiqiy o'chirilganlari hisobga olinmaydi). Bir nechta mos bo'lsa:
  // arxivlanmaganlar, keyin eng ko'p (o'chirilmagan) yozuvlisi, keyin eng eskisi. Arxivlangani arxivdan CHIQARILMAYDI. Topilmasa undefined
  // (u holda "Komissiya" yaratiladi). yozuvlar — ixtiyoriy (yozuvlar soni uchun).
  function komissiyaKategoriyasiniTop(kategoriyalar, yozuvlar) {
    var soni = {};
    (yozuvlar || []).forEach(function (y) { if (y && y.deleted !== true && y.kategoriya_id) soni[y.kategoriya_id] = (soni[y.kategoriya_id] || 0) + 1; });
    var r = (kategoriyalar || []).filter(function (k) { return k && k.tur === 'xarajat' && k.deleted !== true && komissiyaNomimi(k.nom); });
    r.sort(function (a, b) {
      if (!!a.arxivlangan !== !!b.arxivlangan) return a.arxivlangan ? 1 : -1;
      var d = (soni[b.id] || 0) - (soni[a.id] || 0);
      if (d) return d;
      var ya = a.yaratilgan || '', yb = b.yaratilgan || '';
      return ya < yb ? -1 : ya > yb ? 1 : 0;
    });
    return r[0];
  }
  // ---- Pul yo'li (TZ-sinxronlash.md 69-band) ----
  // Xarajat uchun pul boshqa hisoblardan o'tib kelgan: har o'tkazma oddiy "otkazma" yozuvi, bog_id = xarajat id si; uning komissiyasi — bog_id = o'tkazma id si.
  // Zanjir tartibi: oxirgisi to'lov hisobiga kiradi, oldingisi shu o'tkazmaning "Qayerdan" hisobiga kiradi. Zanjirga tushmaganlari boshida (vaqt bo'yicha).
  function yolZanjiri(otkazmalar, tolovHisobId) {
    var qolgan = otkazmalar.slice().sort(function (a, b) { return -yangiTartib(a, b); }), r = [], joriy = tolovHisobId, i;
    for (;;) {
      for (i = qolgan.length - 1; i >= 0; i--) if (qolgan[i].qabul_hisob_id === joriy) break;
      if (i < 0) break;
      joriy = qolgan[i].hisob_id;
      r.unshift(qolgan.splice(i, 1)[0]);
    }
    return qolgan.concat(r);
  }
  // Xarajatning o'chirilmagan yo'l o'tkazmalari, pul yurgan tartibda
  function yolOtkazmalari(yozuvlar, xarajat) {
    if (!xarajat || xarajat.tur !== 'xarajat') return [];
    return yolZanjiri((yozuvlar || []).filter(function (y) { return y && y.bog_id === xarajat.id && y.tur === 'otkazma' && y.deleted !== true; }), xarajat.hisob_id);
  }
  // Yozuvga bog'langan hamma avlodlar (komissiya, yo'l o'tkazmasi, uning komissiyasi), ota boladan oldin
  function yozuvAvlodlari(yozuvlar, id) {
    var bolalar = {}, r = [], navbat = [id], korildi = {};
    (yozuvlar || []).forEach(function (y) { if (y && y.bog_id) (bolalar[y.bog_id] = bolalar[y.bog_id] || []).push(y); });
    while (navbat.length) {
      var k = navbat.shift();
      if (korildi[k]) continue;
      korildi[k] = true;
      (bolalar[k] || []).forEach(function (y) { if (y.id !== id) { r.push(y); navbat.push(y.id); } });
    }
    return r;
  }
  // Forma tekshiruvi. p: { qatorlar: [{ hisob, vaqt: null | { sana, vaqt }, kom }], hisob (to'lov hisobi), sana, vaqt (xarajatniki), summa, hozir }.
  // vaqt null — xarajat vaqti. Natija: { otkazmalar: [{ hisob_id, qabul_hisob_id, sana, vaqt, summa, kom: null | { summa, izoh } }] } yoki { xato, i }
  function yolTekshir(p) {
    var r = [], q = p.qatorlar || [], bor = {};
    bor[p.hisob] = true;
    for (var i = 0; i < q.length; i++) {
      var v = q[i].vaqt || { sana: p.sana, vaqt: p.vaqt }, joriy = v.sana + ' ' + v.vaqt, vt;
      if (!q[i].hisob || bor[q[i].hisob]) return { xato: 'Bir hisob yo\'lda ikki marta bo\'lmasin', i: i };
      bor[q[i].hisob] = true;
      vt = vaqtTekshir(v.sana, v.vaqt, p.hozir);
      if (vt.xato) return { xato: vt.xato, i: i };
      if (i && joriy < r[i - 1].sana + ' ' + r[i - 1].vaqt) return { xato: 'Bu o\'tkazma oldingisidan erta bo\'lmasin', i: i };
      if (joriy > p.sana + ' ' + p.vaqt) return { xato: 'O\'tkazma xarajatdan keyin bo\'lmasin', i: i };
      var k = komissiyaTekshir(q[i].kom, p.summa);
      if (k.xato) return { xato: k.xato, i: i };
      r.push({ hisob_id: q[i].hisob, qabul_hisob_id: i + 1 < q.length ? q[i + 1].hisob : p.hisob, sana: v.sana, vaqt: v.vaqt, summa: p.summa, kom: k.yoq ? null : { summa: k.summa, izoh: k.izoh } });
    }
    return { otkazmalar: r };
  }
  // Xarajat (yoki bo'lib to'lash) + yo'l: §50 tekshiruvi uchun bitta amal, har hisobga JAMI ta'sir
  function yolAmali(asosiy, otkazmalar) {
    return { tur: 'yol', amallar: (otkazmalar || []).map(function (o) { return { tur: 'otkazma', hisob_id: o.hisob_id, qabul_hisob_id: o.qabul_hisob_id, summa: o.summa, komissiya: o.kom ? o.kom.summa : 0 }; }).concat([asosiy]) };
  }
  // Eslab qolingan yo'l (localStorage, { to'lovHisobId: [hisobId] }) -> hali faol va takrorlanmagan hisoblar
  function yolEslabdan(eslab, tolovHisobId, faolIdlar) {
    var r = eslab && typeof eslab === 'object' && Object.prototype.hasOwnProperty.call(eslab, tolovHisobId) ? eslab[tolovHisobId] : null;
    if (!Array.isArray(r)) return [];
    return r.filter(function (id, i) { return id !== tolovHisobId && faolIdlar.indexOf(id) !== -1 && r.indexOf(id) === i; });
  }
  // Yozuvning komissiyalari: bog_id shu o'tkazmaga ishora qiladigan, o'chirilmagan xarajat yozuvlari
  function otkazmaKomissiyalari(yozuvlar, otkazmaId) {
    return (yozuvlar || []).filter(function (y) { return y && y.bog_id === otkazmaId && y.tur === 'xarajat' && y.deleted !== true; });
  }
  // ---- Qarz komissiyasi (TZ-sinxronlash.md 42-band) ----
  // Mikroqarz olganda komissiya olinadi: qarz summasi = QAYTARILADIGAN summa, hisobga tushgani = qarz − komissiya. Komissiya — qarzga `qarz_bog_id` bilan
  // bog'langan oddiy xarajat yozuvi. Uch qiymat (hisobga tushdi, komissiya, qaytarasiz) va foiz o'zaro bog'liq; oxirgi kiritilgani (`baza`) asos bo'ladi.
  var QARZ_KOMISSIYA = { izoh: 'Qarz komissiyasi', foizEngKop: 50 };
  function sonMatndan(m) { var t = String(m == null ? '' : m).replace(/\s/g, ''); return /^\d+$/.test(t) && t.length <= 15 ? parseInt(t, 10) : null; }
  // Foiz bir o'nli kasr bilan: 2900 / 100000 -> "2,9"; juda kichik bo'lsa ikki xona; ",0" tashlanadi
  function foizKorsat(kom, tushdi) {
    var r = kom / tushdi * 100, o = typeof BigInt === 'function'
      ? Number((BigInt(2000) * BigInt(kom) + BigInt(tushdi)) / (BigInt(2) * BigInt(tushdi)))   // round(kom × 1000 / tushdi), kasr xatosiz (2,95 -> 3,0)
      : Math.round(kom * 1000 / tushdi), x = o / 10;
    var m = o === 0 ? r.toFixed(2) : x.toFixed(1);
    return m.replace('.', ',').replace(/,0$/, '');
  }
  // h: { tushdi, qaytarasiz, foizMatn, summaMatn (matnlar), baza: 'foiz' | 'summa' | 'qaytarasiz' }.
  // Natija: { kutish: true } (hali yetarli emas) | { yoq: true } (komissiya yo'q: qaytarasiz teng) |
  // { tushdi, kom, qaytarasiz, foiz (matn), izoh } | { xato, maydon }
  function qarzKomissiyasiHisobla(h) {
    var t = sonMatndan(h.tushdi), baza = h.baza || 'foiz', kom, foizMatn = null;
    if (!t) return { kutish: true };
    if (baza === 'foiz') {
      if (String(h.foizMatn || '').trim() === '') return { kutish: true };
      var f = komissiyaFoiziniTekshir(h.foizMatn, QARZ_KOMISSIYA.foizEngKop);
      if (f.xato) return { xato: f.xato, maydon: 'foiz' };
      kom = komissiyaHisobla(t, f.matn, QARZ_KOMISSIYA.foizEngKop); foizMatn = f.matn;
    } else if (baza === 'summa') {
      kom = sonMatndan(h.summaMatn);
      if (kom === null) return String(h.summaMatn || '').trim() === '' ? { kutish: true } : { xato: 'Komissiya summasi faqat raqamlardan iborat bo\'lsin', maydon: 'summa' };
    } else {
      var q = sonMatndan(h.qaytarasiz);
      if (q === null) return String(h.qaytarasiz || '').trim() === '' ? { kutish: true } : { xato: 'Qaytariladigan summa faqat raqamlardan iborat bo\'lsin', maydon: 'qaytarasiz' };
      if (q === t) return { yoq: true };
      if (q < t) return { xato: 'Qaytariladigan summa hisobga tushganidan kam bo\'lmasin', maydon: 'qaytarasiz' };
      kom = q - t;
    }
    if (kom < 1) return baza === 'summa' && kom === 0 ? { yoq: true } : { xato: 'Komissiya 1 so\'mdan kam chiqdi. Foizni oshiring yoki "Yo\'q" ni tanlang', maydon: baza };
    var real = kom / t * 100;
    if (real < KOMISSIYA.foizEngKam || real > QARZ_KOMISSIYA.foizEngKop) return { xato: 'Komissiya foizi 0,01 dan ' + QARZ_KOMISSIYA.foizEngKop + ' gacha bo\'lsin', maydon: baza };
    if (t + kom > 999999999999999) return { xato: 'Summa juda katta', maydon: baza };
    var foiz = foizMatn || foizKorsat(kom, t);
    return { tushdi: t, kom: kom, qaytarasiz: t + kom, foiz: foiz, izoh: QARZ_KOMISSIYA.izoh + ' (' + foiz + '%)' };
  }
  // Mavjud qarz va uning komissiya yozuvidan forma holati (qarzni tahrirlashda): hisobga tushgan = qarz summasi − komissiya
  function qarzKomissiyaHolatiYozuvdan(qarz, komissiya) {
    if (!qarz || !komissiya) return { chip: 'yoq', tushdi: '', qaytarasiz: '', foizMatn: '', summaMatn: '', baza: 'foiz' };
    var t = qarz.summa - komissiya.summa;
    return { chip: 'summa', tushdi: raqamFormat(String(t)), qaytarasiz: raqamFormat(String(qarz.summa)), foizMatn: t > 0 ? foizKorsat(komissiya.summa, t) : '', summaMatn: raqamFormat(String(komissiya.summa)), baza: 'summa' };
  }
  // Qarzning komissiyalari: qarz_bog_id shu qarzga ishora qiladigan, o'chirilmagan xarajat yozuvlari
  function qarzKomissiyalari(yozuvlar, qarzId) {
    return (yozuvlar || []).filter(function (y) { return y && y.qarz_bog_id === qarzId && y.tur === 'xarajat' && y.deleted !== true; });
  }

  // Ro'yxatni (bir kun yozuvlari) tarix ko'rinishiga ajratadi: o'tkazmasi shu ro'yxatda bor komissiyalar o'tkazma ostida ichki qator bo'ladi,
  // bog'langan o'tkazmasi topilmagan komissiya oddiy xarajat qatori sifatida qoladi. Natija: { asosiy: [yozuv], ichki: { otkazmaId: [komissiya] } }
  function komissiyaniOtkazmagaBogla(yozuvlar, qarzIdlar) {
    var otkazma = {}, qarz = {}, ichki = {}, asosiy = [], yol = {}, xarajat = {};   // yol: { xarajatId: [shu ro'yxatdagi yo'l o'tkazmalari] } (69-band)
    (yozuvlar || []).forEach(function (y) { if (y && (y.tur === 'otkazma' || y.tur === 'xarajat')) otkazma[y.id] = true; });   // ota: o'tkazma (40) yoki xarajat (53)
    (yozuvlar || []).forEach(function (y) { if (y && y.tur === 'xarajat') xarajat[y.id] = true; });
    (qarzIdlar || []).forEach(function (id) { qarz[id] = true; });   // shu ro'yxatda qarz qatori bor qarzlar (Tarix)
    (yozuvlar || []).forEach(function (y) {
      var kalit = y && y.tur === 'xarajat' ? (y.bog_id && otkazma[y.bog_id] ? y.bog_id : (y.qarz_bog_id && qarz[y.qarz_bog_id] ? 'q:' + y.qarz_bog_id : null)) : null;
      if (kalit) (ichki[kalit] = ichki[kalit] || []).push(y);
      else if (y && y.tur === 'otkazma' && y.bog_id && xarajat[y.bog_id]) (yol[y.bog_id] = yol[y.bog_id] || []).push(y);
      else asosiy.push(y);
    });
    return { asosiy: asosiy, ichki: ichki, yol: yol };
  }

  // Hisob qoldig'i = boshlang'ich qoldiq + daromadlar - xarajatlar + kirgan o'tkazmalar - chiqqan o'tkazmalar
  // - bergan qarzlarim + menga qaytarilganlar + olgan qarzlarim - men qaytarganlarim (TZ 8-band, 1-qoida).
  // qarzlar ixtiyoriy. Qarz amallari faqat qoldiqqa ta'sir qiladi: hisobot(), byudjet va diagrammalar ularni ko'rmaydi.
  // sanagacha (ixtiyoriy, "YYYY-MM-DD", TZ 49): faqat sanasi shu kunga TENG yoki undan oldingi yozuv, qarz va to'lovlar hisobga olinadi
  // (vaqtidan qat'i nazar); boshlang'ich qoldiq har doim kiradi. Berilmasa — hozirgi qoldiq. Mantiq ikki joyda takrorlanmaydi.
  function hisobQoldigi(hisob, yozuvlar, qarzlar, sanagacha) {
    var q = hisob.boshlangich_qoldiq;
    function kiradi(x) { return x.deleted !== true && (!sanagacha || String(x.sana) <= sanagacha); }
    yozuvlar.forEach(function (y) {
      if (!kiradi(y)) return;
      if (y.tur === 'daromad' && y.hisob_id === hisob.id) q += y.summa;
      else if (y.tur === 'xarajat' && y.hisob_id === hisob.id) q -= y.summa;
      else if (y.tur === 'otkazma') {
        if (y.hisob_id === hisob.id) q -= y.summa;          // chiqqan o'tkazma
        if (y.qabul_hisob_id === hisob.id) q += y.summa;    // kirgan o'tkazma
      }
    });
    (qarzlar || []).forEach(function (z) {
      if (z.deleted === true) return;
      var berdim = z.yonalish === 'berdim';
      if (z.hisob_id === hisob.id && kiradi(z)) q += berdim ? -z.summa : z.summa;   // bergan qarz hisobdan chiqadi, olgani kiradi
      (z.tolovlar || []).forEach(function (t) {
        if (t.hisob_id === hisob.id && kiradi(t)) q += berdim ? t.summa : -t.summa;   // qaytarilgani teskari yo'nalishda
      });
    });
    return q;
  }

  // ---- Hisobda pul yetmasa: manfiy qoldiq qoidasi (TZ-sinxronlash.md 50-band) ----
  var MANFIY_REJIMLAR = ['ruxsat', 'ogohlantirish', 'taqiqlash'];
  var MANFIY_BOSHLANGICH = 'taqiqlash';   // sozlama tanlanmagan (yangi va mavjud) hisoblar uchun
  // Saqlangan matndan (localStorage JSON) { hisob_id: rejim }. Yaroqsiz matn va yaroqsiz qiymat tashlanadi; hisoblar berilsa,
  // o'chirilgan yoki yo'q hisob kaliti e'tiborsiz qoldiriladi.
  function manfiyRejimlar(matn, hisoblar) {
    var j;
    try { j = typeof matn === 'string' ? JSON.parse(matn) : matn; } catch (e) { return {}; }
    if (!j || typeof j !== 'object' || Array.isArray(j)) return {};
    var mavjud = null;
    if (hisoblar) { mavjud = {}; hisoblar.forEach(function (h) { if (h && h.deleted !== true) mavjud[h.id] = true; }); }
    var n = {};
    Object.keys(j).forEach(function (k) {
      if (MANFIY_REJIMLAR.indexOf(j[k]) >= 0 && (!mavjud || mavjud[k] === true)) n[k] = j[k];
    });
    return n;
  }
  // Hisobning rejimi; yo'q yoki yaroqsiz bo'lsa "taqiqlash" (foydalanuvchi qarori)
  function manfiyRejimi(rejimlar, hisobId) {
    var r = rejimlar && Object.prototype.hasOwnProperty.call(rejimlar, hisobId) ? rejimlar[hisobId] : null;
    return MANFIY_REJIMLAR.indexOf(r) >= 0 ? r : MANFIY_BOSHLANGICH;
  }
  // Amalning hisobga NET ta'siri (so'mda; chiqim manfiy). amal:
  //  { tur: 'daromad' | 'xarajat', hisob_id, summa } | { tur: 'otkazma', hisob_id, qabul_hisob_id, summa, komissiya? }
  //  | { tur: 'qarz', yonalish, hisob_id, summa, komissiya?, tolovlar? } | { tur: 'tolov', yonalish, hisob_id, summa }
  // Qarz: "berdim" — summa hisobdan chiqadi; "oldim" — summa tushadi, komissiya (42-band) shu hisobdan chiqadi. To'lov: "berdim" — kirim, "oldim" — chiqim.
  function amalTasiri(hisobId, amal) {
    var d = 0, s = amal.summa || 0;
    if (amal.tur === 'yol') return amal.amallar.reduce(function (j, a) { return j + amalTasiri(hisobId, a); }, 0);   // pul yo'li (69-band)
    if (amal.tur === 'daromad') { if (amal.hisob_id === hisobId) d += s; }
    else if (amal.tur === 'xarajat') { if (amal.hisob_id === hisobId) d -= s + (amal.komissiya || 0); }   // komissiya (53-band) xuddi shu hisobdan chiqadi
    else if (amal.tur === 'otkazma') {
      if (amal.hisob_id === hisobId) d -= s + (amal.komissiya || 0);
      if (amal.qabul_hisob_id === hisobId) d += s;
    } else if (amal.tur === 'qarz') {
      var b = amal.yonalish === 'berdim';
      if (amal.hisob_id === hisobId) d += b ? -s : s - (amal.komissiya || 0);
      (amal.tolovlar || []).forEach(function (t) { if (t.hisob_id === hisobId) d += b ? t.summa : -t.summa; });
    } else if (amal.tur === 'tolov') {
      if (amal.hisob_id === hisobId) d += amal.yonalish === 'berdim' ? s : -s;
    }
    return d;
  }
  // Tahrirlanayotgan eski versiyani ro'yxatlardan olib tashlaydi. eski: { yozuv } (o'tkazmaning bog'langan komissiyasi ham ketadi) |
  // { qarz } (qarz, uning to'lovlari va komissiyasi ketadi) | { tolov: { qarzId, tolovId } }. Berilmasa — ro'yxatlar o'zgarmaydi.
  function eskiniOlibTashla(yozuvlar, qarzlar, eski) {
    yozuvlar = yozuvlar || []; qarzlar = qarzlar || [];
    if (!eski) return { yozuvlar: yozuvlar, qarzlar: qarzlar };
    if (eski.yozuv) {
      var ketadi = {};
      ketadi[eski.yozuv.id] = true;
      yozuvAvlodlari(yozuvlar, eski.yozuv.id).forEach(function (y) { ketadi[y.id] = true; });
      return { yozuvlar: yozuvlar.filter(function (y) { return !ketadi[y.id]; }), qarzlar: qarzlar };
    }
    if (eski.qarz) {
      var qid = eski.qarz.id;
      return { yozuvlar: yozuvlar.filter(function (y) { return !(y.qarz_bog_id && y.qarz_bog_id === qid); }), qarzlar: qarzlar.filter(function (z) { return z.id !== qid; }) };
    }
    if (eski.tolov) {
      return { yozuvlar: yozuvlar, qarzlar: qarzlar.map(function (z) {
        return z.id === eski.tolov.qarzId ? Object.assign({}, z, { tolovlar: (z.tolovlar || []).filter(function (t) { return t.id !== eski.tolov.tolovId; }) }) : z;
      }) };
    }
    return { yozuvlar: yozuvlar, qarzlar: qarzlar };
  }
  // Saqlashdan OLDINGI tekshiruv (sof). p: { hisob, rejim, yozuvlar, qarzlar, amal, eski? }.
  // hozir — shu hisobning HOZIRGI (bugungi, sanasiz) qoldig'i, tahrirda eski versiya ta'siri olib tashlangan holda; keyin = hozir + delta.
  // Shart: delta < 0 VA keyin < 0. Tahrirda amal haqiqiy qoldiqni oshirsa yoki o'zgartirmasa (yangi ta'sir − eski ta'sir >= 0) — tekshirilmaydi.
  // Natija: { holat: 'ok' | 'ogohlantirish' | 'taqiqlash', hisob, hozir, keyin, kerak }; kerak = faqat chiqim miqdori. Rejim "ruxsat" — doim "ok".
  function manfiyTekshir(p) {
    var hisob = p.hisob, rejim = MANFIY_REJIMLAR.indexOf(p.rejim) >= 0 ? p.rejim : MANFIY_BOSHLANGICH;
    var yozuvlar = p.yozuvlar || [], qarzlar = p.qarzlar || [];
    var tozalangan = eskiniOlibTashla(yozuvlar, qarzlar, p.eski);
    var hozir = hisobQoldigi(hisob, tozalangan.yozuvlar, tozalangan.qarzlar);
    var delta = amalTasiri(hisob.id, p.amal);
    var eskiTasir = p.eski ? hisobQoldigi(hisob, yozuvlar, qarzlar) - hozir : 0;
    var keyin = hozir + delta;
    var buziladi = delta < 0 && keyin < 0 && delta - eskiTasir < 0;
    return { holat: rejim === 'ruxsat' || !buziladi ? 'ok' : rejim, hisob: hisob, hozir: hozir, keyin: keyin, kerak: delta < 0 ? -delta : 0 };
  }

  // ---- Sana bo'yicha hisob qoldig'i (TZ-sinxronlash.md 49-band) ----
  // sana bugun yoki undan keyin (yoki bo'sh) bo'lsa — hozirgi qoldiq bilan AYNAN bir xil
  function hisobQoldigiSanada(hisob, yozuvlar, qarzlar, sana, bugunSana) {
    return hisobQoldigi(hisob, yozuvlar, qarzlar, sana && sana < bugunSana ? sana : undefined);
  }
  // hisoblar — ekranda ko'rsatiladigan hisoblar. Natija: { royxat: [{ id, qoldiq, hozir, farq }], jami, hozirJami, farq }; farq = sanadagi − hozirgi
  function hisoblarSanada(hisoblar, yozuvlar, qarzlar, sana, bugunSana) {
    var jami = 0, hozirJami = 0;
    var royxat = hisoblar.map(function (h) {
      var q = hisobQoldigiSanada(h, yozuvlar, qarzlar, sana, bugunSana), hz = hisobQoldigi(h, yozuvlar, qarzlar);
      jami += q; hozirJami += hz;
      return { id: h.id, qoldiq: q, hozir: hz, farq: q - hz };
    });
    return { royxat: royxat, jami: jami, hozirJami: hozirJami, farq: jami - hozirJami };
  }
  // "+1 280 000" / "−1 280 000" / "0" (so'msiz, pill uchun)
  function farqMatni(n) {
    var a = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return n > 0 ? '+' + a : n < 0 ? '−' + a : '0';
  }
  // Faol (o'chirilmagan) yozuv, qarz va to'lovlarning sanalari
  function amalSanalari(yozuvlar, qarzlar) {
    var r = [];
    yozuvlar.forEach(function (y) { if (y.deleted !== true && y.sana) r.push(y.sana); });
    (qarzlar || []).forEach(function (z) {
      if (z.deleted === true) return;
      if (z.sana) r.push(z.sana);
      (z.tolovlar || []).forEach(function (t) { if (t.deleted !== true && t.sana) r.push(t.sana); });
    });
    return r;
  }
  // Berilgan oyda ("YYYY-MM") kamida bitta amal bor kunlar (saralangan, takrorlanmaydi) — kalendar nuqtalari uchun
  function amalKunlari(yozuvlar, qarzlar, oyKalit) {
    var set = {};
    amalSanalari(yozuvlar, qarzlar).forEach(function (d) { if (d.slice(0, 7) === oyKalit) set[d] = true; });
    return Object.keys(set).sort();
  }
  // Eng eski yozuv/qarz/to'lov sanasi (yo'q bo'lsa null)
  function eskiAmalSanasi(yozuvlar, qarzlar) {
    var r = amalSanalari(yozuvlar, qarzlar).sort();
    return r.length ? r[0] : null;
  }
  function sanaYasash(y, m, d) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); }
  function oyKunlari(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }   // m: 1..12; kabisa yil hisobga olinadi
  // Tezkor sanalar: bugun, kecha, oy boshi (joriy oyning 1-kuni), o'tgan oy oxiri
  function tezkorSanalar(bugunSana) {
    var p = sanaQismlari(bugunSana), kecha = new Date(Date.UTC(p.y, p.m - 1, p.d - 1)), otgan = new Date(Date.UTC(p.y, p.m - 1, 0));
    return { bugun: bugunSana, kecha: sanaYasash(kecha.getUTCFullYear(), kecha.getUTCMonth() + 1, kecha.getUTCDate()),
      oyBoshi: sanaYasash(p.y, p.m, 1), otganOyOxiri: sanaYasash(otgan.getUTCFullYear(), otgan.getUTCMonth() + 1, otgan.getUTCDate()) };
  }
  // Kalendar oyi: { yil, oy, nom ("Oktabr 2026"), bosh (1-kun oldidagi bo'sh kataklar soni, hafta Dushanbadan), kunlar: [{ kun, sana, kelajak }] }
  function kalendarOyi(y, m, bugunSana) {
    var bosh = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, n = oyKunlari(y, m), kunlar = [];
    for (var d = 1; d <= n; d++) { var s = sanaYasash(y, m, d); kunlar.push({ kun: d, sana: s, kelajak: s > bugunSana }); }
    return { yil: y, oy: m, nom: OY_NOMLARI[m - 1] + ' ' + y, bosh: bosh, kunlar: kunlar };
  }
  // Oyga o'tish: { yil, oy } yoki null (joriy oydan keyingi oy; eng eski amal oyidan oldingi oy — amal yo'q bo'lsa faqat joriy oy)
  function oyniSurish(y, m, qadam, eskiSana, bugunSana) {
    var t = m - 1 + qadam, yy = y + Math.floor(t / 12), mm = ((t % 12) + 12) % 12 + 1;
    var b = sanaQismlari(bugunSana), boshOy = eskiSana ? sanaQismlari(eskiSana) : b;
    var kalit = yy * 12 + mm, eng = (boshOy.y < b.y || (boshOy.y === b.y && boshOy.m < b.m) ? boshOy.y * 12 + boshOy.m : b.y * 12 + b.m);
    if (kalit > b.y * 12 + b.m || kalit < eng) return null;
    return { yil: yy, oy: mm };
  }
  // Sana tugmasidagi matn: "15-oktabr" (yil joriy yilga teng bo'lmasa "15-oktabr 2025"); sana yo'q — "Bugun"
  function sanaTugmaMatni(sana, bugunSana) {
    if (!sana) return 'Bugun';
    var p = sanaQismlari(sana), b = sanaQismlari(bugunSana);
    return p.d + '-' + OY_NOMLARI[p.m - 1].toLowerCase() + (p.y === b.y ? '' : ' ' + p.y);
  }

  // ---- Vaqt mashinasi (TZ-sinxronlash.md 66-band): butun ilova tanlangan paytdagi holatda. Sof funksiyalar, DOM yo'q, hech narsa saqlanmaydi ----
  // chegara: { sana: "YYYY-MM-DD", vaqt: "HH:MM" } (qurilmaning mahalliy vaqti). Vaqti yo'q (yoki noto'g'ri) narsa "00:00" deb olinadi (yozuvVaqti qoidasi).
  function vaqtChegarasiTogrimi(c) {
    return !!c && typeof c.sana === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.sana) && vaqtFormatiTogrimi(c.vaqt);
  }
  // Yozuv, qarz yoki to'lov chegaradan KEYINmi (aynan chegara daqiqasidagisi keyin emas, ya'ni kiradi)
  function chegaradanKeyinmi(x, c) {
    var s = String(x && x.sana || ''), v = yozuvVaqti(x);
    return s > c.sana || (s === c.sana && v > c.vaqt);
  }
  // Ma'lumotning chegara paytidagi ko'rinishi: chegaradan keyingi yozuvlar, qarzlar (to'lovlari bilan) va qarz to'lovlari chiqariladi.
  // Hisoblar, kategoriyalar, byudjetlar va boshqa maydonlar o'zgarmaydi. Asl obyektlar o'zgartirilmaydi (to'lovi chiqqan qarz — yangi nusxa).
  // Chegara noto'g'ri yoki yo'q bo'lsa — ma'lumot o'zi (rejim o'chiq).
  // Birma-bir yurish (68-band): chegarada `boshi` va `ichida` ({ 'y:id' | 'q:id' | 't:id': true }) bo'lsa, boshi gacha bo'lganlar + ichidagilar kiradi
  // (bir daqiqadagi bir nechta amal ham birma-bir ko'rinadi). Bunday chegara vaqtQadami() dan keladi.
  function vaqtMashinasi(m, chegara) {
    if (!m || !vaqtChegarasiTogrimi(chegara)) return m;
    var ich = chegara.ichida && vaqtChegarasiTogrimi(chegara.boshi) ? chegara.ichida : null;
    function kiradiK(oldin) { return function (x) { return ich ? (!chegaradanKeyinmi(x, chegara.boshi) || ich[oldin + x.id] === true) : !chegaradanKeyinmi(x, chegara); }; }
    var yK = kiradiK('y:'), qK = kiradiK('q:'), tK = kiradiK('t:');
    var qarzlar = (m.qarzlar || []).filter(qK).map(function (q) {
      var t = q.tolovlar || [], qolgan = t.filter(tK);
      return qolgan.length === t.length ? q : Object.assign({}, q, { tolovlar: qolgan });
    });
    return Object.assign({}, m, { yozuvlar: (m.yozuvlar || []).filter(yK), qarzlar: qarzlar });
  }
  // Tanlash oynasidagi tekshiruv: bo'sh, noto'g'ri yoki kelajak (h — hozir(), daqiqa aniqligida; hozirning o'zi mumkin)
  function vaqtMashinasiTekshir(sana, vaqt, h) {
    if (!sana || !/^\d{4}-\d{2}-\d{2}$/.test(sana)) return { xato: 'Sanani tanlang' };
    if (!vaqtFormatiTogrimi(vaqt)) return { xato: 'Soatni tanlang' };
    if (kelajakmi(sana, vaqt, h)) return { xato: 'Kelajakdagi vaqtni tanlab bo\'lmaydi' };
    return {};
  }
  // "28-noyabr, 08:00" (yil hozirgi yildan boshqa bo'lsa: "28-noyabr 2025, 08:00")
  function vaqtMashinasiMatni(c, bugunSana) {
    return sanaTugmaMatni(c.sana, bugunSana) + ', ' + c.vaqt;
  }

  // ---- Vaqt mashinasi: birma-bir yurish (TZ-sinxronlash.md 68-band). Sof funksiyalar, DOM yo'q ----
  // Amal: { tur: 'yozuv' | 'qarz' | 'tolov', sana, vaqt, yaratilgan, obj, qarz, komissiyalar: [yozuv], kalitlar: ['y:id', ...] }.
  // Ro'yxat: boshi dan KEYIN va hozirgi dan keyin BO'LMAGAN (o'chirilmagan) yozuv, qarz va to'lovlar; sana+vaqt, so'ng yaratilgan bo'yicha.
  // O'tkazma/xarajat komissiyasi (bog_id) va qarz komissiyasi (qarz_bog_id) asosiy amal bilan bitta qadam (asosiysi ham ro'yxatda bo'lsa).
  var AMAL_TUR_TARTIBI = { yozuv: 0, qarz: 1, tolov: 2 };
  function vaqtAmallari(m, boshi, hozirgi) {
    if (!m || !vaqtChegarasiTogrimi(boshi)) return [];
    function oraliqda(x) { return chegaradanKeyinmi(x, boshi) && !(hozirgi && chegaradanKeyinmi(x, hozirgi)); }
    var yoz = (m.yozuvlar || []).filter(function (y) { return y && y.deleted !== true && oraliqda(y); });
    var qarzlar = (m.qarzlar || []).filter(function (q) { return q && q.deleted !== true; });
    var yId = {}, qId = {};
    yoz.forEach(function (y) { yId[y.id] = y; });
    qarzlar.forEach(function (q) { if (oraliqda(q)) qId[q.id] = q; });
    function nishon(y) {   // komissiyaning asosiy amali kaliti (u ham ro'yxatda va o'zi komissiya bo'lmasa), aks holda null
      var a = y.bog_id && yId[y.bog_id];
      if (y.tur === 'otkazma') return null;   // yo'l o'tkazmasi (69-band): o'z vaqtida alohida qadam
      if (a && a.id !== y.id && (!a.bog_id || a.tur === 'otkazma') && !a.qarz_bog_id) return 'y:' + a.id;
      if (y.qarz_bog_id && qId[y.qarz_bog_id]) return 'q:' + y.qarz_bog_id;
      return null;
    }
    var amallar = [], guruh = {};
    function yangi(tur, x, q, kalit) {
      var a = { tur: tur, sana: String(x.sana), vaqt: yozuvVaqti(x), yaratilgan: String(x.yaratilgan || ''), obj: x, qarz: q || null, komissiyalar: [], kalitlar: [kalit] };
      amallar.push(a); guruh[kalit] = a; return a;
    }
    yoz.forEach(function (y) { if (!nishon(y)) yangi('yozuv', y, null, 'y:' + y.id); });
    qarzlar.forEach(function (q) {
      if (qId[q.id]) yangi('qarz', q, q, 'q:' + q.id);
      (q.tolovlar || []).forEach(function (t) { if (t && t.deleted !== true && oraliqda(t)) yangi('tolov', t, q, 't:' + t.id); });
    });
    yoz.forEach(function (y) { var n = nishon(y); if (n) { guruh[n].komissiyalar.push(y); guruh[n].kalitlar.push('y:' + y.id); } });
    function kalit(a) { return a.sana + ' ' + a.vaqt; }
    return amallar.sort(function (a, b) {
      var x = kalit(a), z = kalit(b);
      if (x !== z) return x < z ? -1 : 1;
      if (a.yaratilgan !== b.yaratilgan) return a.yaratilgan < b.yaratilgan ? -1 : 1;
      if (a.tur !== b.tur) return AMAL_TUR_TARTIBI[a.tur] - AMAL_TUR_TARTIBI[b.tur];
      return a.kalitlar[0] < b.kalitlar[0] ? -1 : a.kalitlar[0] > b.kalitlar[0] ? 1 : 0;
    });
  }
  // k-qadamdagi chegara (0 — tanlangan payt). k > 0: sana/vaqt — k-amalniki, ichida — 1..k amallarning kalitlari (vaqtMashinasi uchun)
  function vaqtQadami(boshi, amallar, k) {
    k = Math.max(0, Math.min(k || 0, amallar.length));
    if (!k) return { sana: boshi.sana, vaqt: boshi.vaqt };
    var ich = {};
    for (var i = 0; i < k; i++) amallar[i].kalitlar.forEach(function (x) { ich[x] = true; });
    return { sana: amallar[k - 1].sana, vaqt: amallar[k - 1].vaqt, boshi: { sana: boshi.sana, vaqt: boshi.vaqt }, ichida: ich };
  }
  function qadamSanasi(boshi, amallar, k) { return k > 0 ? amallar[k - 1].sana : boshi.sana; }
  // "Keyingi kun": joriy qadam kunidan keyingi kunning birinchi amali; bunday kun yo'q bo'lsa — oxirgi qadam
  function keyingiKunQadami(boshi, amallar, k) {
    var s = qadamSanasi(boshi, amallar, k);
    for (var i = k; i < amallar.length; i++) if (amallar[i].sana > s) return i + 1;
    return amallar.length;
  }
  // "Oldingi kun": joriy qadam kunidan oldingi (amal bor) kunning birinchi amali; bunday kun yo'q bo'lsa — 0 (tanlangan payt)
  function oldingiKunQadami(boshi, amallar, k) {
    var s = qadamSanasi(boshi, amallar, k), d = null, i;
    for (i = k - 2; i >= 0; i--) if (amallar[i].sana < s) { d = amallar[i].sana; break; }
    if (d === null) return 0;
    for (i = 0; i < amallar.length; i++) if (amallar[i].sana === d) return i + 1;
    return 0;
  }
  function kunSurish(sana, n) {
    var q = sana.split('-'), d = new Date(Date.UTC(+q[0], +q[1] - 1, +q[2] + n));
    return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
  }
  // Kun yakuni: shu kundagi (hozirgi gacha) amallar soni (komissiya asosiysi bilan bitta), daromad va xarajat (o'tkazma va qarz amallari kirmaydi; komissiya — xarajat)
  function kunXulosasi(m, sana, hozirgi) {
    var am = vaqtAmallari(m, { sana: kunSurish(sana, -1), vaqt: '23:59' }, { sana: sana, vaqt: '23:59' }).filter(function (a) { return !hozirgi || !chegaradanKeyinmi(a, hozirgi); });
    var yoz = (m.yozuvlar || []).filter(function (y) { return y && y.deleted !== true && !y.virtual && (!hozirgi || !chegaradanKeyinmi(y, hozirgi)); });
    var h = hisobot(yoz, sana, sana, '');
    return { sana: sana, soni: am.length, xarajat: h.xarajat, daromad: h.daromad };
  }
  // k-qadam yangi kunning birinchi amalimi: bo'lsa, oldingi kun (k-1 qadam kuni) xulosasi, aks holda null
  function vaqtKunXulosasi(m, boshi, amallar, k, hozirgi) {
    if (k < 1 || k > amallar.length) return null;
    var oldingi = qadamSanasi(boshi, amallar, k - 1);
    return oldingi < amallar[k - 1].sana ? kunXulosasi(m, oldingi, hozirgi) : null;
  }
  // Ikki holat orasida qoldig'i o'zgargan hisoblar: [{ hisob, farq, qoldiq }] (hisoblar tartibida)
  function qadamOzgarishi(hisoblar, oldin, keyin) {
    var r = [];
    (hisoblar || []).forEach(function (h) {
      if (!h || h.deleted === true) return;
      var a = hisobQoldigi(h, oldin.yozuvlar, oldin.qarzlar), b = hisobQoldigi(h, keyin.yozuvlar, keyin.qarzlar);
      if (a !== b) r.push({ hisob: h, farq: b - a, qoldiq: b });
    });
    return r;
  }
  // Joriy amal kartasi matni: { nom, ishora (+1 kirim, −1 chiqim, 0 o'tkazma), summa, izoh, kategoriyaId, komissiya }
  function amalKorinishi(a) {
    var kom = (a.komissiyalar || []).reduce(function (j, y) { return j + y.summa; }, 0);
    if (a.tur === 'yozuv') {
      var y = a.obj;
      return { nom: y.tur === 'daromad' ? 'Daromad' : y.tur === 'xarajat' ? 'Xarajat' : 'O\'tkazma', ishora: y.tur === 'daromad' ? 1 : y.tur === 'xarajat' ? -1 : 0, summa: y.summa, izoh: y.izoh || '', kategoriyaId: y.tur === 'otkazma' ? null : y.kategoriya_id, komissiya: kom };
    }
    var q = a.qarz, berdim = q.yonalish === 'berdim', izoh = q.shaxs + (q.izoh ? ' · ' + q.izoh : '');
    if (a.tur === 'qarz') return { nom: berdim ? 'Qarz berildi' : 'Qarz olindi', ishora: berdim ? -1 : 1, summa: q.summa, izoh: izoh, kategoriyaId: berdim ? '__qarz_berilgan' : '__qarz_olingan', komissiya: kom };
    return { nom: berdim ? 'Qarz qaytib keldi' : 'Qarz qaytarildi', ishora: berdim ? 1 : -1, summa: a.obj.summa, izoh: izoh, kategoriyaId: berdim ? '__qarz_olingan' : '__qarz_berilgan', komissiya: kom };
  }

  // Arxivlanmagan hisoblardagi pulning yig'indisi
  function umumiyBalans(hisoblar, yozuvlar, qarzlar) {
    return hisoblar.reduce(function (j, h) {
      return h.arxivlangan ? j : j + hisobQoldigi(h, yozuvlar, qarzlar);
    }, 0);
  }

  // O'tkazmada ikki hisob tanlangan va ular har xil bo'lishi kerak. Xato bo'lsa matn, bo'lmasa null.
  function otkazmaTekshir(hisobId, qabulId) {
    if (!hisobId || !qabulId) return 'Ikkala hisobni ham tanlang';
    if (hisobId === qabulId) return 'Qayerdan va qayerga hisoblari har xil bo\'lsin';
    return null;
  }

  // Nomlarni solishtirish uchun kalit: harf kattaligi, barcha bo'sh joylar va apostrof turlari
  // (' ʻ ʼ ‘ ’ ` ´) hisobga olinmaydi: ularning hammasi bir xil sanaladi
  function nomKaliti(nom) {
    return String(nom == null ? '' : nom).toLowerCase()
      .replace(/[\u02BB\u02BC\u2018\u2019\u0060\u00B4]/g, '\'')
      .replace(/\s+/g, '');
  }

  // Shu nom ro'yxatda (istisnoId dan boshqa elementlar orasida) bormi
  function nomBandmi(nom, mavjud, istisnoId) {
    var kalit = nomKaliti(nom);
    return (mavjud || []).some(function (x) { return x.id !== istisnoId && nomKaliti(x.nom) === kalit; });
  }

  // Hisob nomi: bo'sh bo'lmasin va faol hisoblar orasida takrorlanmasin.
  // mavjud — faol hisoblar, istisnoId — tahrirlanayotgan hisobning o'zi. Natija: { nom } yoki { xato }
  function hisobNomTekshir(matn, mavjud, istisnoId) {
    var nom = String(matn == null ? '' : matn).trim();
    if (!nom) return { xato: 'Hisob nomini kiriting' };
    if (nomBandmi(nom, mavjud, istisnoId)) return { xato: 'Bu nom bilan hisob allaqachon bor' };
    return { nom: nom };
  }

  // Hisob qoldig'i. Yangi hisobda bo'sh = 0 va manfiy mumkin emas. Mavjud hisobni tahrirlashda (tahrir=true)
  // joriy qoldiq manfiy bo'lishi mumkin, bo'sh qoldirish esa xato: tasodifan nolga tushib ketmasligi uchun.
  // Natija: { summa } yoki { xato }
  function qoldiqTekshir(matn, tahrir) {
    var s = String(matn == null ? '' : matn).replace(/\s/g, '');
    if (s === '') return tahrir ? { xato: 'Qoldiqni kiriting (nol bo\'lsa, 0 yozing)' } : { summa: 0 };
    var minus = s.charAt(0) === '-';
    if (minus) {
      if (!tahrir) return { xato: 'Qoldiq manfiy bo\'lishi mumkin emas' };
      s = s.slice(1);
    }
    if (!/^\d+$/.test(s)) return { xato: 'Qoldiq faqat raqamlardan iborat bo\'lsin' };
    if (s.replace(/^0+/, '').length > 15) return { xato: 'Qoldiq juda katta' };
    var n = parseInt(s, 10);
    return { summa: minus && n ? -n : n };
  }

  // Foydalanuvchi hisobning HOZIRGI qoldig'ini o'zgartirsa, yozuvlarga tegmaymiz: farqni boshlang'ich qoldiqqa
  // qo'shamiz. yangi boshlang'ich = eski boshlang'ich + (yangi joriy - eski joriy)
  function yangiBoshlangichQoldiq(hisob, yozuvlar, yangiJoriy, qarzlar) {
    return hisob.boshlangich_qoldiq + (yangiJoriy - hisobQoldigi(hisob, yozuvlar, qarzlar));
  }

  // Kategoriya nomi: bo'sh bo'lmasin va bir turdagi faol kategoriyalar orasida takrorlanmasin.
  // mavjud — shu turdagi faol kategoriyalar, istisnoId — tahrirlanayotgan kategoriyaning o'zi.
  function kategoriyaNomTekshir(matn, mavjud, istisnoId) {
    var nom = String(matn == null ? '' : matn).trim();
    if (!nom) return { xato: 'Kategoriya nomini kiriting' };
    if (nomBandmi(nom, mavjud, istisnoId)) return { xato: 'Bu nom bilan kategoriya allaqachon bor' };
    return { nom: nom };
  }

  // Yozuvlarni filtr bo'yicha saralaydi (asl massivga tegmaydi). Filtr maydonlari (hammasi ixtiyoriy):
  // tur, hisob (yozuvning hisobi yoki o'tkazmaning qabul hisobi), kategoriya (bitta) yoki kategoriyalar (bir nechta: "Boshqalar"),
  // dan / gacha (sana oralig'i, chegaralari bilan), qidiruv (izoh ichidan, harf kattaligiga qaramay).
  function yozuvlarniSuz(yozuvlar, f) {
    f = f || {};
    var q = izohQidiruvMatni(f.qidiruv);
    return yozuvlar.filter(function (y) {
      if (f.tur && y.tur !== f.tur) return false;
      if (f.hisob && y.hisob_id !== f.hisob && y.qabul_hisob_id !== f.hisob) return false;
      if (f.kategoriya && y.kategoriya_id !== f.kategoriya) return false;
      if (f.kategoriyalar && f.kategoriyalar.length && f.kategoriyalar.indexOf(y.kategoriya_id) === -1) return false;
      if (f.dan && y.sana < f.dan) return false;
      if (f.gacha && y.sana > f.gacha) return false;
      if (q && izohQidiruvMatni(y.izoh).indexOf(q) === -1) return false;
      return true;
    });
  }

  // Filtrda biror shart (qidiruvdan tashqari) tanlanganmi
  function filtrFaolmi(f) {
    return !!(f && (f.tur || f.hisob || f.kategoriya || (f.kategoriyalar && f.kategoriyalar.length) || f.dan || f.gacha));
  }

  // ---- Davrlar va hisobotlar (TZ 8-band) ----
  var OY_NOMLARI = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
    'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

  function ikki(n) { return (n < 10 ? '0' : '') + n; }
  function sanaQismlari(iso) {
    var q = String(iso).split('-');
    return { y: parseInt(q[0], 10), m: parseInt(q[1], 10), d: parseInt(q[2], 10) };
  }
  // Sanalar bilan hisob-kitob UTC da qilinadi: qurilmaning vaqt zonasi va yozgi vaqt natijaga ta'sir qilmasin
  function sanaUTC(iso) {
    var p = sanaQismlari(iso);
    return new Date(Date.UTC(p.y, p.m - 1, p.d));
  }
  function isoSana(dt) {
    return dt.getUTCFullYear() + '-' + ikki(dt.getUTCMonth() + 1) + '-' + ikki(dt.getUTCDate());
  }
  // Sanaga n kun qo'shadi (manfiy bo'lsa ayiradi)
  function kunQosh(iso, n) {
    var dt = sanaUTC(iso);
    dt.setUTCDate(dt.getUTCDate() + n);
    return isoSana(dt);
  }

  // Berilgan sana tushadigan davrning chegarasi: { dan, gacha } (ikkalasi ham kiradi).
  // tur: 'kun' | 'hafta' (dushanbadan yakshanbagacha) | 'oy' | 'yil'
  function davrChegarasi(tur, sana) {
    var p = sanaQismlari(sana);
    if (tur === 'kun') return { dan: sana, gacha: sana };
    if (tur === 'hafta') {
      var dushanbadan = (sanaUTC(sana).getUTCDay() + 6) % 7;   // dushanba = 0
      var dan = kunQosh(sana, -dushanbadan);
      return { dan: dan, gacha: kunQosh(dan, 6) };
    }
    if (tur === 'oy') {
      var oxirgi = new Date(Date.UTC(p.y, p.m, 0)).getUTCDate();   // oyning oxirgi kuni (kabisa yili ham to'g'ri)
      return { dan: p.y + '-' + ikki(p.m) + '-01', gacha: p.y + '-' + ikki(p.m) + '-' + ikki(oxirgi) };
    }
    return { dan: p.y + '-01-01', gacha: p.y + '-12-31' };
  }

  // Davrni n ta oldinga (musbat) yoki orqaga (manfiy) suradi. Natija: yangi davr ichidagi sana
  function davrniSur(tur, sana, n) {
    var p = sanaQismlari(sana);
    if (tur === 'kun') return kunQosh(sana, n);
    if (tur === 'hafta') return kunQosh(sana, 7 * n);
    if (tur === 'oy') {
      var jami = p.y * 12 + (p.m - 1) + n;
      return Math.floor(jami / 12) + '-' + ikki(jami % 12 + 1) + '-01';
    }
    return (p.y + n) + '-01-01';
  }

  // Davrning ko'rinadigan nomi: "03.10.2026", "28.09.2026 – 04.10.2026", "Oktabr 2026", "2026"
  function davrNomi(tur, sana) {
    var c = davrChegarasi(tur, sana), p = sanaQismlari(c.dan);
    if (tur === 'kun') return sanaKorsat(c.dan);
    if (tur === 'hafta') return sanaKorsat(c.dan) + ' – ' + sanaKorsat(c.gacha);
    if (tur === 'oy') return OY_NOMLARI[p.m - 1] + ' ' + p.y;
    return String(p.y);
  }

  // Foizlar butun songa yaxlitlanadi; yaxlitlash farqi eng katta qiymatga qo'shiladi,
  // shunda yig'indi aniq 100 bo'ladi (TZ 8-band, 4-qoida). Jami 0 bo'lsa, hammasi 0.
  function foizlar(summalar) {
    var jami = summalar.reduce(function (a, b) { return a + b; }, 0);
    if (!jami) return summalar.map(function () { return 0; });
    var f = summalar.map(function (x) { return Math.round(x * 100 / jami); });
    var farq = 100 - f.reduce(function (a, b) { return a + b; }, 0);
    if (farq) {
      var eng = 0;
      summalar.forEach(function (x, i) { if (x > summalar[eng]) eng = i; });
      f[eng] += farq;
    }
    return f;
  }

  // { kategoriya_id: summa } -> [{ kategoriya_id, summa, foiz }], kattasidan kichigiga
  function taqsimot(xarita) {
    var royxat = Object.keys(xarita).map(function (id) { return { kategoriya_id: id, summa: xarita[id] }; });
    royxat.sort(function (a, b) {
      return b.summa - a.summa || (a.kategoriya_id < b.kategoriya_id ? -1 : 1);
    });
    var f = foizlar(royxat.map(function (x) { return x.summa; }));
    royxat.forEach(function (x, i) { x.foiz = f[i]; });
    return royxat;
  }

  // ---- Qarz amallari hisobotda (TZ-sinxronlash.md 19-band; sozlamada yoqilsa) ----
  // Hisobga PUL KIRGANI (qarz olindi yoki berilgan qarz qaytarib olindi) — daromad tomoni, "Olingan qarz" kategoriyasi;
  // hisobdan PUL CHIQQANI (qarz berildi yoki olingan qarz qaytarildi) — xarajat tomoni, "Berilgan qarz" kategoriyasi. Oy sanasiga qarab hisoblanadi.
  // Bular haqiqiy kategoriya emas (bazaga yozilmaydi, byudjetga va hisob qoldig'iga ta'sir qilmaydi): faqat hisobot hisoblari uchun "virtual yozuv".
  var QARZ_KATEGORIYALAR = [
    { id: '__qarz_olingan', nom: 'Olingan qarz', tur: 'daromad', rang: '#26a69a', belgi: 'kredit', arxivlangan: false, virtual: true },
    { id: '__qarz_berilgan', nom: 'Berilgan qarz', tur: 'xarajat', rang: '#7e57c2', belgi: 'kredit', arxivlangan: false, virtual: true }
  ];
  function qarzKategoriyami(id) { return id === '__qarz_olingan' || id === '__qarz_berilgan'; }
  // Qarz amali qaysi tomonga tushadi (Asosiy hisobot ham, Tarix jamlari ham shu qoida bilan): true — hisobga PUL KIRDI (daromad tomoni),
  // false — hisobdan PUL CHIQDI (xarajat tomoni). turi: 'qarz' (asosiy summa: olgan — kirdi, bergan — chiqdi) yoki 'tolov' (qaytarish teskari).
  function qarzKirdimi(yonalish, turi) { return turi === 'tolov' ? yonalish === 'berdim' : yonalish !== 'berdim'; }
  function qarzYozuvi(id, sana, vaqt, summa, hisobId, kirdi, izoh) {
    return { id: id, tur: kirdi ? 'daromad' : 'xarajat', summa: summa, sana: sana, vaqt: vaqt || '00:00', hisob_id: hisobId, kategoriya_id: kirdi ? '__qarz_olingan' : '__qarz_berilgan', izoh: izoh || '', virtual: true };
  }
  function qarzYozuvlari(qarzlar) {
    var r = [];
    (qarzlar || []).forEach(function (z) {
      r.push(qarzYozuvi('q:' + z.id, z.sana, z.vaqt, z.summa, z.hisob_id, qarzKirdimi(z.yonalish, 'qarz'), z.shaxs));          // asosiy summa: olgan — kirdi, bergan — chiqdi
      (z.tolovlar || []).forEach(function (t) {
        if (t.deleted === true) return;
        r.push(qarzYozuvi('t:' + (t.id || '') + ':' + z.id, t.sana, t.vaqt, t.summa, t.hisob_id, qarzKirdimi(z.yonalish, 'tolov'), z.shaxs));   // qaytarish teskari: bergan qarz qaytsa — kirdi, olgan qarzni qaytarsa — chiqdi
      });
    });
    return r;
  }

  // Davr hisoboti: faqat daromad va xarajat yozuvlari (o'tkazma va qarz kirmaydi), sana chegaralari bilan.
  // hisobId berilsa, faqat shu hisob bo'yicha. Yozuv o'z sanasi tushgan davrga kiradi.
  function hisobot(yozuvlar, dan, gacha, hisobId) {
    var daromad = 0, xarajat = 0, soni = 0, dKat = {}, xKat = {};
    yozuvlar.forEach(function (y) {
      if (y.tur !== 'daromad' && y.tur !== 'xarajat') return;
      if (y.sana < dan || y.sana > gacha) return;
      if (hisobId && y.hisob_id !== hisobId) return;
      soni++;
      var xarita = y.tur === 'daromad' ? dKat : xKat;
      xarita[y.kategoriya_id] = (xarita[y.kategoriya_id] || 0) + y.summa;
      if (y.tur === 'daromad') daromad += y.summa; else xarajat += y.summa;
    });
    return {
      daromad: daromad, xarajat: xarajat, qoldiq: daromad - xarajat, soni: soni,
      xarajatTaqsimoti: taqsimot(xKat), daromadTaqsimoti: taqsimot(dKat)
    };
  }

  // Xarajatni oldingi davr bilan solishtirish: { farq, foiz }. Oldingi davrda xarajat 0 bo'lsa, foiz = null ("—")
  function taqqoslash(joriy, oldingi) {
    var farq = joriy - oldingi;
    if (oldingi === 0) return { farq: farq, foiz: null };
    var f = Math.round(Math.abs(farq) * 100 / oldingi);
    return { farq: farq, foiz: farq < 0 ? -f : f };
  }

  // "+50 000 so'm" / "−50 000 so'm" / "0 so'm"
  function belgiliSum(n) { return (n > 0 ? '+' : '') + sumFormat(n); }
  // "+20%" / "−20%" / "0%" ; null -> "—"
  function belgiliFoiz(f) {
    if (f === null || f === undefined) return '—';
    return (f > 0 ? '+' : f < 0 ? '−' : '') + Math.abs(f) + '%';
  }

  // Yangisi tepada: avval sana, keyin shu kundagi soat, soat ham teng bo'lsa yaratilgan vaqti bo'yicha
  function yangiTartib(a, b) {
    if (a.sana !== b.sana) return a.sana < b.sana ? 1 : -1;
    var va = yozuvVaqti(a), vb = yozuvVaqti(b);
    if (va !== vb) return va < vb ? 1 : -1;
    if (a.yaratilgan !== b.yaratilgan) return a.yaratilgan < b.yaratilgan ? 1 : -1;
    return 0;
  }

  // Oxirgi n ta yozuv (eng yangisi birinchi)
  function oxirgiYozuvlar(yozuvlar, n) {
    return yozuvlar.slice().sort(yangiTartib).slice(0, n);
  }

  // Kunlar bo'yicha guruhlash: [{ sana, xarajat (o'sha kun jami), yozuvlar }], eng yangi kun birinchi
  function kunlarBoyicha(yozuvlar) {
    var guruhlar = [];
    yozuvlar.slice().sort(yangiTartib).forEach(function (y) {
      var oxirgi = guruhlar[guruhlar.length - 1];
      if (!oxirgi || oxirgi.sana !== y.sana) {
        oxirgi = { sana: y.sana, xarajat: 0, yozuvlar: [] };
        guruhlar.push(oxirgi);
      }
      oxirgi.yozuvlar.push(y);
      if (y.tur === 'xarajat') oxirgi.xarajat += y.summa;
    });
    return guruhlar;
  }

  // Oxirgi yozuv ishlatilgan hisobning id si (yo'q bo'lsa undefined)
  function oxirgiHisobId(yozuvlar) {
    var y = oxirgiYozuvlar(yozuvlar.filter(function (x) { return !x.bog_id; }), 1)[0];   // komissiya va yo'l o'tkazmasi (69-band) hisobga olinmaydi
    return y ? y.hisob_id : undefined;
  }

  global.Calc = {
    sumFormat: sumFormat, sanaKorsat: sanaKorsat, bugun: bugun,
    raqamFormat: raqamFormat, summaTekshir: summaTekshir,
    qoldiqTekshir: qoldiqTekshir, yangiBoshlangichQoldiq: yangiBoshlangichQoldiq, nomKaliti: nomKaliti, kategoriyaNomTekshir: kategoriyaNomTekshir,
    yozuvlarniSuz: yozuvlarniSuz, filtrFaolmi: filtrFaolmi, hisobNomTekshir: hisobNomTekshir, otkazmaTekshir: otkazmaTekshir,
    hisobQoldigi: hisobQoldigi, umumiyBalans: umumiyBalans,
    MANFIY_REJIMLAR: MANFIY_REJIMLAR, manfiyRejimlar: manfiyRejimlar, manfiyRejimi: manfiyRejimi, amalTasiri: amalTasiri, eskiniOlibTashla: eskiniOlibTashla, manfiyTekshir: manfiyTekshir,
    tolanganSumma: tolanganSumma, qarzQolgan: qarzQolgan, qarzYopilganmi: qarzYopilganmi, qarzMuddatiOtdimi: qarzMuddatiOtdimi,
    QARZ_KATEGORIYALAR: QARZ_KATEGORIYALAR, qarzKategoriyami: qarzKategoriyami, qarzKirdimi: qarzKirdimi, qarzYozuvlari: qarzYozuvlari, qarzniYangilash: qarzniYangilash, qarzniTekshir: qarzniTekshir, tolovniTekshir: tolovniTekshir, qarzlarJami: qarzlarJami,
    tolashFoizi: tolashFoizi, qarzlarShaxsBoyicha: qarzlarShaxsBoyicha, qarzlarniTartibla: qarzlarniTartibla, qarzlarKorinishi: qarzlarKorinishi, odamKorinishi: odamKorinishi, odamKaliti: odamKaliti, qarzMuddatHolati: qarzMuddatHolati, qarzQidiruvgaMosmi: qarzQidiruvgaMosmi, odamBelgisi: odamBelgisi, odamHarfi: odamHarfi, odamRangi: odamRangi, qarzHolatiniAlmashtir: qarzHolatiniAlmashtir, kunFarqi: kunFarqi, QARZ_FILTRLARI: QARZ_FILTRLARI, ODAM_RANGLARI: ODAM_RANGLARI, qarzTartibi: qarzTartibi, QARZ_TARTIBLARI: QARZ_TARTIBLARI, QARZ_TARTIBI_BOSHI: QARZ_TARTIBI_BOSHI, hisobgaBogliqQarzlar: hisobgaBogliqQarzlar, muddatgachaJami: muddatgachaJami, muddatgachaTanlov: muddatgachaTanlov, odamMuddatgachaJami: odamMuddatgachaJami, umumiyTolovRejasi: umumiyTolovRejasi, qarzniYopganTolov: qarzniYopganTolov, qarzYopilganSana: qarzYopilganSana, arxivMuddatHolati: arxivMuddatHolati, arxivOySur: arxivOySur, arxivOyNomi: arxivOyNomi, arxivKunSarlavhasi: arxivKunSarlavhasi, yopilganArxiv: yopilganArxiv, umumiyTolovQismimi: umumiyTolovQismimi, umumiyGuruhKaliti: umumiyGuruhKaliti, umumiyTolovGuruhlari: umumiyTolovGuruhlari, umumiyTolovGuruhi: umumiyTolovGuruhi, umumiyGuruhBolaklari: umumiyGuruhBolaklari, qarzSatrlariniGuruhla: qarzSatrlariniGuruhla, umumiyGuruhSanasiniOzgartir: umumiyGuruhSanasiniOzgartir, arxivTarixi: arxivTarixi, muddatKunSarlavhasi: muddatKunSarlavhasi, muddatTugmaNomi: muddatTugmaNomi, muddatSarlavhasi: muddatSarlavhasi,
    davrChegarasi: davrChegarasi, davrniSur: davrniSur, davrNomi: davrNomi, kunQosh: kunQosh,
    foizlar: foizlar, hisobot: hisobot, taqqoslash: taqqoslash, belgiliSum: belgiliSum, belgiliFoiz: belgiliFoiz,
    qadamlar: qadamlar, wizardBoshlash: wizardBoshlash, wizardKeyingi: wizardKeyingi, wizardOrqaga: wizardOrqaga,
    wizardTurAlmashtir: wizardTurAlmashtir, yozuvniTayyorlash: yozuvniTayyorlash,
    oxirgiKategoriyaId: oxirgiKategoriyaId, matnRangi: matnRangi,
    oyKunlari: oyKunlari, vaqtdanTanlov: vaqtdanTanlov, tanlovdanVaqt: tanlovdanVaqt,
    glidirakChegarasi: glidirakChegarasi, glidirakTuzat: glidirakTuzat, glidirakQiymatlari: glidirakQiymatlari,
    kunlarSoni: kunlarSoni, oraliqNomi: oraliqNomi, oraliqTekshir: oraliqTekshir, oraliqSur: oraliqSur, hisobotDavri: hisobotDavri,
    filtrOylari: filtrOylari, filtrYillari: filtrYillari, filtrQollash: filtrQollash, diagrammaOraliq: diagrammaOraliq,
    sanaYaroqli: sanaYaroqli, zaxiraYasash: zaxiraYasash, zaxiraniTekshir: zaxiraniTekshir,
    TEMALAR: TEMALAR, temaTogrimi: temaTogrimi,
    BOLISH: BOLISH, bolishTeng: bolishTeng, bolishIsmi: bolishIsmi, bolishTekshir: bolishTekshir, bolishQoldi: bolishQoldi, bolishIzohlari: bolishIzohlari, bolishTavsiyalari: bolishTavsiyalari, bolishXulosa: bolishXulosa,
    BOLISH_HOLAT_NOMI: BOLISH_HOLAT_NOMI, bolishKeyingiHolat: bolishKeyingiHolat, bolishNaqdHisobi: bolishNaqdHisobi, bolishHisobYaroqli: bolishHisobYaroqli, bolishTushdiBoshlangich: bolishTushdiBoshlangich, bolishTushdiTanla: bolishTushdiTanla, bolishXabari: bolishXabari, bolishQarzlari: bolishQarzlari,
    OCHIRILGAN_KUN: OCHIRILGAN_KUN, OCHIRILGAN_SAHIFA: OCHIRILGAN_SAHIFA, ochirilganSana: ochirilganSana, qaytarishTosigi: qaytarishTosigi, ochirilganlarRoyxati: ochirilganlarRoyxati, qaytarishRejasi: qaytarishRejasi,
    tolovlarRoyxati: tolovlarRoyxati, tolovniBekorQil: tolovniBekorQil, tolovniQaytar: tolovniQaytar, tolovBekorMatni: tolovBekorMatni,
    uuidYarat: uuidYarat, uuidTogrimi: uuidTogrimi, uuidgaOtkazish: uuidgaOtkazish, malumotniYangilash: malumotniYangilash, tolovlarniBirlashtir: tolovlarniBirlashtir,
    yerelKalitmi: yerelKalitmi, jonliQarz: jonliQarz, jonlilar: jonlilar, YEREL_KALITLAR: YEREL_KALITLAR,
    csvMatn: csvMatn, csvFayl: csvFayl, eksportDavri: eksportDavri, eksport: eksport, eksportCSV: eksportCSV, EKSPORT_SARLAVHA: EKSPORT_SARLAVHA,
    oyKalitiSur: oyKalitiSur, oqimOylari: oqimOylari, tarixOylari: tarixOylari, oyJami: oyJami, qarzSatrlari: qarzSatrlari, qarzSatrlariniSuz: qarzSatrlariniSuz, tarixGuruhlari: tarixGuruhlari,
    HISOB_TURLARI: HISOB_TURLARI, HISOB_TURI_NOMI: HISOB_TURI_NOMI, HISOB_RANGLARI: HISOB_RANGLARI, HISOB_BELGISI: HISOB_BELGISI, belgiTaxmin: belgiTaxmin, hisobTuriTaxmin: hisobTuriTaxmin,
    hisobniYangilash: hisobniYangilash, kategoriyaniYangilash: kategoriyaniYangilash, hisobBelgisiOl: hisobBelgisiOl, hisobRangiOl: hisobRangiOl, oxirgi4Tekshir: oxirgi4Tekshir,
    hisobMaskasi: hisobMaskasi, hisoblarniSuz: hisoblarniSuz, standartHolati: standartHolati, oyKochir: oyKochir,
    qisqaBelgi: qisqaBelgi, haftaKuni: haftaKuni, kunBelgisi: kunBelgisi, donaBolaklari: donaBolaklari, foizMatn: foizMatn, DONA_MIN: DONA_MIN, DONA_CAP: DONA_CAP, byudjetHolati: byudjetHolati, byudjetHisobi: byudjetHisobi,
    BYUDJET_OGOHLANTIRISH: BYUDJET_OGOHLANTIRISH, OY_QISQA: OY_QISQA, HAFTA_KUNI_QISQA: HAFTA_KUNI_QISQA, qisqaSum: qisqaSum, chiroyliTiklar: chiroyliTiklar,
    diagrammaVaqt: diagrammaVaqt, tilimBurchaklari: tilimBurchaklari, yoyYoli: yoyYoli, ustunBalandligi: ustunBalandligi,
    hozir: hozir, kelajakmi: kelajakmi, vaqtTekshir: vaqtTekshir, yozuvVaqti: yozuvVaqti,
    vaqtFormatiTogrimi: vaqtFormatiTogrimi, yozuvniYangilash: yozuvniYangilash,
    oxirgiYozuvlar: oxirgiYozuvlar, kunlarBoyicha: kunlarBoyicha, oxirgiHisobId: oxirgiHisobId,
    KOMISSIYA: KOMISSIYA, komissiyaIzohBoshi: komissiyaIzohBoshi, komissiyaFoiziniTekshir: komissiyaFoiziniTekshir, komissiyaHisobla: komissiyaHisobla, komissiyaTekshir: komissiyaTekshir,
    hisobQoldigiSanada: hisobQoldigiSanada, hisoblarSanada: hisoblarSanada, vaqtMashinasi: vaqtMashinasi, vaqtAmallari: vaqtAmallari, vaqtQadami: vaqtQadami, keyingiKunQadami: keyingiKunQadami, oldingiKunQadami: oldingiKunQadami, kunXulosasi: kunXulosasi, vaqtKunXulosasi: vaqtKunXulosasi, qadamOzgarishi: qadamOzgarishi, amalKorinishi: amalKorinishi, kunSurish: kunSurish, chegaradanKeyinmi: chegaradanKeyinmi, vaqtChegarasiTogrimi: vaqtChegarasiTogrimi, vaqtMashinasiTekshir: vaqtMashinasiTekshir, vaqtMashinasiMatni: vaqtMashinasiMatni, farqMatni: farqMatni, amalKunlari: amalKunlari, eskiAmalSanasi: eskiAmalSanasi,
    tezkorSanalar: tezkorSanalar, kalendarOyi: kalendarOyi, oyniSurish: oyniSurish, sanaTugmaMatni: sanaTugmaMatni,
    IZOH_MAX: IZOH_MAX, izohTozala: izohTozala, izohQisqasi: izohQisqasi, izohQidiruvMatni: izohQidiruvMatni,
    komissiyaFoiziIzohdan: komissiyaFoiziIzohdan, komissiyaYorligi: komissiyaYorligi, komissiyaHolatiYozuvdan: komissiyaHolatiYozuvdan,
    komissiyaHolatiEslabqolingandan: komissiyaHolatiEslabqolingandan, komissiyaEslabQolish: komissiyaEslabQolish,
    komissiyaKategoriyasiniTop: komissiyaKategoriyasiniTop, komissiyaNomimi: komissiyaNomimi, nomLotinga: nomLotinga, otkazmaKomissiyalari: otkazmaKomissiyalari, yolOtkazmalari: yolOtkazmalari, yozuvAvlodlari: yozuvAvlodlari, yolTekshir: yolTekshir, yolAmali: yolAmali, yolEslabdan: yolEslabdan, komissiyaniOtkazmagaBogla: komissiyaniOtkazmagaBogla, qarzKomissiyasiHisobla: qarzKomissiyasiHisobla, qarzKomissiyaHolatiYozuvdan: qarzKomissiyaHolatiYozuvdan, qarzKomissiyalari: qarzKomissiyalari, foizKorsat: foizKorsat, QARZ_KOMISSIYA: QARZ_KOMISSIYA
  };
})(typeof window !== 'undefined' ? window : this);
