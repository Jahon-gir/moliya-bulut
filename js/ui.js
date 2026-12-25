// Ekranlar: bo'limlar almashishi, yozuv qo'shish/tahrirlash, yozuvlar ro'yxati, hisoblar, bosh sahifa.
(function () {
  'use strict';

  var ekran = document.getElementById('ekran');
  var tugmalar = document.querySelectorAll('[data-bolim]');
  var keyingiBosqich = 'Bu bo\'lim keyingi bosqichlarda quriladi.';

  var malumot = { hisoblar: [], kategoriyalar: [], yozuvlar: [], byudjetlar: [], qarzlar: [], balansYashirin: false, tema: 'qurilma' };
  var joriy = 'bosh';      // hozirgi bo'lim
  // Vaqt mashinasi (TZ-sinxronlash.md 66-band): { sana, vaqt } yoki null. FAQAT xotirada: sahifa yangilansa o'chadi; localStorage, zaxira va serverga yozilmaydi.
  // Yoqilganda malumot.yozuvlar va malumot.qarzlar — Calc.vaqtMashinasi natijasi (bazadagi asl ma'lumot o'zgarmaydi), "bugun" esa tanlangan sana.
  var vaqtM = null;
  // Birma-bir yurish (68-band): { boshi: { sana, vaqt }, k, taymer, yonish: { hisobId: 'kirim' | 'chiqim' }, yonishVaqti } yoki null. Faqat xotirada.
  var vmYurish = null;
  var xom = { yozuvlar: [], qarzlar: [] };   // bazadan oxirgi o'qilgan yozuv va qarzlar (filtrsiz); qadam yurishda baza qayta o'qilmaydi
  function bugunSana() { return vaqtM ? vaqtM.sana : Calc.bugun(); }
  var stek = [];           // bo'lim ichidagi ochiq ekranlar: [{ yasash, forma }]; "Orqaga" oxirgisini yopadi
  // Hisobot bo'limi holati: tur ('kun' | 'hafta' | 'oy' | 'yil' | 'davr'), davrdagi sana (davr bo'lmasa), erkin davr dan/gacha,
  // hisob filtri, yorliq (xarajat | daromad), ko'rinish (dona | ustun; eslab qolinadi)
  var hisobotHolat = { tur: 'oy', sana: null, dan: null, gacha: null, hisob: '', turi: 'xarajat', korinish: korinishniOl() };
  var filtr = bosFiltr();  // "Barcha yozuvlar" filtri (ilova ochiq turguncha eslab qolinadi)
  var VERSIYA = (document.querySelector('meta[name="versiya"]') || {}).content || '?';
  var YOZUVLAR_SAHIFASI = 300;   // "Barcha yozuvlar" da bir vaqtda ko'rsatiladigan yozuvlar (butun kunlar bilan)
  var RANGLAR = ['#e57373', '#f06292', '#ba68c8', '#9575cd', '#64b5f6', '#4dd0e1', '#26a69a',
    '#81c784', '#aed581', '#ffd54f', '#ffb74d', '#a1887f', '#90a4ae'];

  var TUR_NOMI = { xarajat: 'Xarajat', daromad: 'Daromad', otkazma: 'O\'tkazma' };
  var HISOB_TURI = Calc.HISOB_TURLARI.map(function (t) { return [t, Calc.HISOB_TURI_NOMI[t]]; });   // karta, bank, naqd, boshqa

  function bosFiltr() {
    return { tur: '', hisob: '', kategoriya: '', kategoriyalar: [], dan: '', gacha: '', qidiruv: '' };
  }

  function el(teg, matn, klass) {
    var e = document.createElement(teg);
    if (matn !== undefined) e.textContent = matn;
    if (klass) e.className = klass;
    return e;
  }
  function tugma(matn, klass, bosilganda) {
    var b = el('button', matn, klass);
    b.type = 'button';
    if (bosilganda) b.addEventListener('click', bosilganda);
    return b;
  }
  function karta() { return el('div', undefined, 'karta'); }

  function tayyorBolim(sarlavha, izoh) {
    var k = karta();
    k.appendChild(el('p', izoh || keyingiBosqich, 'xira'));
    return [el('h1', sarlavha), k];
  }

  // ---- Belgilar (ikonka): rangli doira ichida; faqat belgi kaliti saqlanadi, chizish js/belgilar.js da ----
  function belgiDumi(kalit, rang, olcham) {
    var d = el('span', undefined, 'belgi-dum');
    d.style.width = d.style.height = olcham + 'px';
    d.style.background = rang;
    d.style.color = Calc.matnRangi(rang);
    d.appendChild(Belgilar.chiz(kalit, Math.round(olcham * 0.58)));
    return d;
  }
  // Kategoriya belgisi (0.31.0): yumaloq-kvadrat katak TO'LIQ tanlangan rangda, ichida ikon; ikon rangi avtomatik (och rangda to'q, aks holda oq).
  // Katta joylarda 40 px (ikon ≈23 px), qisqa ro'yxat/chiplarda (22–24 deb so'ralganda) 28 px.
  function belgiKatak(kalit, rang, olcham) {
    var r = /^#[0-9a-f]{6}$/i.test(rang || '') ? rang : Ikonlar.KULRANG;
    var d = el('span', undefined, 'belgi-katak');
    d.style.width = d.style.height = olcham + 'px';
    d.style.background = r;
    d.style.color = Ikonlar.ikonRangi(r);
    d.appendChild(Belgilar.chiz(kalit, Math.round(olcham * 0.58)));
    return d;
  }
  function kategBadge(k, olcham) {
    var o = olcham === undefined || olcham >= 26 ? 40 : 28;
    return belgiKatak(k ? (k.belgi || Calc.belgiTaxmin(k.nom, k.tur)) : 'help-circle', k ? k.rang : Ikonlar.KULRANG, o);
  }
  // Raqam elementi: kartadan chiqib ketmasin (js/sigdir.js): bitta qator, sig'masa shrift kichrayadi, eng kichikda ham sig'masa "10,8 mln"
  function sigRaqam(matn, qiymat, plyus, klass) {
    var e = el('div', matn, 'sig ' + (klass || ''));
    if (typeof qiymat === 'number') { e.setAttribute('data-qiymat', String(Math.round(qiymat))); if (plyus) e.setAttribute('data-plyus', '1'); }
    return e;
  }
  // Raqam so'mlarsiz: "8 400 000", belgi bilan "+10 850 000" / "−8 400 000"
  function raqam(n, belgili) {
    var s = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (n < 0 ? '−' : belgili && n > 0 ? '+' : '') + s;
  }
  function hisobBadge(h, olcham) {
    return belgiDumi(Calc.hisobBelgisiOl(h), Calc.hisobRangiOl(h), olcham || 28);
  }

  // ---- Pastdan chiqadigan oyna (umumiy): sarlavha, "Orqaga" va yopish belgisi; Esc, tashqariga bosish, Tab oyna ichida aylanadi ----
  // qur(oyna, yop) tanasini to'ldiradi. Natija: { yop }. Yopilganda fokus oldingi elementga qaytadi.
  function pastkiOyna(sarlavha, qur, klass, yopilganda) {
    var oldingiFokus = document.activeElement, oldingiOverflow = document.body.style.overflow;
    var parda = el('div', undefined, 'sheet-parda');
    var oyna = el('div', undefined, 'sheet ' + (klass || ''));
    oyna.setAttribute('role', 'dialog');
    oyna.setAttribute('aria-modal', 'true');
    oyna.setAttribute('aria-label', sarlavha);
    oyna.tabIndex = -1;
    parda.appendChild(oyna);
    function yop(fokus) {
      document.removeEventListener('keydown', tugmaBosildi, true);
      if (parda.parentNode) parda.parentNode.removeChild(parda);
      document.body.style.overflow = oldingiOverflow;
      if (yopilganda) { var f = yopilganda; yopilganda = null; f(); }   // har qanday yopilishda (tugma, tashqariga bosish, Esc) bir marta
      if (fokus !== false && oldingiFokus && oldingiFokus.focus && oldingiFokus.isConnected) oldingiFokus.focus();
    }
    function tugmaBosildi(e) {
      if (document.querySelector('.g-parda')) return;
      if (e.key === 'Escape') { e.preventDefault(); yop(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.slice.call(oyna.querySelectorAll('button:not([disabled]), input, select, textarea, summary'));
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
    var bosh = el('div', undefined, 'sheet-bosh tanlov-bosh');
    var orqa = tugma('← Orqaga', 'matn-tugma', function () { yop(); });
    orqa.setAttribute('aria-label', 'Orqaga, oynani yopish');
    bosh.appendChild(orqa);
    var yopT = belgiTugmasi('yopish', 'Yopish', function () { yop(); });
    yopT.classList.add('yopish-tugma');
    bosh.appendChild(yopT);
    oyna.appendChild(bosh);
    var h = el('h2', sarlavha);
    oyna.appendChild(h);
    parda.addEventListener('click', function (e) { if (e.target === parda) yop(); });
    document.body.appendChild(parda);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', tugmaBosildi, true);
    qur(oyna, yop);
    return { yop: yop, oyna: oyna };
  }

  // Nom + rang nuqtasi ko'rinishidagi ro'yxat
  function kategoriyaRoyxati(royxat) {
    var ul = el('ul', undefined, 'royxat');
    royxat.forEach(function (k) {
      var li = el('li');
      li.appendChild(kategBadge(k, 22));
      li.appendChild(document.createTextNode(' ' + k.nom));
      ul.appendChild(li);
    });
    return ul;
  }

  // Hisobot hisoblari uchun yozuvlar: yozuvlar + (sozlama yoqiq bo'lsa) qarz amallari "Olingan qarz" / "Berilgan qarz" virtual yozuvlari sifatida.
  // Faqat hisobot, diagramma va "Naqd pul oqimi" uchun; byudjet, Tarix va hisob qoldig'i hisobi bunga tegmaydi.
  function hisobotYozuvlari() {
    return malumot.qarzlar.length ? malumot.yozuvlar.concat(Calc.qarzYozuvlari(malumot.qarzlar)) : malumot.yozuvlar;
  }
  // "Umumiy | Haqiqiy | Taqqoslash" (TZ-sinxronlash.md 64/65): bitta umumiy tanlov — Asosiy "Kategoriyalar" kartasi va Statistika. Faqat shu qurilmada
  // (localStorage); sinxronga, zaxiraga va eksportga kirmaydi. Xotira ishlamasa yoki qiymat yaroqsiz bo'lsa — "Umumiy" (qiymati 'hammasi').
  function oqimRejiminiOl() {
    try { return StatSof.rejimTanlovi(localStorage.getItem(StatSof.REJIM_KALITI)); } catch (e) { return 'hammasi'; }
  }
  function oqimRejiminiSaqla(r) {
    try { localStorage.setItem(StatSof.REJIM_KALITI, r); } catch (e) { /* xotira ishlamasa ham ekran ishlayveradi */ }
  }
  // Statistika uchun hisobot yozuvlari: faqat "Haqiqiy" da qarz amallari qo'shilmaydi (Byudjet, Tarix, hisob qoldig'i va "Naqd pul oqimi" bunga tegmaydi)
  function rejimYozuvlari() { return StatSof.rejimYozuvlari(malumot.yozuvlar, malumot.qarzlar, oqimRejiminiOl()); }
  function kategoriyaOl(id) {
    if (Calc.qarzKategoriyami(id)) return Calc.QARZ_KATEGORIYALAR.filter(function (k) { return k.id === id; })[0];
    return malumot.kategoriyalar.filter(function (k) { return k.id === id; })[0];
  }
  function hisobOl(id) {
    return malumot.hisoblar.filter(function (h) { return h.id === id; })[0];
  }
  function hisobNomi(id) {
    var h = hisobOl(id);
    return h ? h.nom : '';
  }
  function faolHisoblar() {
    return malumot.hisoblar.filter(function (h) { return !h.arxivlangan; });
  }

  // ---- Hisobda pul yetmasa (TZ-sinxronlash.md 50-band) ----
  // Sozlama faqat shu qurilmada (localStorage): { hisob_id: 'ruxsat' | 'ogohlantirish' | 'taqiqlash' }. Serverga, sinxronga, eksportga va zaxiraga tushmaydi.
  var MANFIY_KALIT = 'moliya-hisob-manfiy';
  var MANFIY_MATNI = { ruxsat: ['Ruxsat', 'Kredit karta yoki overdraft uchun'], ogohlantirish: ['Ogohlantirish', 'Saqlashdan oldin so\'raydi'],
    taqiqlash: ['Taqiqlash', 'Pul yetmasa saqlab bo\'lmaydi'] };
  function manfiyOqi() {
    try { return Calc.manfiyRejimlar(localStorage.getItem(MANFIY_KALIT), malumot.hisoblar); } catch (e) { return {}; }
  }
  function manfiyRejimiOl(hisobId) { return Calc.manfiyRejimi(manfiyOqi(), hisobId); }
  function manfiyYoz(hisobId, rejim) {
    try { var o = manfiyOqi(); o[hisobId] = rejim; localStorage.setItem(MANFIY_KALIT, JSON.stringify(o)); return true; } catch (e) { return false; }
  }
  // Uch qatorli tanlov (radio): hisob shaklida ham, "sozlamani o'zgartirish" oynasida ham shu. Natija: { quti, qiymat() }
  function manfiyTanlov(boshlangich, ozgarganda) {
    var holat = { qiymat: boshlangich };
    var guruh = el('div', undefined, 'manfiy-royxat');
    guruh.setAttribute('role', 'radiogroup');
    guruh.setAttribute('aria-label', 'Hisobda pul yetmasa');
    var qatorlar = Calc.MANFIY_REJIMLAR.map(function (kalit) {
      var m = MANFIY_MATNI[kalit];
      var q = tugma(undefined, 'tanlov-qator tartib-qator manfiy-qator', function () { holat.qiymat = kalit; chiz(); if (ozgarganda) ozgarganda(kalit); });
      q.setAttribute('role', 'radio');
      q.setAttribute('data-manfiy', kalit);
      q.setAttribute('aria-label', m[0] + '. ' + m[1]);
      var matn = el('span', undefined, 'tanlov-matn');
      matn.appendChild(el('strong', m[0]));
      matn.appendChild(el('span', m[1], 'xira'));
      q.appendChild(matn);
      q.appendChild(el('span', undefined, 'tartib-radio manfiy-radio'));
      guruh.appendChild(q);
      return { kalit: kalit, el: q };
    });
    function chiz() {
      qatorlar.forEach(function (x) {
        var t = x.kalit === holat.qiymat, r = x.el.querySelector('.manfiy-radio');
        x.el.classList.toggle('tanlangan', t);
        x.el.setAttribute('aria-checked', String(t));
        r.textContent = '';
        if (t) r.appendChild(Ikonlar.chiz('check', 16));
      });
    }
    chiz();
    return { quti: guruh, qiymat: function () { return holat.qiymat; } };
  }
  // "Bu hisob uchun sozlamani o'zgartirish": sozlamani joyida kichik tanlov oynasi sifatida ko'rsatadi. Forma ochiq qoladi (hech narsa yo'qolmaydi);
  // tanlov darhol saqlanadi, foydalanuvchi "Saqlash" ni qayta bosadi.
  function manfiySozlamaOynasi(h) {
    pastkiOyna('Hisobda pul yetmasa', function (oyna, yop) {
      oyna.parentNode.classList.add('manfiy-parda');   // "Gap bilan qo'shish" ekrani (z-index 100) ustida ham ko'rinsin
      oyna.appendChild(el('p', '«' + h.nom + '» hisobi uchun qoida', 'xira'));
      oyna.appendChild(manfiyTanlov(manfiyRejimiOl(h.id), function (k) {
        manfiyYoz(h.id, k);
        yop(false);
        qisqaXabar('Sozlama saqlandi: ' + MANFIY_MATNI[k][0]);
      }).quti);
    }, 'tanlov-oynasi manfiy-sozlama-oynasi');
  }
  // Saqlashdan OLDIN, hamma yo'lda bitta: net chiqim hisobdagi pulga yetmasa sozlamaga qarab so'raydi yoki to'xtatadi. Hech narsa yozmaydi.
  // amal, eski: Calc.manfiyTekshir (amal ta'siri, tahrirdagi eski versiya). Natija (Promise): 'saqla' | 'hisob' (hisobni o'zgartirish) | 'bekor' (saqlanmaydi)
  // yol (ixtiyoriy): pul yo'li o'tkazmalari (69-band)
  function manfiyTekshiruvi(amal, eski, yol) {
    if (yol && yol.length) {   // har hisob bo'yicha JAMI ta'sir, pul yurgan tartibda birin-ketin
      amal = Calc.yolAmali(amal, yol);
      return amal.amallar.map(function (a) { return a.hisob_id; }).reduce(function (p, id) {
        return p.then(function (q) { return q === 'saqla' ? hisobManfiyTekshiruvi(hisobOl(id), amal, eski) : q; });
      }, Promise.resolve('saqla'));
    }
    return hisobManfiyTekshiruvi(hisobOl(amal.hisob_id), amal, eski);
  }
  function hisobManfiyTekshiruvi(h, amal, eski) {
    if (!h) return Promise.resolve('saqla');
    var t = Calc.manfiyTekshir({ hisob: h, rejim: manfiyRejimiOl(h.id), yozuvlar: malumot.yozuvlar, qarzlar: malumot.qarzlar, amal: amal, eski: eski || null });
    if (t.holat === 'ok') return Promise.resolve('saqla');
    return new Promise(function (resolve) {
      var tugadi = false;
      function bitir(natija) { if (tugadi) return; tugadi = true; resolve(natija); }
      var ogoh = t.holat === 'ogohlantirish';
      pastkiOyna(ogoh ? 'Hisobda mablag\' yetmaydi' : 'Hisobda mablag\' yetarli emas', function (oyna, yop) {
        oyna.parentNode.classList.add('manfiy-parda');   // "Gap bilan qo'shish" ekrani (z-index 100) ustida ham ko'rinsin
        var sarlavha = oyna.querySelector('h2'), qator = el('div', undefined, 'manfiy-sarlavha');
        var katak = el('span', undefined, 'manfiy-ikon ' + (ogoh ? 'ogoh' : 'taqiq'));
        katak.appendChild(Ikonlar.chiz(ogoh ? 'alert-triangle' : 'lock', 20));
        oyna.insertBefore(qator, sarlavha);
        qator.appendChild(katak);
        qator.appendChild(sarlavha);
        var matn = el('p', undefined, 'manfiy-matn');
        function qalin(m, klass) { return el('strong', m, klass); }
        matn.appendChild(document.createTextNode('«' + t.hisob.nom + '» hisobida ' + (ogoh ? 'hozir ' : '')));
        matn.appendChild(qalin(Calc.sumFormat(t.hozir)));
        if (ogoh) {
          matn.appendChild(document.createTextNode(' bor. Bu amaldan keyin '));
          matn.appendChild(qalin(Calc.sumFormat(t.keyin), 'manfiy-qizil'));
          matn.appendChild(document.createTextNode(' bo\'ladi.'));
        } else {
          matn.appendChild(document.createTextNode(' bor, bu amal uchun '));
          matn.appendChild(qalin(Calc.sumFormat(t.kerak)));
          matn.appendChild(document.createTextNode(' kerak. Boshqa hisobni tanlang yoki avval shu hisobga kirim yozing.'));
        }
        oyna.appendChild(matn);
        var qatorT = el('div', undefined, 'manfiy-tugmalar');
        var uzgartir = tugma('Hisobni o\'zgartirish', ogoh ? 'ikkinchi-tugma' : 'asosiy-tugma', function () { bitir('hisob'); yop(false); });
        uzgartir.id = 'manfiy-hisob';
        if (ogoh) {
          var baribir = tugma('Baribir saqlash', 'asosiy-tugma', function () { bitir('saqla'); yop(false); });
          baribir.id = 'manfiy-baribir';
          qatorT.appendChild(uzgartir); qatorT.appendChild(baribir);
        } else {
          var yopT = tugma('Yopish', 'ikkinchi-tugma', function () { bitir('bekor'); yop(); });
          yopT.id = 'manfiy-yopish';
          qatorT.appendChild(yopT); qatorT.appendChild(uzgartir);
        }
        oyna.appendChild(qatorT);
        var havola = tugma('Bu hisob uchun sozlamani o\'zgartirish', 'matn-tugma manfiy-havola', function () { bitir('bekor'); yop(false); manfiySozlamaOynasi(t.hisob); });
        havola.id = 'manfiy-sozlama';
        oyna.appendChild(havola);
      }, 'manfiy-oyna', function () { bitir('bekor'); });
    });
  }

  // ---- Qisqa xabar (pastda), ixtiyoriy tugma bilan: masalan "Bekor qilish" ----
  var xabarEl = el('div', undefined, 'toast');
  xabarEl.setAttribute('role', 'status');
  xabarEl.hidden = true;
  document.body.appendChild(xabarEl);
  var xabarTaymeri = null;

  function xabarYashir() {
    clearTimeout(xabarTaymeri);
    xabarEl.hidden = true;
  }
  function qisqaXabar(matn, harakat, millisekund) {
    clearTimeout(xabarTaymeri);
    xabarEl.textContent = '';
    xabarEl.appendChild(el('span', matn));
    if (harakat) {
      xabarEl.appendChild(tugma(harakat.nom, 'toast-tugma', function () {
        xabarYashir();
        harakat.fn();
      }));
    }
    xabarEl.hidden = false;
    xabarTaymeri = setTimeout(xabarYashir, millisekund || 3000);
  }

  // ---- Summa maydoni: yozilgan sari mingliklar ajratiladi ----
  function summaMaydoni(id, belgiMatn, boshlangich) {
    var quti = el('div', undefined, 'maydon');
    var belgi = el('label', belgiMatn);
    belgi.setAttribute('for', id);
    var input = document.createElement('input');
    input.id = id;
    input.type = 'text';
    input.inputMode = 'numeric';
    input.autocomplete = 'off';
    input.placeholder = '0';
    input.className = 'summa-kiritish';
    input.value = boshlangich || '';
    var xato = el('div', undefined, 'xato-matn');
    quti.appendChild(belgi);
    quti.appendChild(input);
    quti.appendChild(xato);
    input.addEventListener('input', function () {
      var poz = input.selectionStart;
      var raqamgacha = input.value.slice(0, poz).replace(/\D/g, '').length;
      var f = Calc.raqamFormat(input.value);
      input.value = f;
      // kursorni yozilgan raqamdan keyin qoldiramiz
      var yangi = f.charAt(0) === '-' ? 1 : 0, sanoq = 0;
      if (raqamgacha > 0) {
        for (yangi = 0; yangi < f.length; yangi++) {
          if (/\d/.test(f.charAt(yangi))) sanoq++;
          if (sanoq === raqamgacha) { yangi++; break; }
        }
      }
      input.setSelectionRange(yangi, yangi);
      xato.textContent = '';
      input.classList.remove('xatoli');
    });
    return { quti: quti, input: input, xato: xato };
  }

  function orqagaTugmasi() {
    return tugma('← Orqaga', 'orqaga-tugma', orqaga);
  }

  // ---- Yozuv qatori va ro'yxatlar ----
  // Yozuv qatori (0.31.0, TZ 22.4): ikon katagi, nom, bir qatorda "20:23 · Hisob nomi", izoh (bir qator, bosilsa ochiladi), o'ngda summa.
  // Qatorning o'zi bosilsa yozuv tahrirlanadi (avvalgidek).
  function yozuvQatori(y, hozirgi) {
    var otkazma = y.tur === 'otkazma';
    var k = kategoriyaOl(y.kategoriya_id);
    function tahrirlash() { ochish(function () { return tahrirShakli(y); }, true); }
    var q = el('div', undefined, 'yozuv yozuv-kv');
    q.setAttribute('role', 'button');
    q.tabIndex = 0;
    q.addEventListener('click', tahrirlash);
    q.addEventListener('keydown', function (e) { if (e.target === q && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tahrirlash(); } });
    q.appendChild(otkazma ? belgiKatak(Ikonlar.OTKAZMA.belgi, Ikonlar.OTKAZMA.rang, 40) : kategBadge(k));
    var chap = el('div', undefined, 'yozuv-chap');
    var nom = el('div', undefined, 'yozuv-nom');
    nom.appendChild(document.createTextNode(otkazma ? 'O\'tkazma' : (k ? k.nom : 'Kategoriyasiz')));
    // Bazada oldindan qolgan, vaqti hozirdan keyingi yozuvlar belgilab ko'rsatiladi
    if (hozirgi && Calc.kelajakmi(y.sana, Calc.yozuvVaqti(y), hozirgi)) nom.appendChild(el('span', 'Kelajak', 'belgi-kelajak'));
    chap.appendChild(nom);
    chap.appendChild(el('div', Calc.yozuvVaqti(y) + ' · ' + (otkazma ? hisobNomi(y.hisob_id) + ' → ' + hisobNomi(y.qabul_hisob_id) : hisobNomi(y.hisob_id)), 'yozuv-izoh yozuv-hisob-qator'));
    if (y.izoh) chap.appendChild(izohElementi(y.izoh));
    q.appendChild(chap);
    if (otkazma) {
      q.appendChild(el('div', Calc.sumFormat(y.summa), 'yozuv-summa'));
    } else {
      var daromad = y.tur === 'daromad';
      q.appendChild(el('div', (daromad ? '+' : '−') + Calc.sumFormat(y.summa),
        'yozuv-summa ' + (daromad ? 'plus' : 'minus')));
    }
    return q;
  }

  // ---- O'tkazma komissiyasi (TZ-sinxronlash.md 40-band) ----
  // Komissiya — o'tkazmaga `bog_id` bilan bog'langan oddiy xarajat yozuvi (Komissiya kategoriyasi). Oxirgi tanlov FAQAT shu qurilmada (localStorage,
  // "Qayerdan" hisob bo'yicha) eslab qolinadi va sinxronlanmaydi.
  var KOM_ESLAB_KALITI = 'moliya-komissiya-oxirgi';
  // Xarajat komissiyasi (53-band) uchun ALOHIDA kalit: o'tkazmadagi va do'kon xarajatidagi foiz odatda boshqa. Qolgan mexanizm bir xil.
  var KOM_ESLAB_KALITLARI = { otkazma: KOM_ESLAB_KALITI, xarajat: 'moliya-xarajat-komissiya-oxirgi' };
  function komEslabOl(tur) {
    try { var o = JSON.parse(localStorage.getItem(KOM_ESLAB_KALITLARI[tur === 'xarajat' ? 'xarajat' : 'otkazma']) || 'null'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; }
  }
  function komEslabYoz(hisobId, qiymat, tur) {
    try { var o = komEslabOl(tur); o[hisobId] = qiymat; localStorage.setItem(KOM_ESLAB_KALITLARI[tur === 'xarajat' ? 'xarajat' : 'otkazma'], JSON.stringify(o)); } catch (e) { /* eslab qolish ixtiyoriy */ }
  }
  // Saqlangan o'tkazma/komissiya natijasini xotiradagi ro'yxatlarga qo'llaydi (bazaga yozilgan bilan bir xil)
  function otkazmaNatijasi(n) {
    var id = n.otkazma.id;
    var ketadi = {};
    ketadi[id] = true;
    (n.yol ? Calc.yozuvAvlodlari(malumot.yozuvlar, id) : Calc.otkazmaKomissiyalari(malumot.yozuvlar, id)).forEach(function (x) { ketadi[x.id] = true; });   // yol null — yo'l o'tkazmalariga tegilmagan
    malumot.yozuvlar = malumot.yozuvlar.filter(function (x) { return !ketadi[x.id]; });
    malumot.yozuvlar.push(n.otkazma);
    (n.yol || []).forEach(function (y) { malumot.yozuvlar.push(y); });
    if (n.komissiya) malumot.yozuvlar.push(n.komissiya);
    if (n.kategoriya) malumot.kategoriyalar.push(n.kategoriya);
  }

  // "Komissiya" qismi (o'tkazma formasida "Qayerdan → Qayerga" ostida). holat — { chip, foizMatn, summaMatn } (joyida o'zgartiriladi),
  // summaOl() — o'tkazma summasi matni. Natija: { quti, yangila(), tekshir() }; tekshir() xatoni qismning ichida ko'rsatadi va Calc.komissiyaTekshir natijasini qaytaradi.
  var KOM_CHIPLAR = [['yoq', 'Yo\'q'], ['p05', '0,5%'], ['p1', '1%'], ['foiz', 'Foiz…'], ['summa', 'Summa…']];
  // turOl() (ixtiyoriy): 'xarajat' bo'lsa izoh "Xarajat komissiyasi (…)" (53-band), aks holda o'tkazma.
  function komissiyaQismi(holat, summaOl, turOl, ozgarganda) {
    var quti = el('div', undefined, 'maydon kom-qism');
    quti.setAttribute('role', 'group');
    quti.setAttribute('aria-label', 'Komissiya');
    var bosh = el('div', undefined, 'kom-bosh');
    bosh.appendChild(belgiKatak(Calc.KOMISSIYA.belgi, Calc.KOMISSIYA.rang, 28));
    bosh.appendChild(el('span', 'Komissiya', 'kom-nom'));
    quti.appendChild(bosh);
    var chiplar = el('div', undefined, 'chiplar kom-chiplar'), tugmalar = {};
    KOM_CHIPLAR.forEach(function (c) {
      var b = tugma(c[1], 'chip', function () {
        holat.chip = c[0]; holat.tegilgan = true;
        xato.textContent = '';
        yangila();
        if (c[0] === 'foiz') foizInput.focus(); else if (c[0] === 'summa') summa.input.focus();
      });
      b.setAttribute('data-kom', c[0]);
      b.setAttribute('aria-label', c[0] === 'yoq' ? 'Komissiya yo\'q' : c[0] === 'foiz' ? 'Komissiya foizini kiritish' : c[0] === 'summa' ? 'Komissiya summasini kiritish' : 'Komissiya ' + c[1]);
      tugmalar[c[0]] = b;
      chiplar.appendChild(b);
    });
    quti.appendChild(chiplar);
    // Foiz maydoni (o'nli foiz: vergul yoki nuqta)
    var foizQuti = el('div', undefined, 'maydon kom-kiritish');
    var foizBelgi = el('label', 'Komissiya foizi (0,01 dan 20 gacha)');
    foizBelgi.setAttribute('for', 'kom-foiz');
    var foizInput = document.createElement('input');
    foizInput.id = 'kom-foiz'; foizInput.type = 'text'; foizInput.inputMode = 'decimal'; foizInput.autocomplete = 'off'; foizInput.placeholder = '1,5';
    foizInput.value = holat.foizMatn || '';
    foizInput.addEventListener('input', function () { holat.foizMatn = foizInput.value; xato.textContent = ''; foizInput.classList.remove('xatoli'); yangila(); });
    foizQuti.appendChild(foizBelgi); foizQuti.appendChild(foizInput);
    quti.appendChild(foizQuti);
    // Summa maydoni (so'mda)
    var summa = summaMaydoni('kom-summa', 'Komissiya summasi (so\'m)', holat.summaMatn || '');
    summa.quti.classList.add('kom-kiritish');
    summa.input.classList.remove('summa-kiritish');
    summa.input.addEventListener('input', function () { holat.summaMatn = summa.input.value; xato.textContent = ''; yangila(); });
    quti.appendChild(summa.quti);
    var xato = el('div', undefined, 'xato-matn kom-xato');
    quti.appendChild(xato);
    var natija = el('div', undefined, 'kom-natija');
    natija.setAttribute('aria-live', 'polite');
    quti.appendChild(natija);
    quti.appendChild(el('div', 'Shu hisob uchun oxirgi tanlov eslab qolinadi', 'kom-eslatma'));

    function yangila() {
      if (ozgarganda) ozgarganda();   // bo'lib to'lash xulosasi (54-band) komissiya bilan birga yangilanadi
      var chip = holat.chip || 'yoq';
      KOM_CHIPLAR.forEach(function (c) { tugmalar[c[0]].setAttribute('aria-pressed', String(chip === c[0])); });
      foizQuti.hidden = chip !== 'foiz';
      summa.quti.hidden = chip !== 'summa';
      natija.textContent = '';
      var t = Calc.summaTekshir(summaOl());
      var r = Calc.komissiyaTekshir(holat, t.summa || 0, turOl && turOl());
      if (!t.summa || chip === 'yoq' || r.xato || r.yoq) return;
      natija.appendChild(el('div', 'Komissiya: ' + raqam(r.summa), 'kom-satr'));
      natija.appendChild(el('strong', 'Hisobdan jami chiqadi: ' + raqam(r.jami), 'kom-jami minus'));
    }
    function tekshir() {
      var t = Calc.summaTekshir(summaOl());
      var r = Calc.komissiyaTekshir(holat, t.summa || 0, turOl && turOl());
      xato.textContent = r.xato || '';
      foizInput.classList.toggle('xatoli', r.maydon === 'foiz');
      summa.input.classList.toggle('xatoli', r.maydon === 'summa');
      return r;
    }
    yangila();
    return { quti: quti, yangila: yangila, tekshir: tekshir };
  }

  // Tarixda o'tkazma ostidagi ichki qator: burchak belgisi (28 px), "Komissiya · 1%", o'ngda qizil summa. Bosilsa o'tkazma tahrirlanadi.
  function komissiyaQatori(y) {
    var k = kategoriyaOl(y.kategoriya_id);
    function tahrirlash() { ochish(function () { return tahrirShakli(y); }, true); }
    var q = el('div', undefined, 'yozuv yozuv-kv kom-ichki');
    q.setAttribute('role', 'button');
    q.setAttribute('aria-label', Calc.komissiyaYorligi(y) + ', ' + Calc.sumFormat(y.summa) + '. Asosiy yozuvni tahrirlash');
    q.tabIndex = 0;
    q.addEventListener('click', tahrirlash);
    q.addEventListener('keydown', function (e) { if (e.target === q && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tahrirlash(); } });
    q.appendChild(belgiKatak('corner-down-right', k ? k.rang : Calc.KOMISSIYA.rang, 28));
    var chap = el('div', undefined, 'yozuv-chap');
    chap.appendChild(el('div', Calc.komissiyaYorligi(y), 'yozuv-nom'));
    q.appendChild(chap);
    q.appendChild(el('div', '−' + Calc.sumFormat(y.summa), 'yozuv-summa minus'));
    return q;
  }
  // Tarixda xarajat ostidagi "Pul yo'li" qatori (69-band): yig'ilgan holda "Humo → Kapitalbank → TBC"; bosilsa har o'tkazma va komissiyasi ochiladi.
  // Yo'l to'liq ko'rsatiladi (boshqa kundagi o'tkazma sanasi bilan). Ichidagi qator bosilsa xarajat tahrirlanadi.
  function yolQatori(xarajat) {
    var otk = Calc.yolOtkazmalari(malumot.yozuvlar, xarajat);
    if (!otk.length) return null;
    var quti = el('div', undefined, 'yol-tarix'), nomlar = otk.map(function (o) { return hisobNomi(o.hisob_id); }).concat([hisobNomi(xarajat.hisob_id)]).join(' → ');
    var bosh = tugma(undefined, 'yozuv yozuv-kv kom-ichki yol-tarix-bosh', function () {
      ich.hidden = !ich.hidden;
      bosh.setAttribute('aria-expanded', String(!ich.hidden));
    });
    bosh.setAttribute('aria-expanded', 'false');
    bosh.setAttribute('aria-label', 'Pul yo\'li: ' + nomlar);
    bosh.appendChild(belgiKatak(Ikonlar.OTKAZMA.belgi, Ikonlar.OTKAZMA.rang, 28));
    bosh.appendChild(el('span', nomlar, 'yozuv-nom yol-tarix-nom'));
    bosh.appendChild(Ikonlar.chiz('chevron-down', 18));
    quti.appendChild(bosh);
    var ich = el('div', undefined, 'yol-tarix-ich');
    ich.hidden = true;
    function satr(vaqt, matn, summa, klass) {
      var s = tugma(undefined, 'yol-tarix-satr', function () { ochish(function () { return tahrirShakli(xarajat); }, true); });
      s.appendChild(el('span', vaqt, 'yol-tarix-vaqt xira'));
      s.appendChild(el('span', matn, 'yol-tarix-matn'));
      s.appendChild(el('span', summa, 'yol-tarix-summa' + (klass ? ' ' + klass : '')));
      ich.appendChild(s);
    }
    otk.forEach(function (o) {
      satr((o.sana !== xarajat.sana ? kunNomi(o.sana) + ' ' : '') + Calc.yozuvVaqti(o), hisobNomi(o.hisob_id) + ' → ' + hisobNomi(o.qabul_hisob_id), raqam(o.summa));
      Calc.otkazmaKomissiyalari(malumot.yozuvlar, o.id).forEach(function (k) { satr('', Calc.komissiyaYorligi(k), '−' + raqam(k.summa), 'minus'); });
    });
    quti.appendChild(ich);
    return quti;
  }
  // Bir kun yozuvlari qatorlarini kartaga qo'shadi: komissiya o'tkazma ostida ichki qator; o'tkazmasi shu kunda topilmagan komissiya oddiy xarajat qatori.
  // elementlar: yozuvlar yoki { turi: 'yozuv', yozuv } elementlari (Tarix: qarz qatorlari ham bor, ularni qatorOl(el) o'zi chizadi)
  function kunQatorlari(kun, elementlar, yozuvOl, qatorChiz, qarzOl) {
    var qarzIdlar = qarzOl ? elementlar.map(qarzOl).filter(Boolean) : [];
    var ro = Calc.komissiyaniOtkazmagaBogla(elementlar.map(yozuvOl).filter(Boolean), qarzIdlar), ichkiIdlar = {};
    Object.keys(ro.ichki).forEach(function (k) { ro.ichki[k].forEach(function (y) { ichkiIdlar[y.id] = true; }); });
    Object.keys(ro.yol).forEach(function (k) { ro.yol[k].forEach(function (y) { ichkiIdlar[y.id] = true; }); });   // shu kundagi yo'l o'tkazmalari xarajat ostida
    elementlar.forEach(function (e) {
      var y = yozuvOl(e);
      if (y && ichkiIdlar[y.id]) return;
      kun.appendChild(qatorChiz(e));
      var ichki = y ? ro.ichki[y.id] : (qarzOl && qarzOl(e) ? ro.ichki['q:' + qarzOl(e)] : null);
      if (ichki) ichki.forEach(function (k) { kun.appendChild(komissiyaQatori(k)); });
      var yq = y && y.tur === 'xarajat' ? yolQatori(y) : null;
      if (yq) kun.appendChild(yq);
    });
  }

  // Izoh: bir qatorga sig'adigan qismi, oxiri "…". Qisqartirilgan bo'lsa bosilganda to'liq ochiladi, yana bossa yig'iladi (qator tahrirlashga o'tmaydi).
  // Izoh qisqa bo'lsa (qisqartirilmagan) bosish qatorning o'ziga o'tadi: hech narsa o'zgarmaydi.
  function izohElementi(matn) {
    var q = Calc.izohQisqasi(matn);   // ko'p qatorli izoh: birinchi qator + " …", bosilsa to'liq (qatorlar bilan) ochiladi (TZ 48)
    var b = el('button', q.kop ? q.qisqa : matn, 'yozuv-izoh izoh-bir');
    if (q.kop) { b.setAttribute('data-toli-izoh', Calc.izohTozala(matn, Infinity)); b.setAttribute('data-qisqa-izoh', q.qisqa); }
    b.type = 'button';
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', function (e) {
      if (Sigdir.izohAlmashtir(b) !== 'qisqa') e.stopPropagation();   // qisqa izoh: bosish qatorning o'ziga o'tadi (tahrirlash)
    });
    return b;
  }

  // Kun sarlavhasi (TZ 22.4, 27): chapda sana va kichik "Chorshanba · 5 ta yozuv" qatori (bugun/kecha belgisi bilan), o'ngda xarajat (qizil) va daromad (yashil) belgilari
  // "so'm"siz; joy yetmasa ikkalasi "mln" ko'rinishiga o'tadi (js/sigdir.js). Xarajat yoki daromad bo'lmasa, faqat borini ko'rsatadi.
  function kunSarlavhasi(g, soni) {
    var q = el('div', undefined, 'kun-sarlavha');
    var chap = el('div', undefined, 'kun-chap');
    chap.appendChild(el('strong', kunNomi(g.sana), 'kun-sana'));
    chap.appendChild(el('span', Calc.kunBelgisi(g.sana, bugunSana()) + ' · ' + soni + ' ta yozuv', 'kun-hafta'));
    q.appendChild(chap);
    var quti = el('div', undefined, 'pill-quti'), ich = el('div', undefined, 'pill-ich');
    if (g.xarajat) { var x = el('span', raqam(-g.xarajat), 'pill pill-xarajat'); x.setAttribute('data-qiymat', String(-g.xarajat)); ich.appendChild(x); }
    if (g.daromad) { var d = el('span', raqam(g.daromad, true), 'pill pill-daromad'); d.setAttribute('data-qiymat', String(g.daromad)); d.setAttribute('data-plyus', '1'); ich.appendChild(d); }
    quti.appendChild(ich);
    q.appendChild(quti);
    return q;
  }

  // Kun sarlavhasi: "9-oktabr" (boshqa yilda: "9-oktabr 2025")
  function kunNomi(iso) {
    var q = String(iso).split('-'), bu = bugunSana().slice(0, 4);
    return parseInt(q[2], 10) + '-' + OY_NOMLARI_UI[parseInt(q[1], 10) - 1].toLowerCase() + (q[0] !== bu ? ' ' + q[0] : '');
  }

  // Kunlar bo'yicha guruhlangan ro'yxat; har kun sarlavhasida o'sha kunning jami xarajati
  function yozuvlarRoyxati(guruhlar) {
    var quti = document.createElement('div');
    var hozirgi = Calc.hozir();
    guruhlar.forEach(function (g) {
      var kun = karta();
      kun.classList.add('kun');
      quti.appendChild(kunSarlavhasi(g, g.yozuvlar.length));
      kunQatorlari(kun, g.yozuvlar, function (y) { return y; }, function (y) { return yozuvQatori(y, hozirgi); });
      quti.appendChild(kun);
    });
    return quti;
  }

  function bosYozuvlar() {
    var k = karta();
    k.appendChild(el('p', 'Hozircha yozuvlar yo\'q. Pastdagi + tugmasi bilan birinchi yozuvni qo\'shing.', 'xira'));
    return k;
  }

  // ---- Pul yo'li (TZ-sinxronlash.md 69-band): "Pul boshqa kartadan keldi" ----
  // Oxirgi yo'l to'lov hisobi bo'yicha FAQAT shu qurilmada: { to'lovHisobId: [hisobId, ...] } (vaqtsiz; serverga va zaxiraga tushmaydi)
  var YOL_KALITI = 'moliya-pul-yoli-oxirgi';
  function yolEslabOl() { try { return JSON.parse(localStorage.getItem(YOL_KALITI) || 'null') || {}; } catch (e) { return {}; } }
  function yolEslabYoz(tolovHisobId, idlar) { try { var o = yolEslabOl(); o[tolovHisobId] = idlar; localStorage.setItem(YOL_KALITI, JSON.stringify(o)); } catch (e) { /* eslab qolish ixtiyoriy */ } }
  // Saqlangandan keyin: yo'l va har "Qayerdan" hisobning komissiya tanlovi (o'tkazmaniki bilan umumiy) eslab qolinadi
  function yolEslash(b, tolovHisobId, summa) {
    if (!b.qatorlar.length) return;
    yolEslabYoz(tolovHisobId, b.qatorlar.map(function (q) { return q.hisob; }));
    b.qatorlar.forEach(function (q) { var e = Calc.komissiyaEslabQolish(Calc.komissiyaTekshir(q.kom, summa), q.kom); if (e !== null) komEslabYoz(q.hisob, e, 'otkazma'); });
  }
  function yolYangi() { return { yoq: false, qatorlar: [], xato: null }; }
  // To'lov hisobi o'zgarganda u yo'lda qolib ketmasin
  function yolTozala(b, tolovHisobId) { b.qatorlar = b.qatorlar.filter(function (q) { return q.hisob !== tolovHisobId; }); if (!b.qatorlar.length) b.yoq = false; }
  // Tekshiruv: { otkazmalar } yoki { xato, i }; o'chiq bo'lsa bo'sh ro'yxat. y: { hisob, sana, vaqt, summa }
  function yolNatija(b, y) {
    if (!b || !b.yoq) return { otkazmalar: [] };
    yolTozala(b, y.hisob);
    return Calc.yolTekshir({ qatorlar: b.qatorlar, hisob: y.hisob, sana: y.sana, vaqt: y.vaqt, summa: y.summa, hozir: Calc.hozir() });
  }
  // b — holat { yoq, qatorlar: [{ hisob, vaqt: null | { sana, vaqt }, kom }], xato: null | { i, matn } } (joyida o'zgaradi); ol() — { hisob, sana, vaqt, summa } (hozirgi forma)
  function yolQismi(b, ol) {
    var quti = el('div', undefined, 'maydon yol-qism');
    quti.setAttribute('role', 'group');
    quti.setAttribute('aria-label', 'Pul yo\'li');
    function render() {
      quti.textContent = '';
      var tog = tugma(undefined, 'bolish-toggle', function () {
        b.xato = null;
        if (b.yoq) { b.yoq = false; b.qatorlar = []; render(); fokus('yol-toggle'); return; }
        var f = ol(), idlar = Calc.yolEslabdan(yolEslabOl(), f.hisob, faolHisoblar().map(function (h) { return h.id; }));
        b.yoq = true;
        b.qatorlar = idlar.map(yangiQator);
        render();
        if (!b.qatorlar.length) hisobOynasi(); else fokus('yol-toggle');
      });
      tog.id = 'yol-toggle';
      tog.setAttribute('role', 'switch'); tog.setAttribute('aria-checked', String(b.yoq));
      var tm = el('span', undefined, 'bolish-toggle-matn');
      tm.appendChild(el('strong', 'Pul boshqa kartadan keldi'));
      tm.appendChild(el('span', 'O\'tkazmalar o\'zi yoziladi', 'xira'));
      tog.appendChild(tm);
      tog.appendChild(el('span', undefined, 'bolish-switch'));
      quti.appendChild(tog);
      if (!b.yoq || !b.qatorlar.length) return;
      var f = ol(), k = el('div', undefined, 'yol-karta');
      b.qatorlar.forEach(function (q, i) {
        var h = hisobOl(q.hisob), keyingi = hisobNomi(i + 1 < b.qatorlar.length ? b.qatorlar[i + 1].hisob : f.hisob);
        var v = q.vaqt || f, t = Calc.komissiyaTekshir(q.kom, f.summa);
        var kom = t.yoq ? 'Komissiyasiz' : t.xato ? 'Komissiya?' : 'Komissiya ' + (t.foiz ? t.foiz + '%' : raqam(t.summa));
        var vaqt = (v.sana !== f.sana ? kunNomi(v.sana) + ', ' : '') + v.vaqt;
        var r = tugma(undefined, 'yol-qator' + (b.xato && b.xato.i === i ? ' xatoli' : ''), function () { qatorOynasi(i); });
        r.id = 'yol-qator-' + i;
        r.setAttribute('aria-label', (h ? h.nom : '') + ' → ' + keyingi + ', ' + vaqt + ', ' + kom + '. O\'zgartirish');
        r.appendChild(hisobBadge(h, 34));
        var chap = el('span', undefined, 'yol-chap');
        chap.appendChild(el('strong', h ? h.nom : '—'));
        chap.appendChild(el('span', '→ ' + keyingi, 'xira'));
        r.appendChild(chap);
        var ong = el('span', undefined, 'yol-ong');
        ong.appendChild(el('strong', vaqt));
        ong.appendChild(el('span', kom, 'xira'));
        r.appendChild(ong);
        k.appendChild(r);
      });
      if (bosh().length) {
        var qosh = tugma('+ Karta qo\'shish', 'yol-qosh', hisobOynasi);
        qosh.id = 'yol-qosh';
        k.appendChild(qosh);
      }
      quti.appendChild(k);
      var x = el('div', b.xato ? b.xato.matn : '', 'xato-matn yol-xato');
      x.setAttribute('role', 'alert');
      quti.appendChild(x);
    }
    function fokus(id) { var e = document.getElementById(id); if (e) e.focus(); }
    function yangiQator(id) { return { hisob: id, vaqt: null, kom: Calc.komissiyaHolatiEslabqolingandan(komEslabOl('otkazma'), id) }; }
    // Hali yo'lda bo'lmagan faol hisoblar (to'lov hisobidan tashqari)
    function bosh() {
      var t = ol().hisob;
      return faolHisoblar().filter(function (h) { return h.id !== t && !b.qatorlar.some(function (q) { return q.hisob === h.id; }); });
    }
    function hisobOynasi() {
      pastkiOyna(b.qatorlar.length ? 'Keyin qaysi kartaga o\'tdi?' : 'Pul qaysi kartadan keldi?', function (oyna, yop) {
        var r = bosh();
        r.forEach(function (h) {
          var t = tugma(undefined, 'hisob-qator yol-hisob', function () { b.qatorlar.push(yangiQator(h.id)); b.xato = null; yop(false); });
          t.setAttribute('data-hisob', h.id);
          t.appendChild(hisobBadge(h, 34));
          var chap = el('span', undefined, 'yozuv-chap');
          chap.appendChild(el('span', h.nom, 'yozuv-nom'));
          chap.appendChild(el('span', hisobTuriNomi(h.tur) + (Calc.hisobMaskasi(h) ? ' · ' + Calc.hisobMaskasi(h) : ''), 'yozuv-izoh hisob-turi'));
          t.appendChild(chap);
          t.appendChild(el('span', Calc.sumFormat(Calc.hisobQoldigi(h, malumot.yozuvlar, malumot.qarzlar)), 'yozuv-summa'));
          oyna.appendChild(t);
        });
        if (!r.length) oyna.appendChild(el('p', 'Boshqa hisob yo\'q. "Ko\'proq" → Hisoblar bo\'limida hisob qo\'shing.', 'xira'));
      }, 'tanlov-oynasi yol-oynasi', function () { if (!b.qatorlar.length) b.yoq = false; render(); fokus(b.yoq ? 'yol-qator-' + (b.qatorlar.length - 1) : 'yol-toggle'); });
    }
    // Bitta o'tkazma: sana va vaqt, komissiya, olib tashlash. "Tayyor" bosilmasa hech narsa o'zgarmaydi
    function qatorOynasi(i) {
      var q = b.qatorlar[i], f = ol(), vaqt = q.vaqt, kom = Object.assign({}, q.kom);
      pastkiOyna(hisobNomi(q.hisob) + ' → ' + hisobNomi(i + 1 < b.qatorlar.length ? b.qatorlar[i + 1].hisob : f.hisob), function (oyna, yop) {
        var vm = el('div', undefined, 'maydon');
        vm.appendChild(el('span', 'Sana va vaqt', 'belgi'));
        var vt = tugma(undefined, 'vaqt-tugma', function () {
          var v = vaqt || f;
          Glidirak.ochish({ sana: v.sana, vaqt: v.vaqt, tasdiq: function (s, x) { vaqt = s === f.sana && x === f.vaqt ? null : { sana: s, vaqt: x }; vaqtniKorsat(); } });
        });
        vt.id = 'yol-vaqt';
        function vaqtniKorsat() { var v = vaqt || f; vt.textContent = Calc.sanaKorsat(v.sana) + ' · ' + v.vaqt + (vaqt ? '' : ' (xarajat vaqti)'); }
        vaqtniKorsat();
        vm.appendChild(vt);
        oyna.appendChild(vm);
        var kq = komissiyaQismi(kom, function () { return String(f.summa || ''); });
        ['kom-foiz', 'kom-summa'].forEach(function (id) {   // sahifadagi xarajat komissiyasi maydonlari bilan id lar to'qnashmasin
          var m = kq.quti.querySelector('#' + id);
          m.id = 'yol-' + id;
          kq.quti.querySelector('label[for="' + id + '"]').setAttribute('for', 'yol-' + id);
        });
        oyna.appendChild(kq.quti);
        var tayyor = tugma('Tayyor', 'asosiy-tugma', function () {
          if (f.summa && kq.tekshir().xato) return;
          q.vaqt = vaqt; q.kom = kom; b.xato = null;
          yop(false);
        });
        tayyor.id = 'yol-tayyor';
        oyna.appendChild(tayyor);
        var olib = tugma('Yo\'ldan olib tashlash', 'xavfli-tugma', function () { b.qatorlar.splice(i, 1); b.xato = null; if (!b.qatorlar.length) b.yoq = false; yop(false); });
        olib.id = 'yol-olib';
        oyna.appendChild(olib);
      }, 'tanlov-oynasi yol-oynasi', function () { render(); fokus(b.qatorlar[i] ? 'yol-qator-' + i : 'yol-toggle'); });
    }
    render();
    return { quti: quti, yangila: render };
  }

  // ---- Yozuvni tahrirlash: hamma maydon bitta ekranda (wizard emas). Sana va vaqt g'ildirak bilan tanlanadi ----
  function tahrirShakli(tahrir) {
    // Komissiya qatorini ochish = uning o'tkazmasini ochish (o'tkazma topilmasa, komissiya oddiy xarajat sifatida tahrirlanadi)
    for (var chuq = 0; chuq < 2 && tahrir.bog_id; chuq++) {   // yo'l o'tkazmasi komissiyasi -> o'tkazma -> xarajat (69-band)
      var ota = malumot.yozuvlar.filter(function (x) { return x.id === tahrir.bog_id && (x.tur === 'otkazma' || x.tur === 'xarajat'); })[0];   // o'tkazma (40) yoki xarajat (53)
      if (!ota) break;
      tahrir = ota;
    }
    if (tahrir.qarz_bog_id && tahrir.tur === 'xarajat') {   // qarz komissiyasini ochish = qarzning tahrir shaklini ochish (qarz topilmasa — oddiy xarajat)
      var bogliQarz = qarzniOl(tahrir.qarz_bog_id);
      if (bogliQarz) return qarzShakli(bogliQarz);
    }
    var holat = { tur: tahrir.tur, kategoriya: tahrir.kategoriya_id };
    var komHolat = Calc.komissiyaHolatiYozuvdan(tahrir.tur === 'otkazma' || tahrir.tur === 'xarajat' ? Calc.otkazmaKomissiyalari(malumot.yozuvlar, tahrir.id)[0] : null, tahrir.summa);
    // Komissiya qismi: o'tkazmada va xarajatda (53-band); o'zi komissiya bo'lgan yozuvda (bog_id / qarz_bog_id) yo'q
    function komTuri(t) { return t === 'otkazma' || (t === 'xarajat' && !tahrir.bog_id && !tahrir.qarz_bog_id); }
    var bloklar = [orqagaTugmasi(), el('h1', 'Yozuvni tahrirlash')];

    var forma = document.createElement('form');
    forma.noValidate = true;
    forma.className = 'karta';

    // Tur: xarajat / daromad / o'tkazma
    var turMaydon = el('div', undefined, 'maydon');
    turMaydon.appendChild(el('span', 'Tur', 'belgi'));
    var turQator = el('div', undefined, 'tanlov');
    var turTugmalari = {};
    ['xarajat', 'daromad', 'otkazma'].forEach(function (t) {
      turTugmalari[t] = tugma(TUR_NOMI[t], undefined, function () {
        holat.tur = t;
        holat.kategoriya = null;
        yangila();
      });
      turQator.appendChild(turTugmalari[t]);
    });
    turMaydon.appendChild(turQator);
    forma.appendChild(turMaydon);

    var summa = summaMaydoni('f-summa', 'Summa (so\'m)', Calc.raqamFormat(String(tahrir.summa)));
    forma.appendChild(summa.quti);

    // Kategoriya (o'tkazmada yo'q)
    var katMaydon = el('div', undefined, 'maydon');
    katMaydon.appendChild(el('span', 'Kategoriya', 'belgi'));
    var chiplar = el('div', undefined, 'chiplar');
    var katXato = el('div', undefined, 'xato-matn');
    katMaydon.appendChild(chiplar);
    katMaydon.appendChild(katXato);
    forma.appendChild(katMaydon);

    // Hisob. Arxivlangan bo'lsa ham yozuvning o'z hisobi ko'rinadi.
    var kerakli = [tahrir.hisob_id, tahrir.qabul_hisob_id];
    var variantlar = malumot.hisoblar.filter(function (h) {
      return !h.arxivlangan || kerakli.indexOf(h.id) !== -1;
    });
    function hisobTanlovi(id) {
      var s = document.createElement('select');
      s.id = id;
      variantlar.forEach(function (h) {
        var o = el('option', h.nom + (h.arxivlangan ? ' (arxiv)' : ''));
        o.value = h.id;
        s.appendChild(o);
      });
      return s;
    }
    var hisobMaydon = el('div', undefined, 'maydon');
    var hisobBelgi = el('label', 'Hisob');
    hisobBelgi.setAttribute('for', 'f-hisob');
    var hisob = hisobTanlovi('f-hisob');
    var hisobXato = el('div', undefined, 'xato-matn');
    hisobMaydon.appendChild(hisobBelgi);
    hisobMaydon.appendChild(hisob);
    hisobMaydon.appendChild(hisobXato);
    forma.appendChild(hisobMaydon);

    var qabulMaydon = el('div', undefined, 'maydon');
    var qabulBelgi = el('label', 'Qayerga');
    qabulBelgi.setAttribute('for', 'f-qabul');
    var qabul = hisobTanlovi('f-qabul');
    var qabulXato = el('div', undefined, 'xato-matn');
    qabulMaydon.appendChild(qabulBelgi);
    qabulMaydon.appendChild(qabul);
    qabulMaydon.appendChild(qabulXato);
    forma.appendChild(qabulMaydon);

    // Pul yo'li (69-band): mavjud o'tkazmalar bilan to'ldirilgan. Bo'lib to'langan bo'lsa o'tkazma summasi xarajatdan katta: farq (qo'shimcha) saqlanadi
    var eskiYol = Calc.yolOtkazmalari(malumot.yozuvlar, tahrir), yolQoshimcha = eskiYol.length ? eskiYol[eskiYol.length - 1].summa - tahrir.summa : 0;
    var yolHolat = yolYangi();
    yolHolat.yoq = eskiYol.length > 0;
    yolHolat.qatorlar = eskiYol.map(function (o) {
      var v = { sana: o.sana, vaqt: Calc.yozuvVaqti(o) };
      return { hisob: o.hisob_id, vaqt: v.sana === tahrir.sana && v.vaqt === Calc.yozuvVaqti(tahrir) ? null : v, kom: Calc.komissiyaHolatiYozuvdan(Calc.otkazmaKomissiyalari(malumot.yozuvlar, o.id)[0], o.summa) };
    });
    function yolSummasi(s) { return s + Math.max(0, yolQoshimcha); }
    function yolForma() { return { hisob: hisob.value, sana: tanlangan.sana, vaqt: tanlangan.vaqt, summa: yolSummasi(Calc.summaTekshir(summa.input.value).summa || 0) }; }
    var tanlangan = { sana: tahrir.sana, vaqt: Calc.yozuvVaqti(tahrir) };
    hisob.value = tahrir.hisob_id;
    var yol = yolQismi(yolHolat, yolForma);
    forma.appendChild(yol.quti);
    summa.input.addEventListener('input', function () { yol.yangila(); });
    hisob.addEventListener('change', function () { yolHolat.xato = null; yolTozala(yolHolat, hisob.value); yol.yangila(); });

    // Komissiya ("Qayerdan → Qayerga" ostida, faqat o'tkazmada); mavjud komissiya yozuvi bo'lsa qism to'ldirilgan holda ochiladi
    var kom = komissiyaQismi(komHolat, function () { return summa.input.value; }, function () { return holat.tur; });
    forma.appendChild(kom.quti);
    summa.input.addEventListener('input', function () { kom.yangila(); });

    hisob.value = tahrir.hisob_id;
    if (tahrir.qabul_hisob_id) qabul.value = tahrir.qabul_hisob_id;
    else {
      // "Qayerga" uchun "Qayerdan" dan boshqa birinchi hisob
      var boshqa = variantlar.filter(function (h) { return h.id !== hisob.value; })[0];
      if (boshqa) qabul.value = boshqa.id;
    }

    // Sana va vaqt: bosilsa g'ildirakli tanlagich ochiladi. Hozirdan keyingi qiymatlar tanlanmaydi.
    var vaqtMaydon = el('div', undefined, 'maydon');
    vaqtMaydon.appendChild(el('span', 'Sana va vaqt', 'belgi'));
    var vaqtTugma = tugma(undefined, 'vaqt-tugma', function () {
      Glidirak.ochish({
        sana: tanlangan.sana, vaqt: tanlangan.vaqt,
        tasdiq: function (sana, vaqt) { tanlangan = { sana: sana, vaqt: vaqt }; vaqtniKorsat(); yolHolat.xato = null; yol.yangila(); }
      });
    });
    vaqtTugma.id = 'f-vaqt-tugma';
    var vaqtXato = el('div', undefined, 'xato-matn');
    vaqtMaydon.appendChild(vaqtTugma);
    vaqtMaydon.appendChild(vaqtXato);
    forma.appendChild(vaqtMaydon);
    function vaqtniKorsat() {
      vaqtTugma.textContent = Calc.sanaKorsat(tanlangan.sana) + ' · ' + tanlangan.vaqt;
      var r = Calc.vaqtTekshir(tanlangan.sana, tanlangan.vaqt, Calc.hozir());   // hozirgi vaqt har safar yangidan olinadi
      vaqtXato.textContent = r.xato || '';
      vaqtTugma.classList.toggle('xatoli', !!r.xato);
      return r;
    }
    vaqtniKorsat();
    if (Calc.kelajakmi(tanlangan.sana, tanlangan.vaqt, Calc.hozir())) {
      // shakl (forma) keyinroq qo'shiladi, shuning uchun bu ogohlantirish uning tepasida chiqadi
      bloklar.push(el('div', 'Bu yozuvning vaqti kelajakda. Saqlash uchun sana va soatni o\'tmishga to\'g\'rilang.', 'ogohlantirish'));
    }

    // Izoh (ixtiyoriy)
    var izohMaydon = el('div', undefined, 'maydon');
    var izohBelgi = el('label', 'Izoh (ixtiyoriy)');
    izohBelgi.setAttribute('for', 'f-izoh');
    var izoh = Sigdir.izohMaydoni('f-izoh', tahrir.izoh || '');
    izohMaydon.appendChild(izohBelgi);
    izohMaydon.appendChild(izoh.quti);
    forma.appendChild(izohMaydon);

    var saqla = el('button', 'Saqlash', 'asosiy-tugma');
    saqla.type = 'submit';
    forma.appendChild(saqla);

    // Tanlangan turga qarab ko'rinadigan maydonlarni qayta chizadi
    function yangila() {
      var otkazma = holat.tur === 'otkazma';
      Object.keys(turTugmalari).forEach(function (t) {
        turTugmalari[t].setAttribute('aria-pressed', String(holat.tur === t));
      });
      katMaydon.hidden = otkazma;
      qabulMaydon.hidden = !otkazma;
      kom.quti.hidden = !komTuri(holat.tur);
      yol.quti.hidden = !(holat.tur === 'xarajat' && komTuri('xarajat'));
      hisobBelgi.textContent = otkazma ? 'Qayerdan' : 'Hisob';
      hisobXato.textContent = '';
      qabulXato.textContent = '';
      chiplar.textContent = '';
      katXato.textContent = '';
      malumot.kategoriyalar.filter(function (k) {
        return k.tur === holat.tur && (!k.arxivlangan || k.id === holat.kategoriya);
      }).forEach(function (k) {
        var c = tugma(undefined, 'chip', function () {
          holat.kategoriya = k.id;
          katXato.textContent = '';
          Array.prototype.forEach.call(chiplar.children, function (x) { x.setAttribute('aria-pressed', 'false'); });
          c.setAttribute('aria-pressed', 'true');
        });
        c.appendChild(kategBadge(k, 22));
        c.appendChild(document.createTextNode(k.nom));
        c.setAttribute('aria-pressed', String(holat.kategoriya === k.id));
        chiplar.appendChild(c);
      });
    }
    yangila();

    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      var otkazma = holat.tur === 'otkazma';
      var xatolik = false;
      var t = Calc.summaTekshir(summa.input.value);
      if (t.xato) {
        summa.xato.textContent = t.xato; summa.input.classList.add('xatoli'); xatolik = true;
      }
      if (!otkazma && !holat.kategoriya) { katXato.textContent = 'Kategoriyani tanlang'; xatolik = true; }
      if (vaqtniKorsat().xato) xatolik = true;   // saqlash paytida ham hozirgi vaqt qayta tekshiriladi
      if (!hisob.value) { hisobXato.textContent = 'Hisobni tanlang'; xatolik = true; }
      if (otkazma) {
        var ox = variantlar.length < 2
          ? 'O\'tkazma uchun kamida ikkita hisob kerak. "Yana" bo\'limida hisob qo\'shing'
          : Calc.otkazmaTekshir(hisob.value, qabul.value);
        if (ox) { qabulXato.textContent = ox; xatolik = true; }
      }
      var komBor = komTuri(holat.tur);
      var kt = komBor ? kom.tekshir() : { yoq: true };
      if (kt.xato) xatolik = true;
      var yn = { otkazmalar: [] };
      if (!yol.quti.hidden && !t.xato && hisob.value) {
        yn = yolNatija(yolHolat, yolForma());
        yolHolat.xato = yn.xato ? { i: yn.i, matn: yn.xato } : null;
        yol.yangila();
        if (yn.xato) xatolik = true;
      }
      if (xatolik) {
        var birinchi = forma.querySelector('.xatoli, .xato-matn:not(:empty)');
        if (birinchi) birinchi.scrollIntoView({ block: 'center' });
        if (t.xato) summa.input.focus();
        return;
      }
      var yozuv = {
        id: tahrir.id, yaratilgan: tahrir.yaratilgan,
        tur: holat.tur, summa: t.summa, sana: tanlangan.sana, vaqt: tanlangan.vaqt,
        hisob_id: hisob.value,
        kategoriya_id: otkazma ? null : holat.kategoriya,
        izoh: izoh.saqlanadigan()
      };
      if (otkazma) yozuv.qabul_hisob_id = qabul.value;
      if (tahrir.bog_id) yozuv.bog_id = tahrir.bog_id;   // bog'langan (o'tkazmasi topilmagan) komissiya bog'i yo'qolmasin
      if (tahrir.qarz_bog_id) yozuv.qarz_bog_id = tahrir.qarz_bog_id;   // xuddi shunday qarz komissiyasi (qarzi topilmagan)
      saqla.disabled = true;
      // Hisobda pul yetmasa (TZ 50): eski versiya ta'siri olib tashlanib tekshiriladi; bloklansa hech narsa yozilmaydi, forma ochiq qoladi
      var amal = { tur: yozuv.tur, hisob_id: yozuv.hisob_id, qabul_hisob_id: yozuv.qabul_hisob_id, summa: yozuv.summa, komissiya: komBor && !kt.yoq ? kt.summa : 0 };
      manfiyTekshiruvi(amal, { yozuv: tahrir }, yn.otkazmalar).then(function (q) {
        if (q !== 'saqla') { saqla.disabled = false; if (q === 'hisob') hisob.focus(); return; }
        // O'tkazma (yoki o'tkazma bo'lgan yozuv) komissiyasi bilan BITTA tranzaksiyada saqlanadi: summa, hisob, sana o'zgarsa komissiya yangilanadi,
        // "Yo'q" tanlansa yoki tur o'zgarsa komissiya mantiqiy o'chadi
        var saqlash = otkazma || komBor || tahrir.tur === 'otkazma' || tahrir.tur === 'xarajat'
          ? Data.otkazmaniSaqlash(yozuv, kt.yoq ? null : { summa: kt.summa, izoh: kt.izoh }, null, yn.otkazmalar).then(function (n) {
            otkazmaNatijasi(n);
            if (yn.otkazmalar.length) yolEslash(yolHolat, yozuv.hisob_id, yn.otkazmalar[0].summa);
            if (komBor) { var e = Calc.komissiyaEslabQolish(kt, komHolat); if (e !== null) komEslabYoz(yozuv.hisob_id, e, holat.tur); }
          })
          : Data.saqlash('yozuvlar', yozuv).then(function () {
            malumot.yozuvlar = malumot.yozuvlar.map(function (x) { return x.id === yozuv.id ? yozuv : x; });
          });
        return saqlash.then(function () {
          qisqaXabar('Yozuv yangilandi');
          orqaga();
        });
      }).catch(function (xato) {
        saqla.disabled = false;
        summa.xato.textContent = 'Saqlab bo\'lmadi: ' + xato;
      });
    });

    bloklar.push(forma);
    bloklar.push(tugma('O\'chirish', 'xavfli-tugma', function () { yozuvniOchirish(tahrir); }));
    return bloklar;
  }

  // ---- Yozuv qo'shish: 5 qadamli wizard ----
  // Qadamlar: 1 tur va summa, 2 kategoriya, 3 hisob, 4 sana va vaqt, 5 izoh va saqlash.
  // O'tkazmada 2 va 3 o'rniga "Qayerdan" va "Qayerga". Holat shakl yopilguncha (yoki saqlanguncha) saqlanadi.
  var wiz = null;
  var QADAM_SARLAVHASI = { summa: 'Yozuv qo\'shish', kategoriya: 'Kategoriya', hisob: 'Hisob', qayerdan: 'Qayerdan',
    qayerga: 'Qayerga', vaqt: 'Sana va vaqt', izoh: 'Izoh va saqlash' };

  function wizardYangi() {
    var faol = faolHisoblar(), oxirgi = Calc.oxirgiHisobId(malumot.yozuvlar);
    var hisob = faol.some(function (x) { return x.id === oxirgi; }) ? oxirgi : (faol[0] ? faol[0].id : '');
    var boshqa = faol.filter(function (x) { return x.id !== hisob; })[0];
    return Calc.wizardBoshlash(hisob, boshqa ? boshqa.id : '');
  }
  function wizardChiz() { chizish(wizardEkrani()); }
  function wizardKeyingi() { wiz = Calc.wizardKeyingi(wiz); wizardChiz(); }
  function wizardOrqaga() {
    var y = Calc.wizardOrqaga(wiz);
    if (y) { wiz = y; wizardChiz(); }
    else { wiz = null; korsat(qoshishOldingi || 'bosh'); }   // 1-qadamda "Orqaga" shaklni yopadi, tozalaydi va "+" bosilgan bo'limga qaytaradi
  }

  // Joriy qadamdagi xato (tezkor saqlash yoki ikkinchi himoya bergan) shu qadam tagida ko'rsatiladi
  function qadamXatosi(kalit) {
    return el('div', wiz.xato && wiz.xato.qadam === kalit ? wiz.xato.matn : undefined, 'xato-matn');
  }

  function summaQadami() {
    var forma = document.createElement('form');
    forma.noValidate = true;
    forma.className = 'karta';
    var turMaydon = el('div', undefined, 'maydon');
    turMaydon.appendChild(el('span', 'Tur', 'belgi'));
    var turQator = el('div', undefined, 'tanlov');
    var turTugmalari = {};
    ['xarajat', 'daromad', 'otkazma'].forEach(function (t) {
      turTugmalari[t] = tugma(TUR_NOMI[t], undefined, function () {
        wiz = Calc.wizardTurAlmashtir(wiz, t, faolHisoblar().map(function (x) { return x.id; }));
        Object.keys(turTugmalari).forEach(function (x) { turTugmalari[x].setAttribute('aria-pressed', String(x === wiz.tur)); });
        summa.input.focus();   // tur tanlangach summa kiritishga qaytiladi
      });
      turTugmalari[t].setAttribute('aria-pressed', String(wiz.tur === t));
      turQator.appendChild(turTugmalari[t]);
    });
    turMaydon.appendChild(turQator);
    forma.appendChild(turMaydon);

    var summa = summaMaydoni('w-summa', 'Summa (so\'m)', wiz.summa);
    summa.input.classList.add('summa-katta');
    summa.input.setAttribute('data-fokus', '1');
    summa.input.addEventListener('input', function () { wiz.summa = summa.input.value; });
    forma.appendChild(summa.quti);

    var davom = el('button', 'Davom etish ›', 'asosiy-tugma');
    davom.type = 'submit';
    forma.appendChild(davom);
    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = Calc.summaTekshir(summa.input.value);
      if (t.xato) { summa.xato.textContent = t.xato; summa.input.classList.add('xatoli'); summa.input.focus(); return; }
      wiz.summa = summa.input.value;
      wizardKeyingi();
    });
    return [forma];
  }

  // Kategoriya: rangli kataklar, bosilishi bilan keyingi qadamga o'tadi. Oxirgi ishlatilgani ajralib turadi.
  function kategoriyaQadami() {
    var royxat = malumot.kategoriyalar.filter(function (k) { return k.tur === wiz.tur && !k.arxivlangan; });
    var oxirgi = Calc.oxirgiKategoriyaId(malumot.yozuvlar, wiz.tur, royxat.map(function (k) { return k.id; }));
    var tur = el('div', undefined, 'katak-tur');
    royxat.forEach(function (k) {
      var b = tugma(undefined, 'katak', function () { wiz.kategoriya = k.id; wizardKeyingi(); });
      b.style.background = k.rang;
      b.style.color = Ikonlar.ikonRangi(k.rang);
      b.setAttribute('aria-pressed', String(wiz.kategoriya === k.id));
      b.appendChild(Belgilar.chiz(k.belgi || Calc.belgiTaxmin(k.nom, k.tur), 24));
      b.appendChild(el('span', k.nom, 'katak-nom'));
      if (k.id === oxirgi) { b.classList.add('oxirgi'); b.appendChild(el('span', '★ Oxirgi', 'katak-oxirgi')); }
      tur.appendChild(b);
    });
    // "+ Kategoriya qo'shish": ikki yo'lli oyna (standart yoki maxsus); qo'shilgach shu kategoriya tanlanib, keyingi qadamga o'tiladi
    var qosh = tugma(undefined, 'katak katak-qosh', function () {
      kategoriyaQoshishOynasi(wiz.tur, function (yangi) { wiz.kategoriya = yangi.id; wizardKeyingi(); });
    });
    qosh.id = 'kategoriya-qoshish';
    qosh.setAttribute('aria-label', 'Kategoriya qo\'shish');
    qosh.appendChild(svgBelgi('plus', 22));
    qosh.appendChild(el('span', 'Kategoriya qo\'shish', 'katak-nom'));
    tur.appendChild(qosh);
    return [tur, qadamXatosi('kategoriya')];
  }

  // Hisob (yoki o'tkazmada "Qayerdan" / "Qayerga"): nomi va qoldig'i bilan; bitta bosish bilan keyingi qadamga o'tadi
  function hisobQadami(kalit) {
    var maydon = kalit === 'qayerga' ? 'qabul' : 'hisob';
    var royxat = faolHisoblar().filter(function (h) { return kalit !== 'qayerga' || h.id !== wiz.hisob; });
    var quti = document.createElement('div');
    royxat.forEach(function (h) {
      var b = tugma(undefined, 'hisob-qator', function () {
        wiz[maydon] = h.id;
        if (kalit === 'qayerdan' && wiz.qabul === h.id) {   // "Qayerga" "Qayerdan" bilan bir xil bo'lib qolmasin
          var boshqa = faolHisoblar().filter(function (x) { return x.id !== h.id; })[0];
          wiz.qabul = boshqa ? boshqa.id : '';
        }
        wizardKeyingi();
      });
      b.setAttribute('aria-pressed', String(wiz[maydon] === h.id));
      b.appendChild(hisobBadge(h, 34));
      var chap = el('span', undefined, 'yozuv-chap');
      chap.appendChild(el('span', h.nom, 'yozuv-nom'));
      chap.appendChild(el('span', hisobTuriNomi(h.tur) + (Calc.hisobMaskasi(h) ? ' · ' + Calc.hisobMaskasi(h) : ''), 'yozuv-izoh hisob-turi'));
      b.appendChild(chap);
      b.appendChild(el('span', Calc.sumFormat(Calc.hisobQoldigi(h, malumot.yozuvlar, malumot.qarzlar)), 'yozuv-summa'));
      quti.appendChild(b);
    });
    if (!royxat.length) {
      quti.appendChild(el('p', 'O\'tkazma uchun kamida ikkita hisob kerak. "Ko\'proq" → Hisoblar bo\'limida hisob qo\'shing.', 'xira'));
    }
    return [quti, qadamXatosi(kalit)];
  }

  // Sana va vaqt: standart "Hozir"; bosilsa g'ildirakli tanlagich ochiladi
  function vaqtQadami() {
    var h = Calc.hozir(), korinadigan = wiz.vaqt || h;
    var b = tugma(undefined, 'vaqt-katta', function () {
      Glidirak.ochish({
        sana: korinadigan.sana, vaqt: korinadigan.vaqt,
        tasdiq: function (sana, vaqt) { wiz.vaqt = { sana: sana, vaqt: vaqt }; wiz.xato = null; wizardChiz(); }
      });
    });
    b.id = 'w-vaqt';
    b.appendChild(el('span', wiz.vaqt ? 'Tanlangan vaqt' : 'Hozir', 'vaqt-katta-nom'));
    b.appendChild(el('span', Calc.sanaKorsat(korinadigan.sana) + ' · ' + korinadigan.vaqt, 'vaqt-katta-qiymat'));
    b.appendChild(el('span', 'O\'zgartirish uchun bosing', 'xira'));
    var bloklar = [b, qadamXatosi('vaqt')];
    if (wiz.vaqt) {
      bloklar.push(tugma('Hozirga qaytarish', 'ikkinchi-tugma', function () { wiz.vaqt = null; wiz.xato = null; wizardChiz(); }));
    }
    var keyingi = tugma('Keyingi ›', 'asosiy-tugma', wizardKeyingi);
    keyingi.id = 'w-keyingi';
    bloklar.push(keyingi);
    return bloklar;
  }

  // Izoh va qisqa xulosa
  // ---- Bo'lib to'lash (TZ-sinxronlash.md 54-band): faqat YANGI xarajatning oxirgi qadamida ----
  // Holat wizard bilan birga xotirada (wiz.bolish); saqlanganda wizard tozalanadi, shuning uchun keyingi safar yana o'chiq.
  function bolishHolati() {
    if (!wiz.bolish) wiz.bolish = { yoq: false, n: 2, rejim: 'teng', sizMatn: '', ismlar: [], summalar: [], holatlar: [], tushdi: [], oxirgiTushdi: null, hammasi: false, xato: null };
    return wiz.bolish;
  }
  function bolishFaolmi() {
    return wiz && wiz.tur === 'xarajat' && !!wiz.bolish && wiz.bolish.yoq && Calc.qadamlar(wiz.tur)[wiz.qadam] === 'izoh';
  }
  function bolishParametrlari() {
    var b = wiz.bolish;
    return { jami: wiz.summa, n: b.n, rejim: b.rejim, sizMatn: b.sizMatn, ismlar: b.ismlar, summalar: b.summalar };
  }
  // 57-band (57.8): i-odam holati ('qarz' | 'berdi') va pul tushgan hisob (wiz.bolish.tushdi[i]); faqat xotirada (forma yopilsa unutiladi)
  function bolishHolatOl(i) { return (wiz.bolish.holatlar || [])[i] === 'berdi' ? 'berdi' : 'qarz'; }
  var BOLISH_HOLAT_IKON = { qarz: 'clock', berdi: 'circle-check' };
  // Shu qurilmada oxirgi bo'lib to'lashda tanlangan "tushdi" hisobi (faqat hisob id; serverga, sinxronga va zaxiraga tushmaydi)
  var BOLISH_TUSHDI_KALITI = 'moliya-bolish-tushdi-oxirgi';
  function bolishTushdiEslabOl() { try { return localStorage.getItem(BOLISH_TUSHDI_KALITI) || null; } catch (e) { return null; } }
  function bolishTushdiEslabYoz(id) { try { if (id) localStorage.setItem(BOLISH_TUSHDI_KALITI, String(id)); } catch (e) { /* eslab qolish ixtiyoriy */ } }
  function bolishTushdiBoshlangichi() {
    return Calc.bolishTushdiBoshlangich({ formada: wiz.bolish.oxirgiTushdi, eslab: bolishTushdiEslabOl(), hisoblar: malumot.hisoblar, yozuvlar: malumot.yozuvlar, qarzlar: malumot.qarzlar, xarajatHisobId: wiz.hisob });
  }
  function bolishHisobOl(id) { return id ? malumot.hisoblar.filter(function (x) { return x.id === id; })[0] || null : null; }
  function bolishHolatTugmasi(t, holat) {
    t.textContent = '';
    t.setAttribute('data-holat', holat);
    t.setAttribute('aria-label', 'Holat: ' + Calc.BOLISH_HOLAT_NOMI[holat]);
    var ich = el('span', undefined, 'bolish-holat-ich');
    ich.appendChild(Ikonlar.chiz(BOLISH_HOLAT_IKON[holat], 22));
    t.appendChild(ich);
  }
  // Qo'lda rejimda yig'indi jamiga teng bo'lmaguncha "Saqlash" faol emas (sababi blok ichida yozilgan)
  function bolishBloklanganmi() {
    if (!bolishFaolmi() || wiz.bolish.rejim !== 'qolda') return false;
    var q = Calc.bolishQoldi(bolishParametrlari());
    return q === null || q !== 0;
  }
  function bolishQismi(komOl) {
    var b = bolishHolati(), quti = el('div', undefined, 'maydon bolish-qism');
    quti.setAttribute('role', 'group');
    quti.setAttribute('aria-label', 'Bo\'lib to\'lash');
    var tavsiya = Calc.bolishTavsiyalari(malumot.qarzlar, 5);
    var qoldiEl, xatoEl, xulosaEl, sababEl, sizEl, summaInputlar = [], ismInputlar = [], tengEl = [];
    function jamiSon() { return Calc.summaTekshir(wiz.summa).summa || 0; }
    function render() {
      quti.textContent = '';
      summaInputlar = []; ismInputlar = []; tengEl = []; qoldiEl = sizEl = null;
      // "Boshqalar uchun ham to'ladim" toggle
      var tog = tugma(undefined, 'bolish-toggle', function () { b.yoq = !b.yoq; b.xato = null; render(); });
      tog.id = 'bolish-toggle';
      tog.setAttribute('role', 'switch'); tog.setAttribute('aria-checked', String(b.yoq));
      var tm = el('span', undefined, 'bolish-toggle-matn');
      tm.appendChild(el('strong', 'Boshqalar uchun ham to\'ladim'));
      tm.appendChild(el('span', 'Ularning ulushi qarz bo\'lib yoziladi', 'xira'));
      tog.appendChild(tm);
      tog.appendChild(el('span', undefined, 'bolish-switch'));
      quti.appendChild(tog);
      if (!b.yoq) return;
      var ich = el('div', undefined, 'bolish-ich');
      var jq = el('div', undefined, 'qator bolish-jami');
      jq.appendChild(el('span', 'Jami summa', 'xira'));
      jq.appendChild(el('strong', Calc.sumFormat(jamiSon())));
      ich.appendChild(jq);
      // stepper: Siz bilan nechta kishi (2..11)
      var sq = el('div', undefined, 'bolish-stepper-qator');
      sq.appendChild(el('span', 'Siz bilan nechta kishi'));
      var st = el('div', undefined, 'bolish-stepper');
      var kam = tugma(undefined, 'bolish-st-tugma', function () { if (b.n > Calc.BOLISH.engKam) { b.n--; b.holatlar = (b.holatlar || []).slice(0, b.n - 1); b.tushdi = (b.tushdi || []).slice(0, b.n - 1); b.xato = null; render(); } });   // o'chgan qatorning holati ham ketadi (57-band)
      kam.id = 'bolish-kam'; kam.setAttribute('aria-label', 'Kishilar sonini kamaytirish'); kam.appendChild(svgBelgi('minus', 20)); kam.disabled = b.n <= Calc.BOLISH.engKam;
      var son = el('strong', String(b.n), 'bolish-son'); son.id = 'bolish-son'; son.setAttribute('aria-live', 'polite');
      var kop = tugma(undefined, 'bolish-st-tugma', function () { if (b.n < Calc.BOLISH.eng) { b.n++; b.xato = null; render(); } });
      kop.id = 'bolish-kop'; kop.setAttribute('aria-label', 'Kishilar sonini oshirish'); kop.appendChild(svgBelgi('plus', 20)); kop.disabled = b.n >= Calc.BOLISH.eng;
      st.appendChild(kam); st.appendChild(son); st.appendChild(kop);
      sq.appendChild(st);
      ich.appendChild(sq);
      // rejim chiplari
      var cq = el('div', undefined, 'chiplar bolish-chiplar');
      [['teng', 'Teng bo\'lish'], ['qolda', 'Qo\'lda']].forEach(function (c) {
        var ch = tugma(c[1], 'chip', function () {
          if (c[0] === 'qolda' && b.rejim !== 'qolda') {   // teng ulushlar boshlang'ich qiymat bo'ladi
            var tg = Calc.bolishTeng(jamiSon(), b.n);
            b.sizMatn = Calc.raqamFormat(String(tg.siz)); b.summalar = []; for (var i = 0; i < b.n - 1; i++) b.summalar.push(Calc.raqamFormat(String(tg.boshqa)));
          }
          b.rejim = c[0]; b.xato = null; render();
        });
        ch.setAttribute('data-bolish', c[0]); ch.setAttribute('aria-pressed', String(b.rejim === c[0]));
        cq.appendChild(ch);
      });
      ich.appendChild(cq);
      // oxirgi ishlatilgan qarz ismlari (mavjud qarzlardan)
      var tq = null;
      if (tavsiya.length) {
        tq = el('div', undefined, 'chiplar bolish-tavsiya');
        tq.setAttribute('aria-label', 'Oxirgi qarz ismlari');
        tavsiya.forEach(function (nom) {
          var ch = tugma(nom, 'chip bolish-ism-chip', function () {
            for (var i = 0; i < b.n - 1; i++) { if (!Calc.bolishIsmi(b.ismlar[i])) { b.ismlar[i] = nom; ismInputlar[i].value = nom; b.xato = null; xatoYangila(); yangila(); return; } }
          });
          ch.setAttribute('data-ism', nom);
          tq.appendChild(ch);
        });
        ich.appendChild(tq);
      }
      // jadval: siz + boshqalar
      var jad = el('div', undefined, 'bolish-jadval');
      var teng = b.rejim === 'teng', tg = Calc.bolishTeng(jamiSon(), b.n);
      var sr = el('div', undefined, 'bolish-qator bolish-siz');
      sr.appendChild(el('span', 'Siz (xarajatingiz)', 'bolish-nom'));
      if (teng) { sizEl = el('strong', Calc.raqamFormat(String(tg.siz)), 'bolish-summa'); sr.appendChild(sizEl); }
      else {
        var ss = summaMaydoni('bolish-siz', 'Sizning ulushingiz (so\'m)', b.sizMatn);
        ss.quti.className = 'bolish-maydon'; ss.input.classList.remove('summa-kiritish'); ss.quti.querySelector('label').className = 'yashirin-belgi';
        ss.input.addEventListener('input', function () { b.sizMatn = ss.input.value; b.xato = null; xatoYangila(); yangila(); });
        sr.appendChild(ss.quti);
      }
      jad.appendChild(sr);
      for (var i = 0; i < b.n - 1; i++) (function (i) {
        var r = el('div', undefined, 'bolish-qator');
        var ism = document.createElement('input');
        ism.type = 'text'; ism.id = 'bolish-ism-' + i; ism.className = 'bolish-ism'; ism.placeholder = 'Ismi'; ism.autocomplete = 'off'; ism.maxLength = 60;
        ism.setAttribute('aria-label', (i + 1) + '-odam ismi'); ism.value = b.ismlar[i] || '';
        ism.addEventListener('input', function () { b.ismlar[i] = ism.value; b.xato = null; xatoYangila(); yangila(); });
        ismInputlar.push(ism); r.appendChild(ism);
        if (teng) { var te = el('strong', Calc.raqamFormat(String(tg.boshqa)), 'bolish-summa'); tengEl.push(te); r.appendChild(te); }
        else {
          var sm = summaMaydoni('bolish-summa-' + i, (i + 1) + '-odam summasi (so\'m)', b.summalar[i] || '');
          sm.quti.className = 'bolish-maydon'; sm.input.classList.remove('summa-kiritish'); sm.quti.querySelector('label').className = 'yashirin-belgi';
          sm.input.addEventListener('input', function () { b.summalar[i] = sm.input.value; b.xato = null; xatoYangila(); yangila(); });
          summaInputlar.push(sm.input); r.appendChild(sm.quti);
        }
        // 57-band: holat tugmasi, ikki holat: qarz <-> berdi. Berdi bo'lganda boshlang'ich "tushdi" hisobi (57.8 zanjiri) qo'yiladi
        var ht = tugma(undefined, 'bolish-holat', function () {
          if (!b.holatlar) b.holatlar = [];
          if (!b.tushdi) b.tushdi = [];
          b.holatlar[i] = Calc.bolishKeyingiHolat(bolishHolatOl(i));
          if (b.holatlar[i] === 'berdi') b.tushdi[i] = bolishTushdiBoshlangichi();
          render();
          var f = document.getElementById('bolish-holat-' + i); if (f) f.focus();
        });
        ht.id = 'bolish-holat-' + i;
        bolishHolatTugmasi(ht, bolishHolatOl(i));
        r.appendChild(ht);
        jad.appendChild(r);
        // Berdi: ostida "tushdi: <hisob nomi> ⌄" — bosilsa hisob tanlash oynasi
        if (bolishHolatOl(i) === 'berdi') {
          var th = bolishHisobOl((b.tushdi || [])[i]), nom = th ? th.nom : 'Hisobni tanlang';
          var tq = tugma(undefined, 'bolish-tushdi', function () { bolishTushdiOynasi(i); });
          tq.id = 'bolish-tushdi-' + i;
          tq.setAttribute('aria-label', (i + 1) + '-odam puli tushgan hisob: ' + nom + '. O\'zgartirish');
          tq.appendChild(el('span', 'tushdi:', 'bolish-tushdi-belgi'));
          tq.appendChild(el('strong', nom, 'bolish-tushdi-nom'));
          tq.appendChild(Ikonlar.chiz('chevron-down', 16));
          jad.appendChild(tq);
        }
      })(i);
      ich.appendChild(jad);
      // Izoh qatori (legend): berdi, qarz va "Hisob nomini bosib o'zgartirasiz"
      var lg = el('div', undefined, 'bolish-legend');
      [['berdi', 'berdi'], ['qarz', 'qarz']].forEach(function (x) {
        var e = el('span', undefined, 'bolish-legend-band');
        e.setAttribute('data-holat', x[0]);
        e.appendChild(Ikonlar.chiz(BOLISH_HOLAT_IKON[x[0]], 14));
        e.appendChild(document.createTextNode(x[1]));
        lg.appendChild(e);
      });
      lg.appendChild(el('span', 'Hisob nomini bosib o\'zgartirasiz', 'bolish-legend-izoh'));
      ich.appendChild(lg);
      if (!teng) { qoldiEl = el('div', undefined, 'bolish-qoldi'); qoldiEl.setAttribute('aria-live', 'polite'); ich.appendChild(qoldiEl); }
      xatoEl = el('div', undefined, 'xato-matn bolish-xato'); ich.appendChild(xatoEl);
      sababEl = el('div', undefined, 'bolish-sabab'); ich.appendChild(sababEl);
      xulosaEl = el('div', undefined, 'xira bolish-xulosa'); ich.appendChild(xulosaEl);
      quti.appendChild(ich);
      xatoYangila(); yangila();
    }
    function xatoYangila() {
      if (!xatoEl) return;
      xatoEl.textContent = b.xato ? b.xato.matn : '';
      ismInputlar.forEach(function (x, i) { x.classList.toggle('xatoli', !!b.xato && b.xato.maydon === 'ism' + i); });
      summaInputlar.forEach(function (x, i) { x.classList.toggle('xatoli', !!b.xato && b.xato.maydon === 'summa' + i); });
    }
    // Hisoblagich, "Saqlash" holati va xulosa matni (komissiya bilan birga)
    function yangila() {
      if (!b.yoq || !xulosaEl) return;
      var jami = jamiSon(), qoldi = null;
      if (b.rejim === 'qolda') {
        qoldi = Calc.bolishQoldi(bolishParametrlari());
        qoldiEl.textContent = qoldi === 0 ? 'Qoldi: 0 ✓' : 'Qoldi: ' + raqam(qoldi === null ? 0 : qoldi);
        qoldiEl.className = 'bolish-qoldi ' + (qoldi === 0 ? 'toliq' : qoldi !== null && qoldi < 0 ? 'ortiq' : 'kam');
        sababEl.textContent = qoldi === 0 ? '' : 'Saqlash uchun yig\'indi jami summaga teng bo\'lsin';
      } else {
        var tg = Calc.bolishTeng(jami, b.n);
        if (sizEl) sizEl.textContent = Calc.raqamFormat(String(tg.siz));
        tengEl.forEach(function (e) { e.textContent = Calc.raqamFormat(String(tg.boshqa)); });
        sababEl.textContent = '';
      }
      var siz = b.rejim === 'qolda' ? (Calc.summaTekshir(b.sizMatn).summa || 0) : Calc.bolishTeng(jami, b.n).siz;
      xulosaEl.textContent = Calc.bolishXulosa(siz, bolishXulosaQatorlari());
      var sb = document.getElementById('w-saqlash');
      if (sb) { sb.disabled = bolishBloklanganmi(); sb.setAttribute('aria-disabled', String(sb.disabled)); }
    }
    // Xulosa uchun boshqa odamlar: summa (teng yoki qo'lda), holat va to'lov tushadigan hisob
    function bolishXulosaQatorlari() {
      var tg = Calc.bolishTeng(jamiSon(), b.n), chiq = [];
      for (var i = 0; i < b.n - 1; i++) {
        var holat = bolishHolatOl(i), h = holat === 'berdi' ? bolishHisobOl((b.tushdi || [])[i]) : null;
        chiq.push({ summa: b.rejim === 'qolda' ? (Calc.summaTekshir(b.summalar[i]).summa || 0) : tg.boshqa, holat: holat, hisob: h ? { id: h.id, nom: h.nom } : null });
      }
      return chiq;
    }
    // "Pul qaysi hisobga tushdi?" oynasi (§44 uslubi): arxivlanmagan hisoblar, tanlangani accent fon va check; pastda "Hammasi shu hisobga"
    function bolishTushdiOynasi(i) {
      var joriy = (b.tushdi || [])[i];
      pastkiOyna('Pul qaysi hisobga tushdi?', function (oyna, yop) {
        var guruh = el('div', undefined, 'tartib-royxat');
        guruh.setAttribute('role', 'radiogroup');
        guruh.setAttribute('aria-label', 'Pul tushgan hisob');
        faolHisoblar().forEach(function (h) {
          var tanlangan = h.id === joriy;
          var q = tugma(undefined, 'tanlov-qator tartib-qator bolish-hisob-qator' + (tanlangan ? ' tanlangan' : ''), function () {
            b.tushdi = Calc.bolishTushdiTanla(b.holatlar, b.tushdi, i, h.id, !!b.hammasi);
            b.oxirgiTushdi = h.id;
            yop(false); render();
            var f = document.getElementById('bolish-tushdi-' + i); if (f) f.focus();
          });
          q.setAttribute('role', 'radio'); q.setAttribute('aria-checked', String(tanlangan)); q.setAttribute('data-hisob', h.id);
          q.appendChild(hisobBadge(h, 36));
          q.appendChild(el('strong', h.nom, 'bolish-hisob-nom'));
          var radio = el('span', undefined, 'tartib-radio');
          if (tanlangan) radio.appendChild(Ikonlar.chiz('check', 16));
          q.appendChild(radio);
          guruh.appendChild(q);
        });
        oyna.appendChild(guruh);
        var bel = tugma(undefined, 'bolish-hammasi', function () {
          b.hammasi = !b.hammasi; bel.setAttribute('aria-checked', String(b.hammasi));
          kv.textContent = ''; if (b.hammasi) kv.appendChild(Ikonlar.chiz('check', 14));
        });
        bel.id = 'bolish-hammasi'; bel.setAttribute('role', 'checkbox'); bel.setAttribute('aria-checked', String(!!b.hammasi));
        var kv = el('span', undefined, 'bolish-hammasi-kv');
        if (b.hammasi) kv.appendChild(Ikonlar.chiz('check', 14));
        bel.appendChild(kv);
        bel.appendChild(el('span', 'Hammasi shu hisobga (berganlar uchun)'));
        oyna.appendChild(bel);
      }, 'tanlov-oynasi tartib-oynasi bolish-tushdi-oynasi');
    }
    render();
    return { quti: quti, yangila: yangila, xatoYangila: xatoYangila };
  }

  function izohQadami() {
    var h = Calc.hozir(), v = wiz.vaqt || h, otkazma = wiz.tur === 'otkazma';
    var k = karta();
    k.classList.add('xulosa');
    function qator(nom, qiymat, klass) {
      var q = el('div', undefined, 'qator');
      q.appendChild(el('span', nom, 'xira'));
      q.appendChild(el('strong', qiymat, klass));
      k.appendChild(q);
    }
    qator('Tur', TUR_NOMI[wiz.tur]);
    qator('Summa', Calc.sumFormat(Calc.summaTekshir(wiz.summa).summa || 0),
      wiz.tur === 'daromad' ? 'plus' : wiz.tur === 'xarajat' ? 'minus' : '');
    if (otkazma) {
      qator('Qayerdan', hisobNomi(wiz.hisob));
      qator('Qayerga', hisobNomi(wiz.qabul));
    } else {
      var kat = kategoriyaOl(wiz.kategoriya);
      qator('Kategoriya', kat ? kat.nom : '—');
      qator('Hisob', hisobNomi(wiz.hisob));
    }
    qator('Sana va vaqt', Calc.sanaKorsat(v.sana) + ' · ' + v.vaqt + (wiz.vaqt ? '' : ' (hozir)'));

    // O'tkazma: "Qayerdan → Qayerga" ostida komissiya. Shu hisob uchun oxirgi tanlov (foiz yoki "Yo'q") oldindan tanlanadi; qo'lda tegilgan tanlov saqlanadi.
    // Xarajat (53-band): xulosa kartasi ostida xuddi shu qism; oxirgi tanlov xarajat uchun alohida kalitda (hisob bo'yicha).
    var komBlok = null;
    if (otkazma || wiz.tur === 'xarajat') {
      if (!wiz.komissiya || wiz.komissiya.tur !== wiz.tur || (!wiz.komissiya.tegilgan && wiz.komissiya.hisob !== wiz.hisob)) {
        wiz.komissiya = Calc.komissiyaHolatiEslabqolingandan(komEslabOl(wiz.tur), wiz.hisob);
        wiz.komissiya.hisob = wiz.hisob;
        wiz.komissiya.tur = wiz.tur;
      }
      komBlok = komissiyaQismi(wiz.komissiya, function () { return wiz.summa; }, function () { return wiz.tur; }, function () { if (bolBlok) bolBlok.yangila(); });
    }
    // Xarajat: "Boshqalar uchun ham to'ladim" (54-band) komissiya ostida; faqat yangi yozuvda (tahrir formasida yo'q)
    var bolBlok = null;
    if (wiz.tur === 'xarajat') bolBlok = bolishQismi(function () { return wiz.komissiya && wiz.komissiya.tur === 'xarajat' ? Calc.komissiyaTekshir(wiz.komissiya, Calc.summaTekshir(wiz.summa).summa || 0, 'xarajat') : null; });

    // Xarajat: "Pul boshqa kartadan keldi" (69-band) xulosa ostida, komissiyadan oldin
    var yolBlok = null;
    if (wiz.tur === 'xarajat') {
      if (!wiz.yol) wiz.yol = yolYangi();
      yolTozala(wiz.yol, wiz.hisob);
      yolBlok = yolQismi(wiz.yol, function () { return { hisob: wiz.hisob, sana: v.sana, vaqt: v.vaqt, summa: Calc.summaTekshir(wiz.summa).summa || 0 }; });
    }

    var forma = document.createElement('form');
    forma.noValidate = true;
    var maydon = el('div', undefined, 'maydon');
    var belgi = el('label', 'Izoh (ixtiyoriy)');
    belgi.setAttribute('for', 'w-izoh');
    var izoh = Sigdir.izohMaydoni('w-izoh', wiz.izoh, function (v) { wiz.izoh = v; });
    maydon.appendChild(belgi);
    maydon.appendChild(izoh.quti);
    forma.appendChild(maydon);
    forma.addEventListener('submit', function (e) { e.preventDefault(); wizardSaqlash(); });   // izohda Enter yangi qator ochadi (TZ 48), shuning uchun saqlash faqat tugma bilan
    var chiq = [k];
    if (yolBlok) chiq.push(yolBlok.quti);
    if (komBlok) chiq.push(komBlok.quti);
    if (bolBlok) chiq.push(bolBlok.quti);
    chiq.push(forma, qadamXatosi('izoh'));
    return chiq;
  }

  // Tekshirilgan yozuvni (Calc.yozuvniTayyorlash natijasi) bazaga yozadi va xotiraga qo'shadi. Yozuv qo'shish shakli ham, "Gap bilan qo'shish" ham shuni ishlatadi.
  // kom (ixtiyoriy, faqat o'tkazma): { summa, izoh } — komissiya yozuvi o'tkazma bilan BITTA tranzaksiyada saqlanadi (40-band)
  // qarzlar (ixtiyoriy, 54-band "Bo'lib to'lash"): xarajat bilan BITTA tranzaksiyada yoziladigan yangi qarzlar
  // yol (ixtiyoriy, 69-band): Calc.yolTekshir otkazmalari, xuddi shu tranzaksiyada
  function yozuvniSaqlash(tayyor, kom, qarzlar, yol) {
    if (!yozishMumkin()) return Promise.reject(new Error(VM_YOZISH_XABARI));
    var yozuv = Object.assign({ id: Data.yangiId(), yaratilgan: new Date().toISOString() }, tayyor);
    if ((qarzlar && qarzlar.length) || (yol && yol.length)) {
      return Data.otkazmaniSaqlash(yozuv, kom || null, qarzlar, yol).then(function (n) {
        otkazmaNatijasi(n);
        malumot.qarzlar = malumot.qarzlar.concat(n.qarzlar.map(Calc.jonliQarz));
        return n.otkazma;
      });
    }
    if ((yozuv.tur === 'otkazma' || yozuv.tur === 'xarajat') && kom) return Data.otkazmaniSaqlash(yozuv, kom).then(function (n) { otkazmaNatijasi(n); return n.otkazma; });
    return Data.saqlash('yozuvlar', yozuv).then(function () {
      malumot.yozuvlar.push(yozuv);
      return yozuv;
    });
  }

  // To'liq yoki tezkor saqlash: kiritilmagan qadamlar standart qiymat oladi (hisob — oxirgi ishlatilgani,
  // sana va vaqt — hozirgi). Tekshiruvlar avvalgidek, vaqt tekshiruvi esa saqlash paytidagi hozirgi vaqt bilan.
  function wizardSaqlash() {
    if (wiz.saqlanmoqda) return;
    if (bolishBloklanganmi()) return;   // qo'lda bo'lib to'lash: yig'indi jamiga teng emas
    var natija = wiz.tur === 'otkazma' && faolHisoblar().length < 2
      ? { xato: 'O\'tkazma uchun kamida ikkita hisob kerak. "Yana" bo\'limida hisob qo\'shing', qadam: 'qayerga' }
      : Calc.yozuvniTayyorlash(wiz, Calc.hozir());
    if (natija.xato) {
      // xato qaysi qadamga tegishli bo'lsa, o'sha qadamga qaytib, xabar ko'rsatiladi
      wiz.xato = { qadam: natija.qadam, matn: natija.xato };
      wiz.qadam = Calc.qadamlar(wiz.tur).indexOf(natija.qadam);
      wizardChiz();
      return;
    }
    // Komissiya qismiga kirilmagan bo'lsa (tezkor saqlash) komissiya yo'q. Xato bo'lsa "Izoh" qadamiga qaytariladi, u yerda ko'rsatiladi.
    var komBor = (wiz.tur === 'otkazma' || wiz.tur === 'xarajat') && wiz.komissiya && wiz.komissiya.tur === wiz.tur;   // tur o'zgargan bo'lsa eski komissiya holati e'tiborsiz
    var kt = komBor ? Calc.komissiyaTekshir(wiz.komissiya, natija.yozuv.summa, wiz.tur) : { yoq: true };
    if (kt.xato) {
      wiz.xato = { qadam: 'izoh', matn: kt.xato };
      wiz.qadam = Calc.qadamlar(wiz.tur).indexOf('izoh');
      wizardChiz();
      return;
    }
    var eslash = komBor ? Calc.komissiyaEslabQolish(kt, wiz.komissiya) : null;
    var tayyor = natija.yozuv, qarzlar = null, jamiTolangan = tayyor.summa, tushdiEslash = null;
    // Bo'lib to'lash (54-band): xarajat = sizning ulush, har boshqa odam uchun alohida "Men berdim" qarz (§18.3 tekshiruvi), hammasi bitta tranzaksiyada
    if (bolishFaolmi()) {
      var bt = Calc.bolishTekshir(bolishParametrlari()), bx = null;
      if (bt.xato) bx = { matn: bt.xato, maydon: bt.maydon };
      else {
        var iz = Calc.bolishIzohlari(tayyor.izoh, wiz.bolish.n);
        // 57-band: darhol qaytarganlar (berdi) qarziga BITTA to'lov, hisob — shu odam uchun tanlangan "tushdi" (Calc.bolishQarzlari: mavjud qarzniTekshir/tolovniTekshir)
        var bq = Calc.bolishQarzlari({ boshqalar: bt.boshqalar, holatlar: wiz.bolish.holatlar, tushdi: wiz.bolish.tushdi, hisob_id: tayyor.hisob_id, sana: tayyor.sana, vaqt: tayyor.vaqt, izoh: iz.qarz,
          hozir: Calc.hozir(), idFn: Data.yangiId, yaratilgan: new Date().toISOString() });
        if (bq.xato) bx = { matn: bq.xato, maydon: bq.maydon };
        else {
          qarzlar = bq.qarzlar;
          // saqlangach eslab qolinadigan "tushdi": formada oxirgi tanlangani, bo'lmasa oxirgi "berdi" odamniki (57.8 (b))
          for (var ti = 0; ti < bt.boshqalar.length; ti++) if (bolishHolatOl(ti) === 'berdi') tushdiEslash = (wiz.bolish.tushdi || [])[ti];
          if (tushdiEslash && wiz.bolish.oxirgiTushdi) tushdiEslash = wiz.bolish.oxirgiTushdi;
        }
        if (!bx) { tayyor = Object.assign({}, tayyor, { summa: bt.siz, izoh: iz.xarajat }); jamiTolangan = bt.jami; }
      }
      if (bx) { wiz.bolish.xato = bx; wizardChiz(); return; }
    }
    // Pul yo'li (69-band): o'tkazma summasi — to'lov hisobidan chiqadigan to'liq summa (bo'lib to'lashda ulushlar bilan)
    var yolB = tayyor.tur === 'xarajat' ? wiz.yol : null, yn = yolNatija(yolB, { hisob: tayyor.hisob_id, sana: tayyor.sana, vaqt: tayyor.vaqt, summa: jamiTolangan });
    if (yolB) yolB.xato = yn.xato ? { i: yn.i, matn: yn.xato } : null;
    if (yn.xato) { wiz.qadam = Calc.qadamlar(wiz.tur).indexOf('izoh'); wizardChiz(); return; }
    wiz.saqlanmoqda = true;
    // Hisobda pul yetmasa (TZ 50): saqlashdan oldin; bloklansa hech narsa yozilmaydi, forma (wiz) saqlanib qoladi
    // §50: hisobdan JAMI chiqadigan summa (xarajat ulushi + qarzlar + komissiya) bo'yicha, bitta tekshiruv
    manfiyTekshiruvi({ tur: tayyor.tur, hisob_id: tayyor.hisob_id, qabul_hisob_id: tayyor.qabul_hisob_id, summa: jamiTolangan, komissiya: kt.yoq ? 0 : kt.summa }, null, yn.otkazmalar).then(function (q) {
      if (q !== 'saqla') {
        wiz.saqlanmoqda = false;
        if (q === 'hisob') { wiz.qadam = Calc.qadamlar(wiz.tur).indexOf(wiz.tur === 'otkazma' ? 'qayerdan' : 'hisob'); wizardChiz(); }   // hisob qadamiga qaytadi
        return;
      }
      return yozuvniSaqlash(tayyor, kt.yoq ? null : { summa: kt.summa, izoh: kt.izoh }, qarzlar, yn.otkazmalar).then(function (yozuv) {
        if (yn.otkazmalar.length) yolEslash(yolB, yozuv.hisob_id, jamiTolangan);
        if (eslash !== null) komEslabYoz(yozuv.hisob_id, eslash, yozuv.tur);
        if (tushdiEslash) bolishTushdiEslabYoz(tushdiEslash);
        wiz = null;            // saqlangach shakl tozalanadi
        qoshishRejimi = 'yozuv';
        tarixOy = yozuv.sana.slice(0, 7);   // Tarixda yangi yozuvning oyi ochiladi
        tarixFiltr = bosFiltr();            // eski qidiruv yoki filtr yangi yozuvni yashirib qo'ymasin
        korsat('tarix');       // forma yopiladi, Tarixga o'tiladi (TZ-sinxronlash.md 20.5)
        var yx = yn.otkazmalar.length ? ' va ' + yn.otkazmalar.length + ' ta o\'tkazma' : '';
        if (qarzlar) qisqaXabar(Calc.bolishXabari(qarzlar.length, qarzlar.filter(Calc.qarzYopilganmi).length) + (kt.yoq ? '' : ' (komissiya ' + raqam(kt.summa) + ')') + yx);
        else qisqaXabar('Saqlandi: ' + (yozuv.tur === 'daromad' ? '+' : yozuv.tur === 'xarajat' ? '−' : '') + Calc.sumFormat(yozuv.summa) + (kt.yoq ? '' : ' (komissiya ' + raqam(kt.summa) + ')') + yx);
      });
    }).catch(function (xato) {
      wiz.saqlanmoqda = false;
      qisqaXabar('Saqlab bo\'lmadi: ' + xato);
    });
  }

  function wizardEkrani() {
    if (!wiz) wiz = wizardYangi();
    var qadamlar = Calc.qadamlar(wiz.tur), kalit = qadamlar[wiz.qadam];
    var bloklar = [];

    var bosh = el('div', undefined, 'qadam-bosh');
    bosh.appendChild(tugma('← Orqaga', 'orqaga-tugma', wizardOrqaga));
    var korsatkich = el('span', (wiz.qadam + 1) + ' / ' + qadamlar.length, 'qadam-korsatkich');
    korsatkich.setAttribute('aria-label', (wiz.qadam + 1) + '-qadam, jami ' + qadamlar.length);
    bosh.appendChild(korsatkich);
    bloklar.push(bosh);
    var chiziq = el('div', undefined, 'qadam-chiziq');
    qadamlar.forEach(function (_, i) { chiziq.appendChild(el('span', undefined, i <= wiz.qadam ? 'tugagan' : '')); });
    bloklar.push(chiziq);

    bloklar.push(el('h1', QADAM_SARLAVHASI[kalit]));

    var tana = { summa: summaQadami, kategoriya: kategoriyaQadami, vaqt: vaqtQadami, izoh: izohQadami,
      hisob: function () { return hisobQadami('hisob'); }, qayerdan: function () { return hisobQadami('qayerdan'); },
      qayerga: function () { return hisobQadami('qayerga'); } }[kalit];
    tana().forEach(function (b) { bloklar.push(b); });

    // Tezkor yo'l: 2-qadamdan boshlab pastda "Saqlash" ko'rinib turadi
    if (wiz.qadam >= 1) {
      bloklar.push(el('div', undefined, 'qadam-joy'));
      var pastki = el('div', undefined, 'qadam-pastki');
      var saqla = tugma('Saqlash', 'asosiy-tugma', wizardSaqlash);
      saqla.id = 'w-saqlash';
      saqla.disabled = bolishBloklanganmi();   // bo'lib to'lash, qo'lda: yig'indi jamiga teng bo'lmaguncha faol emas (54-band)
      pastki.appendChild(saqla);
      bloklar.push(pastki);
    }
    return bloklar;
  }

  // O'chiradi va 10 soniya davomida "Bekor qilish" imkonini beradi
  // O'tkazma o'chirilsa, unga bog'langan komissiya ham o'chadi (bitta tranzaksiya); "Bekor qilish" ikkalasini birga qaytaradi
  function yozuvniOchirish(yozuv) {
    if (!yozishMumkin()) return;
    (yozuv.tur === 'otkazma' || yozuv.tur === 'xarajat' ? Data.yozuvniKomissiyasiBilanOchirish(yozuv.id) : Data.ochirish('yozuvlar', yozuv.id).then(function () { return [yozuv]; })).then(function (olingan) {
      var idlar = {};
      olingan.forEach(function (x) { idlar[x.id] = true; });
      malumot.yozuvlar = malumot.yozuvlar.filter(function (x) { return !idlar[x.id]; });
      orqaga();
      qisqaXabar('Yozuv o\'chirildi', { nom: 'Bekor qilish', fn: function () { yozuvniQaytarish(olingan); } }, 10000);
    }).catch(function (xato) {
      qisqaXabar('O\'chirib bo\'lmadi: ' + xato);
    });
  }

  function yozuvniQaytarish(royxat) {
    if (!yozishMumkin()) return;
    Data.yozuvlarniQaytarish(royxat).then(function () {
      royxat.forEach(function (y) { malumot.yozuvlar.push(Object.assign({}, y, { deleted: false })); });
      qisqaXabar('Yozuv qaytarildi');
      yangilash();
    });
  }

  // ---- Hisoblar ----
  function hisobTuriNomi(tur) {
    var t = HISOB_TURI.filter(function (x) { return x[0] === tur; })[0];
    return t ? t[1] : tur;
  }

  var hisobFiltri = 'hammasi';   // Hisoblar ekrani: tur bo'yicha filtr yorlig'i
  var HISOB_TURI_IZOHI = {
    karta: 'Qo\'lda yuritiladigan karta hisobi',
    bank: 'Bank orqali yuritiladigan hisob',
    naqd: 'Qo\'ldagi yoki uydagi naqd pul',
    boshqa: 'Boshqa turdagi hisob'
  };

  // Sana bo'yicha qoldiq (TZ 49): tanlangan sana FAQAT ekran ochiq paytida xotirada (null = "Bugun"); localStorage'ga yozilmaydi.
  // Ekran menyudan/Asosiydan qayta ochilsa yana "Bugun"; hisob tahriridan orqaga qaytilganda sana saqlanadi (qoldiq qayta hisoblanadi).
  var hisobSana = null;
  function hisoblarniOchish() { hisobSana = null; ochish(hisoblarEkrani, false); }

  function sanaTugmasi() {
    // Vaqt mashinasida (67-band) sana tanlanmagan bo'lsa ham "Bugun" emas, mashina sanasi ("28-noyabr"; yil haqiqiy bugunga nisbatan)
    var matn = !hisobSana && vaqtM ? Calc.sanaTugmaMatni(vaqtM.sana, Calc.bugun()) : Calc.sanaTugmaMatni(hisobSana, bugunSana());
    var t = tugma(undefined, 'sana-pill', function () { sanaOynasi(); });
    t.id = 'hisob-sana';
    t.setAttribute('aria-haspopup', 'dialog');
    t.setAttribute('aria-label', hisobSana || vaqtM ? 'Sana: ' + matn + '. Boshqa sanani tanlash' : 'Sana: bugun. Boshqa sanani tanlash');
    var ich = el('span', undefined, 'sana-pill-ich' + (hisobSana ? ' tanlangan' : ''));
    ich.appendChild(Ikonlar.chiz('calendar', 16));
    ich.appendChild(el('span', matn, 'sana-pill-matn'));
    ich.appendChild(Ikonlar.chiz('chevron-down', 14));
    t.appendChild(ich);
    return t;
  }

  // Sana oynasi: tezkor chiplar (tanlov "Ko'rsatish" bilan tasdiqlanadi, chip darhol qo'llanmaydi) va kalendar
  function sanaOynasi() {
    var bugun = bugunSana(), tez = Calc.tezkorSanalar(bugun), eski = Calc.eskiAmalSanasi(malumot.yozuvlar, malumot.qarzlar);
    var tanlov = hisobSana || bugun, p = tanlov.split('-'), korinish = { yil: +p[0], oy: +p[1] };
    pastkiOyna('Sanani tanlang', function (oyna, yop) {
      var chipQator = el('div', undefined, 'sana-chiplar');
      var kalendar = el('div', undefined, 'sana-kalendar');
      var chipTugmalari = [];
      [['bugun', 'Bugun'], ['kecha', 'Kecha'], ['oyBoshi', 'Oy boshi'], ['otganOyOxiri', 'O\'tgan oy oxiri']].forEach(function (c) {
        var b = tugma(c[1], 'chip', function () {
          tanlov = tez[c[0]]; var q = tanlov.split('-'); korinish = { yil: +q[0], oy: +q[1] }; chiz();
        });
        b.setAttribute('data-chip', c[0]);
        chipTugmalari.push([c[0], b]);
        chipQator.appendChild(b);
      });
      oyna.appendChild(chipQator);
      oyna.appendChild(kalendar);
      var kor = tugma('Ko\'rsatish', 'asosiy-tugma', function () {
        hisobSana = tanlov === bugun ? null : tanlov;
        yop(false);
        chizish(hisoblarEkrani(), true);
      });
      kor.id = 'sana-korsatish';
      oyna.appendChild(kor);

      function oyTugmasi(qadam, belgi, nom) {
        var kelasi = Calc.oyniSurish(korinish.yil, korinish.oy, qadam, eski, bugun);
        var b = tugma(undefined, 'sana-oy-tugma', function () { if (kelasi) { korinish = kelasi; chiz(); } });
        b.appendChild(Ikonlar.chiz(belgi, 22)); b.setAttribute('aria-label', nom); b.disabled = !kelasi;
        b.setAttribute('data-oy', qadam < 0 ? 'oldingi' : 'keyingi');
        return b;
      }
      function chiz() {
        chipTugmalari.forEach(function (c) { var f = tez[c[0]] === tanlov; c[1].setAttribute('aria-pressed', String(f)); c[1].classList.toggle('sana-chip-faol', f); });
        kalendar.textContent = '';
        var oy = Calc.kalendarOyi(korinish.yil, korinish.oy, bugun);
        var bosh = el('div', undefined, 'sana-oy-bosh');
        bosh.appendChild(oyTugmasi(-1, 'chevron-left', 'Oldingi oy'));
        var nom = el('div', oy.nom, 'sana-oy-nom'); nom.setAttribute('aria-live', 'polite');
        bosh.appendChild(nom);
        bosh.appendChild(oyTugmasi(1, 'chevron-right', 'Keyingi oy'));
        kalendar.appendChild(bosh);
        var setka = el('div', undefined, 'sana-setka'); setka.setAttribute('role', 'grid');
        ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].forEach(function (h) { setka.appendChild(el('div', h, 'sana-hafta')); });
        for (var i = 0; i < oy.bosh; i++) setka.appendChild(el('span', undefined, 'sana-bosh'));
        var nuqtalar = {};
        Calc.amalKunlari(malumot.yozuvlar, malumot.qarzlar, korinish.yil + '-' + ('0' + korinish.oy).slice(-2)).forEach(function (d) { nuqtalar[d] = true; });
        oy.kunlar.forEach(function (k) {
          var b = tugma(undefined, 'sana-kun' + (k.sana === tanlov ? ' tanlangan' : '') + (k.sana === bugun ? ' bugun' : '') + (k.kelajak ? ' kelajak' : ''), function () { tanlov = k.sana; chiz(); });
          b.setAttribute('data-sana', k.sana);
          b.setAttribute('aria-label', k.kun + '-' + oy.nom.toLowerCase() + (nuqtalar[k.sana] ? ', yozuv bor' : ''));
          b.setAttribute('aria-pressed', String(k.sana === tanlov));
          b.disabled = k.kelajak;
          b.appendChild(el('span', String(k.kun)));
          if (nuqtalar[k.sana]) b.appendChild(el('span', undefined, 'sana-nuqta'));
          setka.appendChild(b);
        });
        kalendar.appendChild(setka);
      }
      chiz();
    }, 'tanlov-oynasi sana-oynasi');
  }

  function hisoblarEkrani() {
    var bSana = bugunSana();
    if (hisobSana && hisobSana >= bSana) hisobSana = null;   // kun almashgan bo'lsa ham kelajak sana qolmasin
    var sarlavhaQator = el('div', undefined, 'hisob-sarlavha');
    sarlavhaQator.appendChild(el('h1', 'Hisoblar'));
    sarlavhaQator.appendChild(sanaTugmasi());
    var bloklar = [orqagaTugmasi(), sarlavhaQator];
    var royxat = Calc.hisoblarniSuz(malumot.hisoblar, hisobFiltri);
    var sanada = hisobSana ? Calc.hisoblarSanada(royxat, malumot.yozuvlar, malumot.qarzlar, hisobSana, bSana) : null;
    var sanadaOl = {};
    if (sanada) sanada.royxat.forEach(function (x) { sanadaOl[x.id] = x; });
    if (sanada) {
      var tasma = el('div', undefined, 'sana-tasma');
      tasma.id = 'sana-tasma';
      tasma.appendChild(Ikonlar.chiz('history', 18));
      tasma.appendChild(el('span', Calc.sanaTugmaMatni(hisobSana, bSana) + ' kun oxiridagi holat', 'sana-tasma-matn'));
      tasma.appendChild(tugma('Bugunga qaytish', 'sana-qaytish', function () { hisobSana = null; chizish(hisoblarEkrani(), true); }));
      bloklar.push(tasma);
      var jk = karta(); jk.id = 'sana-jami';
      jk.appendChild(el('div', 'Jami qoldiq', 'xira'));
      var qator = el('div', undefined, 'sana-jami-qator');
      var katta = el('div', Calc.sumFormat(sanada.jami), 'sana-jami-katta sig');
      katta.setAttribute('data-qiymat', String(sanada.jami));
      qator.appendChild(katta);
      qator.appendChild(farqPill(sanada.farq, ' hozirdan'));
      jk.appendChild(qator);
      jk.appendChild(el('div', 'Hozir ' + Calc.raqamFormat(String(sanada.hozirJami)), 'xira sana-hozir'));
      bloklar.push(jk);
    }
    // tur bo'yicha filtr yorliqlari (yon tomonga suriladi)
    var yorliqlar = el('div', undefined, 'oy-yorliqlar hisob-yorliqlar');
    yorliqlar.setAttribute('role', 'tablist');
    yorliqlar.setAttribute('aria-label', 'Hisob turi');
    [['hammasi', 'Hammasi']].concat(HISOB_TURI).forEach(function (t) {
      var b = tugma(t[1], 'oy-yorliq', function () { hisobFiltri = t[0]; chizish(hisoblarEkrani(), true); });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(hisobFiltri === t[0]));
      b.setAttribute('data-tur', t[0]);
      yorliqlar.appendChild(b);
    });
    bloklar.push(yorliqlar);
    var k = karta();
    if (!royxat.length) k.appendChild(el('p', 'Bu turda hisob yo\'q.', 'xira'));
    royxat.forEach(function (h) {
      var q = tugma(undefined, 'yozuv hisob-qatori', function () { ochish(function () { return hisobShakli(h); }, true); });
      q.setAttribute('data-hisob', h.id);
      var yon = vmYonishi(h.id);   // Vaqt mashinasi qadamida o'zgargan hisob (68-band)
      if (yon) q.classList.add('vm-yonish-' + yon);
      q.appendChild(hisobBadge(h, 38));
      var chap = el('div', undefined, 'yozuv-chap');
      chap.appendChild(el('div', h.nom, 'yozuv-nom'));
      var mask = Calc.hisobMaskasi(h), sx = sanadaOl[h.id];
      if (sx) {   // sana tanlangan: chapda "Hozir …", o'ngda shu kun oxiridagi qoldiq va farq
        chap.appendChild(el('div', 'Hozir ' + Calc.raqamFormat(String(sx.hozir)), 'yozuv-izoh sana-hozir-qator'));
        q.appendChild(chap);
        var o = el('div', undefined, 'hisob-sana-o');
        o.appendChild(el('div', Calc.sumFormat(sx.qoldiq), 'hisob-sana-qoldiq'));
        o.appendChild(farqPill(sx.farq, ''));
        q.appendChild(o);
      } else {
        chap.appendChild(el('div', hisobTuriNomi(h.tur) + (mask ? ' · ' : ''), 'yozuv-izoh'));
        if (mask) chap.lastChild.appendChild(el('span', mask, 'hisob-maska'));
        q.appendChild(chap);
        q.appendChild(el('div', Calc.sumFormat(Calc.hisobQoldigi(h, malumot.yozuvlar, malumot.qarzlar)), 'yozuv-summa'));
      }
      k.appendChild(q);
    });
    bloklar.push(k);
    var qosh = tugma('+ Hisob qo\'shish', 'ikkinchi-tugma yozish-amal', function () { if (yozishMumkin()) hisobTuriOynasi(); });
    qosh.id = 'hisob-qoshish';
    bloklar.push(qosh);
    var soxta = tugma('Soxta/bo\'sh hisoblarni tozalash', 'matn-tugma', function () { soxtaHolat.royxat = null; soxtaHolat.xabar = ''; ochish(soxtaHisoblarEkrani, false); });
    soxta.id = 'soxta-hisoblar';
    bloklar.push(soxta);
    if (sanada) bloklar.push(el('p', 'Hozirgi yozuvlarga ko\'ra hisoblangan. O\'tgan yozuvni keyin tahrirlasangiz, natija ham o\'zgaradi.', 'xira sana-izoh'));
    return bloklar;
  }

  // Farq belgisi: kamaygan — qizil, oshgan — yashil, 0 — kichik kulrang "o'zgarmagan"
  function farqPill(farq, qosh) {
    if (!farq) return el('span', 'o\'zgarmagan', 'sana-ozgarmagan');
    return el('span', Calc.farqMatni(farq) + qosh, 'odam-pill ' + (farq < 0 ? 'qizil' : 'yashil') + ' sana-farq');
  }


  // ---- Soxta/bo'sh hisoblarni tozalash (eski xato import yaratgan "… <summa> UZS" hisoblar): hech narsa avtomatik o'chmaydi, har amal tasdiq bilan ----
  var soxtaHolat = { royxat: null, band: false, xabar: '' };
  function soxtaHisoblarEkrani() {
    var bloklar = [orqagaTugmasi(), el('h1', 'Soxta/bo\'sh hisoblarni tozalash')];
    bloklar.push(el('p', 'Nomi "… <summa> UZS" bilan tugaydigan va boshqa yozuvi yo\'q yoki faqat import yozuvlari bor hisoblar. Hech narsa avtomatik o\'chirilmaydi.', 'xira'));
    var k = karta(); k.id = 'soxta-royxat';
    if (soxtaHolat.xabar) bloklar.push(el('p', soxtaHolat.xabar, 'yozuv-nom'));
    if (soxtaHolat.royxat === null) {
      k.appendChild(el('p', 'Tekshirilmoqda…', 'xira'));
      Data.olish('sozlamalar', Data.IMPORT_KALITI).then(function (t) {
        var idlar = {}, stek = t ? (t.stek || (t.oxirgi ? [t.oxirgi] : [])) : [];
        stek.forEach(function (o) { (o.yozuvlar || []).forEach(function (id) { idlar[id] = true; }); (o.qarzlar || []).forEach(function (id) { idlar[id] = true; }); });
        soxtaHolat.royxat = ImportSof.soxtaHisoblar(malumot.hisoblar, malumot.yozuvlar, malumot.qarzlar, idlar);
        chizish(soxtaHisoblarEkrani(), true);
      });
    } else if (!soxtaHolat.royxat.length) {
      k.appendChild(el('p', 'Soxta yoki bo\'sh hisob topilmadi.', 'yozuv-nom'));
    } else {
      soxtaHolat.royxat.forEach(function (x, i) {
        var q = el('div', undefined, 'soxta-qator'); q.setAttribute('data-hisob', x.hisob.id);
        q.appendChild(el('div', x.hisob.nom, 'yozuv-nom'));
        q.appendChild(el('div', x.yozuv + ' ta yozuv, ' + x.qarz + ' ta qarz' + (x.yozuv + x.qarz ? ' (hammasi import yozuvlari)' : ' — bo\'sh') + ' · to\'g\'ri nom: «' + x.tozaNom + '»' + (x.nishon ? ' — shunday hisob bor' : ' — shunday hisob yo\'q'), 'yozuv-izoh'));
        var amal = null;
        if (!x.yozuv && !x.qarz) amal = { matn: 'O\'chirish', tasdiq: '«' + x.hisob.nom + '» hisobi o\'chirilsinmi? (Hisobda yozuv yo\'q.)', a: { id: x.hisob.id } };
        else if (x.nishon) amal = { matn: '«' + x.nishon.nom + '» hisobiga ko\'chirish va o\'chirish', tasdiq: x.yozuv + ' ta yozuv va ' + x.qarz + ' ta qarz «' + x.hisob.nom + '» dan «' + x.nishon.nom + '» ga ko\'chiriladi, so\'ng «' + x.hisob.nom + '» o\'chiriladi. Davom etilsinmi?', a: { id: x.hisob.id, kochir: x.nishon.id } };
        if (amal) {
          var b = tugma(amal.matn, 'ikkinchi-tugma', function () {
            if (!yozishMumkin() || !window.confirm(amal.tasdiq)) return;
            b.disabled = true;
            Data.hisobTozalash([amal.a]).then(yuklash).then(function () { soxtaHolat.royxat = null; soxtaHolat.xabar = 'Tozalandi: ' + x.hisob.nom; chizish(soxtaHisoblarEkrani(), true); })
              .catch(function (e) { b.disabled = false; qisqaXabar(xatoKodBilan('Tozalab bo\'lmadi: ' + (e && e.message ? e.message : e), 'HISOB_TOZALASH')); });
          });
          b.id = 'soxta-amal-' + i; q.appendChild(b);
        } else q.appendChild(el('div', 'Tozalangan nomdagi hisob yo\'q: avval shunday hisob yarating (yoki "Oxirgi yuklashni bekor qilish"dan foydalaning).', 'yozuv-izoh import-muammo'));
        k.appendChild(q);
      });
    }
    bloklar.push(k);
    return bloklar;
  }

  // "+ Hisob": pastdan "Hisob turini tanlang" oynasi; tur tanlansa shu turdagi yangi hisob formasi ochiladi
  function hisobTuriOynasi() {
    pastkiOyna('Hisob turini tanlang', function (oyna, yop) {
      HISOB_TURI.forEach(function (t) {
        var b = tugma(undefined, 'tanlov-qator', function () {
          yop(false);
          ochish(function () { return hisobShakli(null, t[0]); }, true);
        });
        b.setAttribute('data-tur', t[0]);
        b.setAttribute('aria-label', t[1] + '. ' + HISOB_TURI_IZOHI[t[0]]);
        var rasm = el('span', undefined, 'tanlov-belgi');
        rasm.appendChild(Belgilar.chiz(Calc.HISOB_BELGISI[t[0]], 24));
        b.appendChild(rasm);
        var matn = el('span', undefined, 'tanlov-matn');
        matn.appendChild(el('strong', t[1]));
        matn.appendChild(el('span', HISOB_TURI_IZOHI[t[0]], 'xira'));
        b.appendChild(matn);
        var q = svgBelgi('keyingi', 20);
        q.classList.add('tanlov-keyingi');
        b.appendChild(q);
        oyna.appendChild(b);
      });
    });
  }

  // Yangi hisob (tur tanlangan: yangiTur) yoki mavjudini tahrirlash: nom, hozirgi qoldiq, rang, belgi (+ kartada oxirgi 4 raqam); arxivlash
  function hisobShakli(h, yangiTur) {
    var tur = h ? h.tur : (HISOB_TURI.some(function (x) { return x[0] === yangiTur; }) ? yangiTur : 'karta');
    var holat = { rang: h ? Calc.hisobRangiOl(h) : Calc.HISOB_RANGLARI[tur], belgi: h ? Calc.hisobBelgisiOl(h) : Calc.HISOB_BELGISI[tur], belgiQoldaTanlandi: true };
    var bloklar = [orqagaTugmasi(), el('h1', h ? 'Hisobni tahrirlash' : 'Yangi hisob')];
    var forma = document.createElement('form');
    forma.noValidate = true;
    forma.className = 'karta';

    var turQator = el('div', undefined, 'maydon');
    var turBelgi = el('div', undefined, 'hisob-turi-qator');
    turBelgi.appendChild(el('span', 'Turi: ', 'xira'));
    turBelgi.appendChild(el('strong', hisobTuriNomi(tur)));
    turQator.appendChild(turBelgi);
    forma.appendChild(turQator);

    var nomMaydon = el('div', undefined, 'maydon');
    var nomBelgi = el('label', 'Nomi');
    nomBelgi.setAttribute('for', 'h-nom');
    var nom = document.createElement('input');
    nom.id = 'h-nom';
    nom.type = 'text';
    nom.autocomplete = 'off';
    nom.value = h ? h.nom : '';
    var nomXato = el('div', undefined, 'xato-matn');
    nomMaydon.appendChild(nomBelgi);
    nomMaydon.appendChild(nom);
    nomMaydon.appendChild(nomXato);
    forma.appendChild(nomMaydon);
    nom.addEventListener('input', function () { nomXato.textContent = ''; nom.classList.remove('xatoli'); });

    // Joriy qoldiq ko'rsatiladi va tahrirlanadi; yozuvlar o'zgarmaydi (farq boshlang'ich qoldiqqa qo'shiladi)
    var qoldiq = summaMaydoni('h-qoldiq', 'Hozirgi qoldiq (so\'m)', h ? Calc.raqamFormat(String(Calc.hisobQoldigi(h, malumot.yozuvlar, malumot.qarzlar))) : '');
    forma.appendChild(qoldiq.quti);
    if (h) forma.appendChild(el('p', 'Qoldiqni to\'g\'rilasangiz, yozuvlar va hisobotlar o\'zgarmaydi.', 'xira'));

    // Faqat kartada: ixtiyoriy OXIRGI 4 raqam. To'liq karta raqami, amal qilish muddati va CVV so'ralmaydi va saqlanmaydi.
    var oxirgi4 = null, oxirgi4Xato = null;
    if (tur === 'karta') {
      var oM = el('div', undefined, 'maydon');
      var oB = el('label', 'Kartaning oxirgi 4 raqami (ixtiyoriy)');
      oB.setAttribute('for', 'h-oxirgi4');
      oxirgi4 = document.createElement('input');
      oxirgi4.id = 'h-oxirgi4';
      oxirgi4.type = 'text';
      oxirgi4.inputMode = 'numeric';
      oxirgi4.autocomplete = 'off';
      oxirgi4.placeholder = '1234';
      oxirgi4.value = h && h.oxirgi4 ? h.oxirgi4 : '';
      oxirgi4Xato = el('div', undefined, 'xato-matn');
      oM.appendChild(oB);
      oM.appendChild(oxirgi4);
      oM.appendChild(oxirgi4Xato);
      oM.appendChild(el('p', 'Faqat oxirgi 4 raqam saqlanadi ("•••• 1234" ko\'rinishida). To\'liq karta raqami, amal qilish muddati va CVV so\'ralmaydi va saqlanmaydi.', 'xira oxirgi4-izoh'));
      forma.appendChild(oM);
      oxirgi4.addEventListener('input', function () { oxirgi4Xato.textContent = ''; oxirgi4.classList.remove('xatoli'); });
    }

    var oniz = el('div', undefined, 'kq-oniz');
    function onizlash() {
      oniz.textContent = '';
      oniz.appendChild(belgiDumi(holat.belgi, holat.rang, 38));
      oniz.appendChild(el('strong', nom.value.trim() || 'Hisob nomi', 'kq-oniz-nom'));
    }
    holat.rangOzgarganda = onizlash;
    holat.belgiOzgarganda = onizlash;
    nom.addEventListener('input', onizlash);
    forma.appendChild(oniz);
    forma.appendChild(rangTanlagich(holat));
    forma.appendChild(belgiTanlagich(holat, ['hisob'], 'Belgi'));
    onizlash();

    // Hisobda pul yetmasa (TZ 50): tanlov hisob saqlanganda saqlanadi, faqat shu qurilmada. Boshlang'ich: "Taqiqlash".
    var manfiyMaydon = el('div', undefined, 'maydon');
    manfiyMaydon.appendChild(el('span', 'Hisobda pul yetmasa', 'belgi'));
    var manfiy = manfiyTanlov(h ? manfiyRejimiOl(h.id) : 'taqiqlash');
    manfiyMaydon.appendChild(manfiy.quti);
    forma.appendChild(manfiyMaydon);

    var saqla = el('button', 'Saqlash', 'asosiy-tugma');
    saqla.type = 'submit';
    forma.appendChild(saqla);

    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = Calc.hisobNomTekshir(nom.value, faolHisoblar(), h ? h.id : undefined);
      var b = Calc.qoldiqTekshir(qoldiq.input.value, !!h);   // tahrirda manfiy mumkin, bo'sh qoldirib bo'lmaydi
      var o = oxirgi4 ? Calc.oxirgi4Tekshir(oxirgi4.value) : { oxirgi4: '' };
      if (n.xato) { nomXato.textContent = n.xato; nom.classList.add('xatoli'); }
      if (b.xato) { qoldiq.xato.textContent = b.xato; qoldiq.input.classList.add('xatoli'); }
      if (o.xato) { oxirgi4Xato.textContent = o.xato; oxirgi4.classList.add('xatoli'); }
      if (n.xato || b.xato || o.xato) { (n.xato ? nom : b.xato ? qoldiq.input : oxirgi4).focus(); return; }
      var yangi = h
        ? Object.assign({}, h, { nom: n.nom, rang: holat.rang, belgi: holat.belgi, oxirgi4: o.oxirgi4,
            boshlangich_qoldiq: Calc.yangiBoshlangichQoldiq(h, malumot.yozuvlar, b.summa, malumot.qarzlar) })
        : { id: Data.yangiId(), yaratilgan: new Date().toISOString(), nom: n.nom, tur: tur, belgi: holat.belgi, rang: holat.rang, oxirgi4: o.oxirgi4,
            boshlangich_qoldiq: b.summa, arxivlangan: false };
      saqla.disabled = true;
      hisobniSaqlash(yangi, h ? 'Hisob yangilandi' : 'Hisob qo\'shildi', function () { manfiyYoz(yangi.id, manfiy.qiymat()); });
    });
    bloklar.push(forma);

    if (h) {
      bloklar.push(tugma('Arxivlash', 'xavfli-tugma', function () {
        if (faolHisoblar().length < 2) {
          qisqaXabar('Oxirgi hisobni arxivlab bo\'lmaydi');
          return;
        }
        var qoldigi = Calc.hisobQoldigi(h, malumot.yozuvlar, malumot.qarzlar);
        var bogliq = Calc.hisobgaBogliqQarzlar(malumot.qarzlar, h.id);
        var matn = '"' + h.nom + '" hisobi ro\'yxatdan yashiriladi, eski yozuvlari saqlanadi.' +
          (qoldigi !== 0 ? '\n\nUnda ' + Calc.sumFormat(qoldigi) + ' bor. Arxivlansa, umumiy balansga kirmaydi.' : '') +
          (bogliq.length ? '\n\n⚠ Bu hisobga ' + bogliq.length + ' ta hali yopilmagan qarz bog\'langan (' +
            bogliq.slice(0, 3).map(function (z) { return z.shaxs; }).join(', ') + (bogliq.length > 3 ? ' va boshqalar' : '') +
            '). Ular saqlanadi va ro\'yxatda arxiv belgisi bilan ko\'rinadi.' : '') +
          '\n\nArxivlansinmi?';
        if (!window.confirm(matn)) return;
        hisobniSaqlash(Object.assign({}, h, { arxivlangan: true }), 'Hisob arxivlandi');
      }));
    }
    return bloklar;
  }

  function hisobniSaqlash(hisob, xabarMatni, keyin) {
    if (!yozishMumkin()) return;
    Data.saqlash('hisoblar', hisob).then(function () {
      var bor = malumot.hisoblar.some(function (x) { return x.id === hisob.id; });
      malumot.hisoblar = bor
        ? malumot.hisoblar.map(function (x) { return x.id === hisob.id ? hisob : x; })
        : malumot.hisoblar.concat([hisob]);
      if (keyin) keyin();
      qisqaXabar(xabarMatni);
      orqaga();
    }).catch(function (xato) {
      qisqaXabar('Saqlab bo\'lmadi: ' + xato);
    });
  }

  // ---- Kategoriyalar ----
  // Rang tanlagich (tayyor ranglar). holat.rang o'zgaradi. Natija: element
  function rangTanlagich(holat, belgi) {
    var rangMaydon = el('div', undefined, 'maydon');
    rangMaydon.appendChild(el('span', belgi || 'Rang', 'belgi'));
    var ranglar = el('div', undefined, 'ranglar');
    var royxat = RANGLAR.indexOf(holat.rang) === -1 ? [holat.rang].concat(RANGLAR) : RANGLAR;
    royxat.forEach(function (r, i) {
      var b = tugma(undefined, 'rang-tugma', function () {
        holat.rang = r;
        Array.prototype.forEach.call(ranglar.children, function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        if (holat.rangOzgarganda) holat.rangOzgarganda();
      });
      b.style.background = r;
      b.setAttribute('aria-label', 'Rang ' + (i + 1));
      b.setAttribute('aria-pressed', String(r === holat.rang));
      b.setAttribute('data-rang', r);
      ranglar.appendChild(b);
    });
    rangMaydon.appendChild(ranglar);
    return rangMaydon;
  }

  // Belgi tanlagich: tanlangan guruhlardagi hamma belgi (SVG), har biri 44 px, aria-label bilan. holat.belgi o'zgaradi.
  function belgiTanlagich(holat, guruhlar, belgi) {
    var quti = el('div', undefined, 'maydon');
    quti.appendChild(el('span', belgi || 'Belgi', 'belgi'));
    var tarmoq = el('div', undefined, 'belgi-tarmoq');
    tarmoq.setAttribute('role', 'listbox');
    Belgilar.royxat.filter(function (x) { return guruhlar.indexOf(x.guruh) !== -1; }).forEach(function (x) {
      var b = tugma(undefined, 'belgi-tanlov', function () {
        holat.belgi = x.kalit;
        holat.belgiQoldaTanlandi = true;
        Array.prototype.forEach.call(tarmoq.children, function (y) { y.setAttribute('aria-selected', 'false'); y.classList.remove('tanlangan'); });
        b.setAttribute('aria-selected', 'true');
        b.classList.add('tanlangan');
        if (holat.belgiOzgarganda) holat.belgiOzgarganda();
      });
      b.setAttribute('role', 'option');
      b.setAttribute('aria-label', x.nom);
      b.setAttribute('data-belgi', x.kalit);
      b.setAttribute('aria-selected', String(holat.belgi === x.kalit));
      if (holat.belgi === x.kalit) b.classList.add('tanlangan');
      b.appendChild(Belgilar.chiz(x.kalit, 22));
      tarmoq.appendChild(b);
    });
    quti.appendChild(tarmoq);
    holat.belgiTanlagich = tarmoq;
    return quti;
  }
  // ---- Kategoriya ikoni va rangi (0.31.0, TZ 22.2) ----
  // Rang tanlagich: 16 ta tayyor yarqin rang + "Boshqa rang" (rang tanlagich). holat.rang o'zgaradi; holat.rangOzgarganda() chaqiriladi.
  function kategoriyaRangTanlagich(holat) {
    var maydon = el('div', undefined, 'maydon');
    maydon.appendChild(el('span', 'Rangni tanlash', 'belgi'));
    var ranglar = el('div', undefined, 'ranglar kat-ranglar');
    function belgila() {
      var tayyor = false;
      Array.prototype.forEach.call(ranglar.querySelectorAll('.rang-tugma[data-rang]'), function (x) {
        var t = x.getAttribute('data-rang').toLowerCase() === String(holat.rang).toLowerCase();
        if (t) tayyor = true;
        x.setAttribute('aria-pressed', String(t));
      });
      boshqa.setAttribute('aria-pressed', String(!tayyor));
      boshqa.style.background = tayyor ? '' : holat.rang;
    }
    var boshqa = null;
    Ikonlar.RANGLAR.forEach(function (r, i) {
      var b = tugma(undefined, 'rang-tugma', function () { holat.rang = r; holat.rangQoldaTanlandi = true; belgila(); if (holat.rangOzgarganda) holat.rangOzgarganda(); });
      b.style.background = r;
      b.setAttribute('aria-label', 'Rang ' + (i + 1) + ', ' + r);
      b.setAttribute('data-rang', r);
      ranglar.appendChild(b);
    });
    boshqa = tugma('Boshqa', 'rang-tugma rang-boshqa', function () { qabul.click(); });
    boshqa.setAttribute('aria-label', 'Boshqa rang tanlash');
    boshqa.id = 'kat-rang-boshqa';
    var qabul = document.createElement('input');
    qabul.type = 'color'; qabul.className = 'rang-kiritish'; qabul.id = 'kat-rang-kiritish'; qabul.value = /^#[0-9a-f]{6}$/i.test(holat.rang) ? holat.rang : '#7b8498';
    qabul.setAttribute('aria-label', 'Rangni tanlagichdan tanlash'); qabul.tabIndex = -1;
    qabul.addEventListener('input', function () { holat.rang = qabul.value.toUpperCase(); holat.rangQoldaTanlandi = true; belgila(); if (holat.rangOzgarganda) holat.rangOzgarganda(); });
    ranglar.appendChild(boshqa);
    ranglar.appendChild(qabul);
    maydon.appendChild(ranglar);
    holat.rangYangila = belgila;
    belgila();
    return maydon;
  }

  // Ikon tanlagich: guruhlangan to'plam (Ikonlar.GURUHLAR), 4 ustun, ostida qisqa nom. Tanlangani hozirgi rangda to'ldiriladi.
  function kategoriyaIkonTanlagich(holat) {
    var maydon = el('div', undefined, 'maydon');
    maydon.appendChild(el('span', 'Ikonni tanlash', 'belgi'));
    var quti = el('div', undefined, 'ikon-tanlagich');
    quti.setAttribute('role', 'listbox');
    var tugmalar = [];
    function belgila() {
      tugmalar.forEach(function (x) {
        var t = x.getAttribute('data-belgi') === holat.belgi, katak = x.firstChild;
        x.setAttribute('aria-selected', String(t));
        x.classList.toggle('tanlangan', t);
        katak.style.background = t ? holat.rang : '';
        katak.style.color = t ? Ikonlar.ikonRangi(holat.rang) : '';
      });
    }
    Ikonlar.GURUHLAR.forEach(function (g) {
      quti.appendChild(el('h3', g.nom, 'ikon-guruh'));
      var tarmoq = el('div', undefined, 'ikon-tarmoq');
      g.ikonlar.forEach(function (x) {
        var b = tugma(undefined, 'ikon-tanlov', function () { holat.belgi = x[0]; holat.belgiQoldaTanlandi = true; belgila(); if (holat.belgiOzgarganda) holat.belgiOzgarganda(); });
        b.setAttribute('role', 'option');
        b.setAttribute('aria-label', g.nom + ': ' + x[1]);
        b.setAttribute('data-belgi', x[0]);
        var katak = el('span', undefined, 'ikon-katak');
        katak.appendChild(Belgilar.chiz(x[0], 23));
        b.appendChild(katak);
        b.appendChild(el('span', x[1], 'ikon-nom'));
        tugmalar.push(b);
        tarmoq.appendChild(b);
      });
      quti.appendChild(tarmoq);
    });
    maydon.appendChild(quti);
    holat.ikonYangila = belgila;
    belgila();
    return maydon;
  }
  // Nom bo'yicha boshlang'ich ikon va rang (qo'lda tanlanmagan bo'lsa)
  function avtoBelgila(holat, nom) {
    var b = Ikonlar.boshlangich(nom);
    if (!holat.belgiQoldaTanlandi) holat.belgi = b.belgi;
    if (!holat.rangQoldaTanlandi) holat.rang = b.rang;
    if (holat.ikonYangila) holat.ikonYangila();
    if (holat.rangYangila) holat.rangYangila();
  }

  function belginiBelgila(holat, kalit) {   // dastur tomonidan (nom bo'yicha taxmin) tanlash
    holat.belgi = kalit;
    if (!holat.belgiTanlagich) return;
    Array.prototype.forEach.call(holat.belgiTanlagich.children, function (y) {
      var t = y.getAttribute('data-belgi') === kalit;
      y.setAttribute('aria-selected', String(t));
      y.classList.toggle('tanlangan', t);
    });
  }

  function kategoriyalarEkrani() {
    var bloklar = [orqagaTugmasi(), el('h1', 'Kategoriyalar')];
    [['xarajat', 'Xarajat kategoriyalari'], ['daromad', 'Daromad kategoriyalari']].forEach(function (t) {
      var k = karta();
      k.appendChild(el('h2', t[1]));
      malumot.kategoriyalar.filter(function (x) { return x.tur === t[0] && !x.arxivlangan; }).forEach(function (x) {
        var q = tugma(undefined, 'yozuv', function () { ochish(function () { return kategoriyaShakli(x); }, true); });
        q.setAttribute('data-kategoriya', x.id);
        var nom = el('div', undefined, 'yozuv-nom');
        nom.appendChild(kategBadge(x));
        nom.appendChild(document.createTextNode(x.nom));
        q.appendChild(nom);
        k.appendChild(q);
      });
      bloklar.push(k);
    });
    var qosh = tugma('+ Kategoriya qo\'shish', 'ikkinchi-tugma yozish-amal', function () {
      if (!yozishMumkin()) return;
      kategoriyaQoshishOynasi('xarajat', function () { chizish(kategoriyalarEkrani(), true); });
    });
    qosh.id = 'kategoriya-qoshish-tugma';
    bloklar.push(qosh);
    return bloklar;
  }

  // Yangi kategoriya obyektini saqlaydi (xotira ham yangilanadi). Natija: Promise<kategoriya>
  function kategoriyaniQoshish(nom, tur, belgi, rang) {
    if (!yozishMumkin()) return Promise.reject(new Error(VM_YOZISH_XABARI));
    var kat = { id: Data.yangiId(), yaratilgan: new Date().toISOString(), nom: nom, tur: tur, rang: rang, belgi: belgi, arxivlangan: false };
    return Data.saqlash('kategoriyalar', kat).then(function () { malumot.kategoriyalar = malumot.kategoriyalar.concat([kat]); return kat; });
  }

  // "Kategoriya qo'shish" oynasi (pastdan): "Standart kategoriya" (tayyor ro'yxat) yoki "Maxsus kategoriya" (nom, rang, belgi).
  // qoshilgandan(kategoriya) — qo'shilgach chaqiriladi (oyna yopiladi)
  function kategoriyaQoshishOynasi(boshTur, qoshilgandan) {
    var holat = { rejim: 'standart', tur: boshTur === 'daromad' ? 'daromad' : 'xarajat', rang: Ikonlar.RANGLAR[0], belgi: 'tag', belgiQoldaTanlandi: false, rangQoldaTanlandi: false };
    pastkiOyna('Kategoriya qo\'shish', function (oyna, yop) {
      var tana = el('div', undefined, 'kq-tana');
      function tugatish(kat) { yop(false); qisqaXabar('Kategoriya qo\'shildi'); if (qoshilgandan) qoshilgandan(kat); }
      function chiz() {
        tana.textContent = '';
        var rej = el('div', undefined, 'tanlov kq-rejim');
        [['standart', 'Standart kategoriya'], ['maxsus', 'Maxsus kategoriya']].forEach(function (r) {
          var b = tugma(r[1], undefined, function () { holat.rejim = r[0]; chiz(); });
          b.setAttribute('aria-pressed', String(holat.rejim === r[0]));
          b.id = 'kq-' + r[0];
          rej.appendChild(b);
        });
        tana.appendChild(rej);
        var turQator = el('div', undefined, 'yorliqlar kq-tur');
        turQator.setAttribute('role', 'tablist');
        [['xarajat', 'Xarajat'], ['daromad', 'Daromadlar']].forEach(function (t) {
          var b = tugma(t[1], 'yorliq', function () { holat.tur = t[0]; chiz(); });
          b.setAttribute('role', 'tab');
          b.setAttribute('aria-selected', String(holat.tur === t[0]));
          b.setAttribute('data-turi', t[0]);
          turQator.appendChild(b);
        });
        tana.appendChild(turQator);
        if (holat.rejim === 'standart') standartRoyxati(); else maxsusForma();
      }
      function standartRoyxati() {
        var royxat = el('div', undefined, 'kq-royxat');
        Calc.standartHolati(Belgilar.standart, malumot.kategoriyalar, holat.tur).forEach(function (x) {
          var q = el('div', undefined, 'kq-qator' + (x.bor ? ' bor' : ''));
          q.setAttribute('data-nom', x.nom);
          q.appendChild(belgiKatak(x.belgi, x.rang, 36));
          q.appendChild(el('span', x.nom, 'kq-nom'));
          if (x.bor) {
            q.appendChild(el('span', 'Qo\'shilgan', 'kq-bor'));
          } else {
            var b = tugma(undefined, 'kq-plus', function () {
              b.disabled = true;
              kategoriyaniQoshish(x.nom, x.tur, x.belgi, x.rang).then(tugatish).catch(function (e) { b.disabled = false; qisqaXabar('Saqlab bo\'lmadi: ' + e); });
            });
            b.setAttribute('aria-label', x.nom + ' kategoriyasini qo\'shish');
            b.appendChild(svgBelgi('plus', 22));
            q.appendChild(b);
          }
          royxat.appendChild(q);
        });
        tana.appendChild(royxat);
      }
      function maxsusForma() {
        var forma = el('div', undefined, 'kq-maxsus');
        var nomM = el('div', undefined, 'maydon');
        var nomB = el('label', 'Nomi');
        nomB.setAttribute('for', 'kq-nom');
        var nom = document.createElement('input');
        nom.id = 'kq-nom';
        nom.type = 'text';
        nom.autocomplete = 'off';
        nom.value = holat.nom || '';
        nomM.appendChild(nomB);
        nomM.appendChild(nom);
        var xato = el('div', undefined, 'xato-matn');
        xato.id = 'kq-xato';
        nomM.appendChild(xato);
        forma.appendChild(nomM);
        holat.rangOzgarganda = onizlash;
        holat.belgiOzgarganda = onizlash;
        forma.appendChild(kategoriyaIkonTanlagich(holat));
        forma.appendChild(kategoriyaRangTanlagich(holat));
        var oniz = el('div', undefined, 'kq-oniz');
        forma.appendChild(oniz);
        var qosh = tugma('Qo\'shish', 'asosiy-tugma', function () {
          var n = tekshir();
          if (n.xato) return;
          qosh.disabled = true;
          kategoriyaniQoshish(n.nom, holat.tur, holat.belgi, holat.rang).then(tugatish).catch(function (e) { qosh.disabled = false; qisqaXabar('Saqlab bo\'lmadi: ' + e); });
        });
        qosh.id = 'kq-qosh';
        function tekshir() {
          return Calc.kategoriyaNomTekshir(nom.value, malumot.kategoriyalar.filter(function (x) { return x.tur === holat.tur && !x.arxivlangan; }));
        }
        function onizlash() {
          oniz.textContent = '';
          oniz.appendChild(belgiKatak(holat.belgi, holat.rang, 40));
          oniz.appendChild(el('strong', nom.value.trim() || 'Nomi', 'kq-oniz-nom'));
        }
        function yangila() {
          holat.nom = nom.value;
          avtoBelgila(holat, nom.value);   // nomga qarab ikon va rang (qo'lda tanlanmagan bo'lsa)
          var n = tekshir();
          xato.textContent = n.xato || '';
          qosh.disabled = !!n.xato;
          nom.classList.toggle('xatoli', !!n.xato && nom.value.trim() !== '');
          onizlash();
        }
        nom.addEventListener('input', yangila);
        forma.appendChild(qosh);
        tana.appendChild(forma);
        yangila();
      }
      oyna.appendChild(tana);
      chiz();
    }, 'kategoriya-oynasi');
  }

  // Mavjud kategoriyani tahrirlash: nom, rang, belgi; arxivlash
  function kategoriyaShakli(k) {
    var holat = { tur: k.tur, rang: k.rang, belgi: k.belgi || Calc.belgiTaxmin(k.nom, k.tur), belgiQoldaTanlandi: true, rangQoldaTanlandi: true };
    var bloklar = [orqagaTugmasi(), el('h1', 'Kategoriyani tahrirlash')];
    var forma = document.createElement('form');
    forma.noValidate = true;
    forma.className = 'karta';

    var t = el('div', undefined, 'maydon');
    t.appendChild(el('span', 'Turi: ' + (k.tur === 'daromad' ? 'daromad' : 'xarajat'), 'xira'));
    forma.appendChild(t);

    var nomMaydon = el('div', undefined, 'maydon');
    var nomBelgi = el('label', 'Nomi');
    nomBelgi.setAttribute('for', 'k-nom');
    var nom = document.createElement('input');
    nom.id = 'k-nom';
    nom.type = 'text';
    nom.autocomplete = 'off';
    nom.value = k.nom;
    var nomXato = el('div', undefined, 'xato-matn');
    nomMaydon.appendChild(nomBelgi);
    nomMaydon.appendChild(nom);
    nomMaydon.appendChild(nomXato);
    forma.appendChild(nomMaydon);
    nom.addEventListener('input', function () { nomXato.textContent = ''; nom.classList.remove('xatoli'); });

    forma.appendChild(kategoriyaIkonTanlagich(holat));
    forma.appendChild(kategoriyaRangTanlagich(holat));

    var saqla = el('button', 'Saqlash', 'asosiy-tugma');
    saqla.type = 'submit';
    forma.appendChild(saqla);

    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = Calc.kategoriyaNomTekshir(nom.value, malumot.kategoriyalar.filter(function (x) {
        return x.tur === holat.tur && !x.arxivlangan;
      }), k.id);
      if (n.xato) { nomXato.textContent = n.xato; nom.classList.add('xatoli'); nom.focus(); return; }
      saqla.disabled = true;
      kategoriyaniSaqlash({
        id: k.id, yaratilgan: k.yaratilgan, nom: n.nom, tur: holat.tur, rang: holat.rang, belgi: holat.belgi, arxivlangan: k.arxivlangan
      }, 'Kategoriya yangilandi');
    });
    bloklar.push(forma);

    bloklar.push(tugma('Arxivlash', 'xavfli-tugma', function () {
      var shuTurda = malumot.kategoriyalar.filter(function (x) { return x.tur === k.tur && !x.arxivlangan; });
      if (shuTurda.length < 2) {
        qisqaXabar('Bu turdagi oxirgi kategoriyani arxivlab bo\'lmaydi');
        return;
      }
      if (!window.confirm('"' + k.nom + '" kategoriyasi yangi yozuv shaklida ko\'rinmaydi, eski yozuvlari va hisobotlarda saqlanadi.\n\nArxivlansinmi?')) return;
      kategoriyaniSaqlash({ id: k.id, yaratilgan: k.yaratilgan, nom: k.nom, tur: k.tur, rang: k.rang, belgi: k.belgi, arxivlangan: true },
        'Kategoriya arxivlandi');
    }));

    // Boshqa kategoriyaga birlashtirish (41-band): yozuvlar va byudjet o'tadi, bu kategoriya o'chadi
    var birl = tugma(undefined, 'ikkinchi-tugma birlashtirish-tugma', function () { kategoriyaBirlashtirishOynasi(k); });
    birl.id = 'kategoriya-birlashtirish';
    birl.appendChild(Ikonlar.chiz('arrow-merge', 20));
    birl.appendChild(document.createTextNode(' Boshqa kategoriyaga birlashtirish'));
    bloklar.push(birl);
    return bloklar;
  }

  // 1-qadam: faqat shu turdagi, arxivlanmagan, o'zidan boshqa kategoriyalar ro'yxati. 2-qadam: tasdiq ("Natija kategoriya nomi" bilan). Qaytarib bo'lmaydi.
  function kategoriyaBirlashtirishOynasi(k) {
    var nomzodlar = malumot.kategoriyalar.filter(function (x) { return x.tur === k.tur && !x.arxivlangan && x.id !== k.id; });
    if (!nomzodlar.length) { qisqaXabar('Birlashtirish uchun shu turda boshqa kategoriya yo\'q'); return; }
    pastkiOyna('Qaysi kategoriyaga birlashtiramiz?', function (oyna, yop) {
      var royxat = el('div', undefined, 'birl-royxat');
      nomzodlar.forEach(function (n) {
        var b = tugma(undefined, 'tanlov-qator birl-qator', function () { yop(false); kategoriyaBirlashtirishTasdiq(k, n); });
        b.setAttribute('data-kategoriya', n.id);
        b.appendChild(kategBadge(n, 40));
        b.appendChild(el('span', n.nom, 'birl-nom'));
        royxat.appendChild(b);
      });
      oyna.appendChild(royxat);
    });
  }
  function kategoriyaBirlashtirishTasdiq(k, nishon) {
    if (!yozishMumkin()) return;
    var soni = malumot.yozuvlar.filter(function (y) { return y.kategoriya_id === k.id; }).length;
    pastkiOyna('Birlashtirishni tasdiqlang', function (oyna, yop) {
      oyna.appendChild(el('p', soni + ' ta yozuv "' + nishon.nom + '" ga o\'tadi, "' + k.nom + '" kategoriyasi o\'chiriladi.', 'birl-matn'));
      oyna.appendChild(el('p', 'Bu amalni qaytarib bo\'lmaydi.', 'birl-ogoh'));
      var maydon = el('div', undefined, 'maydon');
      var belgi = el('label', 'Natija kategoriya nomi');
      belgi.setAttribute('for', 'birl-nom');
      var nom = document.createElement('input');
      nom.id = 'birl-nom'; nom.type = 'text'; nom.autocomplete = 'off'; nom.value = nishon.nom;
      var xato = el('div', undefined, 'xato-matn');
      nom.addEventListener('input', function () { xato.textContent = ''; nom.classList.remove('xatoli'); });
      maydon.appendChild(belgi); maydon.appendChild(nom); maydon.appendChild(xato);
      oyna.appendChild(maydon);
      oyna.appendChild(el('p', 'Ikon va rang "' + nishon.nom + '" nikida qoladi.', 'xira'));
      var ok = tugma('Birlashtirish', 'qizil-tugma birl-ok', function () {
        var n = Calc.kategoriyaNomTekshir(nom.value, malumot.kategoriyalar.filter(function (x) { return x.tur === k.tur && !x.arxivlangan && x.id !== k.id && x.id !== nishon.id; }));
        if (n.xato) { xato.textContent = n.xato; nom.classList.add('xatoli'); nom.focus(); return; }
        ok.disabled = true;
        Data.kategoriyalarniBirlashtirish(k.id, nishon.id, n.nom).then(yuklash).then(function () {
          yop(false);
          qisqaXabar('Kategoriyalar birlashtirildi');
          orqaga();
        }).catch(function (e) { ok.disabled = false; xato.textContent = 'Birlashtirib bo\'lmadi: ' + (e && e.message ? e.message : e); });
      });
      ok.id = 'birl-tasdiq';
      oyna.appendChild(ok);
      var bekor = tugma('Bekor qilish', 'ikkinchi-tugma', function () { yop(); });
      oyna.appendChild(bekor);
    });
  }

  function kategoriyaniSaqlash(kat, xabarMatni) {
    if (!yozishMumkin()) return;
    Data.saqlash('kategoriyalar', kat).then(function () {
      var bor = malumot.kategoriyalar.some(function (x) { return x.id === kat.id; });
      malumot.kategoriyalar = bor
        ? malumot.kategoriyalar.map(function (x) { return x.id === kat.id ? kat : x; })
        : malumot.kategoriyalar.concat([kat]);
      qisqaXabar(xabarMatni);
      orqaga();
    }).catch(function (xato) {
      qisqaXabar('Saqlab bo\'lmadi: ' + xato);
    });
  }

  // ---- Barcha yozuvlar: filtr va qidiruv ----
  function tanlov(id, belgiMatn, variantlar, qiymat, ozgarganda) {
    var quti = el('div', undefined, 'maydon');
    var belgi = el('label', belgiMatn);
    belgi.setAttribute('for', id);
    var s = document.createElement('select');
    s.id = id;
    variantlar.forEach(function (v) {
      var o = el('option', v[1]);
      o.value = v[0];
      s.appendChild(o);
    });
    s.value = qiymat;
    s.addEventListener('change', function () { ozgarganda(s.value); });
    quti.appendChild(belgi);
    quti.appendChild(s);
    return { quti: quti, select: s };
  }

  function sanaTanlovi(id, belgiMatn, qiymat, ozgarganda) {
    var quti = el('div', undefined, 'maydon');
    var belgi = el('label', belgiMatn);
    belgi.setAttribute('for', id);
    var i = document.createElement('input');
    i.id = id;
    i.type = 'date';
    i.value = qiymat;
    i.addEventListener('change', function () { ozgarganda(i.value); });
    quti.appendChild(belgi);
    quti.appendChild(i);
    return quti;
  }

  var tarixFiltr = bosFiltr();   // Tarix bo'limining filtri va qidiruvi (ilova ochiq turguncha eslab qolinadi)
  var tarixOy = bugunSana().slice(0, 7);

  // Tarixdagi qarz amali qatori: qarz yoki to'lov. Hisobga ta'sir qiladi, lekin xarajat/daromadga kirmaydi ("Qarz" belgisi)
  function qarzSatri(x) {
    var berdim = x.yonalish === 'berdim', kirim = x.turi === 'qarz' ? !berdim : berdim;   // pul hisobga kirdimi
    var q = tugma(undefined, 'yozuv yozuv-kv qarz-satr', function () { ochish(function () { return qarzEkrani(x.qarz_id); }, false); });
    q.setAttribute('data-turi', x.turi);
    var chap = el('div', undefined, 'yozuv-chap');
    q.appendChild(belgiKatak('moneybag', Ikonlar.KULRANG, 40));
    var nom = el('div', undefined, 'yozuv-nom');
    nom.appendChild(document.createTextNode((x.turi === 'qarz' ? (berdim ? 'Qarz berdim' : 'Qarz oldim') : (berdim ? 'Qaytarildi' : 'Qaytardim')) + ' · ' + x.shaxs));
    nom.appendChild(el('span', 'Qarz', 'qarz-belgi-tarix'));
    chap.appendChild(nom);
    chap.appendChild(el('div', x.vaqt + ' · ' + hisobNomi(x.hisob_id) + (x.izoh ? ' · ' + Calc.izohQisqasi(x.izoh).qisqa : ''), 'yozuv-izoh'));
    q.appendChild(chap);
    q.appendChild(el('div', (kirim ? '+' : '−') + Calc.sumFormat(x.summa), 'yozuv-summa ' + (kirim ? 'plus' : 'minus')));
    return q;
  }

  // Tarixdagi umumiy to'lov qatori (63-band): binafsha dumaloq belgi (stack), "Umumiy to'lov · <kishi>", ostida "7 ta qarz · <hisob> · 14:30",
  // o'ngda jami summa (bir marta) va ">" belgisi. Bosilsa guruh oynasi ochiladi.
  function umumiySatri(x) {
    var q = tugma(undefined, 'yozuv yozuv-kv qarz-satr umumiy-satr', function () { ochish(function () { return umumiyGuruhEkrani(x.kalit); }, false); });
    q.setAttribute('data-turi', 'umumiy');
    q.setAttribute('data-soni', String(x.soni));
    var b = el('span', undefined, 'umumiy-belgi');
    b.appendChild(Ikonlar.chiz('stack', 22));
    q.appendChild(b);
    var chap = el('div', undefined, 'yozuv-chap');
    var nom = el('div', undefined, 'yozuv-nom');
    nom.appendChild(document.createTextNode('Umumiy to\'lov · ' + x.shaxs));
    chap.appendChild(nom);
    chap.appendChild(el('div', x.soni + ' ta qarz · ' + hisobNomi(x.hisob_id) + ' · ' + x.vaqt, 'yozuv-izoh'));
    q.appendChild(chap);
    var ong = el('div', undefined, 'umumiy-satr-ong');
    ong.appendChild(el('div', '−' + Calc.sumFormat(x.summa), 'yozuv-summa minus'));
    ong.appendChild(Ikonlar.chiz('chevron-right', 18));
    q.appendChild(ong);
    q.setAttribute('aria-label', 'Umumiy to\'lov, ' + x.shaxs + ', ' + x.soni + ' ta qarz, ' + Calc.sumFormat(x.summa) + '. Ochish');
    return q;
  }
  // Umumiy to'lov oynasi (63-band): binafsha karta (nom, jami, sana · vaqt · hisob), bo'laklar ("Olingan 2-okt · yopildi/qisman", 3 tadan ko'pi
  // "+ yana N ta" ostida) va "Sana va vaqtni o'zgartirish". Guruh topilmasa (bo'lagi bekor qilingan va h.k.) oldingi ekranga qaytadi.
  function umumiyGuruhEkrani(kalit) {
    var g = Calc.umumiyTolovGuruhi(malumot.qarzlar, kalit);
    if (!g) { stek.pop(); return stek.length ? stek[stek.length - 1].yasash() : bolimlar[joriy](malumot); }
    var bugun = bugunSana(), bloklar = [orqagaTugmasi(), el('h1', 'Umumiy to\'lov')];
    var k = el('section', undefined, 'umumiy-karta umumiy-guruh-karta');
    k.appendChild(el('div', g.shaxs, 'umumiy-sarlavha'));
    k.appendChild(sigRaqam(Calc.sumFormat(g.summa), g.summa, false, 'umumiy-guruh-summa'));
    k.appendChild(el('div', Calc.sanaKorsat(g.sana) + ' · ' + g.vaqt + ' · ' + hisobNomi(g.hisob_id), 'umumiy-izoh umumiy-guruh-sana'));
    bloklar.push(k);
    var ro = karta();
    ro.classList.add('umumiy-bolaklar');
    var bolaklar = Calc.umumiyGuruhBolaklari(g);
    ro.appendChild(el('h2', 'Bo\'laklar (' + bolaklar.length + ' ta)'));
    function qator(b) {
      var r = el('div', undefined, 'umumiy-bolak ' + b.holat);
      r.setAttribute('data-id', b.qarz.id);
      r.appendChild(el('span', 'Olingan ' + Calc.muddatTugmaNomi(b.qarz.sana, bugun) + ' · ' + b.holat, 'umumiy-bolak-matn'));
      r.appendChild(el('span', raqam(b.tolov.summa), 'umumiy-bolak-summa'));
      return r;
    }
    bolaklar.slice(0, 3).forEach(function (b) { ro.appendChild(qator(b)); });
    if (bolaklar.length > 3) {
      var yashirin = el('div', undefined, 'umumiy-bolak-qolgan');
      yashirin.hidden = true;
      bolaklar.slice(3).forEach(function (b) { yashirin.appendChild(qator(b)); });
      var yana = tugma('+ yana ' + (bolaklar.length - 3) + ' ta', 'matn-tugma umumiy-yana', function () { yashirin.hidden = false; yana.remove(); });
      ro.appendChild(yana);
      ro.appendChild(yashirin);
    }
    bloklar.push(ro);
    var xatoEl = el('div', undefined, 'xato-matn umumiy-guruh-xato');
    xatoEl.setAttribute('role', 'alert');
    var t = tugma('Sana va vaqtni o\'zgartirish', 'ikkinchi-tugma umumiy-sana-tugma', function () {
      xatoEl.textContent = '';
      if (!yozishMumkin()) return;
      Glidirak.ochish({ sana: g.sana, vaqt: g.vaqt, tasdiq: function (sana, vaqt) { umumiyGuruhSanasiniSaqla(kalit, sana, vaqt, xatoEl); } });
    });
    t.id = 'umumiy-sana-ozgartir';
    bloklar.push(t);
    bloklar.push(xatoEl);
    return bloklar;
  }
  // Guruhning BARCHA bo'laklari sana va vaqtini birga o'zgartiradi (Calc.umumiyGuruhSanasiniOzgartir), bitta tranzaksiyada (Data.qarzlarniSaqlash:
  // to'lovlarni birlashtirish, updated_at, sinxron navbati). Summa va hisobga tegilmaydi. Ekran yangi kalit bilan qayta chiziladi.
  function umumiyGuruhSanasiniSaqla(kalit, sana, vaqt, xatoEl) {
    if (!yozishMumkin()) return;
    var r = Calc.umumiyGuruhSanasiniOzgartir(malumot.qarzlar, kalit, sana, vaqt, Calc.hozir());
    if (r.xato) { xatoEl.textContent = r.xato; return; }
    if (r.kalit === kalit) return;   // o'zgarish yo'q
    Data.qarzlarniSaqlash(r.qarzlar).then(function (saqlangan) {
      var idlar = {};
      saqlangan.forEach(function (q) { idlar[q.id] = Calc.jonliQarz(q); });
      malumot.qarzlar = malumot.qarzlar.map(function (q) { return idlar[q.id] || q; });
      var top = stek[stek.length - 1];
      if (top) top.yasash = function () { return umumiyGuruhEkrani(r.kalit); };
      chizish(umumiyGuruhEkrani(r.kalit), true);
      qisqaXabar('Sana va vaqt o\'zgartirildi (' + saqlangan.length + ' ta bo\'lak)');
    }).catch(function (x) { xatoEl.textContent = 'Saqlab bo\'lmadi: ' + x; });
  }

  // Kunlar bo'yicha guruh: har kun jami (xarajat, daromad) faqat yozuvlardan
  function tarixRoyxati(guruhlar) {
    var quti = document.createElement('div'), hozirgi = Calc.hozir();
    guruhlar.forEach(function (g) {
      var kun = karta();
      kun.classList.add('kun');
      quti.appendChild(kunSarlavhasi(g, g.elementlar.length));
      kunQatorlari(kun, g.elementlar, function (e) { return e.turi === 'yozuv' ? e.yozuv : null; }, function (e) { return e.turi === 'yozuv' ? yozuvQatori(e.yozuv, hozirgi) : e.turi === 'umumiy' ? umumiySatri(e.satr) : qarzSatri(e.satr); }, function (e) { return e.turi === 'qarz' ? e.satr.qarz_id : null; });
      quti.appendChild(kun);
    });
    return quti;
  }

  // tarix=true: "Tarix" bo'limi (oy yorliqlari, oylik jami, qidiruv/F belgilari, qarz amallari ham); aks holda diagramma
  // bo'lagi bosilganda ochiladigan filtrlangan ro'yxat ("Barcha yozuvlar", ichki ekran)
  function yozuvlarEkrani(tarix) {
    var F = tarix ? tarixFiltr : filtr;
    var bloklar = tarix ? [] : [orqagaTugmasi(), el('h1', 'Barcha yozuvlar')];
    var chegara = YOZUVLAR_SAHIFASI;
    var bugun = bugunSana(), qSatrlar = tarix ? Calc.qarzSatrlari(malumot.qarzlar) : [];
    var oylar = tarix ? Calc.tarixOylari(malumot.yozuvlar.map(function (y) { return y.sana; }).concat(qSatrlar.map(function (x) { return x.sana; })), bugun) : [];
    if (tarix && oylar.indexOf(tarixOy) === -1) tarixOy = bugun.slice(0, 7);

    var qidiruvQuti = el('div', undefined, 'maydon');
    var tafsilot = document.createElement('details');
    if (tarix) {
      var qT = belgiTugmasi('qidiruv', 'Qidirish', function () { qidiruvQuti.hidden = !qidiruvQuti.hidden; qT.setAttribute('aria-expanded', String(!qidiruvQuti.hidden)); if (!qidiruvQuti.hidden) qidiruv.focus(); }, 'qidiruv-tugma');
      var fT = belgiTugmasi('filtr', 'Filtr', function () { tafsilot.hidden = !tafsilot.hidden; fT.setAttribute('aria-expanded', String(!tafsilot.hidden)); if (!tafsilot.hidden) tafsilot.open = true; }, 'filtr-tugma');
      // oy yorliqlari (yon tomonga suriladi, oxirgisi joriy oy)
      var yorliqlar = el('div', undefined, 'oy-yorliqlar');
      yorliqlar.setAttribute('role', 'tablist');
      yorliqlar.setAttribute('aria-label', 'Oylar');
      oylar.forEach(function (k) {
        var yil = k.slice(0, 4), oyNom = OY_QISQA[parseInt(k.slice(5, 7), 10) - 1];
        var t = tugma(oyNom + (yil !== bugun.slice(0, 4) ? ' ' + yil : ''), 'oy-yorliq', function () { tarixOy = k; chizish(yozuvlarEkrani(true), true); });
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(k === tarixOy));
        t.setAttribute('data-oy', k);
        yorliqlar.appendChild(t);
      });
      bloklar.push(stickyBosh('Tarix', [qT, fT], yorliqlar));   // menyu tugmasi, sarlavha, qidiruv, filtr va oylar qatori — bitta sticky blok
      setTimeout(function () { var t = yorliqlar.querySelector('[aria-selected=true]'); if (t) yorliqlar.scrollLeft = Math.max(0, t.offsetLeft - yorliqlar.clientWidth / 2 + t.offsetWidth / 2); }, 0);
      // oylik jami: Asosiy sahifadagi "Naqd pul oqimi" bilan AYNAN bir xil (TZ 27): yozuvlar + qarz amallari ("Olingan qarz" daromad, "Berilgan qarz" xarajat); o'tkazma kirmaydi
      var oj = Calc.oyJami(hisobotYozuvlari(), tarixOy), jk = karta();
      jk.classList.add('tarix-jami');
      // 0.30.0: tepada "Oy balansi" va oy nomi (pill), ostida katta raqam, undan keyin Xarajat va Daromad yonma-yon
      var tBosh = el('div', undefined, 'tj-bosh');
      tBosh.appendChild(el('span', 'Oy balansi', 'tj-sarlavha'));
      tBosh.appendChild(el('span', OY_NOMLARI_UI[parseInt(tarixOy.slice(5, 7), 10) - 1] + (tarixOy.slice(0, 4) !== bugun.slice(0, 4) ? ' ' + tarixOy.slice(0, 4) : ''), 'oy-pill tj-oy'));
      jk.appendChild(tBosh);
      var tKatta = sigRaqam((oj.qoldiq > 0 ? '+' : '') + Calc.sumFormat(oj.qoldiq), oj.qoldiq, true, 'tj-katta tj-balans ' + (oj.qoldiq < 0 ? 'minus' : ''));
      jk.appendChild(tKatta);
      var tJuft = el('div', undefined, 'tj-juft');
      [['Xarajat', Calc.sumFormat(oj.xarajat), oj.xarajat, 'minus', 'tj-xarajat'], ['Daromad', Calc.sumFormat(oj.daromad), oj.daromad, 'plus', 'tj-daromad']].forEach(function (x) {
        var c = el('div', undefined, 'tj-katak ' + x[4]);
        c.appendChild(el('div', x[0], 'xira'));
        c.appendChild(sigRaqam(x[1], x[2], false, 'tj-raqam ' + x[3]));
        tJuft.appendChild(c);
      });
      jk.appendChild(tJuft);
      bloklar.push(jk);
    }
    var qidiruv = document.createElement('input');
    qidiruv.type = 'search';
    qidiruv.id = 'q-izoh';
    qidiruv.placeholder = 'Izoh bo\'yicha qidirish';
    qidiruv.setAttribute('aria-label', 'Izoh bo\'yicha qidirish');
    qidiruv.autocomplete = 'off';
    qidiruv.value = F.qidiruv;
    qidiruvQuti.appendChild(qidiruv);
    if (tarix) qidiruvQuti.hidden = !F.qidiruv;
    bloklar.push(qidiruvQuti);

    tafsilot.className = 'karta filtr-quti';
    tafsilot.open = Calc.filtrFaolmi(F);
    if (tarix) tafsilot.hidden = !Calc.filtrFaolmi(F);
    tafsilot.appendChild(el('summary', 'Filtr'));

    var natija = el('div');
    var son = el('p', undefined, 'xira');
    var sanaXabar = el('div', undefined, 'xato-matn');
    var kategoriyaTanlovi = null;
    var guruhIzohi = el('p', undefined, 'xira guruh-izohi');
    guruhIzohi.setAttribute('data-guruh', '1');

    var GURUH = '__guruh';   // "Boshqalar" doirasidan kelgan bir nechta kategoriya
    function kategoriyaVariantlari() {
      var v = [['', 'Barchasi']];
      if (F.kategoriyalar.length) v.push([GURUH, 'Boshqalar (' + F.kategoriyalar.length + ' ta kategoriya)']);
      malumot.kategoriyalar.filter(function (k) { return !F.tur || k.tur === F.tur; }).forEach(function (k) {
        v.push([k.id, k.nom + (F.tur ? '' : ' · ' + (k.tur === 'daromad' ? 'daromad' : 'xarajat')) + (k.arxivlangan ? ' (arxiv)' : '')]);
      });
      return v;
    }
    function kategoriyaniYangila() {
      var s = kategoriyaTanlovi.select;
      s.textContent = '';
      kategoriyaVariantlari().forEach(function (v) { var o = el('option', v[1]); o.value = v[0]; s.appendChild(o); });
      s.value = F.kategoriyalar.length ? GURUH : F.kategoriya;
      s.disabled = F.tur === 'otkazma';
      guruhIzohi.hidden = !F.kategoriyalar.length;
      guruhIzohi.textContent = F.kategoriyalar.map(function (id) { var k = kategoriyaOl(id); return k ? k.nom : 'Kategoriyasiz'; }).join(', ');
    }

    var turT = tanlov('q-tur', 'Tur', [['', 'Barchasi'], ['xarajat', 'Xarajat'], ['daromad', 'Daromad'], ['otkazma', 'O\'tkazma']],
      F.tur, function (v) {
        F.tur = v;
        var k = kategoriyaOl(F.kategoriya);
        if (v === 'otkazma' || (k && v && k.tur !== v)) F.kategoriya = '';
        if (v && v !== 'xarajat') F.kategoriyalar = [];   // "Boshqalar" guruhi faqat xarajat kategoriyalaridan iborat
        kategoriyaniYangila();
        chiz();
      });
    var hisobT = tanlov('q-hisob', 'Hisob',
      [['', 'Barchasi']].concat(malumot.hisoblar.map(function (h) { return [h.id, h.nom + (h.arxivlangan ? ' (arxiv)' : '')]; })),
      F.hisob, function (v) { F.hisob = v; chiz(); });
    kategoriyaTanlovi = tanlov('q-kategoriya', 'Kategoriya', kategoriyaVariantlari(), F.kategoriyalar.length ? GURUH : F.kategoriya,
      function (v) {
        if (v === GURUH) return;
        F.kategoriyalar = [];   // bitta kategoriya tanlansa, "Boshqalar" guruhi o'chadi
        F.kategoriya = v;
        kategoriyaniYangila();
        chiz();
      });
    kategoriyaTanlovi.quti.appendChild(guruhIzohi);
    kategoriyaniYangila();
    tafsilot.appendChild(turT.quti);
    tafsilot.appendChild(hisobT.quti);
    tafsilot.appendChild(kategoriyaTanlovi.quti);
    if (!tarix) tafsilot.appendChild(sanaTanlovi('q-dan', 'Sanadan', F.dan, function (v) { F.dan = v; chiz(); }));
    if (!tarix) tafsilot.appendChild(sanaTanlovi('q-gacha', 'Sanagacha', F.gacha, function (v) { F.gacha = v; chiz(); }));
    tafsilot.appendChild(sanaXabar);
    tafsilot.appendChild(tugma('Filtrni tozalash', 'ikkinchi-tugma', function () {
      Object.assign(F, bosFiltr());
      chizish(yozuvlarEkrani(tarix));
    }));
    bloklar.push(tafsilot);
    bloklar.push(son);
    bloklar.push(natija);

    function chiz() {
      F.qidiruv = qidiruv.value;
      sanaXabar.textContent = F.dan && F.gacha && F.dan > F.gacha
        ? 'Boshlanish sanasi tugash sanasidan keyin bo\'lishi mumkin emas' : '';
      var r = Calc.yozuvlarniSuz(tarix ? malumot.yozuvlar.filter(function (y) { return y.sana.slice(0, 7) === tarixOy; }) : malumot.yozuvlar, F);
      natija.textContent = '';
      if (tarix) {
        var qs = Calc.qarzSatrlariniGuruhla(Calc.qarzSatrlariniSuz(qSatrlar, F, tarixOy)), jamiSon = r.length + qs.length;   // 63-band: umumiy to'lov — bitta qator
        son.textContent = jamiSon + ' ta yozuv topildi';
        if (!jamiSon) {
          var bosT = karta();
          bosT.appendChild(el('p', Calc.filtrFaolmi(F) || F.qidiruv ? 'Shartlarga mos yozuv topilmadi.' : 'Bu oyda yozuvlar yo\'q.', 'xira'));
          natija.appendChild(bosT);
          return;
        }
        var gl = Calc.tarixGuruhlari(r, qs), kor = [], n = 0;
        for (var gi = 0; gi < gl.length && n < chegara; gi++) { kor.push(gl[gi]); n += gl[gi].elementlar.length; }
        natija.appendChild(tarixRoyxati(kor));
        if (n < jamiSon) {
          natija.appendChild(tugma('Yana ko\'rsatish (' + (jamiSon - n) + ' ta qoldi)', 'ikkinchi-tugma', function () { chegara += YOZUVLAR_SAHIFASI; chiz(); }));
        }
        return;
      }
      son.textContent = r.length + ' ta yozuv topildi';
      if (r.length === 0) {
        var bos = karta();
        bos.appendChild(el('p', malumot.yozuvlar.length ? 'Shartlarga mos yozuv topilmadi.' : 'Hozircha yozuvlar yo\'q.', 'xira'));
        natija.appendChild(bos);
        return;
      }
      // butun kunlar bilan kesamiz, shunda kun sarlavhasidagi jami xarajat to'liq bo'ladi
      var guruhlar = Calc.kunlarBoyicha(r), korsatiladi = [], sana = 0;
      for (var i = 0; i < guruhlar.length && sana < chegara; i++) {
        korsatiladi.push(guruhlar[i]);
        sana += guruhlar[i].yozuvlar.length;
      }
      natija.appendChild(yozuvlarRoyxati(korsatiladi));
      if (sana < r.length) {
        natija.appendChild(tugma('Yana ko\'rsatish (' + (r.length - sana) + ' ta qoldi)', 'ikkinchi-tugma', function () {
          chegara += YOZUVLAR_SAHIFASI;
          chiz();
        }));
      }
    }

    var kechikish = null;
    qidiruv.addEventListener('input', function () {
      clearTimeout(kechikish);
      kechikish = setTimeout(chiz, 200);
    });
    chiz();
    return bloklar;
  }

  // ---- Vaqt mashinasi (TZ-sinxronlash.md 66-band): butun ilova tanlangan o'tgan paytdagi holatda, faqat ko'rish ----
  // Holat faqat xotirada (vaqtM). Filtr — Calc.vaqtMashinasi (yuklash() da), "bugun" — bugunSana(). Hech narsa saqlanmaydi va o'chirilmaydi.
  var VM_YOZISH_XABARI = 'Vaqt mashinasida yozib bo\'lmaydi';
  // Yozish amallari (qo'shish, tahrirlash, o'chirish, import, qaytarish) boshida: rejim yoqilgan bo'lsa qisqa xabar va false
  function yozishMumkin() {
    if (!vaqtM) return true;
    qisqaXabar(VM_YOZISH_XABARI);
    return false;
  }
  function vmMatni() { return Calc.vaqtMashinasiMatni(vaqtM, Calc.bugun()); }
  // Rejimni yoqadi (c = { sana, vaqt }) yoki o'chiradi (null): ma'lumot bazadan qayta o'qilib filtrlanadi, oy tanlovlari tanlangan (yoki bugungi) oyga o'tadi
  // Filtr bitta joyda: chegara (berilmasa — vaqtM) bo'yicha xom ma'lumotning ko'rinishi
  function vmFiltr(chegara) { return Calc.vaqtMashinasi(xom, chegara === undefined ? vaqtM : chegara); }
  function vmFiltrla() { var k = vmFiltr(); malumot.qarzlar = k.qarzlar; malumot.yozuvlar = k.yozuvlar; }
  function vaqtMashinasiniQoy(c) {
    vmToxtat();
    vaqtM = c ? { sana: c.sana, vaqt: c.vaqt } : null;
    vmYurish = c ? { boshi: { sana: c.sana, vaqt: c.vaqt }, k: 0, taymer: null, yonish: {}, yonishVaqti: 0 } : null;
    document.body.classList.toggle('vaqt-mashinasi', !!vaqtM);
    var plus = document.querySelector('.nav-qoshish');
    if (plus) { if (vaqtM) plus.setAttribute('aria-disabled', 'true'); else plus.removeAttribute('aria-disabled'); }
    var oy = bugunSana().slice(0, 7);
    tarixOy = oy; asosiyOy = oy; hisobSana = null;
    hisobotHolat.sana = null;
    if (hisobotHolat.tur === 'davr') { hisobotHolat.tur = 'oy'; hisobotHolat.dan = null; hisobotHolat.gacha = null; }
    Stat.boshlash(bugunSana());
    return yuklash().then(function () {
      if (typeof Gap !== 'undefined' && Gap.yangila) Gap.yangila();
      yangilash();
    });
  }
  // Tanlash oynasi: yonma-yon Sana va Soat, "Bekor qilish" va "Ko'rish". Kelajak vaqt tanlanmaydi (TZ: yozuv vaqti qoidasi)
  function vaqtMashinasiOynasi() {
    var h = Calc.hozir(), boshi = vaqtM || h;
    pastkiOyna('Vaqt mashinasi', function (oyna, yop) {
      oyna.appendChild(el('p', 'Ilova shu paytdagi holatda ko\'rinadi. Keyingi yozuvlar vaqtincha yashiriladi.', 'xira vm-izoh'));
      var qator = el('div', undefined, 'vm-maydonlar');
      function maydon(id, nom, tur, qiymat) {
        var q = el('div', undefined, 'maydon');
        var l = el('label', nom); l.setAttribute('for', id);
        var i = document.createElement('input');
        i.id = id; i.type = tur; i.value = qiymat; i.required = true;
        q.appendChild(l); q.appendChild(i);
        qator.appendChild(q);
        return i;
      }
      var sana = maydon('vm-sana', 'Sana', 'date', boshi.sana);
      sana.max = h.sana;
      var soat = maydon('vm-soat', 'Soat', 'time', boshi.vaqt);
      oyna.appendChild(qator);
      var xato = el('div', undefined, 'xato-matn vm-xato');
      xato.id = 'vm-xato';
      xato.setAttribute('role', 'alert');
      oyna.appendChild(xato);
      function tekshir() {
        var r = Calc.vaqtMashinasiTekshir(sana.value, soat.value, Calc.hozir());   // hozirgi vaqt har safar yangidan
        xato.textContent = r.xato || '';
        sana.setAttribute('aria-invalid', String(!!r.xato)); soat.setAttribute('aria-invalid', String(!!r.xato));
        return !r.xato;
      }
      sana.addEventListener('input', tekshir); soat.addEventListener('input', tekshir);
      var tugmalar = el('div', undefined, 'tasdiq-qator vm-tugmalar');
      var bekor = tugma('Bekor qilish', 'ikkinchi-tugma', function () { yop(); });
      bekor.id = 'vm-bekor';
      var kor = tugma('Ko\'rish', 'asosiy-tugma', function () {
        if (!tekshir()) return;
        yop(false);
        vaqtMashinasiniQoy({ sana: sana.value, vaqt: soat.value });
      });
      kor.id = 'vm-korish';
      tugmalar.appendChild(bekor); tugmalar.appendChild(kor);
      oyna.appendChild(tugmalar);
    }, 'vm-oyna');
  }
  // ---- Birma-bir yurish (68-band) ----
  var VM_QADAM_MS = 1300;
  var VM_OXIRI_XABARI = 'Hozirgi vaqtga yetdingiz';
  function vmAmallari() { return vmYurish ? Calc.vaqtAmallari(xom, vmYurish.boshi, Calc.hozir()) : []; }
  // Ekranni ma'lumot bazadan qayta o'qilmasdan, aylantirish joyini saqlab qayta chizadi
  function vmQaytaChiz() {
    var ust = stek[stek.length - 1];
    if (ust) { if (!ust.forma) chizish(ust.yasash(), true); }
    else if (bolimlar[joriy] && joriy !== 'qoshish') chizish(bolimlar[joriy](malumot), true);
  }
  // k-qadamga o'tadi: chegara, filtr, oylar, "yonish" (Hisoblar ekrani) va qayta chizish. Oxirgi qadamga oldinga kelinsa — xabar va to'xtash
  function vmQadam(k) {
    if (!vmYurish) return;
    var am = vmAmallari(), n = am.length, eski = vmYurish.k;
    k = Math.max(0, Math.min(k, n));
    var eskiSana = vaqtM.sana;
    vmYurish.k = k;
    vaqtM = Calc.vaqtQadami(vmYurish.boshi, am, k);
    if (vaqtM.sana !== eskiSana) {
      if (vaqtM.sana.slice(0, 7) !== eskiSana.slice(0, 7)) { tarixOy = vaqtM.sana.slice(0, 7); asosiyOy = tarixOy; }
      hisobotHolat.sana = null;
      Stat.boshlash(vaqtM.sana);
    }
    vmFiltrla();
    vmYurish.yonish = {};
    if (k > 0) vmOzgarish(am, k).forEach(function (o) { vmYurish.yonish[o.hisob.id] = o.farq > 0 ? 'kirim' : 'chiqim'; });
    vmYurish.yonishVaqti = Date.now();
    vmQaytaChiz();
    if (k === n && k > eski) { vmToxtat(); qisqaXabar(VM_OXIRI_XABARI); }
  }
  // k-amal o'zgartirgan hisoblar (k-1 va k qadamlar orasidagi farq)
  function vmOzgarish(am, k) {
    return Calc.qadamOzgarishi(malumot.hisoblar, vmFiltr(Calc.vaqtQadami(vmYurish.boshi, am, k - 1)), vmFiltr(Calc.vaqtQadami(vmYurish.boshi, am, k)));
  }
  function vmKeyingi() {
    if (!vmYurish) return;
    if (vmYurish.k >= vmAmallari().length) { vmToxtat(); qisqaXabar(VM_OXIRI_XABARI); return; }
    vmQadam(vmYurish.k + 1);
  }
  function vmKeyingiKun() {
    var am = vmAmallari();
    if (vmYurish.k >= am.length) { qisqaXabar(VM_OXIRI_XABARI); return; }
    vmQadam(Calc.keyingiKunQadami(vmYurish.boshi, am, vmYurish.k));
  }
  function vmOldingiKun() { vmQadam(Calc.oldingiKunQadami(vmYurish.boshi, vmAmallari(), vmYurish.k)); }
  // Play: har 1.3 soniyada bitta qadam; istalgan boshqa tugma bosilsa (yoki rejim o'chsa) to'xtaydi
  function vmToxtatTugma(e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (b && b.id !== 'vm-ijro') vmToxtat();
  }
  function vmToxtat() {
    if (!vmYurish || !vmYurish.taymer) return;
    clearInterval(vmYurish.taymer);
    vmYurish.taymer = null;
    document.removeEventListener('click', vmToxtatTugma, true);
    var b = document.getElementById('vm-ijro');
    if (b) vmIjroKorinishi(b, false);
  }
  function vmIjro() {
    if (!vmYurish) return;
    if (vmYurish.taymer) { vmToxtat(); return; }
    if (vmYurish.k >= vmAmallari().length) { qisqaXabar(VM_OXIRI_XABARI); return; }
    vmYurish.taymer = setInterval(vmKeyingi, VM_QADAM_MS);
    document.addEventListener('click', vmToxtatTugma, true);
    vmQadam(vmYurish.k + 1);
    var b = document.getElementById('vm-ijro');
    if (b && vmYurish && vmYurish.taymer) vmIjroKorinishi(b, true);
  }
  function vmIjroKorinishi(b, ishlayapti) {
    b.textContent = '';
    b.appendChild(Ikonlar.chiz(ishlayapti ? 'player-pause' : 'player-play', 26));
    b.setAttribute('aria-label', ishlayapti ? 'Pauza' : 'Play');
    b.setAttribute('aria-pressed', String(ishlayapti));
  }
  // Panel: 5 ta dumaloq tugma va "3 / 27 amal"
  function vmPanel(am) {
    var k = vmYurish.k, n = am.length;
    var p = el('div', undefined, 'vm-panel');
    p.id = 'vm-panel';
    var q = el('div', undefined, 'vm-panel-tugmalar');
    q.setAttribute('role', 'group');
    q.setAttribute('aria-label', 'Birma-bir yurish');
    function t(id, ikon, nom, fn, ochiq, oxiri) {
      var b = tugma(undefined, 'vm-pt', fn);
      b.id = id;
      b.setAttribute('aria-label', nom);
      b.appendChild(Ikonlar.chiz(ikon, 22));
      if (!ochiq) b.disabled = true;
      if (oxiri) b.setAttribute('aria-disabled', 'true');   // oxirida xira, bosilsa "Hozirgi vaqtga yetdingiz"
      q.appendChild(b);
      return b;
    }
    t('vm-oldingi-kun', 'chevrons-left', 'Oldingi kun', vmOldingiKun, k > 0);
    t('vm-oldingi', 'chevron-left', 'Oldingi amal', function () { vmQadam(vmYurish.k - 1); }, k > 0);
    var ijro = tugma(undefined, 'vm-pt vm-ijro', vmIjro);
    ijro.id = 'vm-ijro';
    vmIjroKorinishi(ijro, !!vmYurish.taymer);
    if (!n) ijro.disabled = true;
    q.appendChild(ijro);
    t('vm-keyingi', 'chevron-right', 'Keyingi amal', vmKeyingi, n > 0, k >= n);
    t('vm-keyingi-kun', 'chevrons-right', 'Keyingi kun', vmKeyingiKun, n > 0, k >= n);
    p.appendChild(q);
    var h = el('div', k + ' / ' + n + ' amal', 'vm-hisoblagich');
    h.id = 'vm-hisoblagich';
    h.setAttribute('aria-live', 'polite');
    p.appendChild(h);
    return p;
  }
  function vmSumma(n) { return malumot.balansYashirin ? '••••' : raqam(n); }
  // Kun xulosasi (sariq karta)
  function vmXulosaKartasi(x) {
    var d = el('div', undefined, 'vm-xulosa');
    d.id = 'vm-xulosa';
    d.appendChild(el('strong', 'Kun yakuni — ' + Calc.sanaTugmaMatni(x.sana, Calc.bugun()) + ': '));
    // raqamlar qator oxirida bo'linib ketmasin (har bo'lak — nowrap)
    [x.soni + ' ta amal', ' · ', 'xarajat ' + vmSumma(x.xarajat), ' · ', 'daromad ' + vmSumma(x.daromad)].forEach(function (q, i) { d.appendChild(i % 2 ? document.createTextNode(q) : el('span', q, 'vm-xulosa-bolak')); });
    return d;
  }
  // Joriy amal kartasi: ikon, "08:40 · Xarajat", izoh, summa; ostida o'zgargan hisoblar (nom, ±farq, yangi qoldiq)
  function vmAmalKartasi(a, ozgarish) {
    var v = Calc.amalKorinishi(a);
    var k = karta();
    k.classList.add('vm-amal');
    k.id = 'vm-amal';
    var ust = el('div', undefined, 'vm-amal-ust');
    var kat = v.kategoriyaId ? kategoriyaOl(v.kategoriyaId) : null;   // qarz amallarida virtual "Olingan/Berilgan qarz"
    if (v.ishora === 0 && a.tur === 'yozuv') { var o = el('span', undefined, 'belgi-katak vm-otkazma-belgi'); o.appendChild(svgBelgi('almashuv', 23)); ust.appendChild(o); }
    else ust.appendChild(kategBadge(kat || null, 40));
    var m = el('div', undefined, 'vm-amal-matn');
    m.appendChild(el('strong', a.vaqt + ' · ' + v.nom, 'vm-amal-nom'));
    if (v.izoh) m.appendChild(el('span', v.izoh, 'vm-amal-izoh'));
    if (v.komissiya) m.appendChild(el('span', 'Komissiya ' + vmSumma(v.komissiya), 'vm-amal-izoh'));
    ust.appendChild(m);
    var sm = el('div', v.ishora === 0 ? '—' : (malumot.balansYashirin ? '••••' : (v.ishora > 0 ? '+' : '−') + raqam(v.summa)), 'vm-amal-summa ' + (v.ishora > 0 ? 'plus' : v.ishora < 0 ? 'minus' : 'neytral'));
    ust.appendChild(sm);
    k.appendChild(ust);
    ozgarish.forEach(function (x) {
      var r = el('div', undefined, 'vm-oz ' + (x.farq > 0 ? 'kirim' : 'chiqim'));
      r.setAttribute('data-hisob', x.hisob.id);
      r.appendChild(el('span', x.hisob.nom, 'vm-oz-nom'));
      r.appendChild(el('span', malumot.balansYashirin ? '••••' : raqam(x.farq, true), 'vm-oz-farq'));
      r.appendChild(el('span', '→ ' + vmSumma(x.qoldiq), 'vm-oz-qoldiq'));
      k.appendChild(r);
    });
    return k;
  }
  // Hisoblar ekrani: shu qadamda o'zgargan hisob qatori qisqa vaqt yonadi (faqat qadamdan keyingi birinchi chizishda)
  function vmYonishi(hisobId) {
    return vmYurish && Date.now() - vmYurish.yonishVaqti < 800 ? vmYurish.yonish[hisobId] || '' : '';
  }

  // Faol rejim tasmasi: chapda (bosilsa tanlash oynasi) history ikoni, "Vaqt mashinasi" va "28-noyabr, 08:00 holati"; o'ngda "Hozirgi vaqtga qaytish"
  function vmTasma() {
    var t = el('div', undefined, 'vm-tasma');
    t.id = 'vm-tasma';
    var och = tugma(undefined, 'vm-tasma-ochish', function () { vaqtMashinasiOynasi(); });
    och.setAttribute('aria-label', 'Vaqt mashinasi: ' + vmMatni() + ' holati. Boshqa vaqtni tanlash');
    och.setAttribute('aria-haspopup', 'dialog');
    och.appendChild(Ikonlar.chiz('history', 22));
    var m = el('span', undefined, 'vm-tasma-matn');
    m.appendChild(el('span', 'Vaqt mashinasi', 'vm-tasma-kichik'));
    m.appendChild(el('strong', vmMatni() + ' holati', 'vm-tasma-qalin'));
    och.appendChild(m);
    t.appendChild(och);
    var q = tugma('Hozirgi vaqtga qaytish', 'vm-qaytish', function () { vaqtMashinasiniQoy(null); });
    q.id = 'vm-qaytish';
    t.appendChild(q);
    t.addEventListener('click', function (e) { if (e.target === t) vaqtMashinasiOynasi(); });   // tasmaning bo'sh joyi ham oynani ochadi
    return t;
  }
  // chizish() chaqiradi: tasma sarlavha ostiga (sticky sarlavhada — nom qatoridan keyin, ichki ekranda — birinchi h1 dan keyin)
  // Ostiga (68-band) yopishgan yurish paneli; panel ostida (sticky sarlavhada — sarlavhadan keyin) kun xulosasi va joriy amal kartasi
  function vmTasmaniQoy() {
    var bolalar = Array.prototype.slice.call(ekran.children), t = vmTasma();
    var am = vmYurish ? vmAmallari() : [], k = vmYurish ? Math.min(vmYurish.k, am.length) : 0;
    var panel = vmYurish ? vmPanel(am) : null, kartalar = [];
    if (vmYurish && k > 0) {
      var x = Calc.vaqtKunXulosasi(xom, vmYurish.boshi, am, k, Calc.hozir());
      if (x) kartalar.push(vmXulosaKartasi(x));
      kartalar.push(vmAmalKartasi(am[k - 1], vmOzgarish(am, k)));
    }
    var sb = bolalar.filter(function (b) { return b.classList.contains('sticky-bosh'); })[0], keyin;
    if (sb) {
      var qator = sb.querySelector('.bosh-qator');
      sb.insertBefore(t, qator ? qator.nextSibling : sb.firstChild);
      if (panel) sb.insertBefore(panel, t.nextSibling);
      keyin = sb;
    } else {
      var h = bolalar.filter(function (b) { return b.tagName === 'H1' || !!b.querySelector('h1'); })[0];
      if (h) ekran.insertBefore(t, h.nextSibling); else ekran.insertBefore(t, ekran.firstChild);
      if (panel) ekran.insertBefore(panel, t.nextSibling);
      keyin = panel || t;
    }
    kartalar.forEach(function (c) { ekran.insertBefore(c, keyin.nextSibling); keyin = c; });
  }
  // Ko'proq: alohida kartada kirish bandi
  function vaqtMashinasiKartasi() {
    var k = karta();
    k.classList.add('vm-karta');
    var q = tugma(undefined, 'yozuv vm-kirish', function () { vaqtMashinasiOynasi(); });
    q.id = 'kp-vaqt-mashinasi';
    q.setAttribute('aria-haspopup', 'dialog');
    var ikon = el('span', undefined, 'vm-ikon');
    ikon.appendChild(Ikonlar.chiz('history', 22));
    q.appendChild(ikon);
    var m = el('span', undefined, 'vm-kirish-matn');
    m.appendChild(el('span', 'Vaqt mashinasi', 'yozuv-nom'));
    m.appendChild(el('span', vaqtM ? 'Yoqilgan · ' + vmMatni() : 'O\'tgan paytdagi holatni ko\'rish', 'yozuv-izoh vm-kirish-izoh'));
    q.appendChild(m);
    q.appendChild(el('span', '›', 'yozuv-izoh'));
    k.appendChild(q);
    return k;
  }

  // ---- "Ko'proq" bo'limi: Hisobot, Byudjet, Hisoblar, Kategoriyalar ----
  function koproqMenyusi() {
    var bloklar = [stickyBosh('Ko\'proq')];
    var k = karta();
    [
      ['kp-hisobot', 'Hisobot', 'davr, taqqoslash, diagrammalar', hisobotEkrani],
      ['kp-statistika', 'Statistika', 'grafik, o\'rtacha, taqqoslash', statistikaEkrani],
      ['kp-byudjet', 'Byudjet', 'oylik chegaralar', byudjetEkrani],
      ['kp-hisoblar', 'Hisoblar', faolHisoblar().length + ' ta', hisoblarEkrani],
      ['kp-kategoriyalar', 'Kategoriyalar', malumot.kategoriyalar.filter(function (x) { return !x.arxivlangan; }).length + ' ta', kategoriyalarEkrani]
    ].forEach(function (m) {
      var q = tugma(undefined, 'yozuv', function () { if (m[0] === 'kp-statistika') Stat.boshlash(bugunSana()); if (m[0] === 'kp-hisoblar') hisobSana = null; ochish(m[3], false); });   // Statistika har ochilganda bugundan boshlanadi
      q.id = m[0];
      q.appendChild(el('div', m[1], 'yozuv-nom'));
      q.appendChild(el('div', m[2] + ' ›', 'yozuv-izoh'));
      k.appendChild(q);
    });
    // O'chirilganlar (TZ 52): o'ngda soni kichik belgi (0 bo'lsa belgi yo'q); soni bazadan o'qiladi
    var oq = tugma(undefined, 'yozuv', function () { ochirilganlarniOchish(); });
    oq.id = 'kp-ochirilganlar';
    var onom = el('div', undefined, 'yozuv-nom och-kirish-nom');
    onom.appendChild(Ikonlar.chiz('trash', 18));
    onom.appendChild(el('span', 'O\'chirilganlar'));
    oq.appendChild(onom);
    var oson = el('span', undefined, 'och-soni');
    oson.hidden = true;
    var oyon = el('div', undefined, 'yozuv-izoh och-kirish-yon');
    oyon.appendChild(oson);
    oyon.appendChild(document.createTextNode('›'));
    oq.appendChild(oyon);
    k.appendChild(oq);
    Data.hammasiniOqish().then(function (m) {
      var n = Calc.ochirilganlarRoyxati(m, new Date().toISOString()).length;
      if (oq.isConnected && n > 0) { oson.textContent = String(n); oson.hidden = false; oq.setAttribute('aria-label', 'O\'chirilganlar: ' + n + ' ta'); }
    }).catch(function () { /* belgi ixtiyoriy */ });
    bloklar.push(k);
    bloklar.push(vaqtMashinasiKartasi());
    return bloklar;
  }

  // ---- O'chirilganlar (TZ-sinxronlash.md 52-band): 90 kun ichida o'chirilgan yozuv va qarzlarni qaytarish ----
  // Holat faqat ekran ochiq paytida xotirada. m — bazadan o'chirilganlari bilan o'qilgan ma'lumot (null: yuklanmoqda).
  var ochirilganHolat = { filtr: 'hammasi', soni: Calc.OCHIRILGAN_SAHIFA, m: null };
  function ochirilganlarniYukla() {
    return Data.hammasiniOqish().then(function (m) { ochirilganHolat.m = { yozuvlar: m.yozuvlar, qarzlar: m.qarzlar, hisoblar: m.hisoblar, kategoriyalar: m.kategoriyalar }; });
  }
  function ochirilganlarniOchish() {
    ochirilganHolat = { filtr: 'hammasi', soni: Calc.OCHIRILGAN_SAHIFA, m: null };
    ochish(ochirilganlarEkrani, false);
    ochirilganlarniYukla().then(function () { var t = stek[stek.length - 1]; if (t && t.yasash === ochirilganlarEkrani) yangilash(); })
      .catch(function (xato) { qisqaXabar(xatoKodBilan('O\'chirilganlarni o\'qib bo\'lmadi: ' + (xato && xato.message ? xato.message : xato), 'TIKLASH_OQISH')); });
  }
  function ochirilganSanaMatni(iso) { var s = Calc.ochirilganSana(iso); return s ? kunNomi(s) : ''; }
  function ochirilganniQaytarishBos(it, d) {
    if (!yozishMumkin()) return;
    d.disabled = true;
    Data.ochirilganniQaytarish(it.tur, it.obj.id).then(function () { return yuklash(); }).then(function () { return ochirilganlarniYukla(); }).then(function () {
      qisqaXabar('Qaytarildi');
      yangilash();
    }).catch(function (xato) {
      d.disabled = false;
      qisqaXabar(xatoKodBilan('Qaytarib bo\'lmadi: ' + (xato && xato.message ? xato.message : xato), 'TIKLASH_YOZISH'), undefined, 6000);
    });
  }
  function ochirilganQatori(it) {
    var m = ochirilganHolat.m, x = it.obj, q = el('div', undefined, 'yozuv och-qator');
    q.setAttribute('data-' + it.tur, x.id);
    var chap = el('div', undefined, 'yozuv-chap');
    var son;
    if (it.tur === 'qarz') {
      var av = el('span', undefined, 'och-odam');
      av.appendChild(Ikonlar.chiz('user', 22));
      q.appendChild(av);
      var nq = el('div', undefined, 'och-nom');
      nq.appendChild(el('span', x.shaxs));
      nq.appendChild(el('span', ' · ' + (x.yonalish === 'berdim' ? 'Berilgan qarz' : 'Olingan qarz'), 'och-tur'));
      chap.appendChild(nq);
      chap.appendChild(el('div', 'O\'chirilgan: ' + ochirilganSanaMatni(it.vaqt), 'och-meta'));
      son = el('div', raqam(x.summa), 'yozuv-summa och-summa');
    } else {
      var otk = x.tur === 'otkazma', k = otk ? null : m.kategoriyalar.filter(function (c) { return c.id === x.kategoriya_id; })[0];
      q.appendChild(otk ? belgiKatak(Ikonlar.OTKAZMA.belgi, Ikonlar.OTKAZMA.rang, 40) : kategBadge(k));
      var nz = el('div', undefined, 'och-nom');
      nz.appendChild(el('span', otk ? 'O\'tkazma' : (k ? k.nom : 'Kategoriyasiz')));
      if (!otk) nz.appendChild(el('span', ' · ' + (x.tur === 'daromad' ? 'Daromad' : 'Xarajat'), 'och-tur'));
      chap.appendChild(nz);
      var birinchi = String(x.izoh || '').split('\n')[0].trim();
      var meta = el('div', undefined, 'och-meta och-meta-qator');   // izoh qisqaradi (ellipsis), sana doim ko'rinadi
      if (birinchi) meta.appendChild(el('span', birinchi, 'och-izoh1'));
      meta.appendChild(el('span', (birinchi ? ' · ' : '') + 'o\'chirilgan: ' + ochirilganSanaMatni(it.vaqt), 'och-sana'));
      chap.appendChild(meta);
      son = el('div', otk ? raqam(x.summa) : raqam(x.tur === 'daromad' ? x.summa : -x.summa, true), 'yozuv-summa och-summa' + (otk ? '' : x.tur === 'daromad' ? ' plus' : ' minus'));
    }
    if (it.tosiq) chap.appendChild(el('div', it.tosiq, 'och-tosiq'));
    q.appendChild(chap);
    var on = el('div', undefined, 'och-on');
    on.appendChild(son);
    var d = tugma('Qaytarish', 'matn-tugma och-qaytar yozish-amal', function () { ochirilganniQaytarishBos(it, d); });
    d.disabled = !!it.tosiq;
    d.setAttribute('aria-label', 'Qaytarish: ' + (it.tur === 'qarz' ? x.shaxs : Calc.sumFormat(x.summa)) + (it.tosiq ? ' (' + it.tosiq + ')' : ''));
    on.appendChild(d);
    q.appendChild(on);
    return q;
  }
  function ochirilganlarEkrani() {
    var h = ochirilganHolat, bloklar = [orqagaTugmasi(), el('h1', 'O\'chirilganlar')];
    var hammasi = h.m ? Calc.ochirilganlarRoyxati(h.m, new Date().toISOString()) : [];
    var qator = el('div', undefined, 'qarz-chip-qator och-chiplar');
    [['hammasi', 'Hammasi'], ['yozuv', 'Yozuvlar'], ['qarz', 'Qarzlar']].forEach(function (c) {
      var b = tugma(undefined, 'qarz-chip', function () { h.filtr = c[0]; h.soni = Calc.OCHIRILGAN_SAHIFA; yangilash(); });
      b.setAttribute('aria-pressed', String(h.filtr === c[0]));
      b.setAttribute('data-filtr', c[0]);
      b.appendChild(el('span', c[1], 'qarz-chip-ich'));
      qator.appendChild(b);
    });
    bloklar.push(qator);
    var royxat = hammasi.filter(function (it) { return h.filtr === 'hammasi' || it.tur === h.filtr; });
    var k = karta();
    if (!h.m) k.appendChild(el('p', 'Yuklanmoqda…', 'xira'));
    else if (!royxat.length) {
      var bos = el('div', undefined, 'och-bosh');
      bos.appendChild(Ikonlar.chiz('trash', 32));
      bos.appendChild(el('p', 'O\'chirilgan narsa yo\'q', 'xira'));
      k.appendChild(bos);
    }
    royxat.slice(0, h.soni).forEach(function (it) { k.appendChild(ochirilganQatori(it)); });
    bloklar.push(k);
    if (royxat.length > h.soni) {
      var yana = tugma('Yana ko\'rsatish', 'ikkinchi-tugma', function () { h.soni += Calc.OCHIRILGAN_SAHIFA; yangilash(); });
      yana.id = 'och-yana';
      bloklar.push(yana);
    }
    bloklar.push(el('p', 'O\'chirilgandan keyin 90 kun ichida qaytarish mumkin, keyin avtomatik tozalanadi.', 'xira och-izoh'));
    return bloklar;
  }

  // ---- Statistika (TZ 34): to'liq ekran; hisob-kitob js/stat-sof.js da (Calc orqali), chizish js/stat.js da ----
  function statistikaEkrani() {
    return [orqagaTugmasi(), el('h1', 'Statistika')].concat(Stat.bloklar({
      qarzlar: function () { return malumot.qarzlar; },   // Qarz hisoboti kartasi (mavjud Calc qarz funksiyalari)
      yozuvlar: rejimYozuvlari,   // "Umumiy"/"Taqqoslash": qarz amallari ham (Olingan qarz — kirim, Berilgan qarz — chiqim); "Haqiqiy": qarzsiz (TZ 64)
      oddiyYozuvlar: function () { return malumot.yozuvlar; },   // taqqoslash kartasi uchun (qarz qatorlarini StatSof o'zi qo'shadi)
      rejim: oqimRejiminiOl,
      rejimniTanla: function (r) { oqimRejiminiSaqla(r); chizish(statistikaEkrani(), true); },
      kategoriya: kategoriyaOl,
      belgi: function (k, o) { return kategBadge(k, o); },
      pul: pul,
      yashirin: function () { return malumot.balansYashirin; },
      bugun: bugunSana,
      qayta: function () { chizish(statistikaEkrani(), true); }
    }));
  }

  // ---- "Menyu" ekrani (Asosiy sahifadagi ☰ tugmasi): sozlamalar va boshqa ----
  function menyuQatori(id, nom, izoh, bosilganda, ikon) {
    var q = tugma(undefined, 'yozuv', bosilganda);
    q.id = id;
    var n = el('div', ikon ? undefined : nom, 'yozuv-nom');
    if (ikon) {   // faqat "Eslatmalar" qatorida (TZ 46): nom oldida kichik ikon
      var ik = Ikonlar.chiz(ikon, 20);
      ik.classList.add('menyu-ikon');
      n.appendChild(ik);
      n.appendChild(document.createTextNode(nom));
    }
    q.appendChild(n);
    q.appendChild(el('div', (izoh ? izoh + ' ' : '') + '›', 'yozuv-izoh'));
    return q;
  }

  function profilQatoriIzohi() {
    var kh = Kirish.holat(), st = Sinxron.holat().tur;
    return kh.kirgan ? (kh.email || kh.ism) + (st === 'tayyor' || st === 'kutilmoqda' ? ' · ' + sinxronMatni() : '') : 'kirilmagan';
  }
  function menyuEkrani() {
    var bloklar = [orqagaTugmasi(), el('h1', 'Menyu')];
    // 1) Asosiy sozlamalar: Xavfsizlik, Mavzu
    var s = karta();
    s.classList.add('menyu-sozlamalar');
    s.appendChild(el('h2', 'Asosiy sozlamalar'));
    var kh = Kirish.holat();
    s.appendChild(menyuQatori('mn-profil', 'Profil va sinxronlash', profilQatoriIzohi(), function () { ochish(profilEkrani, false); }));
    s.appendChild(menyuQatori('mn-xavfsizlik', 'Xavfsizlik', Pin.yoqilgan() ? 'PIN-kod yoqilgan' : 'PIN-kod o\'chiq', function () { ochish(xavfsizlikEkrani, false); }));
    s.appendChild(menyuQatori('mn-eslatma', 'Eslatmalar', Eslatma.menyuIzohi(), function () { ochish(eslatmalarEkrani, false); }, 'bell'));
    var m = el('div', undefined, 'mavzu-karta');
    m.appendChild(el('div', 'Mavzu', 'yozuv-nom mavzu-sarlavha'));
    var tanlov = el('div', undefined, 'tanlov mavzu-tanlov');
    tanlov.setAttribute('role', 'group');
    tanlov.setAttribute('aria-label', 'Mavzu');
    [['qurilma', 'Qurilma bo\'yicha'], ['yorug', 'Yorug\''], ['qorongi', 'Qorong\'i']].forEach(function (t) {
      var b = tugma(t[1], undefined, function () { temaniTanlash(t[0]); });
      b.id = 'tema-' + t[0];
      b.setAttribute('aria-pressed', String(malumot.tema === t[0]));
      tanlov.appendChild(b);
    });
    m.appendChild(tanlov);
    s.appendChild(m);
    bloklar.push(s);
    // 2) Boshqa: Excelga yuklab olish, Bosh ekranga o'rnatish
    var o = karta();
    o.classList.add('menyu-boshqa');
    o.appendChild(el('h2', 'Boshqa'));
    o.appendChild(menyuQatori('mn-eksport', 'Excelga yuklab olish', '', function () { ochish(eksportEkrani, false); }));
    o.appendChild(menyuQatori('mn-ornatish', 'Bosh ekranga o\'rnatish', '', function () { ochish(ornatishEkrani, false); }));
    bloklar.push(o);
    var ver = el('p', ILOVA.nom + ' · versiya ' + VERSIYA, 'versiya');
    ver.id = 'versiya-qatori';
    bloklar.push(ver);
    return bloklar;
  }

  // "Eslatmalar" (TZ 46): kunlik va qarz muddati eslatmalari, shu qurilmani Web Push obunasi sifatida serverga ulash, "Sinab ko'rish" (js/eslatma.js)
  function eslatmalarEkrani() {
    return [orqagaTugmasi(), el('h1', 'Eslatmalar')].concat(Eslatma.bloklar({
      el: el, tugma: tugma, karta: karta, qisqaXabar: qisqaXabar, xatoKodBilan: xatoKodBilan,
      profilgaOt: function () { ochish(profilEkrani, false); }
    }));
  }

  // "Profil va sinxronlash" (S2): Google bilan kirish/chiqish. Kirish ixtiyoriy; ma'lumot hali serverga yuborilmaydi.
  function profilEkrani() {
    var bloklar = [orqagaTugmasi(), el('h1', 'Profil va sinxronlash')];
    var h = Kirish.holat();
    var k = karta();
    k.classList.add('profil-karta');
    var xato = el('div', h.xato ? xatoKodBilan(h.xato, h.xatoKodi || 'AUTH_UNKNOWN') : '', 'xato-matn');
    xato.id = 'kirish-xato';
    xato.setAttribute('role', 'alert');
    if (h.kirgan) {
      var bosh = el('div', undefined, 'profil-bosh');
      var bosh1 = (h.ism || h.email || '?').trim().charAt(0).toUpperCase();
      var rasm = el('span', bosh1, 'profil-harf');
      rasm.setAttribute('aria-hidden', 'true');
      bosh.appendChild(rasm);
      var matn = el('div', undefined, 'profil-matn');
      var ism = el('div', h.ism || h.email, 'yozuv-nom');
      ism.id = 'profil-ism';
      matn.appendChild(ism);
      var em = el('div', h.email, 'yozuv-izoh');
      em.id = 'profil-email';
      matn.appendChild(em);
      bosh.appendChild(matn);
      k.appendChild(bosh);
      // Odam adashib boshqa Google akkaunt bilan kirgan bo'lishi mumkin: qaysi akkauntdaligi aniq ko'rinadi
      var akk = el('p', 'Siz shu akkauntdasiz: ' + (h.email || h.ism), 'profil-asosiy');
      akk.id = 'profil-akkaunt';
      k.appendChild(akk);
      k.appendChild(el('p', '"Chiqish" faqat shu qurilmadan chiqadi: ma\'lumot qurilmada qoladi.', 'xira'));
      var chiq = tugma('Chiqish', 'ikkinchi-tugma', function () {
        var kutayotgan = Sinxron.kutayotgan();
        if (kutayotgan > 0 && !window.confirm('Serverga hali yuborilmagan ' + kutayotgan + ' ta o\'zgarish bor. Chiqsangiz ular shu qurilmada saqlanadi (o\'chmaydi), lekin qayta kirib sinxronlaguncha serverga o\'tmaydi.\n\nChiqilsinmi?')) return;
        chiq.disabled = true;
        // Avval shu qurilmaning serverdagi bildirishnoma qatori o'chiriladi (token hali bor; ko'pi bilan 4 soniya, chiqishni to'xtatmaydi)
        Eslatma.chiqishdan().then(function () { return Kirish.chiqish(); }).then(function (n) { qisqaXabar(n.serverdaQolgan ? 'Chiqdingiz (internet yo\'q edi: server tomonda sessiya qolishi mumkin)' : 'Chiqdingiz'); });
      });
      chiq.id = 'chiqish';
      k.appendChild(chiq);
      var och = tugma('Hisobni o\'chirish', 'xavfli-tugma', function () { hisobniOchirishOynasi(); });
      och.id = 'hisob-ochirish';
      k.appendChild(och);
    } else {
      if (hisobOchirildiMatni) k.appendChild(el('p', hisobOchirildiMatni, 'profil-asosiy hisob-ochirildi'));
      k.appendChild(el('p', 'Kirish ixtiyoriy. Kirmasangiz ham ilova hozirgidek ishlaydi.', 'profil-asosiy'));
      k.appendChild(roziliMatniYasash());
      var kir = tugma(h.kirmoqda ? 'Google ga o\'tilmoqda…' : 'Google bilan kirish', 'asosiy-tugma', function () {
        if (navigator.onLine === false) { xato.textContent = xatoKodBilan('Internet yo\'q. Kirish uchun internetga ulaning (ilovaning o\'zi internetsiz ishlayveradi).', 'NETWORK_OFFLINE'); qisqaXabar('Internet yo\'q: kirish uchun internetga ulaning'); return; }
        kir.disabled = true;
        kir.textContent = 'Tekshirilmoqda…';
        Sinxron.rozilikBelgisiniQoy();   // tugmani bosish = rozilik: Google dan qaytgach shu akkaunt uchun bir marta saqlanadi
        Kirish.googleBilanKirish().then(function (n) {
          if (n.ok) return;   // sahifa Google ga o'tmoqda
          kir.disabled = false;
          kir.textContent = 'Google bilan kirish';
          xato.textContent = n.internetYoq ? xatoKodBilan('Serverga ulanib bo\'lmadi. Internetni tekshirib, qayta urinib ko\'ring (ilovaning o\'zi internetsiz ishlayveradi).', 'NETWORK') : xatoKodBilan(n.xato || 'Kirib bo\'lmadi.', Kirish.holat().xatoKodi || 'AUTH_UNKNOWN');
        });
      });
      kir.id = 'google-kirish';
      kir.disabled = !!h.kirmoqda;
      k.appendChild(kir);
      if (navigator.onLine === false) k.appendChild(el('p', 'Hozir internet yo\'q: kirish uchun internetga ulaning.', 'xira'));
    }
    k.appendChild(xato);
    bloklar.push(k);
    if (h.kirgan) { hisobOchirildiMatni = ''; bloklar.push(sinxronKartasi(h)); }
    bloklar.push(importKartasi());
    bloklar.push(maxfiylikKartasi());
    return bloklar;
  }

  // ---- Fayldan yuklash (Excel .xlsx, TZ-sinxronlash.md 18.2): fayl hech qayerga yuborilmaydi; tasdiqlanmaguncha hech narsa yozilmaydi ----
  var imp = null;   // joriy yuklash holati: { faza: 'oqilmoqda' | 'moslash' | 'yozilmoqda' | 'tayyor' | 'xato', ... }
  var IMP_USTUNLAR = ['sana', 'summa', 'tur', 'kategoriya', 'hisob', 'qayerga', 'izoh', 'id', 'valyuta', 'qarzNomi', 'qarzTuri', 'qarzSumma', 'muddat'];

  function ustunHarfi(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function importMavjud() {
    return { hisoblar: faolHisoblar(), kategoriyalar: malumot.kategoriyalar.filter(function (k) { return !k.arxivlangan; }), yozuvKalitlari: imp.kalitlar, qarzKalitlari: imp.qarzKalitlari, tarixIdlar: imp.tarixIdlar, qoldiqlar: importQoldiqlari() };
  }
  function importQoldiqlari() {
    var q = {};
    malumot.hisoblar.forEach(function (h) { q[h.id] = { boshlangich: h.boshlangich_qoldiq, joriy: Calc.hisobQoldigi(h, malumot.yozuvlar, malumot.qarzlar) }; });
    return q;
  }
  function importReja() {
    imp.reja = imp.xom ? ImportSof.reja(imp.xom, imp.tanlov, importMavjud(), Calc.hozir()) : null;
  }
  function importQatorlarniQayta() {
    var x = imp.xarita;
    imp.xom = x.sana >= 0 && x.summa >= 0 ? ImportSof.qatorlarniOqi(imp.qatorlar, imp.sarlavhaQator, x) : null;
    importReja();
  }
  function importXato(joriy, e) {
    joriy.faza = 'xato';
    joriy.xato = xatoKodBilan(e && e.message ? e.message : 'Faylni o\'qib bo\'lmadi', e && e.kod ? e.kod : 'IMPORT_PARSE');
    if (imp === joriy) chizish(importEkrani(), true);
  }

  function importBoshlash(f) {
    if (!yozishMumkin()) return;
    var joriy = imp = { faza: 'oqilmoqda', fayl: f.name, xato: '', tanlov: { turTanlovi: {}, kategoriya: {}, hisob: {}, takror: 'otkaz', qarzTeskari: false, qoldiq: {}, mavjudQoldiq: false } };
    ochish(importEkrani, false);
    if (!/\.xlsx$/i.test(f.name) && f.name) { importXato(joriy, Object.assign(new Error('Faqat Excel .xlsx fayli qabul qilinadi (CSV, .xls va boshqalar emas)'), { kod: 'IMPORT_FORMAT' })); return; }
    var oqish = f.arrayBuffer ? f.arrayBuffer() : new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; r.readAsArrayBuffer(f); });
    Promise.all([oqish, Data.olish('sozlamalar', Data.IMPORT_KALITI)]).then(function (r) {
      joriy.tarixIdlar = (r[1] && r[1].idlar) || {};
      return XlsxOqi.oqi(r[0]);
    }).then(function (x) {
      joriy.qatorlar = x.qatorlar;
      var t = ImportSof.ustunlarniTaxmin(x.qatorlar);
      joriy.sarlavhaQator = t.sarlavhaQator; joriy.nomlar = t.nomlar; joriy.xarita = t.xarita;
      joriy.kalitlar = ImportSof.mavjudKalitlar(malumot.yozuvlar, malumot.hisoblar, malumot.kategoriyalar);
      joriy.qarzKalitlari = ImportSof.qarzKalitlari(malumot.qarzlar, malumot.hisoblar);
      if (imp !== joriy) return;
      importQatorlarniQayta();
      joriy.faza = 'moslash';
      chizish(importEkrani(), true);
    }).catch(function (e) { importXato(joriy, e); });
  }

  function importNomi(g, kat) {
    if (g.id) { var m = (kat ? malumot.kategoriyalar : malumot.hisoblar).filter(function (x) { return x.id === g.id; })[0]; return m ? m.nom : ''; }
    return g.yangiNom !== undefined ? g.yangiNom : g.nom;
  }
  function importQatorMatni(q) {
    var y = q.yozuv, r = imp.reja, hg = r.hisoblar.filter(function (g) { return g.kalit === y.hisobG; })[0], t = [];
    var belgi = y.tur === 'daromad' ? '+' : y.tur === 'xarajat' ? '−' : '';
    t.push(Calc.sanaKorsat(y.sana) + ' ' + y.vaqt);
    t.push(TUR_NOMI[y.tur] + ' ' + belgi + Calc.sumFormat(y.summa));
    if (y.tur === 'otkazma') t.push(importNomi(hg, false) + ' → ' + importNomi(r.hisoblar.filter(function (g) { return g.kalit === y.qabulG; })[0], false));
    else t.push(importNomi(r.kategoriyalar.filter(function (g) { return g.kalit === y.katG; })[0], true) + ' · ' + importNomi(hg, false));
    if (y.izoh) t.push(y.izoh.replace(/\n/g, ' ⏎ ').slice(0, 60));
    return t.join(' · ');
  }


  // Hisob qoldig'iga ta'sir (yuklangach): oddiy qatorlar va qarz amallari alohida. kalit -> { oddiy, qarz }
  function importTasirlar(r) {
    var t = {};
    function q(k) { return t[k] || (t[k] = { oddiy: 0, qarz: 0 }); }
    r.qatorlar.forEach(function (x) {
      if (x.holat !== 'yuklanadi' || !x.yozuv) return;
      var y = x.yozuv;
      if (y.tur === 'daromad') q(y.hisobG).oddiy += y.summa;
      else if (y.tur === 'xarajat') q(y.hisobG).oddiy -= y.summa;
      else { q(y.hisobG).oddiy -= y.summa; q(y.qabulG).oddiy += y.summa; }
    });
    Object.keys(r.qarzTasiri).forEach(function (k) { q(k).qarz += r.qarzTasiri[k]; });
    return t;
  }
  function importIshorali(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Calc.sumFormat(Math.abs(n)); }

  function importQarzKartasi(joriy, r) {
    var k = karta(); k.id = 'import-qarzlar';
    k.appendChild(el('h2', 'Qarzlar'));
    var p = el('p', r.jami.qarz + ' ta qarz, ' + r.jami.qarzAmal + ' ta qarz amali yuklanadi.', 'yozuv-nom'); p.id = 'import-qarz-jami'; k.appendChild(p);
    k.appendChild(el('p', 'Qarz amallari ilovaning o\'z qarz mantig\'i bilan, qo\'lda qo\'shilgandek yaratiladi va hisob qoldig\'iga ta\'sir qiladi (hisobotga kirmaydi). Qarzlar faqat nomning AYNAN o\'zi bo\'yicha bog\'lanadi (o\'xshash nomlar birlashtirilmaydi): har qator o\'z sanasi, summasi, hisobi va izohi bilan ko\'chadi; shu nomning ochiq qarziga teskari yo\'nalishdagi amal — qarzning qaytarishi, boshqasi — alohida qarz.', 'xira'));
    var q = tanlov('imp-qarz-yonalish', 'Qarz turi qiymatlari ("Loan" qatorlari uchun)', [
      ['standart', 'Borrowing = qarz OLINDI (pul hisobga kirdi); Lending = qarz BERILDI yoki QAYTARILDI (pul chiqdi)'],
      ['teskari', 'Teskarisi: Borrowing = pul hisobdan chiqdi; Lending = pul hisobga kirdi']], joriy.tanlov.qarzTeskari ? 'teskari' : 'standart', function (v) {
      joriy.tanlov.qarzTeskari = v === 'teskari'; importReja(); chizish(importEkrani(), true);
    });
    k.appendChild(q.quti);
    // nom bo'yicha ro'yxat: nomlar aynan fayldagidek (o'xshash nomlar birlashtirilmaydi)
    if (r.qarzNomlar.length) {
      k.appendChild(el('p', 'Nom bo\'yicha (nomlar fayldagidek, o\'zgarishsiz):', 'yozuv-nom'));
      r.qarzNomlar.forEach(function (g) {
        k.appendChild(el('div', g.nom + ' — ' + g.soni + ' qator · kirdi +' + Calc.sumFormat(g.kirdi) + ' · chiqdi −' + Calc.sumFormat(g.chiqdi) + ' · ' + g.qarz + ' qarz yozuvi', 'yozuv-izoh import-qator import-nom-qator'));
      });
    }
    var qq = r.qatorlar.filter(function (x) { return x.qarz && x.qarzInfo && x.holat === 'yuklanadi'; });
    if (qq.length) {
      k.appendChild(el('p', 'Qarz qatorlari (' + qq.length + ' ta): sana · nom · tur · summa · hisob', 'yozuv-nom'));
      qq.slice(0, 60).forEach(function (x) {
        var i = x.qarzInfo, hg = r.hisoblar.filter(function (g) { return g.kalit === i.hisobG; })[0];
        k.appendChild(el('div', Calc.sanaKorsat(i.sana) + ' ' + i.vaqt + ' · ' + i.nom + ' · ' + (i.turi === 'berilgan' ? 'Lending' : 'Borrowing') + ' → ' + (i.eff === 'in' ? 'kirdi +' : 'chiqdi −') + Calc.sumFormat(i.summa) + ' · ' + importNomi(hg, false), 'yozuv-izoh import-qator import-qarz-amal'));
      });
      if (qq.length > 60) k.appendChild(el('div', 'va yana ' + (qq.length - 60) + ' ta…', 'yozuv-izoh'));
    }
    if (r.qarzlar.length) {
      k.appendChild(el('p', 'Yaratiladigan qarzlar:', 'yozuv-nom'));
      r.qarzlar.forEach(function (e) {
        var hg = r.hisoblar.filter(function (g) { return g.kalit === e.hisobG; })[0];
        var t = e.nom + ' — ' + (e.yon === 'berdim' ? 'Berilgan' : 'Olingan') + ': ' + Calc.sumFormat(e.summa) + ' − qaytarilgan ' + Calc.sumFormat(e.tolangan) + ' = qoldiq ' + Calc.sumFormat(e.qolgan) + ' · ' + e.amal + ' amal · hisob: ' + importNomi(hg, false) + (e.ogoh.length ? ' · ' + e.ogoh.join('; ') : '');
        k.appendChild(el('div', t, 'yozuv-izoh import-qator import-qarz-qator'));
      });
    }
    var tas = importTasirlar(r), qatorlar = [];
    r.hisoblar.forEach(function (g) {
      var x = tas[g.kalit]; if (!x || (!x.qarz && !x.oddiy)) return;
      var mavjud = g.id ? malumot.hisoblar.filter(function (h) { return h.id === g.id; })[0] : null, hozirgi = mavjud ? Calc.hisobQoldigi(mavjud, malumot.yozuvlar, malumot.qarzlar) : 0;
      qatorlar.push(importNomi(g, false) + ': ' + (mavjud ? Calc.sumFormat(hozirgi) : 'yangi hisob (0)') + ' → ' + Calc.sumFormat(hozirgi + x.oddiy + x.qarz) + ' (qarzlar ta\'siri ' + importIshorali(x.qarz) + (x.oddiy ? ', oddiy yozuvlar ' + importIshorali(x.oddiy) : '') + ')');
    });
    if (qatorlar.length) {
      k.appendChild(el('p', 'Hisob qoldiqlariga ta\'sir (yuklangach):', 'yozuv-nom'));
      qatorlar.forEach(function (t) { k.appendChild(el('div', t, 'yozuv-izoh import-qator import-tasir')); });
    }
    return k;
  }


  // Hisob qoldiqlarini moslash (ixtiyoriy): har hisob uchun "boshqa ilovadagi hozirgi qoldiq"; bo'sh qoldirilsa hech narsa o'zgarmaydi
  function importQoldiqKartasi(joriy, r) {
    var royxat = r.hisoblar.filter(function (g) { return g.ishlatiladi; });
    if (!royxat.length) return null;
    var k = karta(); k.id = 'import-qoldiq';
    k.appendChild(el('h2', 'Hisob qoldiqlarini moslash (ixtiyoriy)'));
    k.appendChild(el('p', 'Excelda hisoblarning boshlang\'ich qoldig\'i yo\'q, shuning uchun hisob 0 dan hisoblanadi. Boshqa ilovadagi hozirgi qoldiqni kiritsangiz, boshlang\'ich qoldiq avtomatik hisoblanadi (kiritilgan − importdan kelgan jami o\'zgarish). Bo\'sh qoldirsangiz hech narsa o\'zgarmaydi.', 'xira'));
    var mavjudBor = royxat.some(function (g) { return g.id; });
    royxat.forEach(function (g, i) {
      var quti = el('div', undefined, 'maydon');
      var belgi = el('label', importNomi(g, false) + ' — boshqa ilovadagi hozirgi qoldiq'); belgi.setAttribute('for', 'imp-q-' + i);
      var inp = document.createElement('input');
      inp.type = 'text'; inp.id = 'imp-q-' + i; inp.setAttribute('inputmode', 'numeric'); inp.setAttribute('autocomplete', 'off'); inp.placeholder = 'bo\'sh (o\'zgarmaydi)';
      inp.value = g.kiritilgan !== null && g.kiritilgan !== undefined ? String(g.kiritilgan) : (joriy.tanlov.qoldiqMatn && joriy.tanlov.qoldiqMatn[g.kalit]) || '';
      var xato = el('div', undefined, 'xato-matn'); xato.setAttribute('role', 'alert');
      inp.addEventListener('change', function () {
        var m = inp.value.replace(/[\s ']/g, '').replace(/[−–]/g, '-');
        joriy.tanlov.qoldiqMatn = joriy.tanlov.qoldiqMatn || {};
        if (m === '') { delete joriy.tanlov.qoldiq[g.kalit]; delete joriy.tanlov.qoldiqMatn[g.kalit]; }
        else if (!/^-?\d{1,15}$/.test(m)) { xato.textContent = 'Qoldiq butun son bo\'lsin (masalan 1500000 yoki -20000)'; inp.classList.add('xatoli'); return; }
        else { joriy.tanlov.qoldiq[g.kalit] = parseInt(m, 10); delete joriy.tanlov.qoldiqMatn[g.kalit]; }
        importReja(); chizish(importEkrani(), true);
      });
      quti.appendChild(belgi); quti.appendChild(inp); quti.appendChild(xato);
      k.appendChild(quti);
      var t = importNomi(g, false) + ': hozir ' + Calc.sumFormat(g.joriy) + ' → keyin ' + Calc.sumFormat(g.keyin) + ' (importdan ' + importIshorali(g.delta) + ')' + (g.boshlangich !== null ? ' · boshlang\'ich qoldiq: ' + Calc.sumFormat(g.boshlangich) : '') + (g.boshlangichYangi !== null ? ' · boshlang\'ich qoldiq: ' + Calc.sumFormat(g.boshlangichYangi) : '');
      var st = el('div', t, 'yozuv-izoh import-qator import-keyin'); st.setAttribute('data-hisob', g.kalit);
      k.appendChild(st);
      if (g.qoldiqOgoh) k.appendChild(el('div', g.qoldiqOgoh, 'yozuv-izoh import-muammo'));
    });
    if (mavjudBor) {
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.id = 'imp-mavjud-qoldiq'; cb.checked = !!joriy.tanlov.mavjudQoldiq;
      cb.addEventListener('change', function () { joriy.tanlov.mavjudQoldiq = cb.checked; importReja(); chizish(importEkrani(), true); });
      var lb = el('label', undefined, 'import-belgi'); lb.appendChild(cb); lb.appendChild(document.createTextNode(' Mavjud hisoblarning boshlang\'ich qoldig\'ini ham o\'zgartirish (tasdiq; belgilanmasa faqat yangi hisoblar uchun)'));
      k.appendChild(lb);
    }
    return k;
  }

  function importEkrani() {
    var bloklar = [orqagaTugmasi(), el('h1', 'Fayldan yuklash')];
    if (!imp) { bloklar.push(el('p', 'Fayl tanlanmagan.', 'xira')); return bloklar; }
    var joriy = imp;
    bloklar.push(el('p', 'Fayl: ' + joriy.fayl, 'xira import-fayl'));
    if (joriy.faza === 'oqilmoqda') { var p = el('p', 'Fayl o\'qilmoqda…', 'xira'); p.id = 'import-holat'; bloklar.push(p); return bloklar; }
    if (joriy.faza === 'yozilmoqda') { var p2 = el('p', 'Yozilmoqda… Oynani yopmang.', 'xira'); p2.id = 'import-holat'; bloklar.push(p2); return bloklar; }
    if (joriy.faza === 'xato') {
      var ek = el('div', joriy.xato, 'xato-karta'); ek.id = 'import-xato'; ek.setAttribute('role', 'alert'); bloklar.push(ek);
      bloklar.push(el('p', 'Hech narsa o\'zgarmadi.', 'xira'));
      return bloklar;
    }
    if (joriy.faza === 'tayyor') {
      var tk = karta(); tk.id = 'import-tayyor-karta';
      tk.appendChild(el('h2', '✓ Yuklandi'));
      var n = joriy.natija;
      tk.appendChild(el('p', n.yozuvlar + ' ta yozuv' + (n.qarzlar ? ' va ' + n.qarzlar + ' ta qarz (' + n.qarzAmal + ' amal)' : '') + ' yuklandi' + (n.kategoriyalar ? ', ' + n.kategoriyalar + ' ta yangi kategoriya' : '') + (n.hisoblar ? ', ' + n.hisoblar + ' ta yangi hisob' : '') + '.', 'yozuv-nom'));
      if (n.hisoblar) tk.appendChild(el('p', 'Yangi hisoblarning boshlang\'ich qoldig\'i 0 qo\'yildi. Hisob qoldig\'i haqiqiyga to\'g\'ri kelmasa, "Hisoblar" bo\'limida boshlang\'ich qoldiqni tuzating.', 'xira'));
      tk.appendChild(el('p', 'Xato bo\'lsa: Menyu → Profil → "Oxirgi yuklashni bekor qilish".', 'xira'));
      var bosh = tugma('Bosh sahifaga', 'asosiy-tugma', function () { imp = null; korsat('bosh'); });
      bosh.id = 'import-tayyor';
      tk.appendChild(bosh);
      bloklar.push(tk);
      return bloklar;
    }

    // ---- moslash va oldindan ko'rish ----
    var ustunKarta = karta(); ustunKarta.id = 'import-ustunlar';
    ustunKarta.appendChild(el('h2', 'Ustunlar'));
    ustunKarta.appendChild(el('p', 'Ilova ustunlarni nomidan taxmin qildi. Noto\'g\'ri bo\'lsa, to\'g\'rilang.', 'xira'));
    var variantlar = [['-1', '— yo\'q —']].concat(joriy.nomlar.map(function (nom, i) { return [String(i), ustunHarfi(i) + ': ' + (nom || '(nomsiz)')]; }));
    IMP_USTUNLAR.forEach(function (m) {
      var t = tanlov('imp-u-' + m, ImportSof.MAYDON_NOMLARI[m] + (m === 'sana' || m === 'summa' ? ' (majburiy)' : ''), variantlar, String(joriy.xarita[m]), function (v) {
        joriy.xarita[m] = parseInt(v, 10); importQatorlarniQayta(); chizish(importEkrani(), true);
      });
      ustunKarta.appendChild(t.quti);
    });
    bloklar.push(ustunKarta);
    if (!joriy.reja) {
      bloklar.push(el('p', 'Davom etish uchun "Sana va vaqt" va "Summa" ustunlarini tanlang.', 'xato-karta'));
      return bloklar;
    }
    var r = joriy.reja, j = r.jami;
    if (!j.jami) { bloklar.push(el('p', 'Sarlavhadan keyin qator yo\'q.', 'xato-karta')); return bloklar; }

    // Tur aniqlash
    if (r.turGuruhlari.length) {
      var tk2 = karta(); tk2.id = 'import-turlar';
      tk2.appendChild(el('h2', 'Daromad yoki xarajat'));
      tk2.appendChild(el('p', 'Tartib: "Tur" ustuni → sizning tanlovingiz → summa manfiy (xarajat) → summa rangi (qizil — xarajat, yashil — daromad) → bo\'lmasa kategoriya bo\'yicha tanlov (standart: xarajat). Usul: manfiy belgi ' + r.usullar.belgi + ' ta, rang ' + r.usullar.rang + ' ta, kategoriya tanlovi ' + r.usullar.tanlov + ' ta qator.', 'xira import-usul'));
      r.turGuruhlari.forEach(function (g, i) {
        var q = tanlov('imp-t-' + i, g.korsatma + ' — ' + g.soni + ' qator (belgi ' + g.belgi + ', rang ' + g.rang + ', tanlov ' + g.tanlov + ')',
          [['', 'Avtomatik'], ['xarajat', 'Xarajat'], ['daromad', 'Daromad']], joriy.tanlov.turTanlovi[g.kalit] || '', function (v) {
            if (v) joriy.tanlov.turTanlovi[g.kalit] = v; else delete joriy.tanlov.turTanlovi[g.kalit];
            importReja(); chizish(importEkrani(), true);
          });
        tk2.appendChild(q.quti);
      });
      bloklar.push(tk2);
    }
    // Kategoriyalar va hisoblar: har nom bir marta
    function guruhKartasi(sarlavha, id, royxat, mavjudlar, kat) {
      if (!royxat.length) return;
      var k = karta(); k.id = id;
      k.appendChild(el('h2', sarlavha));
      royxat.forEach(function (g, i) {
        if (!g.soni) return;
        var nomi = kat ? g.korsatma + ' (' + TUR_NOMI[g.tur].toLowerCase() + ')' : (g.nom || '(hisobsiz)');
        var v = [];
        if (kat || g.nom) v.push(['__yangi', 'Yangi yaratish: ' + (kat ? g.yangiNom : g.nom)]); else v.push(['__yoq', '— tanlanmagan (bu qatorlar yuklanmaydi)']);
        mavjudlar.filter(function (x) { return !kat || x.tur === g.tur; }).forEach(function (x) { v.push([x.id, x.nom]); });
        var q = tanlov('imp-' + id + '-' + i, nomi + ' — ' + g.soni + ' qator', v, g.id || (g.nom || kat ? '__yangi' : '__yoq'), function (val) {
          var t = kat ? joriy.tanlov.kategoriya : joriy.tanlov.hisob, kalit = g.kalit;
          if (val === '__yoq') delete t[kalit]; else t[kalit] = val === '__yangi' ? { yangi: true } : { id: val };
          importReja(); chizish(importEkrani(), true);
        });
        k.appendChild(q.quti);
      });
      bloklar.push(k);
    }
    guruhKartasi('Kategoriyalar', 'import-kategoriyalar', r.kategoriyalar, malumot.kategoriyalar.filter(function (x) { return !x.arxivlangan; }), true);
    guruhKartasi('Hisoblar', 'import-hisoblar', r.hisoblar, faolHisoblar(), false);
    var yh = el('p', 'Yangi hisoblar: ' + r.hisobOgoh.yangi + ' ta (fayldagi noyob hisob nomlari: ' + r.hisobOgoh.noyob + ' ta)', 'yozuv-nom'); yh.id = 'import-yangi-hisoblar';
    bloklar.push(yh);
    if (r.hisobOgoh.katta) {
      var ko = el('div', 'DIQQAT: ' + r.hisobOgoh.yangi + ' ta YANGI hisob yaratiladi (fayldagi noyob hisob nomlari: ' + r.hisobOgoh.noyob + ' ta). Bu odatda nomlarni noto\'g\'ri o\'qishdan bo\'ladi. Yuklashdan oldin yuqoridagi "Hisoblar" ro\'yxatini tekshiring: noto\'g\'ri nomlarni mavjud hisobga biriktiring. Yuklash qo\'shimcha tasdiq so\'raydi.', 'xato-karta'); ko.id = 'import-katta-ogoh'; ko.setAttribute('role', 'alert');
      bloklar.push(ko);
    }
    var qk = importQoldiqKartasi(joriy, r); if (qk) bloklar.push(qk);

    if (r.jami.qarz || r.qarzNomlar.length) bloklar.push(importQarzKartasi(joriy, r));

    if (r.rangOgoh.katta) {
      var ro = el('div', 'DIQQAT: Rang o\'qilmadi, hamma qator xarajat deb olinmoqda (' + r.rangOgoh.qatorlar + ' ta qator). Kategoriya bo\'yicha tekshiring: "Daromad yoki xarajat" bo\'limida daromad kategoriyalarini "Daromad" deb belgilang. Yuklash qo\'shimcha tasdiq so\'raydi.', 'xato-karta'); ro.id = 'import-rang-ogoh'; ro.setAttribute('role', 'alert');
      bloklar.push(ro);
    }

    // Takrorlar
    var tkk = karta(); tkk.id = 'import-takror-karta';
    tkk.appendChild(el('h2', 'Takroriy qatorlar'));
    tkk.appendChild(el('p', 'Takror: ID bo\'yicha (oldin yuklangan) yoki sana, summa, kategoriya va izoh bir xil bo\'lgan mavjud yozuv. Bir fayl ikki marta yuklansa ham ikkilanmaydi.', 'xira'));
    var tt = tanlov('imp-takror', 'Takrorlar (' + j.takror + ' ta)', [['otkaz', 'O\'tkazib yuborish (tavsiya)'], ['yuklash', 'Baribir yuklash']], joriy.tanlov.takror, function (v) { joriy.tanlov.takror = v; importReja(); chizish(importEkrani(), true); });
    tkk.appendChild(tt.quti);
    bloklar.push(tkk);

    // Oldindan ko'rish
    var kk = karta(); kk.id = 'import-korinish';
    kk.appendChild(el('h2', 'Oldindan ko\'rish'));
    var hisobot = el('p', 'Faylda ' + j.jami + ' ta qator: ' + j.yuklanadi + ' ta yozuv' + (j.qarzAmal ? ' va ' + j.qarzAmal + ' ta qarz amali (' + j.qarz + ' ta qarz)' : '') + ' yuklanadi, ' + j.takror + ' ta takror, ' + j.otkazildi + ' ta o\'tkazib yuboriladi, ' + j.xato + ' ta xato.' + (j.yaxlit ? ' (' + j.yaxlit + ' ta summa kasrli edi, yaxlitlandi.)' : '') + (j.tozalangan ? ' ' + j.tozalangan + ' ta qatorda nom ichidagi "summa valyuta" qismi ajratib tashlandi.' : '') + (j.ogoh ? ' ' + j.ogoh + ' ta qatorda ogohlantirish bor.' : ''), 'yozuv-nom');
    hisobot.id = 'import-hisobot';
    kk.appendChild(hisobot);
    var ts = r.turSoni, us = r.usullar;
    var tj = el('p', 'xarajat: ' + ts.xarajat + ' ta, daromad: ' + ts.daromad + ' ta, o\'tkazma: ' + ts.otkazma + ' ta, qarz: ' + ts.qarz + ' ta (' + ts.qarzAmal + ' amal)', 'yozuv-nom'); tj.id = 'import-tur-jami'; kk.appendChild(tj);
    var tu = el('p', 'Aniqlash usuli: summa shrifti rangi ' + us.rang + ' ta, manfiy summa ' + us.belgi + ' ta, "Tur" ustuni/o\'tkazma ' + (us.tur + us.otkazma) + ' ta, kategoriya bo\'yicha tanlov (standart: xarajat) ' + us.tanlov + ' ta qator.', 'xira'); tu.id = 'import-usul-jami'; kk.appendChild(tu);
    kk.appendChild(el('p', 'Hozircha hech narsa yozilmadi. "Yuklash" tugmasini bosmaguningizcha ma\'lumotingiz o\'zgarmaydi.', 'xira'));
    var birinchilar = r.qatorlar.filter(function (q) { return q.holat === 'yuklanadi' && q.yozuv; }).slice(0, 10);
    if (birinchilar.length) kk.appendChild(el('p', 'Birinchi ' + birinchilar.length + ' ta yozuv:', 'yozuv-nom'));
    birinchilar.forEach(function (q) { kk.appendChild(el('div', importQatorMatni(q), 'yozuv-izoh import-qator')); });
    var muammo = r.qatorlar.filter(function (q) { return q.holat !== 'yuklanadi' || q.ogoh; });
    if (muammo.length) {
      kk.appendChild(el('p', 'Yuklanmaydigan yoki ogohlantirishli qatorlar (' + muammo.length + ' ta):', 'yozuv-nom'));
      muammo.slice(0, 20).forEach(function (q) { kk.appendChild(el('div', 'Qator ' + q.n + ': ' + (q.sabab || q.ogoh) + (q.kod ? ' [' + q.kod + ']' : ''), 'yozuv-izoh import-muammo')); });
      if (muammo.length > 20) kk.appendChild(el('div', 'va yana ' + (muammo.length - 20) + ' ta…', 'yozuv-izoh'));
    }
    if (joriy.xato) { var xk = el('div', joriy.xato, 'xato-karta'); xk.id = 'import-xato'; xk.setAttribute('role', 'alert'); kk.appendChild(xk); }
    var yuk = tugma('Yuklash (' + j.yuklanadi + ' ta yozuv' + (j.qarzAmal ? ', ' + j.qarzAmal + ' ta qarz amali' : '') + ')', 'asosiy-tugma', importYuklash);
    yuk.id = 'import-yuklash';
    yuk.disabled = !(j.yuklanadi || j.qarzAmal);
    kk.appendChild(yuk);
    bloklar.push(kk);
    return bloklar;
  }

  function importYuklash() {
    if (!yozishMumkin()) return;
    var joriy = imp;
    if (!joriy || joriy.faza !== 'moslash' || !joriy.reja || !(joriy.reja.jami.yuklanadi || joriy.reja.jami.qarzAmal)) return;
    var ro = joriy.reja.rangOgoh;
    if (ro && ro.katta && !window.confirm('DIQQAT: Rang o\'qilmadi, hamma qator xarajat deb olinmoqda (' + ro.qatorlar + ' ta qator).\n\nKategoriya bo\'yicha tekshirdingizmi (daromad kategoriyalari "Daromad" deb belgilanganmi)? Baribir yuklansinmi?')) return;
    var ho = joriy.reja.hisobOgoh;
    if (ho && ho.katta && !window.confirm('DIQQAT: ' + ho.yangi + ' ta YANGI hisob yaratiladi (fayldagi noyob hisob nomlari: ' + ho.noyob + ' ta).\n\nBu odatda nomlarni noto\'g\'ri o\'qishdan bo\'ladi. Hisoblar ro\'yxatini tekshirdingizmi? Baribir yuklansinmi?')) return;
    var paket = ImportSof.tayyorla(joriy.reja, {
      yangiId: Data.yangiId, vaqt: Date.now() - joriy.reja.jami.yuklanadi - joriy.reja.jami.qarz - 200,
      hisobTuri: Calc.hisobTuriTaxmin, hisobRang: function (t) { return Calc.HISOB_RANGLARI[t]; }, hisobBelgi: function (t) { return Calc.HISOB_BELGISI[t]; },
      katRang: function (nom) { return Ikonlar.boshlangich(nom).rang; }, katBelgi: function (nom) { return Ikonlar.boshlangich(nom).belgi; }
    });
    joriy.faza = 'yozilmoqda'; joriy.xato = '';
    chizish(importEkrani(), true);
    // bitta tranzaksiyada yozish: xato bo'lsa hech narsa o'zgarmaydi
    Data.importYozish(paket, joriy.fayl).then(yuklash).then(function () {
      joriy.faza = 'tayyor';
      joriy.natija = { yozuvlar: paket.yozuvlar.length, qarzlar: paket.qarzlar.length, qarzAmal: joriy.reja.jami.qarzAmal, kategoriyalar: paket.kategoriyalar.length, hisoblar: paket.hisoblar.length };
      if (imp === joriy) chizish(importEkrani(), true);
    }).catch(function (e) {
      joriy.faza = 'moslash';
      joriy.xato = xatoKodBilan('Yozib bo\'lmadi: ' + (e && e.message ? e.message : e) + '. Hech narsa o\'zgarmadi.', 'IMPORT_YOZISH');
      if (imp === joriy) chizish(importEkrani(), true);
    });
  }

  // Profil: "Fayldan yuklash" kartasi va "Oxirgi yuklashni bekor qilish"
  function importKartasi() {
    var k = karta();
    k.id = 'import-karta';
    k.appendChild(el('h2', 'Fayldan yuklash'));
    k.appendChild(el('p', 'Excel (.xlsx) faylidagi daromad, xarajat va o\'tkazmalarni yuklang. Fayl qurilmadan chiqmaydi. Yuklashdan oldin nimalar yuklanishini ko\'rasiz va tasdiqlaysiz.', 'xira'));
    var kiritish = document.createElement('input');
    kiritish.type = 'file'; kiritish.id = 'import-fayl'; kiritish.hidden = true;
    kiritish.accept = '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    kiritish.addEventListener('change', function () {
      var f = kiritish.files && kiritish.files[0];
      kiritish.value = '';
      if (f) importBoshlash(f);
    });
    var tanla = tugma('Excel faylini tanlash (.xlsx)', 'ikkinchi-tugma yozish-amal', function () { if (yozishMumkin()) kiritish.click(); });
    tanla.id = 'import-tanlash';
    k.appendChild(tanla);
    k.appendChild(kiritish);
    var quti = el('div', undefined, 'import-bekor-quti');
    k.appendChild(quti);
    Data.olish('sozlamalar', Data.IMPORT_KALITI).then(function (t) {
      if (!t || !t.oxirgi || !(t.oxirgi.yozuvlar.length || (t.oxirgi.qarzlar || []).length)) return;
      var o = t.oxirgi, v = Calc.hozir(new Date(o.vaqt));
      quti.appendChild(el('p', 'Oxirgi yuklash: ' + Calc.sanaKorsat(v.sana) + ' ' + v.vaqt + ', ' + o.yozuvlar.length + ' ta yozuv' + ((o.qarzlar || []).length ? ', ' + o.qarzlar.length + ' ta qarz' : '') + (o.fayl ? ' (' + o.fayl + ')' : '') + '.', 'xira'));
      var b = tugma('Oxirgi yuklashni bekor qilish', 'xavfli-tugma yozish-amal', function () {
        if (!yozishMumkin()) return;
        if (!window.confirm('Oxirgi yuklash bekor qilinsinmi?\n\n' + o.yozuvlar.length + ' ta yuklangan yozuv' + ((o.qarzlar || []).length ? ' va ' + o.qarzlar.length + ' ta qarz (to\'lovlari bilan)' : '') + ' o\'chiriladi (yuklangandan keyin tahrirlangan bo\'lsa ham). Ular yaratgan kategoriya va hisoblar — faqat boshqa joyda ishlatilmasa. Boshqa ma\'lumotingizga tegilmaydi.')) return;
        b.disabled = true;
        Data.importBekor().then(yuklash).then(function () { qisqaXabar('Yuklash bekor qilindi'); chizish(profilEkrani(), true); })
          .catch(function (e) { b.disabled = false; qisqaXabar(xatoKodBilan('Bekor qilib bo\'lmadi: ' + (e && e.message ? e.message : e), 'IMPORT_BEKOR')); });
      });
      b.id = 'import-bekor';
      quti.appendChild(b);
    });
    return k;
  }

  // Rozilik matni (Profil va salomlashuv ekrani uchun bir xil): "Google bilan kirish" tugmasini bosish = shunga rozilik
  function roziliMatniYasash() {
    var rozilik = el('div', undefined, 'rozilik-matn');
    rozilik.id = 'rozilik-matn';
    rozilik.appendChild(el('p', 'Google bilan kirsangiz:', 'yozuv-nom'));
    [
      'ma\'lumotlaringiz (hisoblar, yozuvlar, qarzlar va boshqalar) serverga saqlanadi va boshqa qurilmalaringizda ham ko\'rinadi;',
      'ularni faqat siz, o\'z akkauntingiz bilan ko\'rasiz;',
      'serverda ma\'lumot shifrlanmagan: ilova dasturchisi texnik jihatdan ko\'ra oladi;',
      'istalgan vaqtda "Hisobni o\'chirish" bilan serverdagi hammasini o\'chira olasiz.'
    ].forEach(function (m) { rozilik.appendChild(el('p', '• ' + m, 'xira')); });
    var mh = el('p', undefined, 'xira');
    mh.appendChild(document.createTextNode('Kirish tugmasini bosish — shunga rozilik. '));
    var ma = el('a', 'Maxfiylik va foydalanish shartlari', 'rozilik-havola');
    ma.id = 'rozilik-havola'; ma.href = 'maxfiylik.html'; ma.target = '_blank'; ma.rel = 'noopener';
    mh.appendChild(ma);
    rozilik.appendChild(mh);
    return rozilik;
  }

  // ---- Salomlashuv ekrani (18.1): ilova birinchi ochilganda; tanlov qurilmada esda qoladi ----
  function salomEkrani() {
    if (document.getElementById('salom-ekran')) return;
    var parda = el('div', undefined, 'salom-ekran');
    parda.id = 'salom-ekran';
    parda.setAttribute('role', 'dialog');
    parda.setAttribute('aria-modal', 'true');
    parda.setAttribute('aria-label', 'Xush kelibsiz');
    var ichki = el('div', undefined, 'salom-ichki');
    var belgi = document.createElement('img');
    belgi.src = 'icons/icon.svg'; belgi.alt = ''; belgi.className = 'salom-belgi'; belgi.width = 72; belgi.height = 72;
    ichki.appendChild(belgi);
    ichki.appendChild(el('h1', 'Xush kelibsiz'));
    ichki.appendChild(el('p', 'Ma\'lumotlaringiz serverda saqlanadi va barcha qurilmalaringizda ko\'rinadi. Telefon yo\'qolsa ham hammasi qaytadi.', 'salom-izoh'));
    ichki.appendChild(roziliMatniYasash());
    var xato = el('div', undefined, 'xato-matn'); xato.id = 'salom-xato'; xato.setAttribute('role', 'alert');
    var kir = tugma('Google bilan kirish', 'asosiy-tugma salom-google', function () {
      if (navigator.onLine === false) { xato.textContent = xatoKodBilan('Internet yo\'q. Kirish uchun internetga ulaning yoki kirmasdan davom eting (ilova internetsiz ishlayveradi).', 'NETWORK_OFFLINE'); return; }
      kir.disabled = true; kir.textContent = 'Tekshirilmoqda…'; xato.textContent = '';
      Sinxron.rozilikBelgisiniQoy();   // tugmani bosish = rozilik
      Kirish.googleBilanKirish().then(function (n) {
        if (n.ok) return;   // sahifa Google ga o'tmoqda
        kir.disabled = false; kir.textContent = 'Google bilan kirish';
        xato.textContent = n.internetYoq ? xatoKodBilan('Serverga ulanib bo\'lmadi. Internetni tekshirib, qayta urinib ko\'ring yoki kirmasdan davom eting.', 'NETWORK') : xatoKodBilan(n.xato || 'Kirib bo\'lmadi.', Kirish.holat().xatoKodi || 'AUTH_UNKNOWN');
      });
    });
    kir.id = 'salom-google';
    ichki.appendChild(kir);
    ichki.appendChild(xato);
    var davom = tugma('Hozircha kirmasdan davom etish', 'salom-davom', function () {
      Salom.tanlovYoz('davom');
      Salom.bugunEslatmasizBelgila();
      if (parda.parentNode) parda.parentNode.removeChild(parda);
      document.body.style.overflow = '';
    });
    davom.id = 'salom-davom';
    ichki.appendChild(davom);
    parda.appendChild(ichki);
    document.body.appendChild(parda);
    document.body.style.overflow = 'hidden';
    kir.focus();
  }

  // Salomlashuv kerakmi: tanlov yo'q; kirgan bo'lsa yoki bu qurilmada o'z ma'lumoti bo'lsa (eski foydalanuvchi) — chiqmaydi, tanlov o'zi belgilanadi
  function salomniKorsat(h) {
    if (Salom.tanlovOl()) return Promise.resolve();
    if (h.kirgan) { Salom.tanlovYoz('kirdi'); return Promise.resolve(); }
    return Data.hammasiniOqish().then(function (m) {
      if (!SinxronSof.mahalliyBoshmi(m)) { Salom.tanlovYoz('davom'); return; }
      salomEkrani();
    });
  }

  // ---- Yumshoq eslatma (18.1): kirmaganlarga, bosh sahifada, kuniga bir marta, yopilsa 7 kun qaytmaydi ----
  function eslatmaKartasi() {
    if (Kirish.holat().kirgan || !Salom.tanlovOl() || !Salom.eslatmaKerakmi()) return null;
    Salom.eslatmaKorsatildi();
    var k = karta();
    k.classList.add('eslatma-karta');
    k.id = 'eslatma-karta';
    k.appendChild(el('p', 'Ma\'lumotlaringiz faqat shu qurilmada. Saqlab qo\'yish uchun Google bilan kiring.', 'yozuv-nom'));
    var qator = el('div', undefined, 'tasdiq-qator');
    var kir = tugma('Kirish', 'asosiy-tugma', function () { ochish(menyuEkrani, false); ochish(profilEkrani, false); });
    kir.id = 'eslatma-kirish';
    var yop = tugma('Yopish', 'ikkinchi-tugma', function () { Salom.eslatmaYop(); if (k.parentNode) k.parentNode.removeChild(k); });
    yop.id = 'eslatma-yopish';
    yop.setAttribute('aria-label', 'Eslatmani yopish (7 kun qaytmaydi)');
    qator.appendChild(kir); qator.appendChild(yop);
    k.appendChild(qator);
    return k;
  }

  // ---- Sinxronlash (S5): holat, birinchi sinxron (tanlovsiz: server yutadi), "Hozir sinxronlash" ----
  var sinxronUI = { band: false, progress: '', xato: '', natija: '', imzo: '' };
  function sinxronMatni() {
    var h = Sinxron.holat();
    return SinxronSof.holatMatni(h);
  }
  // Ko'rinib turgan sinxron matnlarini (Profil kartasida) qayta chizmasdan yangilaydi
  function sinxronMatnlari() {
    var h = Sinxron.holat(), q = function (id) { return document.getElementById(id); };
    var m = q('sinxron-holat'), p = q('sinxron-progress'), x = q('sinxron-xato'), n = q('sinxron-natija');
    if (m) m.textContent = sinxronMatni();
    if (p) p.textContent = sinxronUI.progress || (h.ishlayapti || h.tur === 'boshlanmoqda' ? h.jarayon : '') || '';
    if (x) x.textContent = (h.tur === 'xato' || h.tur === 'internet-yoq') && h.xato ? xatoKodBilan(h.xato, h.kod) : sinxronUI.xato;
    if (n) n.textContent = sinxronUI.natija;
    ['sinxron-roziman', 'sinxron-hozir', 'sinxron-qayta'].forEach(function (id) { var t = q(id); if (t) t.disabled = sinxronUI.band || h.ishlayapti; });
  }
  // Sinxron xatosi oynasi (telefonda F12 siz): xato KODI, qisqa sabab, kutayotgan o'zgarishlar soni, rad etilgan qatorlar, "Qayta urinish" va "Kodni nusxalash"
  var OTA_NOMI = { hisoblar: 'Hisob', kategoriyalar: 'Kategoriya', qarzlar: 'Qarz' };
  function radMatni(r) {
    var m = (Yuklash.NOMLAR[r.jadval] || r.jadval) + ' · ' + (r.kod || '') + ' · ' + String(r.id).slice(0, 8) + (r.tavsif ? ' · ' + r.tavsif : '') + ' — ' + r.sabab;
    (r.ota || []).forEach(function (o) { m += '\n   ↳ ' + (OTA_NOMI[o.jadval] || o.jadval) + ': ' + (o.nom ? o.nom + ' ' : '') + '(id ' + String(o.id).slice(0, 8) + '…) serverda topilmadi' + (o.mahalliy ? ' (qurilmada bor: keyingi urinishda yuboriladi)' : ' (qurilmada ham yo\'q)'); });
    return m;
  }
  function sinxronXatoMatnlari(h) {
    var sabab = String(h.xato || '').replace(/\n?\(kod: [^)]*\)\s*$/, '').trim();
    var radlar = h.rad || [], royxat = radlar.slice(0, 10).map(radMatni);
    var kod = h.kod || (radlar.length ? (radlar[radlar.length - 1].kod || 'SYNC_REJECTED') : '');
    var qoldi = radlar.length - royxat.length;
    var nusxa = ['Chuntak AI ' + VERSIYA + ' — sinxron holati', 'Kod: ' + (kod || '—'), 'Sabab: ' + (sabab || '—'), 'Kutayotgan o\'zgarishlar: ' + (h.soni || 0), 'Rad etilgan qatorlar: ' + radlar.length].concat(royxat).concat(qoldi > 0 ? ['va yana ' + qoldi + ' ta'] : []).join('\n');
    return { sabab: sabab, royxat: royxat, qoldi: qoldi, kod: kod, nusxa: nusxa };
  }
  function matnniNusxala(m) {
    function eskiUsul() {
      var ta = document.createElement('textarea'); ta.value = m; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta); return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(m).then(function () { return true; }, function () { return eskiUsul(); });
    return Promise.resolve(eskiUsul());
  }
  function sinxronXatoOynasi() {
    pastkiOyna('Sinxronlash xatosi', function (oyna, yop) {
      var tana = el('div', undefined, 'sinxron-xato-oyna'); tana.id = 'sinxron-xato-oyna';
      function chiz() {
        var h = Sinxron.holat(), m = sinxronXatoMatnlari(h);
        tana.textContent = '';
        var kodEl = el('div', m.kod || '—', 'sinxron-xato-kod'); kodEl.id = 'sinxron-xato-kod'; tana.appendChild(kodEl);
        tana.appendChild(el('p', m.sabab || (h.rad && h.rad.length ? 'Ba\'zi qatorlar serverga qabul qilinmadi (ro\'yxat pastda).' : 'Xato yo\'q.'), 'sinxron-xato-sabab'));
        tana.appendChild(el('p', 'Kutayotgan o\'zgarishlar: ' + (h.soni || 0) + ' ta. Ular shu qurilmada saqlangan, yo\'qolmaydi.', 'xira sinxron-xato-soni'));
        if (m.royxat.length) {
          tana.appendChild(el('p', 'Serverga o\'tmagan qatorlar: jami ' + h.rad.length + ' ta' + (m.qoldi > 0 ? ' (birinchi ' + m.royxat.length + ' tasi)' : '') + ':', 'yozuv-nom'));
          m.royxat.forEach(function (t) { var d = el('div', t, 'yozuv-izoh import-qator'); d.style.whiteSpace = 'pre-line'; tana.appendChild(d); });
          if (m.qoldi > 0) tana.appendChild(el('div', 'va yana ' + m.qoldi + ' ta', 'yozuv-izoh'));
          tana.appendChild(el('p', 'Bog\'liqlik xatosi bo\'lgan qatorlar ota qator yuborilgach avtomatik qayta yuboriladi; "Qayta urinish" ularni hoziroq qayta yuboradi.', 'xira'));
        }
        var qayta = tugma('Qayta urinish', 'asosiy-tugma', function () {
          qayta.disabled = true; qayta.textContent = 'Yuborilmoqda…';
          Sinxron.yurgiz('qolda').then(function () { chiz(); sinxronMatnlari(); });
        });
        qayta.id = 'sinxron-xato-qayta'; tana.appendChild(qayta);
        var nus = tugma('Kodni nusxalash', 'ikkinchi-tugma', function () {
          matnniNusxala(m.nusxa).then(function (ok) { nus.textContent = ok ? 'Nusxalandi ✓' : 'Nusxalab bo\'lmadi'; });
        });
        nus.id = 'sinxron-xato-nusxa'; tana.appendChild(nus);
        var prof = tugma('Profil va sinxronlash', 'ikkinchi-tugma', function () { yop(false); ochish(menyuEkrani, false); ochish(profilEkrani, false); });
        tana.appendChild(prof);
      }
      chiz();
      oyna.appendChild(tana);
    });
  }

  // Kartaning "shakli" (qaysi tugmalar bor): faqat shakl o'zgarsa kartani qayta chizamiz, aks holda faqat matnlar yangilanadi (tugma bosilayotganda miltillamasin)
  function sinxronImzosi() {
    var h = Sinxron.holat();
    return [Kirish.holat().kirgan, h.tayyor, h.rozilik, h.tur === 'xato' || h.tur === 'internet-yoq', !!h.ziddiyat, (h.rad || []).length].join('|');
  }
  function sinxronKartasi(h) {
    sinxronUI.imzo = sinxronImzosi();
    var holat = Sinxron.holat();
    var k = karta();
    k.classList.add('sinxron-karta');
    k.appendChild(el('h2', 'Sinxronlash'));
    var m = el('p', sinxronMatni(), 'sinxron-holat');
    m.id = 'sinxron-holat';
    k.appendChild(m);
    var xatoli = holat.tur === 'xato' || holat.tur === 'internet-yoq';
    if (holat.tayyor) {
      k.appendChild(el('p', 'O\'zgarishlaringiz internet bor paytda avtomatik serverga yuboriladi, boshqa qurilmadagi o\'zgarishlar avtomatik olinadi. Internet yo\'q bo\'lsa o\'zgarishlar shu qurilmada saqlanadi va ulanganda yuboriladi.', 'xira'));
      var hozir = tugma('Hozir sinxronlash', 'asosiy-tugma', function () {
        if (navigator.onLine === false) { sinxronUI.xato = xatoKodBilan('Internet yo\'q. O\'zgarishlar saqlanadi va internet qaytganda avtomatik yuboriladi.', 'NETWORK_OFFLINE'); sinxronMatnlari(); return; }
        sinxronUI.xato = ''; sinxronUI.natija = ''; sinxronUI.progress = 'Sinxronlanmoqda…'; sinxronMatnlari();
        Sinxron.yurgiz('qolda', { progress: function (a, b) { sinxronUI.progress = 'Yuborilmoqda: ' + a + ' / ' + b; sinxronMatnlari(); } }).then(function (n) {
          sinxronUI.progress = '';
          if (!n.ok && n.xato) sinxronUI.xato = xatoKodBilan(n.xato, n.kod);
          sinxronMatnlari();
        });
      });
      hozir.id = 'sinxron-hozir';
      k.appendChild(hozir);
      if (holat.ziddiyat) k.appendChild(el('p', 'To\'qnashuv: ' + holat.ziddiyat + ' ta qatorni boshqa qurilma ham o\'zgartirgan edi. Qoida: oxirgi yuborilgan o\'zgarish saqlanadi.', 'xira'));
      if (holat.rad && holat.rad.length) k.appendChild(el('p', 'Serverga yuborilmagan ' + holat.rad.length + ' ta qator (serverdagi qoidalarga mos emas): ' + holat.rad.slice(0, 3).map(function (r) { return Yuklash.NOMLAR[r.jadval] + ' — ' + r.sabab; }).join('; ') + '. Ularni tahrirlab, qayta saqlang.', 'xato-matn'));
    } else if (!holat.rozilik) {
      // Rozilik yo'q (eski kirish yoki boshqa akkaunt): avtomatik boshlanmaydi, avval rozilik so'raladi
      k.appendChild(el('p', holat.tur === 'boshqa-akkaunt' ? 'Bu qurilmadagi ma\'lumot boshqa akkaunt bilan sinxronlangan edi. Hozirgi akkaunt bilan sinxronlash uchun rozilik kerak.' : 'Sinxronlash yoqilmagan. Yoqsangiz, ma\'lumotlaringiz serverga saqlanadi va boshqa qurilmalaringizda ham ko\'rinadi; ularni faqat siz ko\'rasiz; serverda ma\'lumot shifrlanmagan va dasturchi texnik jihatdan ko\'ra oladi.', 'xira'));
      var roz = tugma('Roziman, sinxronlashni yoqish', 'asosiy-tugma', function () { sinxronUI.xato = ''; Sinxron.rozilikBer().then(function () { sinxronMatnlari(); }); });
      roz.id = 'sinxron-roziman';
      k.appendChild(roz);
    } else if (xatoli) {
      k.appendChild(el('p', 'Birinchi sinxronlash tugamadi. Shu qurilmadagi ma\'lumotga tegilmadi.', 'xira'));
    } else {
      k.appendChild(el('p', 'Birinchi sinxronlash o\'zi boshlanadi: serverda ma\'lumot bo\'lsa, shu qurilma serverdagidek bo\'ladi; serverda ma\'lumot bo\'lmasa, shu qurilmadagi ma\'lumot serverga yuklanadi.', 'xira'));
    }
    if (xatoli) {
      var qayta = tugma('Qayta urinish', 'ikkinchi-tugma', function () { sinxronUI.xato = ''; Sinxron.qaytaUrinish().then(function () { sinxronMatnlari(); }); });
      qayta.id = 'sinxron-qayta';
      k.appendChild(qayta);
    }
    var p = el('div', undefined, 'yuklash-progress'); p.id = 'sinxron-progress'; p.setAttribute('role', 'status'); p.setAttribute('aria-live', 'polite');
    var n = el('div', undefined, 'yuklash-natija'); n.id = 'sinxron-natija';
    var x = el('div', undefined, 'xato-matn'); x.id = 'sinxron-xato'; x.setAttribute('role', 'alert');
    k.appendChild(p); k.appendChild(n); k.appendChild(x);
    setTimeout(sinxronMatnlari, 0);
    return k;
  }

  // Xato matniga qisqa texnik kod qo'shadi (skrinshotdan sababni aniq bilish uchun)
  function xatoKodBilan(matn, kod) { return matn + (kod ? '\n(kod: ' + kod + ')' : ''); }

  // ---- Maxfiylik va hisobni o'chirish (S7) ----
  var hisobOchirildiMatni = '';
  function maxfiylikKartasi() {
    var k = karta();
    k.appendChild(el('h2', 'Maxfiylik'));
    k.appendChild(el('p', 'Qanday ma\'lumot saqlanadi, nima uchun va qayerda; hisobni o\'chirish; foydalanish shartlari.', 'xira'));
    var a = el('a', 'Maxfiylik va foydalanish shartlari', 'maxfiylik-havola');
    a.id = 'maxfiylik-havola';
    a.href = 'maxfiylik.html';
    a.target = '_blank';
    a.rel = 'noopener';
    k.appendChild(a);
    return k;
  }
  // Hisobni o'chirish: tasdiq oynasi (nima o'chadi, nima saqlanadi), "Bekor qilish" va qizil "O'chirish".
  function hisobniOchirishOynasi() {
    pastkiOyna('Hisobni o\'chirish', function (oyna, yop) {
      oyna.appendChild(el('p', 'O\'chadi: serverdagi hisobingiz (akkaunt) va serverdagi hamma ma\'lumotingiz (hisoblar, kategoriyalar, yozuvlar, byudjetlar, qarzlar, to\'lovlar, sozlamalar). Qaytarib bo\'lmaydi.', 'yozuv-nom'));
      oyna.appendChild(el('p', 'Saqlanadi: shu qurilmadagi ma\'lumot. Ilova kirmasdan avvalgidek ishlayveradi. Boshqa qurilmalarda ham sinxronlash to\'xtaydi, ularda ma\'lumot qoladi.', 'xira'));
      oyna.appendChild(el('p', 'Internet kerak.', 'xira'));
      var holat = el('div', undefined, 'yuklash-progress'); holat.id = 'ochir-holat'; holat.setAttribute('role', 'status'); holat.setAttribute('aria-live', 'polite');
      var xato = el('div', undefined, 'xato-matn'); xato.id = 'ochir-xato'; xato.setAttribute('role', 'alert');
      var kutayotgan = Sinxron.kutayotgan();
      if (kutayotgan > 0) {
        oyna.appendChild(el('p', 'Serverga hali yuborilmagan ' + kutayotgan + ' ta o\'zgarish bor. Ular shu qurilmada saqlanadi, lekin serverda baribir hammasi o\'chadi. Xohlasangiz, avval yuborib oling.', 'xato-matn'));
        var yub = tugma('Avval yuborib olish', 'ikkinchi-tugma', function () {
          yub.disabled = true; xato.textContent = ''; holat.textContent = 'Yuborilmoqda…';
          Sinxron.yurgiz('qolda').then(function (n) { holat.textContent = ''; yub.disabled = false; if (!n.ok && n.xato) xato.textContent = xatoKodBilan(n.xato, n.kod); else { qisqaXabar('Yuborildi'); yop(); hisobniOchirishOynasi(); } });
        });
        yub.id = 'ochir-yuborish';
        oyna.appendChild(yub);
      }
      var qator = el('div', undefined, 'tasdiq-qator');
      var bekor = tugma('Bekor qilish', 'ikkinchi-tugma', function () { yop(); });
      bekor.id = 'ochir-bekor';
      var tasdiq = tugma('O\'chirish', 'qizil-tugma', function () {
        xato.textContent = '';
        if (navigator.onLine === false) { xato.textContent = xatoKodBilan('Internet yo\'q. Hisobni o\'chirish uchun internetga ulaning (hech narsa o\'chmadi).', 'NETWORK_OFFLINE'); return; }
        tasdiq.disabled = true; bekor.disabled = true; holat.textContent = 'Server tekshirilmoqda…';
        Kirish.serverBormi().then(function (bor) {
          if (!bor) return { ok: false, tur: 'internet', kod: 'NETWORK', xato: 'Serverga ulanib bo\'lmadi. Internetni tekshirib, qayta urinib ko\'ring (hech narsa o\'chmadi).' };
          holat.textContent = 'Serverdagi ma\'lumot o\'chirilmoqda…';
          return Sinxron.hisobniOchirish();
        }).then(function (n) {
          holat.textContent = '';
          if (!n.ok) { xato.textContent = xatoKodBilan(n.xato, n.kod || n.tur); tasdiq.disabled = false; bekor.disabled = false; return; }
          hisobOchirildiMatni = 'Hisob o\'chirildi. Serverdagi ma\'lumot va akkaunt o\'chirildi. Shu qurilmadagi ma\'lumot saqlanib qoldi.' + (n.ogohlantirish ? ' ' + n.ogohlantirish : '');
          qisqaXabar('Hisob o\'chirildi', undefined, 6000);
          yop(false);
          if (stek.length && stek[stek.length - 1].yasash === profilEkrani) chizish(profilEkrani(), false);
        }).catch(function (e) { holat.textContent = ''; xato.textContent = xatoKodBilan('O\'chirib bo\'lmadi: ' + (e && e.message ? e.message : e) + '. Mahalliy ma\'lumot o\'zgarmadi.', 'UI_' + ((e && e.name) || 'ERROR')); tasdiq.disabled = false; bekor.disabled = false; });
      });
      tasdiq.id = 'ochir-tasdiq';
      qator.appendChild(bekor);
      qator.appendChild(tasdiq);
      oyna.appendChild(qator);
      oyna.appendChild(holat);
      oyna.appendChild(xato);
    }, 'hisob-ochirish-oynasi');
  }

  // "Xavfsizlik": PIN-kod bilan ochish (yoqish/o'chirish) va PIN-kodni o'zgartirish (mantiq js/pin.js da, o'zgarmagan)
  function xavfsizlikEkrani() {
    var bloklar = [orqagaTugmasi(), el('h1', 'Xavfsizlik')];
    var k = karta();
    k.classList.add('pin-karta');
    var yoqilgan = Pin.yoqilgan();
    var qator = el('div', undefined, 'almashtirgich-qator');
    var matn = el('div', undefined, 'almashtirgich-matn');
    matn.appendChild(el('div', 'PIN-kod bilan ochish', 'yozuv-nom'));
    matn.appendChild(el('div', yoqilgan ? 'Ilova ochilganda va 1 daqiqadan ko\'p fonda turgandan keyin PIN-kod so\'raladi. PIN-kod serverga yuborilmaydi.' : 'Telefoningizni boshqa odam ochsa ham, ma\'lumotingizni ko\'ra olmasligi uchun 4 raqamli PIN-kod qo\'ying.', 'yozuv-izoh'));
    qator.appendChild(matn);
    var sw = tugma(undefined, 'almashtirgich' + (yoqilgan ? ' yoqiq' : ''), function () {
      var rejim = yoqilgan ? 'ochirish' : 'yoqish';
      Pin.sozlash(rejim).then(function (ok) { if (ok) { qisqaXabar(rejim === 'yoqish' ? 'PIN-kod yoqildi' : 'PIN-kod o\'chirildi'); chizish(xavfsizlikEkrani(), true); } });
    });
    sw.id = 'pin-almashtirgich';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-checked', String(yoqilgan));
    sw.setAttribute('aria-label', 'PIN-kod bilan ochish');
    sw.appendChild(el('span', undefined, 'almashtirgich-dona'));
    qator.appendChild(sw);
    k.appendChild(qator);
    if (yoqilgan) {
      var oz = tugma(undefined, 'yozuv', function () {
        Pin.sozlash('ozgartirish').then(function (ok) { if (ok) { qisqaXabar('PIN-kod o\'zgartirildi'); chizish(xavfsizlikEkrani(), true); } });
      });
      oz.id = 'pin-ozgartirish';
      oz.appendChild(el('div', 'PIN-kodni o\'zgartirish', 'yozuv-nom'));
      oz.appendChild(el('div', '›', 'yozuv-izoh'));
      k.appendChild(oz);
    }
    bloklar.push(k);
    return bloklar;
  }

  // "Bosh ekranga o'rnatish": yo'riqnoma (brauzer o'rnatishni taklif qilsa — tugma ham)
  function ornatishEkrani() {
    var bloklar = [orqagaTugmasi(), el('h1', 'Bosh ekranga o\'rnatish')];
    var o = karta();
    o.classList.add('ornatish-karta');
    if (typeof Pwa !== 'undefined' && Pwa.ornatilgan()) {
      o.appendChild(el('p', ILOVA.nom + ' allaqachon o\'rnatilgan.', 'xira'));
    } else if (typeof Pwa !== 'undefined' && Pwa.ornatishMumkin()) {
      o.appendChild(el('p', ILOVA.nom + ' ni telefon bosh ekraniga o\'rnating: o\'z belgisi bilan, brauzer panelisiz ochiladi va internetsiz ishlaydi.', 'xira'));
      var ot = tugma('O\'rnatish', 'asosiy-tugma', function () { Pwa.ornatish().then(function () { chizish(ornatishEkrani(), true); }); });
      ot.id = 'ornatish-tugma';
      o.appendChild(ot);
    } else {
      var ios = typeof Pwa !== 'undefined' && Pwa.ios();
      o.appendChild(el('p', ios ? 'Safari\'da "Ulashish" tugmasini bosing, so\'ng "Bosh ekranga qo\'shish" ni tanlang.' : 'Brauzer menyusidan "Ilovani o\'rnatish" yoki "Bosh ekranga qo\'shish" ni tanlang.', 'xira ornatish-yoriqnoma'));
    }
    bloklar.push(o);
    return bloklar;
  }

  // ---- Hisobot ----
  var DAVR_TURLARI = [['kun', 'Kun'], ['hafta', 'Hafta'], ['oy', 'Oy'], ['yil', 'Yil']];
  var OY_QISQA = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

  // Doira yoki ustunli diagramma tanlovi qurilmada eslab qolinadi (xotira ishlamasa, doira)
  function korinishniOl() {
    try { return localStorage.getItem('moliya-hisobot-korinish') === 'ustun' ? 'ustun' : 'dona'; } catch (e) { return 'dona'; }
  }
  function korinishniSaqla(k) {
    try { localStorage.setItem('moliya-hisobot-korinish', k); } catch (e) { /* ahamiyatsiz */ }
  }

  // Kichik SVG belgilar (kutubxonasiz): ustunlar, doira, filtr
  var BELGILAR = {
    ustun: [['rect', { x: 4, y: 12, width: 4, height: 8, rx: 1 }], ['rect', { x: 10, y: 4, width: 4, height: 16, rx: 1 }], ['rect', { x: 16, y: 9, width: 4, height: 11, rx: 1 }]],
    dona: [['circle', { cx: 12, cy: 12, r: 7.5, fill: 'none', stroke: 'currentColor', 'stroke-width': 4, 'stroke-dasharray': '13.2 2.5', 'stroke-dashoffset': 6.6 }]],
    filtr: [['path', { d: 'M3 5h18l-7 8.5V20l-4-2v-4.5L3 5z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round' }]],
    almashuv: [['path', { d: 'M7 7h11l-3-3M17 17H6l3 3', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
    qarz: [['circle', { cx: 12, cy: 12, r: 8.5, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }], ['path', { d: 'M9 12.5l2.2 2.2L15.5 9.5', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
    menyu: [['path', { d: 'M4 7h16M4 12h16M4 17h16', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }]],
    keyingi: [['path', { d: 'M9 5l7 7-7 7', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
    koz: [['path', { d: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round' }], ['circle', { cx: 12, cy: 12, r: 3, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }]],
    kozYopiq: [['path', { d: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linejoin': 'round' }], ['path', { d: 'M4 4l16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }]],
    qidiruv: [['circle', { cx: 11, cy: 11, r: 6, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }], ['path', { d: 'M16 16l4 4', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }]],
    arxiv: [['path', { d: 'M4 7h16v4H4zM6 11v8h12v-8M10 14h4', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
    chiqim: [['path', { d: 'M7 17L17 7M9 7h8v8', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
    kirim: [['path', { d: 'M17 7L7 17M15 17H7V9', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
    minus: [['path', { d: 'M5 12h14', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round' }]],
    plus: [['path', { d: 'M12 5v14M5 12h14', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round' }]],
    yopish: [['path', { d: 'M6 6l12 12M18 6L6 18', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' }]]
  };
  var TABLER_BELGI = { menyu: 'menu-2', qidiruv: 'search', filtr: 'filter' };   // yuqori tugmalar uchun Tabler ikonlari (TZ 22.1)
  function svgBelgi(nom, olcham) {
    if (TABLER_BELGI[nom]) return Ikonlar.chiz(TABLER_BELGI[nom], olcham || 22);
    var NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', String(olcham || 22));
    s.setAttribute('height', String(olcham || 22));
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    BELGILAR[nom].forEach(function (x) {
      var e = document.createElementNS(NS, x[0]);
      Object.keys(x[1]).forEach(function (k) { e.setAttribute(k, x[1][k]); });
      if (x[0] === 'rect') e.setAttribute('fill', 'currentColor');
      s.appendChild(e);
    });
    return s;
  }
  function belgiTugmasi(nom, ariya, bosilganda, klass) {
    var b = tugma(undefined, 'belgi-tugma' + (klass ? ' ' + klass : ''), bosilganda);
    b.setAttribute('aria-label', ariya);
    b.appendChild(svgBelgi(nom));
    return b;
  }

  // Diagramma bo'lagi bosilganda: shu kategoriya yoki kunning yozuvlari filtrlangan ro'yxat sifatida ochiladi ("Orqaga" hisobotga qaytaradi)
  function yozuvlarniOchish(f) {
    // "Olingan qarz" / "Berilgan qarz" haqiqiy kategoriya emas: ularni bosish Qarzlar bo'limini ochadi
    if (f.kategoriya && Calc.qarzKategoriyami(f.kategoriya)) { korsat('qarzlar'); return; }
    if (f.kategoriyalar) {
      var haqiqiy = f.kategoriyalar.filter(function (id) { return !Calc.qarzKategoriyami(id); });
      if (!haqiqiy.length) { korsat('qarzlar'); return; }
      f = Object.assign({}, f, { kategoriyalar: haqiqiy });
    }
    filtr = Object.assign(bosFiltr(), f);
    ochish(yozuvlarEkrani, false);
  }

  // Doira va ro'yxat: tanlangan tur (xarajat yoki daromad) bo'yicha
  function donaKartasi(turi, joriyH, davr, hisob) {
    var xarajat = turi === 'xarajat', nom = xarajat ? 'Xarajatlar' : 'Daromadlar';
    var k = karta();
    k.classList.add('diagramma-karta');
    k.appendChild(el('h2', nom + ' kategoriyalar bo\'yicha'));
    var taqsimot = xarajat ? joriyH.xarajatTaqsimoti : joriyH.daromadTaqsimoti;
    if (!taqsimot.length) {
      k.appendChild(el('p', 'Bu davrda ' + (xarajat ? 'xarajat' : 'daromad') + ' yo\'q.', 'xira'));
      return k;
    }
    k.appendChild(Diagramma.dona({
      taqsimot: taqsimot, jami: xarajat ? joriyH.xarajat : joriyH.daromad, kategoriya: kategoriyaOl,
      turNomi: nom, markazNom: davr.nom,
      bosilganda: function (id) { yozuvlarniOchish({ tur: turi, kategoriya: id, dan: davr.dan, gacha: davr.gacha, hisob: hisob }); }
    }));
    return k;
  }

  // Vaqt bo'yicha ustunlar: hafta va oyda kunlar, yilda oylar, erkin davrda kunlar/haftalar/oylar (kun davrida yo'q)
  function vaqtDiagrammasi(h, davr) {
    var v = h.tur === 'davr' ? Calc.diagrammaOraliq(hisobotYozuvlari(), davr.dan, davr.gacha, h.hisob)
      : Calc.diagrammaVaqt(hisobotYozuvlari(), h.tur, h.sana, h.hisob);
    if (!v) return null;
    var k = karta();
    k.classList.add('diagramma-karta');
    k.appendChild(el('h2', 'Daromad va xarajat: ' + (v.birlikNomi || (h.tur === 'yil' ? 'oylar' : 'kunlar')) + ' bo\'yicha'));
    k.appendChild(Diagramma.ustunli({
      vaqt: v,
      bosilganda: function (b) { yozuvlarniOchish({ dan: b.dan, gacha: b.gacha, hisob: h.hisob }); }
    }));
    return k;
  }

  // ---- Filtr oynasi (pastdan chiqadi): chastota (Oylik / Yillik / Davr), qo'shimcha: hisob ----
  function filtrOynasi(qayta) {
    var h = hisobotHolat, bugun = bugunSana(), bp = bugun.split('-'), buYil = parseInt(bp[0], 10), buOy = parseInt(bp[1], 10);
    var oldingiFokus = document.activeElement, oldingiOverflow = document.body.style.overflow;
    var birinchi = hisobotYozuvlari().reduce(function (a, y) { return !a || y.sana < a ? y.sana : a; }, '');
    var yillar = Calc.filtrYillari(birinchi, bugun);

    // Qoralama: "Amalga oshirish" bosilguncha hisobotga tegmaydi
    function qoralama() {
      var q = { chastota: null, yil: buYil, oy: buOy, dan: '', gacha: '', hisob: h.hisob };
      var c = Calc.hisobotDavri(h.tur, h.sana || bugun, h.dan, h.gacha), p = c.dan.split('-');
      if (h.tur === 'oy' || h.tur === 'yil') q.chastota = h.tur;
      if (h.tur === 'davr') q.chastota = 'davr';
      if (h.tur !== 'davr') { q.yil = parseInt(p[0], 10); q.oy = parseInt(p[1], 10); }
      q.dan = c.dan > bugun ? bugun : c.dan;
      q.gacha = c.gacha > bugun ? bugun : c.gacha;
      return q;
    }
    var q = qoralama();

    var parda = el('div', undefined, 'sheet-parda');
    var oyna = el('div', undefined, 'sheet');
    oyna.setAttribute('role', 'dialog');
    oyna.setAttribute('aria-modal', 'true');
    oyna.setAttribute('aria-label', 'Filtrlar');
    oyna.tabIndex = -1;
    parda.appendChild(oyna);

    function yop() {
      document.removeEventListener('keydown', tugmaBosildi, true);
      if (parda.parentNode) parda.parentNode.removeChild(parda);
      document.body.style.overflow = oldingiOverflow;
      if (oldingiFokus && oldingiFokus.focus && oldingiFokus.isConnected) oldingiFokus.focus();
    }
    function tugmaBosildi(e) {
      if (document.querySelector('.g-parda')) return;   // g'ildirakli tanlagich ochiq: u o'zi boshqaradi
      if (e.key === 'Escape') { e.preventDefault(); yop(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.slice.call(oyna.querySelectorAll('button:not([disabled]), select, summary'));
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }

    function katakTarmogi(belgi, elementlar, tanlangan, tanlanganda) {
      var quti = el('div', undefined, 'maydon');
      quti.appendChild(el('span', belgi, 'belgi'));
      var t = el('div', undefined, 'filtr-tarmoq');
      elementlar.forEach(function (x) {
        var b = tugma(x.matn, 'filtr-katak', function () { if (x.ochiq) tanlanganda(x.qiymat); });
        b.setAttribute('aria-pressed', String(x.qiymat === tanlangan));
        if (!x.ochiq) { b.disabled = true; b.classList.add('kulrang'); b.title = 'Kelajak: tanlab bo\'lmaydi'; }
        t.appendChild(b);
      });
      quti.appendChild(t);
      return quti;
    }

    function chiz() {
      var fokus = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute('data-f') : null;
      oyna.textContent = '';
      var bosh = el('div', undefined, 'sheet-bosh');
      bosh.appendChild(el('h2', 'Filtrlar'));
      bosh.appendChild(tugma('Tozalash', 'matn-tugma', function () {
        q = { chastota: 'oy', yil: buYil, oy: buOy, dan: q.dan, gacha: q.gacha, hisob: '' };
        chiz();
      }));
      var yopTugma = belgiTugmasi('yopish', 'Yopish', yop);
      yopTugma.setAttribute('data-f', 'yop');
      bosh.appendChild(yopTugma);
      oyna.appendChild(bosh);

      // Chastota
      var cm = el('div', undefined, 'maydon');
      cm.appendChild(el('span', 'Chastota', 'belgi'));
      var cq = el('div', undefined, 'tanlov');
      [['oy', 'Oylik'], ['yil', 'Yillik'], ['davr', 'Davr']].forEach(function (c) {
        var b = tugma(c[1], undefined, function () {
          q.chastota = c[0];
          if (c[0] === 'oy' && q.yil === buYil && q.oy > buOy) q.oy = buOy;
          chiz();
        });
        b.setAttribute('aria-pressed', String(q.chastota === c[0]));
        b.setAttribute('data-f', 'c-' + c[0]);
        cq.appendChild(b);
      });
      cm.appendChild(cq);
      oyna.appendChild(cm);
      if (!q.chastota) oyna.appendChild(el('p', 'Hozir: ' + Calc.hisobotDavri(h.tur, h.sana || bugun, h.dan, h.gacha).nom + '. Chastotani tanlasangiz, davr o\'zgaradi.', 'xira'));

      var yilElementlari = yillar.map(function (y) { return { qiymat: y, matn: String(y), ochiq: true }; });
      if (q.chastota === 'oy' || q.chastota === 'yil') {
        oyna.appendChild(katakTarmogi('Yil', yilElementlari, q.yil, function (y) {
          q.yil = y;
          if (q.chastota === 'oy' && y === buYil && q.oy > buOy) q.oy = buOy;
          chiz();
        }));
      }
      if (q.chastota === 'oy') {
        oyna.appendChild(katakTarmogi('Oy', Calc.filtrOylari(q.yil, bugun).map(function (x) { return { qiymat: x.oy, matn: OY_QISQA[x.oy - 1], ochiq: x.ochiq }; }),
          q.oy, function (m) { q.oy = m; chiz(); }));
      }
      if (q.chastota === 'davr') {
        var xatoEl = el('div', undefined, 'xato-matn');
        xatoEl.setAttribute('role', 'alert');
        [['dan', 'Boshlanish sanasi'], ['gacha', 'Tugash sanasi']].forEach(function (x) {
          var m = el('div', undefined, 'maydon');
          m.appendChild(el('span', x[1], 'belgi'));
          var t = tugma(Calc.sanaKorsat(q[x[0]]), 'vaqt-tugma', function () {
            Glidirak.ochish({
              faqatSana: true, sarlavha: x[1], sana: q[x[0]], katta: bugun, kichik: x[0] === 'gacha' ? q.dan : undefined,
              tasdiq: function (sana) {
                q[x[0]] = sana;
                if (x[0] === 'dan' && q.gacha < sana) q.gacha = sana;
                chiz();
              }
            });
          });
          t.id = 'fd-' + x[0];
          t.setAttribute('data-f', 'd-' + x[0]);
          m.appendChild(t);
          oyna.appendChild(m);
        });
        var natija = Calc.oraliqTekshir(q.dan, q.gacha, bugun);
        if (natija.xato) xatoEl.textContent = natija.xato;
        else oyna.appendChild(el('p', natija.soni + ' kun', 'xira davr-kunlari'));
        oyna.appendChild(xatoEl);
      }

      // Qo'shimcha variantlar (yig'iladigan blok): hisobni tanlash
      var det = document.createElement('details');
      det.className = 'filtr-quti qoshimcha-quti';
      det.open = !!q.hisob;
      det.appendChild(el('summary', 'Qo\'shimcha variantlar'));
      var hisobT = tanlov('fl-hisob', 'Hisob',
        [['', 'Barcha hisoblar']].concat(malumot.hisoblar.map(function (x) { return [x.id, x.nom + (x.arxivlangan ? ' (arxiv)' : '')]; })),
        q.hisob, function (v) { q.hisob = v; });
      det.appendChild(hisobT.quti);
      oyna.appendChild(det);

      var xatoUmumiy = el('div', undefined, 'xato-matn');
      oyna.appendChild(xatoUmumiy);
      var qollash = tugma('Amalga oshirish', 'asosiy-tugma', function () {
        var r = q.chastota ? Calc.filtrQollash(q, bugun) : {};
        if (r.xato) { xatoUmumiy.textContent = r.xato; return; }
        h.hisob = q.hisob;
        if (r.tur) {
          h.tur = r.tur;
          if (r.sana) h.sana = r.sana;
          if (r.tur === 'davr') { h.dan = r.dan; h.gacha = r.gacha; }
        }
        yop();
        qayta();
      });
      qollash.setAttribute('data-f', 'qollash');
      if (q.chastota === 'davr' && Calc.oraliqTekshir(q.dan, q.gacha, bugun).xato) qollash.disabled = true;
      oyna.appendChild(qollash);

      if (fokus) { var f = oyna.querySelector('[data-f="' + fokus + '"]'); if (f && !f.disabled) f.focus(); }
    }

    parda.addEventListener('click', function (e) { if (e.target === parda) yop(); });
    document.body.appendChild(parda);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', tugmaBosildi, true);
    chiz();
    oyna.focus();
  }

  function hisobotEkrani() {
    var h = hisobotHolat;
    if (!h.sana) h.sana = bugunSana();
    var bloklar = [orqagaTugmasi()];   // Hisobot — ichki ekran (Asosiy yoki Ko'proq dan ochiladi)
    function qayta() { chizish(hisobotEkrani(), true); }
    var korinish = h.tur === 'kun' ? 'dona' : h.korinish;   // kun davrida ustunli diagramma yo'q

    // Sarlavha va o'ngdagi ikki belgi: diagramma turini almashtirish va filtr
    var bosh = el('div', undefined, 'hisobot-bosh');
    bosh.appendChild(el('h1', 'Hisobot'));
    var belgilar = el('div', undefined, 'belgilar');
    if (h.tur !== 'kun') {
      var d = belgiTugmasi(korinish === 'dona' ? 'ustun' : 'dona',
        korinish === 'dona' ? 'Ustunli diagrammaga o\'tish' : 'Doira diagrammasiga qaytish', function () {
          h.korinish = korinish === 'dona' ? 'ustun' : 'dona';
          korinishniSaqla(h.korinish);
          qayta();
        }, 'korinish-tugma');
      d.setAttribute('data-korinish', korinish);
      belgilar.appendChild(d);
    }
    belgilar.appendChild(belgiTugmasi('filtr', 'Filtrlar', function () { filtrOynasi(qayta); }, 'filtr-tugma'));
    bosh.appendChild(belgilar);
    bloklar.push(bosh);

    // Xarajat / Daromadlar yorliqlari
    var yorliqlar = el('div', undefined, 'yorliqlar');
    yorliqlar.setAttribute('role', 'tablist');
    [['xarajat', 'Xarajat'], ['daromad', 'Daromadlar']].forEach(function (t) {
      var b = tugma(t[1], 'yorliq', function () { h.turi = t[0]; qayta(); });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(h.turi === t[0]));
      b.setAttribute('data-turi', t[0]);
      yorliqlar.appendChild(b);
    });
    bloklar.push(yorliqlar);

    // Tezkor yo'l: Kun / Hafta / Oy / Yil (filtr oynasi bilan bir xil holat); "Davr" tanlansa hech biri tanlanmagan bo'ladi
    var turQator = el('div', undefined, 'tanlov');
    DAVR_TURLARI.forEach(function (t) {
      var b = tugma(t[1], undefined, function () {
        if (h.tur === 'davr') h.sana = h.gacha;
        h.tur = t[0];
        qayta();
      });
      b.setAttribute('aria-pressed', String(h.tur === t[0]));
      turQator.appendChild(b);
    });
    var turMaydon = el('div', undefined, 'maydon');
    turMaydon.appendChild(turQator);
    bloklar.push(turMaydon);

    // Oldingi / bugun / keyingi (erkin davrda — davr uzunligiga qadam bilan; kelajakka chiqmaydi)
    var davr = Calc.hisobotDavri(h.tur, h.sana, h.dan, h.gacha), bugun = bugunSana();
    var nav = el('div', undefined, 'davr-nav');
    nav.appendChild(tugma('‹ Oldingi', 'ikkinchi-tugma', function () {
      if (h.tur === 'davr') { var o = Calc.oraliqSur(h.dan, h.gacha, -1); h.dan = o.dan; h.gacha = o.gacha; } else h.sana = Calc.davrniSur(h.tur, h.sana, -1);
      qayta();
    }));
    nav.appendChild(tugma('Bugun', 'ikkinchi-tugma', function () {
      if (h.tur === 'davr') { h.dan = Calc.kunQosh(bugun, -(Calc.kunlarSoni(h.dan, h.gacha) - 1)); h.gacha = bugun; } else h.sana = bugun;
      qayta();
    }));
    var keyingi = tugma('Keyingi ›', 'ikkinchi-tugma', function () {
      if (h.tur === 'davr') { var o = Calc.oraliqSur(h.dan, h.gacha, 1); h.dan = o.dan; h.gacha = o.gacha; } else h.sana = Calc.davrniSur(h.tur, h.sana, 1);
      qayta();
    });
    if (h.tur === 'davr' && Calc.oraliqSur(h.dan, h.gacha, 1).gacha > bugun) keyingi.disabled = true;   // tugash bugundan keyin bo'lmasin
    nav.appendChild(keyingi);
    bloklar.push(nav);
    var nom = el('div', davr.nom, 'davr-nomi');
    nom.setAttribute('aria-live', 'polite');
    bloklar.push(nom);
    if (h.hisob) bloklar.push(el('p', 'Hisob: ' + (hisobNomi(h.hisob) || '—'), 'xira hisob-izohi'));

    var joriyH = Calc.hisobot(hisobotYozuvlari(), davr.dan, davr.gacha, h.hisob);
    if (joriyH.soni === 0) {
      var bos = karta();
      bos.appendChild(el('p', 'Bu davrda yozuvlar yo\'q', 'xira'));
      bloklar.push(bos);
      return bloklar;
    }

    // Jami ko'rsatkichlar
    var jami = karta();
    [['Daromad', joriyH.daromad, 'plus'], ['Xarajat', joriyH.xarajat, 'minus'],
      ['Qoldiq', joriyH.qoldiq, joriyH.qoldiq < 0 ? 'minus' : '']].forEach(function (x) {
      var q = el('div', undefined, 'qator');
      q.appendChild(el('span', x[0]));
      q.appendChild(el('strong', (x[0] === 'Qoldiq' && x[1] > 0 ? '+' : '') + Calc.sumFormat(x[1]), x[2]));
      jami.appendChild(q);
    });
    bloklar.push(jami);

    // Oldingi davr bilan taqqoslash (xarajat); erkin davrda — xuddi shuncha kunlik oldingi oraliq
    var oldingiH = Calc.hisobot(hisobotYozuvlari(), davr.oldingi.dan, davr.oldingi.gacha, h.hisob);
    var t = Calc.taqqoslash(joriyH.xarajat, oldingiH.xarajat);
    var tk = karta();
    tk.appendChild(el('h2', 'Oldingi davr bilan (' + davr.oldingi.nom + ')'));
    var q1 = el('div', undefined, 'qator');
    q1.appendChild(el('span', 'Oldingi davr xarajati'));
    q1.appendChild(el('strong', Calc.sumFormat(oldingiH.xarajat)));
    tk.appendChild(q1);
    var q2 = el('div', undefined, 'qator');
    q2.appendChild(el('span', 'Xarajat o\'zgarishi'));
    // xarajat ko'paysa qizil, kamaysa yashil
    q2.appendChild(el('strong', Calc.belgiliSum(t.farq) + ' (' + Calc.belgiliFoiz(t.foiz) + ')',
      t.farq > 0 ? 'minus' : t.farq < 0 ? 'plus' : ''));
    tk.appendChild(q2);
    bloklar.push(tk);

    // Bir vaqtda bitta diagramma: doira (tanlangan tur bo'yicha) yoki ustunlar
    var asosiy = korinish === 'ustun' ? vaqtDiagrammasi(h, davr) : null;
    bloklar.push(asosiy || donaKartasi(h.turi, joriyH, davr, h.hisob));
    return bloklar;
  }

  // ---- Byudjet (F7): kategoriyalar bo'yicha oylik chegaralar va ularning holati (joriy kalendar oyi) ----
  function byudjetHisobi() {
    return Calc.byudjetHisobi(malumot.byudjetlar, malumot.kategoriyalar, malumot.yozuvlar, bugunSana());
  }

  // Chegara qatori: nomi va to'lish chizig'i. qisqa — bosh sahifadagi ixcham ko'rinish
  function byudjetQatori(nom, rang, holat, bosilganda, qisqa, yashirin) {
    var b = tugma(undefined, 'byudjet-qator' + (qisqa ? ' qisqa' : ''), bosilganda);
    var bosh = el('div', undefined, 'byudjet-bosh');
    if (rang) bosh.appendChild(typeof rang === 'object' ? kategBadge(rang, 24) : belgiDumi('umumiy', rang, 24));
    bosh.appendChild(el('span', nom, 'byudjet-nom'));
    b.appendChild(bosh);
    b.appendChild(Diagramma.byudjetChizigi(holat, nom, yashirin));
    return b;
  }

  function byudjetEkrani() {
    var h = byudjetHisobi();
    var bloklar = [orqagaTugmasi(), el('h1', 'Byudjet'), el('p', h.oyNomi + ' · joriy oy xarajatlari bo\'yicha', 'xira')];

    var umumiyKarta = karta();
    umumiyKarta.classList.add('byudjet-karta');
    umumiyKarta.appendChild(el('h2', 'Umumiy oylik chegara'));
    if (h.umumiy) {
      umumiyKarta.appendChild(byudjetQatori('Umumiy oylik chegara', null, h.umumiy.holat, function () {
        ochish(function () { return byudjetShakli('umumiy'); }, true);
      }));
    } else {
      umumiyKarta.appendChild(el('p', 'Barcha xarajatlar uchun umumiy chegara qo\'yilmagan. Shu oy sarflangan: ' + Calc.sumFormat(h.jami) + '.', 'xira'));
      umumiyKarta.appendChild(tugma('+ Umumiy chegara qo\'yish', 'ikkinchi-tugma yozish-amal', function () {
        ochish(function () { return byudjetShakli('umumiy'); }, true);
      }));
    }
    bloklar.push(umumiyKarta);

    bloklar.push(el('h2', 'Kategoriyalar bo\'yicha chegaralar'));
    if (!h.chegarali.length) {
      var bos = karta();
      bos.appendChild(el('p', 'Hozircha kategoriya chegaralari yo\'q. Quyidagi kategoriyani bosib, oylik chegara qo\'ying (majburiy emas).', 'xira'));
      bloklar.push(bos);
    }
    h.chegarali.forEach(function (x) {
      var k = karta();
      k.classList.add('byudjet-karta');
      k.appendChild(byudjetQatori(x.kategoriya.nom, x.kategoriya, x.holat, function () {
        ochish(function () { return byudjetShakli(x.kategoriya.id); }, true);
      }));
      bloklar.push(k);
    });

    if (h.chegarasiz.length) {
      bloklar.push(el('h2', 'Chegarasiz kategoriyalar'));
      var royxat = karta();
      h.chegarasiz.forEach(function (x) {
        var q = tugma(undefined, 'yozuv', function () { ochish(function () { return byudjetShakli(x.kategoriya.id); }, true); });
        var chap = el('div', undefined, 'yozuv-chap');
        var nom = el('div', undefined, 'yozuv-nom');
        nom.appendChild(kategBadge(x.kategoriya, 26));
        nom.appendChild(document.createTextNode(x.kategoriya.nom));
        chap.appendChild(nom);
        chap.appendChild(el('div', 'Shu oy: ' + Calc.sumFormat(x.sarflangan), 'yozuv-izoh'));
        q.appendChild(chap);
        q.appendChild(el('div', 'Chegara qo\'yish ›', 'yozuv-izoh'));
        royxat.appendChild(q);
      });
      bloklar.push(royxat);
    }
    return bloklar;
  }

  // Chegara qo'yish, o'zgartirish yoki olib tashlash (id — kategoriya id si yoki 'umumiy')
  function byudjetShakli(id) {
    var umumiy = id === 'umumiy', k = umumiy ? null : kategoriyaOl(id);
    var mavjud = malumot.byudjetlar.filter(function (b) { return b.kategoriya_id === id; })[0];
    var h = byudjetHisobi();
    var sarflangan = umumiy ? h.jami : (h.chegarali.concat(h.chegarasiz).filter(function (x) { return x.kategoriya.id === id; })
      .map(function (x) { return x.holat ? x.holat.sarflangan : x.sarflangan; })[0] || 0);
    var nom = umumiy ? 'Umumiy oylik chegara' : (k ? k.nom : 'Kategoriya');
    var bloklar = [orqagaTugmasi(), el('h1', nom)];

    var forma = document.createElement('form');
    forma.noValidate = true;
    forma.className = 'karta';
    forma.appendChild(el('p', h.oyNomi + ' uchun shu oy sarflangan: ' + Calc.sumFormat(sarflangan), 'xira'));
    var limit = summaMaydoni('b-limit', 'Oylik chegara (so\'m)', mavjud ? Calc.raqamFormat(String(mavjud.oylik_limit)) : '');
    limit.input.classList.add('summa-katta');
    limit.input.setAttribute('data-fokus', '1');
    forma.appendChild(limit.quti);
    var saqla = el('button', 'Saqlash', 'asosiy-tugma');
    saqla.type = 'submit';
    forma.appendChild(saqla);
    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = Calc.summaTekshir(limit.input.value);
      if (t.xato) { limit.xato.textContent = t.xato; limit.input.classList.add('xatoli'); limit.input.focus(); return; }
      saqla.disabled = true;
      var yozuv = { kategoriya_id: id, oylik_limit: t.summa };
      Data.saqlash('byudjetlar', yozuv).then(function () {
        malumot.byudjetlar = malumot.byudjetlar.filter(function (b) { return b.kategoriya_id !== id; }).concat([yozuv]);
        qisqaXabar('Chegara saqlandi');
        orqaga();
      }).catch(function (xato) {
        saqla.disabled = false;
        limit.xato.textContent = 'Saqlab bo\'lmadi: ' + xato;
      });
    });
    bloklar.push(forma);

    if (mavjud) {
      bloklar.push(tugma('Chegarani olib tashlash', 'xavfli-tugma', function () {
        if (!window.confirm('"' + nom + '" uchun oylik chegara olib tashlansinmi? Xarajatlar saqlanadi.')) return;
        Data.ochirish('byudjetlar', id).then(function () {
          malumot.byudjetlar = malumot.byudjetlar.filter(function (b) { return b.kategoriya_id !== id; });
          qisqaXabar('Chegara olib tashlandi');
          orqaga();
        }).catch(function (xato) { qisqaXabar('O\'chirib bo\'lmadi: ' + xato); });
      }));
    }
    return bloklar;
  }

  // ---- Qarzlar (F8): pastki menyudagi "Qarzlar" bo'limi ----
  var YONALISH_NOMI = { berdim: 'Men berdim', oldim: 'Men oldim' };
  var YONALISH_IZOHI = { berdim: 'Menga qaytarilishi kerak', oldim: 'Men qaytarishim kerak' };

  function qarzniOl(id) { return malumot.qarzlar.filter(function (q) { return q.id === id; })[0]; }

  // Saqlash va xotirani yangilash; muvaffaqiyatli bo'lsa keyingi qadam chaqiriladi
  function qarzniSaqlash(q) {
    if (!yozishMumkin()) return Promise.reject(new Error(VM_YOZISH_XABARI));
    var yangi = Calc.qarzniYangilash(q);   // `yopilgan` doim to'lovlarga mos
    return Data.saqlash('qarzlar', yangi).then(function () {
      var bor = malumot.qarzlar.some(function (x) { return x.id === yangi.id; });
      malumot.qarzlar = bor ? malumot.qarzlar.map(function (x) { return x.id === yangi.id ? yangi : x; }) : malumot.qarzlar.concat([yangi]);
      return yangi;
    });
  }

  // Yangi qarz obyekti (Calc.qarzniTekshir natijasidan) va mavjud qarzga qo'shilgan yangi to'lov (Calc.tolovniTekshir natijasidan).
  // Qarz shakli, to'lov shakli va "Gap bilan qo'shish" shularni ishlatadi; saqlash qarzniSaqlash orqali.
  function yangiQarzObyekti(tayyor) {
    return Object.assign({ id: Data.yangiId(), yaratilgan: new Date().toISOString(), tolovlar: [] }, tayyor);
  }
  function tolovQoshilganQarz(q, tolov) {
    return Object.assign({}, q, { tolovlar: q.tolovlar.concat([Object.assign({ id: Data.yangiId(), yaratilgan: new Date().toISOString() }, tolov)]) });
  }

  // Hisob tanlovi: faol hisoblar (tanlangan arxivlangan bo'lsa, u ham ko'rinadi)
  function hisobTanloviQarz(id, tanlangan) {
    var s = document.createElement('select');
    s.id = id;
    malumot.hisoblar.filter(function (h) { return !h.arxivlangan || h.id === tanlangan; }).forEach(function (h) {
      var o = el('option', h.nom + (h.arxivlangan ? ' (arxiv)' : ''));
      o.value = h.id;
      s.appendChild(o);
    });
    if (tanlangan && !malumot.hisoblar.some(function (h) { return h.id === tanlangan; })) {   // hisob o'chirilgan: tushunarli qator, saqlashda "Hisobni tanlang"
      var yoq = el('option', 'Hisob topilmadi: boshqasini tanlang');
      yoq.value = '';
      s.insertBefore(yoq, s.firstChild);
      s.value = '';
    } else if (tanlangan) s.value = tanlangan;
    return s;
  }

  // Sana va soat maydoni: g'ildirakli tanlagich, hozirdan keyingi qiymatlar tanlanmaydi
  function vaqtMaydoniYasash(id, belgiMatn, boshlangich) {
    var holat = { sana: boshlangich.sana, vaqt: boshlangich.vaqt };
    var quti = el('div', undefined, 'maydon');
    quti.appendChild(el('span', belgiMatn, 'belgi'));
    var tg = tugma(undefined, 'vaqt-tugma', function () {
      Glidirak.ochish({
        sana: holat.sana, vaqt: holat.vaqt,
        tasdiq: function (sana, vaqt) { holat.sana = sana; holat.vaqt = vaqt; korsat(); }
      });
    });
    tg.id = id;
    var xato = el('div', undefined, 'xato-matn');
    quti.appendChild(tg);
    quti.appendChild(xato);
    function korsat() {
      tg.textContent = Calc.sanaKorsat(holat.sana) + ' · ' + holat.vaqt;
      tg.classList.remove('xatoli');
      xato.textContent = '';
    }
    korsat();
    return { quti: quti, holat: holat, tugma: tg, xato: xato };
  }

  function qarzChizigi(tolangan, summa, nom) {
    var c = el('div', undefined, 'qarz-chiziq');
    c.setAttribute('role', 'progressbar');
    c.setAttribute('aria-valuemin', '0');
    c.setAttribute('aria-valuemax', '100');
    c.setAttribute('aria-valuenow', String(Calc.tolashFoizi(tolangan, summa)));
    c.setAttribute('aria-label', nom + ': ' + Calc.sumFormat(tolangan) + ' qaytarilgan, jami ' + Calc.sumFormat(summa));
    var t = el('span', undefined, 'qarz-tolgan');
    t.style.width = (summa ? Math.min(100, tolangan * 100 / summa) : 0) + '%';
    c.appendChild(t);
    return c;
  }

  function muddatBelgisi(q) {
    return el('span', '⚠ Muddati o\'tgan', 'qarz-belgi muddat-otgan');
  }

  // Qarzlar bo'limi (pastki menyudan): berilgan/olingan jami, har qarz kartasi, tepa o'ngda arxiv belgisi (yopilganlar)
  function qarzKartasi(q, bugun, mini) {
    var berdim = q.yonalish === 'berdim', tolangan = Calc.tolanganSumma(q), qolgan = Calc.qarzQolgan(q);
    var k = tugma(undefined, (mini ? 'qarz-mini ' : 'karta qarz-karta ') + 'qarz-karta-tugma', function () { ochish(function () { return qarzEkrani(q.id); }, false); });
    k.setAttribute('data-shaxs', q.shaxs);
    k.setAttribute('data-yonalish', q.yonalish);
    var bosh = el('div', undefined, 'qarz-bosh');
    bosh.appendChild(el('strong', q.shaxs, 'qarz-shaxs'));
    bosh.appendChild(el('span', mini ? pul(qolgan) : Calc.sumFormat(qolgan), 'qarz-qolgan ' + (berdim ? 'plus' : 'minus')));
    k.appendChild(bosh);
    k.appendChild(el('div', (berdim ? 'Men berdim' : 'Men oldim') + ' · ' + Calc.sanaKorsat(q.sana), 'xira qarz-raqam'));
    k.appendChild(qarzChizigi(tolangan, q.summa, q.shaxs));
    k.appendChild(el('div', 'Qaytarilgan: ' + (mini ? pul(tolangan) : Calc.sumFormat(tolangan)) + ' / ' + (mini ? pul(q.summa) : Calc.sumFormat(q.summa)), 'xira qarz-raqam'));
    if (!mini) {
      k.appendChild(el('div', 'Qolgan: ' + Calc.sumFormat(qolgan) + ' · Jami: ' + Calc.sumFormat(q.summa), 'qarz-qatori'));
    }
    var det = el('div', undefined, 'qarz-muddat xira');
    det.appendChild(document.createTextNode(q.muddat ? 'Muddat: ' + Calc.sanaKorsat(q.muddat) + ' ' : 'Muddat yo\'q'));
    if (Calc.qarzMuddatiOtdimi(q, bugun)) det.appendChild(muddatBelgisi());
    if ((malumot.hisoblar.filter(function (h) { return h.id === q.hisob_id; })[0] || {}).arxivlangan) det.appendChild(el('span', '⚠ Hisob arxivda', 'qarz-belgi'));
    k.appendChild(det);
    return k;
  }

  // Qarzlar ro'yxati tartibi (44-band): faqat shu qurilmada (localStorage), serverga va zaxiraga kirmaydi; yaroqsiz qiymat -> "Qaytarish muddati"
  var QARZ_TARTIB_KALITI = 'moliya-qarz-tartibi';
  var QARZ_TARTIB_MATNI = {
    sana: { nom: 'Sana bo\'yicha', variant: 'Olingan sana', izoh: 'Yangisi tepada', belgi: 'calendar-plus' },
    muddat: { nom: 'Muddat bo\'yicha', variant: 'Qaytarish muddati', izoh: 'Yaqini tepada, muddatsizlar oxirida', belgi: 'calendar-due' },
    summa: { nom: 'Summa bo\'yicha', variant: 'Summa', izoh: 'Kattadan kichikka', belgi: 'sort-descending-numbers' }
  };
  function qarzTartibiOl() {
    try { return Calc.qarzTartibi(localStorage.getItem(QARZ_TARTIB_KALITI)); } catch (e) { return Calc.qarzTartibi(null); }
  }
  function qarzTartibiniSaqla(t) { try { localStorage.setItem(QARZ_TARTIB_KALITI, t); } catch (e) { /* xotira ishlamasa ham tartib shu ochilishda ishlaydi */ } }

  function qarzTartibTugmasi(tartib) {
    var qator = el('div', undefined, 'qarz-tartib-qator');
    var t = tugma(undefined, 'qarz-tartib-tugma', function () { qarzTartibOynasi(); });
    t.id = 'qarz-tartib';
    t.setAttribute('aria-haspopup', 'dialog');
    t.setAttribute('aria-label', 'Qarzlar tartibi: ' + QARZ_TARTIB_MATNI[tartib].nom);
    t.appendChild(Ikonlar.chiz('arrows-sort', 16));
    t.appendChild(el('span', QARZ_TARTIB_MATNI[tartib].nom, 'qarz-tartib-nom'));
    qator.appendChild(t);
    return qator;
  }

  function qarzTartibOynasi() {
    var joriy = qarzTartibiOl();
    pastkiOyna('Tartib', function (oyna, yop) {
      var guruh = el('div', undefined, 'tartib-royxat');
      guruh.setAttribute('role', 'radiogroup');
      guruh.setAttribute('aria-label', 'Qarzlar tartibi');
      Calc.QARZ_TARTIBLARI.forEach(function (kalit) {
        var m = QARZ_TARTIB_MATNI[kalit], tanlangan = kalit === joriy;
        var q = tugma(undefined, 'tanlov-qator tartib-qator' + (tanlangan ? ' tanlangan' : ''), function () {
          qarzTartibiniSaqla(kalit);
          yop(false);
          chizish(bolimlar.qarzlar(), true);
        });
        q.setAttribute('role', 'radio');
        q.setAttribute('aria-checked', String(tanlangan));
        q.setAttribute('data-tartib', kalit);
        var belgi = el('span', undefined, 'tanlov-belgi');
        belgi.appendChild(Ikonlar.chiz(m.belgi, 22));
        q.appendChild(belgi);
        var matn = el('span', undefined, 'tanlov-matn');
        matn.appendChild(el('strong', m.variant));
        matn.appendChild(el('span', m.izoh, 'xira'));
        q.appendChild(matn);
        var radio = el('span', undefined, 'tartib-radio');
        if (tanlangan) radio.appendChild(Ikonlar.chiz('check', 16));
        q.appendChild(radio);
        guruh.appendChild(q);
      });
      oyna.appendChild(guruh);
    }, 'tanlov-oynasi tartib-oynasi');
  }

  // Qarzlar ekrani holati (45-band): xotirada, localStorage'ga yozilmaydi. tur — Berilgan/Olingan; tab almashsa filtr va qidiruv tiklanadi.
  var qarzHolati = { tur: 'berdim', filtr: 'hammasi', qidiruv: '', qidiruvOchiq: false };
  var muddatTanlov = null;   // "Muddatgacha jami" kartasida tanlangan tugma (sana yoki 'hammasi'); faqat xotirada, Qarzlar bo'limiga kirilganda tozalanadi (58-band)
  var arxivHolati = { oy: null, filtr: 'hammasi', ochiq: {} };   // "Yopilgan qarzlar" (61-band): tanlangan oy ('YYYY-MM') va filtr; faqat xotirada
  var odamMuddatTanlov = null;   // kishi sahifasidagi kartada tanlangan sana (59-band); faqat xotirada, kishi sahifasi ochilganda tozalanadi

  // Odam avatari: ism bosh harfi, rangi ismdan barqaror (Calc.odamRangi), oq harf
  function odamAvatari(shaxs, olcham) {
    var a = el('span', Calc.odamHarfi(shaxs), 'odam-avatar');
    a.style.width = a.style.height = olcham + 'px';
    a.style.fontSize = Math.round(olcham * 0.45) + 'px';
    a.style.background = Calc.odamRangi(shaxs);
    a.setAttribute('aria-hidden', 'true');
    return a;
  }
  function kunSoni(n) { return n + ' kun'; }
  // Ro'yxatdagi odam qatorining belgisi (Calc.odamBelgisi): qizil pill / sariq pill / oddiy matn
  function odamBelgisiEl(b) {
    if (b.tur === 'otgan') return el('span', b.soni + ' ta muddati o\'tgan', 'odam-pill qizil');
    if (b.tur === 'hafta') return el('span', kunNomi(b.sana) + ' · ' + (b.kun === 0 ? 'bugun' : kunSoni(b.kun)), 'odam-pill sariq');
    if (b.tur === 'muddat') return el('span', 'Muddat: ' + kunNomi(b.sana), 'odam-matn');
    return el('span', 'Muddatsiz', 'odam-matn');
  }
  // Odam ekranidagi qarz qatorining muddat belgisi (Calc.qarzMuddatHolati)
  function qarzMuddatEl(h) {
    if (h.tur === 'otgan') return el('span', kunSoni(-h.kun) + ' o\'tgan · ' + kunNomi(h.sana), 'odam-pill qizil');
    if (h.tur === 'hafta') return el('span', (h.kun === 0 ? 'Bugun' : kunSoni(h.kun) + ' qoldi') + ' · ' + kunNomi(h.sana), 'odam-pill sariq');
    if (h.tur === 'oddiy') return el('span', 'Muddat: ' + kunNomi(h.sana), 'odam-matn');
    return el('span', 'Muddatsiz', 'odam-matn');
  }
  function qarzSoniMatni(n) { return n + ' ta qarz'; }

  // Jami kartasi: ikki ustun, o'rtada nozik chiziq. chapNom — "Qaytarilishi kerak" / "To'lashingiz kerak" / "Jami qolgan"; o'ngda muddati o'tgan summa (qizil, 0 bo'lsa kulrang)
  function jamiJuft(chapNom, qolgan, otgan) {
    var k = karta();
    k.classList.add('qarz-jami');
    var chap = el('div', undefined, 'qj-ustun');
    chap.appendChild(el('div', chapNom, 'qt-nom'));
    chap.appendChild(sigRaqam(Calc.sumFormat(qolgan), qolgan, false, 'qj-summa'));
    var ong = el('div', undefined, 'qj-ustun');
    ong.appendChild(el('div', 'Muddati o\'tgan', 'qt-nom'));
    if (otgan > 0) ong.appendChild(sigRaqam(Calc.sumFormat(otgan), otgan, false, 'qj-summa otgan'));
    else ong.appendChild(el('div', '0', 'qj-summa nol'));
    k.appendChild(chap);
    k.appendChild(ong);
    return k;
  }

  // Ro'yxat qatori: bitta qator = bitta odam. Bosilsa odam ekrani; jami ochiq qarzi bitta bo'lsa to'g'ridan-to'g'ri qarz tafsiloti.
  function odamQatori(o) {
    var b = tugma(undefined, 'odam-qator', function () {
      if (o.togridan) ochish(function () { return qarzEkrani(o.qarzId); }, false);
      else { odamMuddatTanlov = null; ochish(function () { return odamEkrani(o.kalit); }, false); }   // kishi sahifasi ochilganda eng yaqin muddat (59-band)
    });
    b.setAttribute('data-shaxs', o.shaxs);
    b.setAttribute('data-yonalish', o.yonalish);
    b.setAttribute('aria-label', o.shaxs + ': ' + Calc.sumFormat(o.qolgan) + ', ' + qarzSoniMatni(o.soni));
    b.appendChild(odamAvatari(o.shaxs, 42));
    var orta = el('div', undefined, 'odam-orta');
    orta.appendChild(el('div', o.shaxs, 'odam-ism'));
    var belgilar = el('div', undefined, 'odam-belgilar');
    belgilar.appendChild(odamBelgisiEl(o.belgi));
    belgilar.appendChild(el('span', '· ' + qarzSoniMatni(o.soni), 'odam-soni'));
    orta.appendChild(belgilar);
    b.appendChild(orta);
    var ong = el('div', undefined, 'odam-ong');
    ong.appendChild(sigRaqam(Calc.sumFormat(o.qolgan), o.qolgan, false, 'odam-summa ' + (o.yonalish === 'berdim' ? 'plus' : 'minus')));
    ong.appendChild(Ikonlar.chiz('chevron-right', 18));
    b.appendChild(ong);
    return b;
  }

  // Chiplar qatori: "Hammasi", "Muddati o'tgan N", "Shu hafta N" va qidiruv tugmasi; qidiruv ochiq bo'lsa shu qatorda kirish maydoni
  function qarzChiplariQatori(k, royxatniYangila) {
    var qator = el('div', undefined, 'qarz-chip-qator');
    function qaytaChizish() { chizish(bolimlar.qarzlar(), true); }
    if (qarzHolati.qidiruvOchiq) {
      var inp = document.createElement('input');
      inp.type = 'search'; inp.id = 'qarz-qidiruv'; inp.className = 'qarz-qidiruv'; inp.autocomplete = 'off';
      inp.placeholder = 'Ism bo\'yicha qidirish';
      inp.setAttribute('aria-label', 'Ism bo\'yicha qidirish');
      inp.setAttribute('data-fokus', '1');
      inp.value = qarzHolati.qidiruv;
      inp.addEventListener('input', function () { qarzHolati.qidiruv = inp.value; royxatniYangila(); });
      qator.appendChild(inp);
      qator.appendChild(belgiTugmasi('yopish', 'Qidiruvni yopish va tozalash', function () { qarzHolati.qidiruv = ''; qarzHolati.qidiruvOchiq = false; qaytaChizish(); }, 'qarz-qidiruv-yopish'));
      return qator;
    }
    [['hammasi', 'Hammasi', null], ['otgan', 'Muddati o\'tgan', k.chip.otgan], ['hafta', 'Shu hafta', k.chip.hafta]].forEach(function (c) {
      var b = tugma(undefined, 'qarz-chip', function () { qarzHolati.filtr = c[0]; qaytaChizish(); });
      b.setAttribute('aria-pressed', String(qarzHolati.filtr === c[0]));
      b.setAttribute('data-filtr', c[0]);
      var ich = el('span', undefined, 'qarz-chip-ich');
      ich.appendChild(document.createTextNode(c[1]));
      if (c[2] !== null) ich.appendChild(el('span', String(c[2]), 'qarz-chip-son' + (c[0] === 'otgan' && c[2] > 0 ? ' otgan' : '')));
      b.appendChild(ich);
      qator.appendChild(b);
    });
    var q = tugma(undefined, 'qarz-qidiruv-tugma', function () { qarzHolati.qidiruvOchiq = true; qaytaChizish(); });
    q.setAttribute('aria-label', 'Ism bo\'yicha qidirish');
    var qi = el('span', undefined, 'qarz-chip-ich yumaloq');
    qi.appendChild(Ikonlar.chiz('search', 18));
    q.appendChild(qi);
    qator.appendChild(q);
    return qator;
  }

  // "Muddatgacha jami" kartasi (58-band): faqat olingan ochiq qarzlar; tugmalar yig'ma (shu kungacha, o'tganlar ham), oxirida "Hammasi".
  // Olingan ochiq qarz bo'lmasa null (karta chiqmaydi).
  function muddatgachaKarta() {
    var m = Calc.muddatgachaJami(malumot.qarzlar);
    if (!m) return null;
    muddatTanlov = Calc.muddatgachaTanlov(m, muddatTanlov);
    return muddatKartasiniYasash(m, { hammasi: 'Hammasi', sarlavha: Calc.muddatSarlavhasi }, function () { return muddatTanlov; }, function (v) { muddatTanlov = v; }, 'muddat-karta', 'Olingan qarzlar: muddatgacha jami');
  }
  // Kishi sahifasidagi karta (59-band, 59.7): faqat shu kishidan olingan ochiq qarzlar; sana tugmalari alohida (yig'ma emas), oxirida "Jami"; muddatli qarz bo'lmasa null.
  function odamMuddatKartasi(kalit) {
    var m = Calc.odamMuddatgachaJami(malumot.qarzlar, kalit);
    if (!m) return null;
    odamMuddatTanlov = Calc.muddatgachaTanlov(m, odamMuddatTanlov);
    return muddatKartasiniYasash(m, { hammasi: 'Jami', sarlavha: Calc.muddatKunSarlavhasi }, function () { return odamMuddatTanlov; }, function (v) { odamMuddatTanlov = v; }, 'odam-muddat-karta', 'Shu kishidan olingan qarzlar: muddatlar bo\'yicha');
  }
  // Umumiy ko'rinish (58.3): tepada suriladigan tugmalar, pastida "5-dekabrgacha · N ta qarz" va summa.
  // Tugma bosilganda faqat karta ichi yangilanadi (tugmalar surilgan joyi saqlanadi).
  // tur: { hammasi: oxirgi tugma nomi, sarlavha: sana yozuvi funksiyasi }
  function muddatKartasiniYasash(m, tur, tanlovOl, tanlovQoy, id, aria) {
    var bugun = bugunSana();
    var k = el('section', undefined, 'muddat-karta');
    k.id = id;
    k.setAttribute('aria-label', aria);
    var qator = el('div', undefined, 'muddat-tugmalar');
    qator.setAttribute('role', 'group');
    qator.setAttribute('aria-label', 'Qaytarish muddati');
    var pastki = el('div', undefined, 'muddat-pastki');
    function toldir() {
      var t = tanlovOl();
      var tanlangan = t === 'hammasi' ? m.hammasi : m.tugmalar.filter(function (x) { return x.sana === t; })[0];
      [].forEach.call(qator.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-sana') === t)); });
      pastki.textContent = '';
      pastki.appendChild(el('div', (t === 'hammasi' ? tur.hammasi : tur.sarlavha(t, bugun)) + ' · ' + qarzSoniMatni(tanlangan.soni), 'muddat-sarlavha'));
      pastki.appendChild(sigRaqam(Calc.sumFormat(tanlangan.summa), tanlangan.summa, false, 'muddat-summa'));
    }
    m.tugmalar.map(function (t) { return [t.sana, Calc.muddatTugmaNomi(t.sana, bugun), tur.sarlavha(t.sana, bugun)]; })
      .concat([['hammasi', tur.hammasi, tur.hammasi]]).forEach(function (x) {
        var b = tugma(undefined, 'muddat-tugma', function () { tanlovQoy(x[0]); toldir(); Sigdir.hammasi(pastki); });
        b.setAttribute('data-sana', x[0]);
        b.setAttribute('aria-label', x[2]);
        b.appendChild(el('span', x[1], 'muddat-tugma-ich'));
        qator.appendChild(b);
      });
    k.appendChild(qator);
    k.appendChild(pastki);
    toldir();
    return k;
  }

  function qarzlarBolimi() {
    var bloklar = [], bugun = bugunSana(), jami = Calc.qarzlarJami(malumot.qarzlar), g = Calc.qarzlarShaxsBoyicha(malumot.qarzlar, bugun);
    bloklar.push(stickyBosh('Qarzlar', [belgiTugmasi('arxiv', 'Yopilgan qarzlar (arxiv): ' + g.yopilgan.length + ' ta', function () { arxivHolati = { oy: null, filtr: 'hammasi', ochiq: {} }; ochish(yopilganQarzlarEkrani, false); }, 'arxiv-tugma')]));
    var muddatK = muddatgachaKarta();
    if (muddatK) bloklar.push(muddatK);

    // Ikkita katta tugma-karta yonma-yon (0.30.0): tanlangani rangli fon va rangli chegara bilan; tanlangan ro'yxat pastda
    var juft = el('div', undefined, 'qarz-tanlov');
    juft.setAttribute('role', 'group');
    juft.setAttribute('aria-label', 'Qarz turi');
    [['berdim', 'Berilgan qarzlar', jami.olishKerak, 'olish-jami'], ['oldim', 'Olingan qarzlar', jami.qaytarishKerak, 'qaytarish-jami']].forEach(function (x) {
      var c = tugma(undefined, 'qarz-tanlov-tugma ' + x[3] + (x[0] === 'berdim' ? ' berdim' : ' oldim'), function () { qarzHolati = Calc.qarzHolatiniAlmashtir(qarzHolati, x[0]); chizish(bolimlar.qarzlar(), true); });
      c.setAttribute('aria-pressed', String(qarzHolati.tur === x[0]));
      c.setAttribute('data-tanlov', x[0]);
      c.appendChild(el('div', x[1], 'qt-nom'));
      c.appendChild(sigRaqam(Calc.sumFormat(x[2]), x[2], false, 'qt-summa'));
      juft.appendChild(c);
    });
    bloklar.push(juft);
    var qosh = tugma('+ Qarz qo\'shish', 'asosiy-tugma yozish-amal', function () { ochish(function () { return qarzShakli(null); }, true); });
    qosh.id = 'qarz-qoshish';
    bloklar.push(qosh);

    var tartib = qarzTartibiOl();
    var k = Calc.qarzlarKorinishi(malumot.qarzlar, qarzHolati, bugun, tartib);
    var royxat = karta();
    royxat.classList.add('qarz-royxat');
    royxat.id = 'qarz-royxat';
    // Ro'yxat tanasi: odam qatorlari yoki bo'sh holat (qidiruvda faqat shu qism yangilanadi: kirish maydoni fokusini yo'qotmaydi)
    function royxatniToldir() {
      var kk = Calc.qarzlarKorinishi(malumot.qarzlar, qarzHolati, bugun, tartib);
      royxat.textContent = '';
      if (!kk.ochiqSoni) {
        royxat.appendChild(el('p', malumot.qarzlar.length ? (qarzHolati.tur === 'berdim' ? 'Berilgan ochiq qarzlar yo\'q.' : 'Olingan ochiq qarzlar yo\'q.') : 'Hozircha qarzlar yo\'q. Birovga qarz bersangiz yoki olsangiz, shu yerga yozing.', 'xira'));
      } else if (!kk.odamlar.length) {
        var bosh = el('div', undefined, 'odam-bosh-holat');
        if (!qarzHolati.qidiruv.trim()) {
          bosh.appendChild(el('p', 'Bu filtr bo\'yicha qarz yo\'q', 'xira'));
        } else {
          var qd = el('p', undefined, 'xira');
          qd.appendChild(Ikonlar.chiz('search', 18));
          qd.appendChild(document.createTextNode(' Hech narsa topilmadi'));
          bosh.appendChild(qd);
          bosh.appendChild(tugma('Filtrni tozalash', 'matn-tugma', function () { qarzHolati.filtr = 'hammasi'; qarzHolati.qidiruv = ''; qarzHolati.qidiruvOchiq = false; chizish(bolimlar.qarzlar(), true); }));
        }
        royxat.appendChild(bosh);
      }
      kk.odamlar.forEach(function (o) { royxat.appendChild(odamQatori(o)); });
    }
    if (k.ochiqSoni) {
      bloklar.push(jamiJuft(qarzHolati.tur === 'berdim' ? 'Qaytarilishi kerak' : 'To\'lashingiz kerak', k.jami.qolgan, k.jami.otgan));
      bloklar.push(qarzChiplariQatori(k, function () { royxatniToldir(); Sigdir.hammasi(royxat); }));
      bloklar.push(qarzTartibTugmasi(tartib));
    }
    royxatniToldir();
    bloklar.push(royxat);
    return bloklar;
  }

  // Umumiy to'lov sana va vaqti (63-band): ikki ustunli tugmalar (kalendar va soat belgisi), ikkalasi ham Glidirak (sana va vaqt) oynasini ochadi.
  // Natija: { quti, holat: { sana, vaqt }, sana, vaqt (tugmalar) }.
  function umumiySanaVaqt(boshlangich) {
    var holat = { sana: boshlangich.sana, vaqt: boshlangich.vaqt };
    var quti = el('div', undefined, 'umumiy-sv');
    function maydon(id, nom, ikon) {
      var b = tugma(undefined, 'umumiy-sv-tugma', function () {
        Glidirak.ochish({ sana: holat.sana, vaqt: holat.vaqt, tasdiq: function (s, v) { holat.sana = s; holat.vaqt = v; korsat(); } });
      });
      b.id = id;
      b.appendChild(el('span', nom, 'umumiy-sv-nom'));
      var q = el('span', undefined, 'umumiy-sv-qiymat');
      q.appendChild(Ikonlar.chiz(ikon, 18));
      q.appendChild(el('span', undefined, 'umumiy-sv-matn'));
      b.appendChild(q);
      quti.appendChild(b);
      return b;
    }
    var sana = maydon('ut-sana', 'Sana', 'calendar'), vaqt = maydon('ut-vaqt', 'Vaqt', 'clock');
    function korsat() {
      sana.querySelector('.umumiy-sv-matn').textContent = Calc.sanaKorsat(holat.sana);
      vaqt.querySelector('.umumiy-sv-matn').textContent = holat.vaqt;
      sana.setAttribute('aria-label', 'Sana: ' + Calc.sanaKorsat(holat.sana) + '. O\'zgartirish');
      vaqt.setAttribute('aria-label', 'Vaqt: ' + holat.vaqt + '. O\'zgartirish');
    }
    korsat();
    return { quti: quti, holat: holat, sana: sana, vaqt: vaqt };
  }

  // Umumiy to'lov (60-band): bitta summa shu kishidan olingan ochiq qarzlarga eng eskisidan boshlab taqsimlanadi (Calc.umumiyTolovRejasi).
  // Har tegilgan qarzga oddiy qaytarishdagidek BITTA to'lov (Calc.tolovniTekshir, tolovQoshilganQarz); hammasi bitta tranzaksiyada (Data.qarzlarniSaqlash).
  function umumiyTolovEkrani(kalit) {
    var boshRej = Calc.umumiyTolovRejasi(malumot.qarzlar, kalit, '');
    if (!boshRej.qatorlar.length) { stek.pop(); return stek.length ? stek[stek.length - 1].yasash() : bolimlar.qarzlar(); }
    var shaxs = boshRej.qatorlar[0].qarz.shaxs;
    var bloklar = [orqagaTugmasi(), el('h1', 'Umumiy to\'lash')];
    var forma = document.createElement('form');
    forma.noValidate = true;
    forma.className = 'umumiy-tolov';

    var k = el('section', undefined, 'umumiy-karta');
    var bel = el('label', shaxs + 'ga umumiy to\'lov', 'umumiy-sarlavha');
    bel.setAttribute('for', 'ut-summa');
    k.appendChild(bel);
    var inp = document.createElement('input');
    inp.id = 'ut-summa'; inp.type = 'text'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; inp.placeholder = '0';
    inp.className = 'umumiy-summa';
    inp.setAttribute('data-fokus', '1');
    k.appendChild(inp);
    // 63-band: summa ostida ikki ustunda "Sana" va "Vaqt" (oddiy qaytarishdagi Glidirak tanlagichi; kelajak tanlanmaydi). Boshida hozirgi sana va vaqt.
    var sv = umumiySanaVaqt(Calc.hozir());
    k.appendChild(sv.quti);
    k.appendChild(el('div', 'Eng birinchi olingan qarzdan boshlab yopiladi', 'umumiy-izoh'));
    forma.appendChild(k);

    var korsatkich = el('div', undefined, 'umumiy-korsatkich');
    var yopiladiEl = el('div', undefined, 'umumiy-kichik'), qoladiEl = el('div', undefined, 'umumiy-kichik');
    korsatkich.appendChild(yopiladiEl); korsatkich.appendChild(qoladiEl);
    forma.appendChild(korsatkich);
    var ortiqchaEl = el('div', undefined, 'xato-matn umumiy-ortiqcha');
    ortiqchaEl.setAttribute('role', 'alert');
    forma.appendChild(ortiqchaEl);

    var hMaydon = el('div', undefined, 'maydon');
    var hBelgi = el('label', 'Pul qaysi hisobdan chiqdi');
    hBelgi.setAttribute('for', 'ut-hisob');
    var birinchi = boshRej.qatorlar[0].qarz, bh = hisobOl(birinchi.hisob_id);
    var hisob = hisobTanloviQarz('ut-hisob', bh && !bh.arxivlangan ? bh.id : (faolHisoblar()[0] || {}).id);
    var hisobXato = el('div', undefined, 'xato-matn');
    hMaydon.appendChild(hBelgi); hMaydon.appendChild(hisob); hMaydon.appendChild(hisobXato);
    forma.appendChild(hMaydon);

    var royxat = karta();
    royxat.classList.add('umumiy-royxat');
    royxat.appendChild(el('h2', 'Qarzlar (eng eskisi tepada)'));
    var qatorQuti = el('div');
    royxat.appendChild(qatorQuti);
    forma.appendChild(royxat);

    var tasdiq = el('button', 'Tasdiqlash', 'asosiy-tugma');
    tasdiq.type = 'submit';
    tasdiq.id = 'ut-tasdiq';
    forma.appendChild(tasdiq);

    var rej = boshRej;
    function yangila() {
      rej = Calc.umumiyTolovRejasi(malumot.qarzlar, kalit, inp.value);
      yopiladiEl.textContent = 'Yopiladi: ' + rej.yopiladi + ' ta qarz';
      qoladiEl.textContent = 'Qarz qoladi: ' + Calc.sumFormat(rej.qoladi);
      ortiqchaEl.textContent = rej.ortiqcha > 0 ? 'Ortiqcha ' + Calc.sumFormat(rej.ortiqcha) + ' — summani kamaytiring' : '';
      inp.classList.toggle('xatoli', rej.ortiqcha > 0);
      tasdiq.disabled = !rej.tayyor;
      qatorQuti.textContent = '';
      rej.qatorlar.forEach(function (x) {
        var r = el('div', undefined, 'umumiy-qator ' + x.holat);
        r.setAttribute('data-holat', x.holat);
        r.setAttribute('data-id', x.qarz.id);
        var chap = el('div', undefined, 'umumiy-qator-chap');
        chap.appendChild(el('div', Calc.sanaKorsat(x.qarz.sana), 'umumiy-qator-sana'));
        chap.appendChild(el('div', 'Qolgan: ' + Calc.sumFormat(x.qolgan), 'xira odam-kichik'));
        r.appendChild(chap);
        if (x.holat === 'yopildi') r.appendChild(el('span', 'Yopildi', 'umumiy-holat'));
        else if (x.holat === 'qisman') r.appendChild(el('span', Calc.sumFormat(x.keyin) + ' qoldi', 'umumiy-holat'));
        qatorQuti.appendChild(r);
      });
    }
    inp.addEventListener('input', function () {
      var poz = inp.selectionStart, raqamgacha = inp.value.slice(0, poz).replace(/\D/g, '').length;
      inp.value = Calc.raqamFormat(inp.value);
      var yangiPoz = 0, sanoq = 0;
      while (yangiPoz < inp.value.length && sanoq < raqamgacha) { if (/\d/.test(inp.value.charAt(yangiPoz))) sanoq++; yangiPoz++; }
      try { inp.setSelectionRange(yangiPoz, yangiPoz); } catch (e) { /* ahamiyatsiz */ }
      yangila();
    });
    hisob.addEventListener('change', function () { hisobXato.textContent = ''; });
    yangila();

    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      rej = Calc.umumiyTolovRejasi(malumot.qarzlar, kalit, inp.value);
      if (!rej.tayyor) { yangila(); inp.focus(); return; }
      var hozir = Calc.hozir(), yangilar = [], xato = null;
      rej.qatorlar.forEach(function (x) {
        if (xato || !x.tolov) return;
        var r = Calc.tolovniTekshir(x.qarz, { summa: String(x.tolov), hisob: hisob.value, sana: sv.holat.sana, vaqt: sv.holat.vaqt }, hozir);   // barcha bo'laklar tanlangan sana va vaqt bilan
        if (r.xato) { xato = r; return; }
        yangilar.push(Calc.qarzniYangilash(tolovQoshilganQarz(x.qarz, r.tolov)));
      });
      if (xato) {
        if (xato.maydon === 'hisob') { hisobXato.textContent = xato.xato; hisob.focus(); } else if (xato.maydon === 'vaqt') { ortiqchaEl.textContent = xato.xato; sv.sana.focus(); } else ortiqchaEl.textContent = xato.xato;
        return;
      }
      tasdiq.disabled = true;
      // Hisobda pul yetmasa (TZ 50): bitta tekshiruv, jami chiqim bo'yicha (oddiy qaytarishdagidek 'tolov' amali)
      manfiyTekshiruvi({ tur: 'tolov', yonalish: 'oldim', hisob_id: hisob.value, summa: rej.summa }, null).then(function (m) {
        if (m !== 'saqla') { tasdiq.disabled = false; if (m === 'hisob') hisob.focus(); return; }
        return Data.qarzlarniSaqlash(yangilar).then(function (saqlangan) {
          var idlar = {};
          saqlangan.forEach(function (q) { idlar[q.id] = Calc.jonliQarz(q); });   // o'chirilgan to'lovlar ko'rinmaydi (yuklashdagidek)
          malumot.qarzlar = malumot.qarzlar.map(function (q) { return idlar[q.id] || q; });
          var yopildi = saqlangan.filter(function (q) { return Calc.qarzYopilganmi(q); }).length;
          qisqaXabar(saqlangan.length + ' ta qarzga to\'lov yozildi' + (yopildi ? ' (' + yopildi + ' tasi yopildi)' : ''));
          orqaga();
        });
      }).catch(function (x) {
        tasdiq.disabled = false;
        ortiqchaEl.textContent = 'Saqlab bo\'lmadi: ' + x;
      });
    });
    bloklar.push(forma);
    return bloklar;
  }

  // Odam ekrani (45-band): shu odamning 2+ ochiq qarzi bo'lganda. Ochiq qarz qolmasa ro'yxatga qaytadi.
  function odamEkrani(kalit) {
    var bugun = bugunSana(), tartib = qarzTartibiOl(), o = Calc.odamKorinishi(malumot.qarzlar, kalit, bugun, tartib);
    if (!o) { stek.pop(); return bolimlar.qarzlar(); }
    var berdim = o.yonalish === 'berdim';
    var bloklar = [orqagaTugmasi()];
    var bosh = el('div', undefined, 'odam-ekran-bosh');
    bosh.appendChild(odamAvatari(o.shaxs, 42));
    var matn = el('div', undefined, 'odam-ekran-matn');
    matn.appendChild(el('h1', o.shaxs, 'odam-ekran-ism'));
    matn.appendChild(el('div', (berdim ? 'Berilgan qarzlar' : 'Olingan qarzlar') + ' · ' + o.qarzlar.length + ' ta', 'xira'));
    bosh.appendChild(matn);
    bloklar.push(bosh);

    var jami = jamiJuft('Jami qolgan', o.qolgan, o.otgan);
    jami.classList.add('odam-jami');
    jami.appendChild(qarzChizigi(o.tolangan, o.summa, o.shaxs));
    jami.appendChild(el('div', (berdim ? 'Jami berilgan ' : 'Jami olingan ') + raqam(o.summa) + ' · qaytarilgan ' + raqam(o.tolangan) + ' (' + o.foiz + '%)', 'xira odam-jami-matn'));
    bloklar.push(jami);
    var muddatK = odamMuddatKartasi(kalit);   // 59-band: "Jami qolgan" kartasi ostida, ro'yxatdan oldin (faqat olingan qarzlarda)
    if (muddatK) bloklar.push(muddatK);
    if (!berdim) {   // 60-band: "Umumiy to'lash" — binafsha karta ostida; olingan ochiq qarz bo'lsa (bu sahifa faqat ochiq qarzlar bilan ochiladi)
      var umumiy = tugma('Umumiy to\'lash', 'ikkinchi-tugma umumiy-tolash-tugma yozish-amal', function () { ochish(function () { return umumiyTolovEkrani(kalit); }, true); });
      umumiy.id = 'umumiy-tolash';
      bloklar.push(umumiy);
    }

    var yangi = tugma('Yangi qarz', 'asosiy-tugma yozish-amal', function () { ochish(function () { return qarzShakli(null, null, o.yonalish, o.shaxs); }, true); });
    yangi.id = 'odam-yangi-qarz';
    bloklar.push(yangi);

    var royxat = karta();
    royxat.classList.add('qarz-royxat', 'odam-qarzlar');
    royxat.appendChild(el('h2', 'Qarzlar (' + QARZ_TARTIB_MATNI[tartib].nom.toLowerCase() + ')'));
    o.qarzlar.forEach(function (x) {
      var q = x.qarz;
      var r = tugma(undefined, 'odam-qarz', function () { ochish(function () { return qarzEkrani(q.id); }, false); });
      r.setAttribute('data-id', q.id);
      r.setAttribute('aria-label', Calc.sanaKorsat(q.sana) + ': qolgan ' + Calc.sumFormat(x.qolgan));
      var chap = el('div', undefined, 'odam-qarz-chap');
      chap.appendChild(el('div', Calc.sanaKorsat(q.sana), 'odam-qarz-sana'));
      chap.appendChild(qarzMuddatEl(x.holat));
      if (x.tolangan > 0) {
        chap.appendChild(qarzChizigi(x.tolangan, q.summa, o.shaxs));
        chap.appendChild(el('div', Calc.sumFormat(x.tolangan) + ' qaytarilgan', 'xira odam-kichik'));
      }
      r.appendChild(chap);
      var ong = el('div', undefined, 'odam-ong');
      var s = el('div', undefined, 'odam-qarz-summa');
      s.appendChild(sigRaqam(Calc.sumFormat(x.qolgan), x.qolgan, false, 'odam-summa ' + (berdim ? 'plus' : 'minus')));
      s.appendChild(el('div', 'qolgan', 'xira odam-kichik'));
      ong.appendChild(s);
      ong.appendChild(Ikonlar.chiz('chevron-right', 18));
      r.appendChild(ong);
      royxat.appendChild(r);
    });
    bloklar.push(royxat);
    return bloklar;
  }

  // Yopilgan qarzlar (61-band): yashil karta (oy tanlagich va oy jamlari), filtr tugmachalari, yopilgan kun bo'yicha ro'yxat (Calc.yopilganArxiv).
  // Tanlangan oy va filtr xotirada (arxivHolati): qarz tafsilotidan qaytganda saqlanadi, Qarzlar sahifasidan qayta ochilganda tozalanadi.
  function yopilganQarzlarEkrani() {
    var bugun = bugunSana();
    if (!arxivHolati.oy || arxivHolati.oy > bugun.slice(0, 7)) arxivHolati.oy = bugun.slice(0, 7);
    var a = Calc.yopilganArxiv(malumot.qarzlar, arxivHolati.oy, arxivHolati.filtr);
    function qaytaChiz() { chizish(yopilganQarzlarEkrani(), true); }
    var bloklar = [];

    var bosh = el('div', undefined, 'arxiv-bosh');
    bosh.appendChild(belgiTugmasiIkon('chevron-left', 'Orqaga', orqaga, 'arxiv-orqaga'));
    bosh.appendChild(el('h1', 'Yopilgan qarzlar'));
    bloklar.push(bosh);

    var k = el('section', undefined, 'arxiv-karta');
    k.setAttribute('aria-label', 'Tanlangan oyda yopilgan qarzlar (tanlangan filtr bo\'yicha)');
    var oyQator = el('div', undefined, 'arxiv-oy');
    [[-1, 'chevron-left', 'Oldingi oy', 'oldingi'], [1, 'chevron-right', 'Keyingi oy', 'keyingi']].forEach(function (x, i) {
      var kelasi = Calc.arxivOySur(arxivHolati.oy, x[0], bugun);
      var b = belgiTugmasiIkon(x[1], x[2], function () { if (kelasi) { arxivHolati.oy = kelasi; qaytaChiz(); } }, 'arxiv-oy-tugma');
      b.setAttribute('data-oy', x[3]);
      b.disabled = !kelasi;
      if (i === 1) { var nom = el('div', Calc.arxivOyNomi(arxivHolati.oy), 'arxiv-oy-nom'); nom.setAttribute('aria-live', 'polite'); oyQator.appendChild(nom); }
      oyQator.appendChild(b);
    });
    k.appendChild(oyQator);
    k.appendChild(el('div', 'Qaytarildi', 'arxiv-karta-nom'));
    k.appendChild(sigRaqam(Calc.sumFormat(a.jami.summa), a.jami.summa, false, 'arxiv-karta-summa'));
    var kq = el('div', undefined, 'arxiv-karta-qator');
    kq.appendChild(el('span', a.jami.soni + ' ta qarz yopildi', 'arxiv-karta-soni'));
    kq.appendChild(el('span', a.jami.muddatida + ' tasi muddatida', 'arxiv-karta-muddatida'));
    k.appendChild(kq);
    bloklar.push(k);

    var fq = el('div', undefined, 'qarz-chip-qator arxiv-filtr');
    fq.setAttribute('role', 'group');
    fq.setAttribute('aria-label', 'Qarz turi');
    [['hammasi', 'Hammasi'], ['oldim', 'Olingan'], ['berdim', 'Berilgan']].forEach(function (c) {
      var b = tugma(undefined, 'qarz-chip', function () { arxivHolati.filtr = c[0]; qaytaChiz(); });
      b.setAttribute('aria-pressed', String(arxivHolati.filtr === c[0]));
      b.setAttribute('data-filtr', c[0]);
      b.appendChild(el('span', c[1], 'qarz-chip-ich'));
      fq.appendChild(b);
    });
    bloklar.push(fq);

    if (!a.kunlar.length) {
      var bos = karta();
      bos.classList.add('arxiv-bos');
      bos.appendChild(el('p', a.jami.soni ? 'Bu filtr bo\'yicha yopilgan qarz yo\'q.' : 'Bu oyda yopilgan qarz yo\'q.', 'xira'));
      bloklar.push(bos);
    }
    a.kunlar.forEach(function (kun) {
      var g = el('section', undefined, 'arxiv-kun');
      g.setAttribute('data-sana', kun.sana);
      var gb = el('div', undefined, 'arxiv-kun-bosh');
      gb.appendChild(el('h2', Calc.arxivKunSarlavhasi(kun.sana, bugun), 'arxiv-kun-nom'));
      gb.appendChild(el('span', Calc.sumFormat(kun.summa), 'arxiv-kun-summa'));
      g.appendChild(gb);
      var kk = karta();
      kk.classList.add('arxiv-royxat');
      kun.bloklar.forEach(function (bl) {
        if (bl.tur === 'qator') { kk.appendChild(arxivQatori(bl.qator, bugun)); return; }
        var ug = el('div', undefined, 'arxiv-umumiy');
        ug.appendChild(el('div', 'Umumiy to\'lov · ' + bl.shaxs + ' · ' + bl.qatorlar.length + ' ta', 'arxiv-umumiy-bosh'));
        bl.qatorlar.slice(0, 2).forEach(function (r) { ug.appendChild(arxivQatori(r, bugun)); });
        if (bl.qatorlar.length > 2) {
          var yashirin = el('div', undefined, 'arxiv-umumiy-qolgan');
          yashirin.hidden = true;
          bl.qatorlar.slice(2).forEach(function (r) { yashirin.appendChild(arxivQatori(r, bugun)); });
          var yana = tugma('+ yana ' + (bl.qatorlar.length - 2) + ' ta qarz', 'matn-tugma arxiv-yana', function () { yashirin.hidden = false; yana.remove(); });
          ug.appendChild(yana);
          ug.appendChild(yashirin);
        }
        kk.appendChild(ug);
      });
      g.appendChild(kk);
      bloklar.push(g);
    });
    return bloklar;
  }
  // Arxiv qatori: avatar, ism, "Olingan · 2-okt" / "Berilgan · 1-noy" (qarz sanasi), summa (berilgan — yashil, "+"), o'ngda muddat belgisi.
  // Qator bosilsa ostida tarix va "Qayta ochish" ochiladi, qayta bosilsa yopiladi (62-band). Ochiq qatorlar arxivHolati.ochiq da (xotirada).
  function arxivQatori(r, bugun) {
    var q = r.qarz, berdim = q.yonalish === 'berdim';
    var quti = el('div', undefined, 'arxiv-element');
    var panel = arxivTarixPaneli(q, bugun);
    panel.id = 'arxiv-tarix-' + q.id;
    var b = tugma(undefined, 'yozuv qarz-qator arxiv-qator', function () {
      var ochiq = panel.hidden;
      panel.hidden = !ochiq;
      b.setAttribute('aria-expanded', String(ochiq));
      if (ochiq) arxivHolati.ochiq[q.id] = true; else delete arxivHolati.ochiq[q.id];
    });
    b.setAttribute('data-shaxs', q.shaxs);
    b.setAttribute('data-id', q.id);
    b.setAttribute('aria-controls', panel.id);
    b.appendChild(odamAvatari(q.shaxs, 36));
    var chap = el('div', undefined, 'arxiv-qator-chap');
    chap.appendChild(el('div', q.shaxs, 'arxiv-ism'));
    chap.appendChild(el('div', (berdim ? 'Berilgan · ' : 'Olingan · ') + Calc.muddatTugmaNomi(q.sana, bugun), 'arxiv-sana'));
    b.appendChild(chap);
    var ong = el('div', undefined, 'arxiv-qator-ong');
    ong.appendChild(el('div', (berdim ? '+' : '') + Calc.sumFormat(q.summa), 'arxiv-summa' + (berdim ? ' plus' : '')));
    var h = r.holat;
    ong.appendChild(el('span', h.tur === 'muddatida' ? 'muddatida' : h.tur === 'kech' ? h.kun + ' kun kechikdi' : 'muddatsiz', 'arxiv-belgi ' + h.tur));
    b.appendChild(ong);
    b.setAttribute('aria-label', q.shaxs + ', ' + (berdim ? 'berilgan' : 'olingan') + ' ' + Calc.sumFormat(q.summa) + ', ' + ong.lastChild.textContent + '. Tarixni ochish');
    var ochiqmi = !!arxivHolati.ochiq[q.id];
    panel.hidden = !ochiqmi;
    b.setAttribute('aria-expanded', String(ochiqmi));
    quti.appendChild(b);
    quti.appendChild(panel);
    return quti;
  }
  // Tarix (Calc.arxivTarixi): chapda och yashil chiziq; "2-okt · olindi  1 200 000", "10-noy · to'landi  −400 000", "Muddat: 26-noy"; ostida "Qayta ochish"
  var ARXIV_TARIX_NOMI = { olindi: 'olindi', berildi: 'berildi', tolov: 'to\'landi', umumiy: 'umumiy to\'lov' };
  function arxivTarixPaneli(q, bugun) {
    var p = el('div', undefined, 'arxiv-tarix');
    var ro = el('ol', undefined, 'arxiv-tarix-royxat');
    Calc.arxivTarixi(malumot.qarzlar, q).forEach(function (x) {
      var li = el('li', undefined, 'arxiv-tarix-qator ' + x.tur);
      if (x.tur === 'muddat') { li.appendChild(el('span', 'Muddat: ' + Calc.muddatTugmaNomi(x.sana, bugun), 'arxiv-tarix-matn')); ro.appendChild(li); return; }
      li.appendChild(el('span', Calc.muddatTugmaNomi(x.sana, bugun) + ' · ' + ARXIV_TARIX_NOMI[x.tur], 'arxiv-tarix-matn'));
      li.appendChild(el('span', (x.tur === 'olindi' || x.tur === 'berildi' ? '' : '−') + raqam(x.summa), 'arxiv-tarix-summa'));
      ro.appendChild(li);
    });
    p.appendChild(ro);
    var t = tugma('Qayta ochish', 'arxiv-qayta-ochish', function () { qarzQaytaOchishTasdigi(q.id); });
    t.setAttribute('data-id', q.id);
    p.appendChild(t);
    return p;
  }
  // "Qayta ochish" (62-band): ilovaning tasdiq oynasi (pastkiOyna). Tasdiqlansa qarzni YOPGAN to'lov (Calc.qarzniYopganTolov) mavjud
  // "to'lovni bekor qilish" yo'li bilan mantiqiy o'chiriladi: umumiy to'lovda faqat shu qarzning to'lov qatori, hisob qoldig'i va sinxron avvalgidek.
  function qarzQaytaOchishTasdigi(qarzId) {
    var q = qarzniOl(qarzId), t = q && Calc.qarzniYopganTolov(q);
    if (!t) { qisqaXabar('Bu qarzni qayta ochib bo\'lmaydi'); return; }
    pastkiOyna('Qarz qayta ochilsinmi?', function (oyna, yop) {
      oyna.appendChild(el('p', 'Oxirgi to\'lov bekor qilinadi.', 'tolov-tasdiq-matn'));
      oyna.appendChild(el('p', Calc.sanaKorsat(t.sana) + ' · ' + Calc.sumFormat(t.summa) + ' · ' + tolovHisobMatni(t.hisob_id), 'xira tolov-oyna-qator'));
      var qator = el('div', undefined, 'manfiy-tugmalar');
      var yoq = tugma('Yo\'q', 'ikkinchi-tugma', function () { yop(); });
      yoq.id = 'qayta-ochish-yoq';
      var ha = tugma('Ha, qayta ochish', 'qizil-tugma', function () { yop(false); delete arxivHolati.ochiq[qarzId]; tolovniBekorQilish(qarzId, t.id, false, 'Qarz qayta ochildi'); });
      ha.id = 'qayta-ochish-ha';
      qator.appendChild(yoq); qator.appendChild(ha);
      oyna.appendChild(qator);
    });
  }
  // Ikonli dumaloq tugma (Ikonlar to'plamidan)
  function belgiTugmasiIkon(ikon, ariya, bosilganda, klass) {
    var b = tugma(undefined, 'belgi-tugma' + (klass ? ' ' + klass : ''), bosilganda);
    b.setAttribute('aria-label', ariya);
    b.appendChild(Ikonlar.chiz(ikon, 22));
    return b;
  }

  function qarzEkrani(id) {
    var q = qarzniOl(id);
    if (!q) return [orqagaTugmasi(), el('h1', 'Qarz'), el('p', 'Bu qarz topilmadi.', 'xira')];
    var bugun = bugunSana(), tolangan = Calc.tolanganSumma(q), qolgan = Calc.qarzQolgan(q), yopilgan = Calc.qarzYopilganmi(q);
    var hisob = malumot.hisoblar.filter(function (h) { return h.id === q.hisob_id; })[0];
    var bloklar = [orqagaTugmasi(), el('h1', q.shaxs)];

    var k = karta();
    k.classList.add('qarz-tafsilot');
    function qator(nom, qiymat, klass) {
      var r = el('div', undefined, 'qator');
      r.appendChild(el('span', nom));
      r.appendChild(typeof qiymat === 'string' ? el('strong', qiymat, klass) : qiymat);
      k.appendChild(r);
    }
    qator('Yo\'nalish', YONALISH_NOMI[q.yonalish] + ' (' + YONALISH_IZOHI[q.yonalish].toLowerCase() + ')');
    var qarzKom = Calc.qarzKomissiyalari(malumot.yozuvlar, q.id)[0];
    if (qarzKom) {   // komissiyali qarz (42-band): qarz summasi = qaytariladigan jami
      qator('Hisobga tushgan', Calc.sumFormat(q.summa - qarzKom.summa));
      qator('Komissiya (' + (Calc.komissiyaFoiziIzohdan(qarzKom.izoh) || Calc.foizKorsat(qarzKom.summa, q.summa - qarzKom.summa)) + '%)', Calc.sumFormat(qarzKom.summa), 'minus');
      qator('Qaytariladigan jami', Calc.sumFormat(q.summa));
    } else qator('Qarz summasi', Calc.sumFormat(q.summa));
    qator('Qaytarilgan', Calc.sumFormat(tolangan));
    qator('Qolgan', Calc.sumFormat(qolgan), q.yonalish === 'berdim' ? 'plus' : 'minus');
    k.appendChild(qarzChizigi(tolangan, q.summa, q.shaxs));
    k.appendChild(el('div', Calc.tolashFoizi(tolangan, q.summa) + '% qaytarilgan', 'xira qarz-raqam'));
    if (yopilgan) k.appendChild(el('div', '✓ Qarz yopilgan', 'qarz-belgi yopilgan'));
    qator('Hisob', hisob ? hisob.nom + (hisob.arxivlangan ? ' (arxiv)' : '') : '—');
    qator('Sana va soat', Calc.sanaKorsat(q.sana) + ' · ' + (q.vaqt || '00:00'));
    if (q.muddat) {
      var m = el('span');
      m.appendChild(el('strong', Calc.sanaKorsat(q.muddat)));
      if (Calc.qarzMuddatiOtdimi(q, bugun)) { m.appendChild(document.createTextNode(' ')); m.appendChild(muddatBelgisi()); }
      qator('Qaytarish muddati', m);
    }
    if (q.izoh) qator('Izoh', q.izoh, 'qator-izoh');   // qatorlar saqlanadi (TZ 48)
    if (hisob && hisob.arxivlangan && !yopilgan) k.appendChild(el('div', '⚠ Bu qarz arxivlangan hisobga bog\'langan. To\'lovni boshqa hisobga yozishingiz mumkin.', 'ogohlantirish'));
    bloklar.push(k);

    var tk = karta();
    tk.appendChild(el('h2', 'To\'lovlar'));
    var tolovlar = Calc.tolovlarRoyxati(q);
    if (!tolovlar.length) tk.appendChild(el('p', 'Hali to\'lov yo\'q.', 'xira'));
    tolovlar.forEach(function (t) {   // TZ 51: chapda sana va hisob, o'ngda summa va "⋯" (tahrirlash / bekor qilish)
      var r = el('div', undefined, 'yozuv tolov-qator');
      r.setAttribute('data-tolov', t.id);
      var chap = el('div', undefined, 'yozuv-chap');
      chap.appendChild(el('div', Calc.sanaKorsat(t.sana) + ' · ' + (t.vaqt || '00:00'), 'tolov-sana'));
      chap.appendChild(el('div', tolovHisobMatni(t.hisob_id), 'tolov-hisob'));
      r.appendChild(chap);
      r.appendChild(el('div', Calc.sumFormat(t.summa), 'yozuv-summa tolov-summa ' + (q.yonalish === 'berdim' ? 'plus' : 'minus')));
      var d = tugma(undefined, 'tolov-menyu', function () { tolovAmallariOynasi(q.id, t.id); });
      d.setAttribute('aria-label', 'To\'lov amallari: ' + Calc.sanaKorsat(t.sana) + ', ' + Calc.sumFormat(t.summa));
      d.appendChild(Ikonlar.chiz('dots-vertical', 20));
      r.appendChild(d);
      tk.appendChild(r);
    });
    bloklar.push(tk);

    if (!yopilgan) {
      bloklar.push(tugma(q.yonalish === 'berdim' ? '+ Qaytarildi (to\'lov)' : '+ Qaytardim (to\'lov)', 'asosiy-tugma yozish-amal', function () {
        ochish(function () { return tolovShakli(q.id, null); }, true);
      }));
    }
    bloklar.push(tugma('Tahrirlash', 'ikkinchi-tugma yozish-amal', function () { ochish(function () { return qarzShakli(q); }, true); }));
    bloklar.push(tugma('O\'chirish', 'xavfli-tugma yozish-amal', function () { qarzniOchirish(q); }));
    return bloklar;
  }

  // rejim (ixtiyoriy): "+" tugmasidan ochilganda { orqaga: tanlov oynasiga qaytadi, saqlandi: qarzlar ro'yxatiga o'tadi }
  function qarzShakli(q, rejim, boshYonalish, boshShaxs) {
    var bloklar = [rejim ? tugma('← Orqaga', 'orqaga-tugma', rejim.orqaga) : orqagaTugmasi(), el('h1', q ? 'Qarzni tahrirlash' : 'Yangi qarz')];
    var forma = document.createElement('form');
    forma.noValidate = true;
    forma.className = 'karta';
    var yonalish = q ? q.yonalish : (boshYonalish === 'oldim' ? 'oldim' : 'berdim');

    var yMaydon = el('div', undefined, 'maydon');
    yMaydon.appendChild(el('span', 'Yo\'nalish', 'belgi'));
    var yQator = el('div', undefined, 'tanlov');
    var yTugmalar = {};
    ['berdim', 'oldim'].forEach(function (y) {
      yTugmalar[y] = tugma(YONALISH_NOMI[y], undefined, function () {
        yonalish = y;
        Object.keys(yTugmalar).forEach(function (x) { yTugmalar[x].setAttribute('aria-pressed', String(x === y)); });
        shaxsBelgi.textContent = y === 'berdim' ? 'Kimga' : 'Kimdan';
        komKorinish();
      });
      yTugmalar[y].setAttribute('aria-pressed', String(y === yonalish));
      yTugmalar[y].setAttribute('data-yonalish', y);
      yQator.appendChild(yTugmalar[y]);
    });
    yMaydon.appendChild(yQator);
    forma.appendChild(yMaydon);

    var shMaydon = el('div', undefined, 'maydon');
    var shaxsBelgi = el('label', yonalish === 'berdim' ? 'Kimga' : 'Kimdan');
    shaxsBelgi.setAttribute('for', 'q-shaxs');
    var shaxs = document.createElement('input');
    shaxs.id = 'q-shaxs';
    shaxs.type = 'text';
    shaxs.autocomplete = 'off';
    shaxs.value = q ? q.shaxs : (boshShaxs || '');
    var shaxsXato = el('div', undefined, 'xato-matn');
    shMaydon.appendChild(shaxsBelgi);
    shMaydon.appendChild(shaxs);
    shMaydon.appendChild(shaxsXato);
    forma.appendChild(shMaydon);

    // Qarz komissiyasi (42-band, faqat "Men oldim"): "Hisobga tushdi" (shu summa maydoni) va "Qaytarasiz" yonma-yon; qarz summasi = qaytarasiz.
    var mavjudKom = q ? Calc.qarzKomissiyalari(malumot.yozuvlar, q.id)[0] : null;
    var komHolat = Calc.qarzKomissiyaHolatiYozuvdan(q, mavjudKom);
    var summa = summaMaydoni('q-summa', 'Summa (so\'m)', mavjudKom ? komHolat.tushdi : (q ? Calc.raqamFormat(String(q.summa)) : ''));
    var qayt = summaMaydoni('q-qaytarasiz', 'Qaytarasiz', mavjudKom ? komHolat.qaytarasiz : '');
    var juft = el('div', undefined, 'kom-juft');
    juft.appendChild(summa.quti); juft.appendChild(qayt.quti);
    forma.appendChild(juft);
    summa.input.classList.add('kom-juft-kiritish'); qayt.input.classList.add('kom-juft-kiritish');
    var komQism = el('div', undefined, 'maydon kom-qism');
    komQism.setAttribute('role', 'group'); komQism.setAttribute('aria-label', 'Komissiya');
    var komBosh = el('div', undefined, 'kom-bosh');
    komBosh.appendChild(belgiKatak(Calc.KOMISSIYA.belgi, Calc.KOMISSIYA.rang, 28)); komBosh.appendChild(el('span', 'Komissiya', 'kom-nom'));
    komQism.appendChild(komBosh);
    var komChiplar = el('div', undefined, 'chiplar kom-chiplar'), komTugma = {};
    [['yoq', 'Yo\'q'], ['foiz', 'Foiz…'], ['summa', 'Summa…']].forEach(function (c) {
      var b = tugma(c[1], 'chip', function () {
        komHolat.chip = c[0];
        if (c[0] !== 'yoq') komHolat.baza = c[0];
        komXato.textContent = '';
        komKorinish(c[0]);
      });
      b.setAttribute('data-kom', c[0]);
      b.setAttribute('aria-label', c[0] === 'yoq' ? 'Komissiya yo\'q' : c[0] === 'foiz' ? 'Komissiya foizini kiritish' : 'Komissiya summasini kiritish');
      komTugma[c[0]] = b; komChiplar.appendChild(b);
    });
    komQism.appendChild(komChiplar);
    var komFoizQuti = el('div', undefined, 'maydon');
    var komFoizBelgi = el('label', 'Foiz (%)'); komFoizBelgi.setAttribute('for', 'q-kom-foiz');
    var komFoiz = document.createElement('input');
    komFoiz.id = 'q-kom-foiz'; komFoiz.type = 'text'; komFoiz.inputMode = 'decimal'; komFoiz.autocomplete = 'off'; komFoiz.placeholder = '2,9'; komFoiz.value = komHolat.foizMatn || '';
    komFoizQuti.appendChild(komFoizBelgi); komFoizQuti.appendChild(komFoiz);
    var komSumma = summaMaydoni('q-kom-summa', 'Komissiya (so\'m)', komHolat.summaMatn || '');
    komSumma.input.classList.add('kom-juft-kiritish');
    var komJuft2 = el('div', undefined, 'kom-juft');
    komJuft2.appendChild(komFoizQuti); komJuft2.appendChild(komSumma.quti);
    komQism.appendChild(komJuft2);
    var komXato = el('div', undefined, 'xato-matn kom-xato');
    komQism.appendChild(komXato);
    var komNatija = el('div', undefined, 'kom-natija');
    komNatija.setAttribute('aria-live', 'polite');
    komQism.appendChild(komNatija);
    forma.appendChild(komQism);

    // Uch qiymat o'zaro bog'liq: oxirgi kiritilgani (baza) asos, qolganlari butun so'mga yaxlitlab hisoblanadi
    function komHisobla() {
      komHolat.tushdi = summa.input.value; komHolat.qaytarasiz = qayt.input.value; komHolat.foizMatn = komFoiz.value; komHolat.summaMatn = komSumma.input.value;
      var r = Calc.qarzKomissiyasiHisobla(komHolat);
      komNatija.textContent = '';
      if (r.kom) {
        if (komHolat.baza !== 'qaytarasiz') qayt.input.value = Calc.raqamFormat(String(r.qaytarasiz));
        if (komHolat.baza !== 'foiz') komFoiz.value = r.foiz;
        if (komHolat.baza !== 'summa') komSumma.input.value = Calc.raqamFormat(String(r.kom));
        komNatija.appendChild(el('div', 'Hisobga tushadi: ' + raqam(r.tushdi) + ' · Komissiya: ' + raqam(r.kom) + ' (' + r.foiz + '%)', 'kom-satr'));
        komNatija.appendChild(el('strong', 'Qaytariladigan jami: ' + raqam(r.qaytarasiz), 'kom-jami minus'));
      }
      return r;
    }
    function komKorinish(chip) {
      var oldim = yonalish === 'oldim', faol = oldim && komHolat.chip !== 'yoq';
      komQism.hidden = !oldim;
      qayt.quti.hidden = !faol; komJuft2.hidden = !faol; komNatija.hidden = !faol;
      summa.quti.querySelector('label').textContent = faol ? 'Hisobga tushdi' : 'Summa (so\'m)';
      juft.classList.toggle('juft-ikki', faol);
      Object.keys(komTugma).forEach(function (k) { komTugma[k].setAttribute('aria-pressed', String(komHolat.chip === k)); });
      if (faol) { komHisobla(); if (chip === 'foiz') komFoiz.focus(); else if (chip === 'summa') komSumma.input.focus(); }
    }
    summa.input.addEventListener('input', function () { if (komHolat.chip !== 'yoq' && yonalish === 'oldim') komHisobla(); });
    qayt.input.addEventListener('input', function () { komHolat.baza = 'qaytarasiz'; qayt.xato.textContent = ''; komXato.textContent = ''; komHisobla(); });
    komFoiz.addEventListener('input', function () { komHolat.baza = 'foiz'; komXato.textContent = ''; komFoiz.classList.remove('xatoli'); komHisobla(); });
    komSumma.input.addEventListener('input', function () { komHolat.baza = 'summa'; komXato.textContent = ''; komHisobla(); });

    var hMaydon = el('div', undefined, 'maydon');
    var hBelgi = el('label', 'Hisob');
    hBelgi.setAttribute('for', 'q-hisob');
    var oxirgiHisob = (faolHisoblar()[0] || {}).id;
    var hisob = hisobTanloviQarz('q-hisob', q ? q.hisob_id : oxirgiHisob);
    var hisobXato = el('div', undefined, 'xato-matn');
    hMaydon.appendChild(hBelgi);
    hMaydon.appendChild(hisob);
    hMaydon.appendChild(hisobXato);
    forma.appendChild(hMaydon);

    var vaqt = vaqtMaydoniYasash('q-vaqt-tugma', 'Sana va soat', q ? { sana: q.sana, vaqt: q.vaqt || '00:00' } : Calc.hozir());
    forma.appendChild(vaqt.quti);

    // Qaytarish muddati: ixtiyoriy, kelajakda bo'lishi mumkin
    var muddatMaydon = el('div', undefined, 'maydon');
    var muddatBel = el('label', 'Qaytarish muddati (ixtiyoriy)');
    muddatBel.setAttribute('for', 'q-muddat');
    var muddat = document.createElement('input');
    muddat.id = 'q-muddat';
    muddat.type = 'date';
    muddat.value = q && q.muddat ? q.muddat : '';
    var muddatXato = el('div', undefined, 'xato-matn');
    muddatMaydon.appendChild(muddatBel);
    muddatMaydon.appendChild(muddat);
    muddatMaydon.appendChild(muddatXato);
    forma.appendChild(muddatMaydon);

    var izMaydon = el('div', undefined, 'maydon');
    var izBelgi = el('label', 'Izoh (ixtiyoriy)');
    izBelgi.setAttribute('for', 'q-izoh');
    var izoh = Sigdir.izohMaydoni('q-izoh', q ? q.izoh || '' : '');
    izMaydon.appendChild(izBelgi);
    izMaydon.appendChild(izoh.quti);
    forma.appendChild(izMaydon);

    var saqla = el('button', 'Saqlash', 'asosiy-tugma');
    saqla.type = 'submit';
    forma.appendChild(saqla);

    [shaxs, muddat].forEach(function (i) { i.addEventListener('input', function () { shaxsXato.textContent = ''; muddatXato.textContent = ''; i.classList.remove('xatoli'); }); });
    hisob.addEventListener('change', function () { hisobXato.textContent = ''; });

    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      // saqlash paytida hozirgi vaqt qayta olinadi (g'ildirakdan keyingi ikkinchi himoya)
      var kr = { yoq: true };
      if (yonalish === 'oldim' && komHolat.chip !== 'yoq') {
        kr = komHisobla();
        if (kr.xato) { komXato.textContent = kr.xato; (kr.maydon === 'foiz' ? komFoiz : kr.maydon === 'summa' ? komSumma.input : kr.maydon === 'qaytarasiz' ? qayt.input : summa.input).focus(); return; }
        if (kr.kutish && sonBor(summa.input.value)) { komXato.textContent = 'Komissiyani kiriting yoki "Yo\'q" ni tanlang'; (komHolat.chip === 'foiz' ? komFoiz : komSumma.input).focus(); return; }
        if (kr.kutish) kr = { yoq: true };
      }
      var r = Calc.qarzniTekshir({ yonalish: yonalish, shaxs: shaxs.value, summa: kr.yoq ? summa.input.value : String(kr.qaytarasiz), hisob: hisob.value,
        sana: vaqt.holat.sana, vaqt: vaqt.holat.vaqt, muddat: muddat.value, izoh: izoh.input.value }, Calc.hozir(), q || undefined);
      if (r.xato) {
        var maydon = { shaxs: [shaxsXato, shaxs], summa: [summa.xato, summa.input], hisob: [hisobXato, hisob], vaqt: [vaqt.xato, vaqt.tugma], muddat: [muddatXato, muddat] }[r.maydon];
        if (maydon) { maydon[0].textContent = r.xato; maydon[1].classList.add('xatoli'); maydon[1].focus(); }
        else qisqaXabar(r.xato);
        return;
      }
      var yangi = Calc.qarzniYangilash(q ? Object.assign({}, q, r.qarz) : yangiQarzObyekti(r.qarz));
      saqla.disabled = true;
      var kom = kr.yoq ? null : { summa: kr.kom, izoh: kr.izoh };
      // Hisobda pul yetmasa (TZ 50): "men berdim" hisobdan chiqadi; "men oldim" (komissiyali ham) kirim. Bloklansa hech narsa yozilmaydi.
      manfiyTekshiruvi({ tur: 'qarz', yonalish: yangi.yonalish, hisob_id: yangi.hisob_id, summa: yangi.summa, komissiya: kom ? kom.summa : 0, tolovlar: yangi.tolovlar },
        q ? { qarz: q } : null).then(function (m) {
        if (m !== 'saqla') { saqla.disabled = false; if (m === 'hisob') hisob.focus(); return; }
        // Komissiyali (yoki komissiyasi bor edi) qarz: qarz + komissiya yozuvi + kategoriya BITTA tranzaksiyada. Oddiy qarz avvalgidek.
        return (kom || (q && Calc.qarzKomissiyalari(malumot.yozuvlar, q.id).length)
          ? Data.qarzniKomissiyaBilanSaqlash(yangi, kom).then(function (n) { qarzNatijasi(n); })
          : qarzniSaqlash(yangi)).then(function () {
          qisqaXabar(q ? 'Qarz yangilandi' : 'Qarz qo\'shildi');
          if (rejim) rejim.saqlandi(); else orqaga();
        });
      }).catch(function (xato) {
        saqla.disabled = false;
        summa.xato.textContent = 'Saqlab bo\'lmadi: ' + xato;
      });
    });
    komKorinish();
    bloklar.push(forma);
    return bloklar;
  }
  function sonBor(m) { return /\d/.test(String(m || '')); }
  // Saqlangan qarz va komissiya natijasini xotiradagi ro'yxatlarga qo'llaydi
  function qarzNatijasi(n) {
    var id = n.qarz.id, yangi = Calc.jonliQarz(n.qarz);
    malumot.qarzlar = malumot.qarzlar.some(function (x) { return x.id === id; }) ? malumot.qarzlar.map(function (x) { return x.id === id ? yangi : x; }) : malumot.qarzlar.concat([yangi]);
    malumot.yozuvlar = malumot.yozuvlar.filter(function (x) { return !(x.qarz_bog_id === id && x.tur === 'xarajat'); });
    if (n.komissiya) malumot.yozuvlar.push(n.komissiya);
    if (n.kategoriya) malumot.kategoriyalar.push(n.kategoriya);
  }

  // To'lov qo'shish yoki tahrirlash (tolovId bo'lsa); tahrirda "To'lovni bekor qilish" ham bor (TZ 51)
  function tolovShakli(qarzId, tolovId) {
    var q = qarzniOl(qarzId);
    if (!q) return [orqagaTugmasi(), el('h1', 'To\'lov'), el('p', 'Qarz topilmadi.', 'xira')];
    var t = tolovId ? q.tolovlar.filter(function (x) { return x.id === tolovId; })[0] : null;
    var bloklar = [orqagaTugmasi(), el('h1', t ? 'To\'lovni tahrirlash' : (q.yonalish === 'berdim' ? 'Qaytarildi' : 'Qaytardim'))];
    var boshqa = q.tolovlar.filter(function (x) { return !t || x.id !== t.id; }).reduce(function (a, x) { return a + x.summa; }, 0);
    var qolgan = Math.max(0, q.summa - boshqa);

    var forma = document.createElement('form');
    forma.noValidate = true;
    forma.className = 'karta';
    forma.appendChild(el('p', q.shaxs + ' · qolgan qarz: ' + Calc.sumFormat(qolgan), 'xira'));
    var summa = summaMaydoni('t-summa', 'To\'lov summasi (so\'m)', t ? Calc.raqamFormat(String(t.summa)) : '');
    summa.input.classList.add('summa-katta');
    summa.input.setAttribute('data-fokus', '1');
    forma.appendChild(summa.quti);
    var hammasi = tugma('Hammasi (' + Calc.sumFormat(qolgan) + ')', 'ikkinchi-tugma', function () {
      summa.input.value = Calc.raqamFormat(String(qolgan));
      summa.xato.textContent = '';
    });
    hammasi.id = 't-hammasi';
    forma.appendChild(hammasi);

    var hMaydon = el('div', undefined, 'maydon');
    var hBelgi = el('label', q.yonalish === 'berdim' ? 'Pul qaysi hisobga tushdi' : 'Pul qaysi hisobdan chiqdi');
    hBelgi.setAttribute('for', 't-hisob');
    var boshHisob = t ? t.hisob_id : (((malumot.hisoblar.filter(function (h) { return h.id === q.hisob_id; })[0] || {}).arxivlangan ? (faolHisoblar()[0] || {}).id : q.hisob_id));
    var hisob = hisobTanloviQarz('t-hisob', boshHisob);
    var hisobXato = el('div', undefined, 'xato-matn');
    hMaydon.appendChild(hBelgi);
    hMaydon.appendChild(hisob);
    hMaydon.appendChild(hisobXato);
    forma.appendChild(hMaydon);

    var vaqt = vaqtMaydoniYasash('t-vaqt-tugma', 'Sana va soat', t ? { sana: t.sana, vaqt: t.vaqt || '00:00' } : Calc.hozir());
    forma.appendChild(vaqt.quti);

    var saqla = el('button', 'Saqlash', 'asosiy-tugma');
    saqla.type = 'submit';
    forma.appendChild(saqla);
    forma.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = Calc.tolovniTekshir(q, { summa: summa.input.value, hisob: hisob.value, sana: vaqt.holat.sana, vaqt: vaqt.holat.vaqt }, Calc.hozir(), t ? t.id : undefined);
      if (r.xato) {
        var maydon = { summa: [summa.xato, summa.input], hisob: [hisobXato, hisob], vaqt: [vaqt.xato, vaqt.tugma] }[r.maydon];
        maydon[0].textContent = r.xato; maydon[1].classList.add('xatoli'); maydon[1].focus();
        return;
      }
      var yangiTolov = Object.assign({ id: Data.yangiId(), yaratilgan: new Date().toISOString() }, t || {}, r.tolov);
      var yangi = t ? Object.assign({}, q, { tolovlar: q.tolovlar.map(function (x) { return x.id === t.id ? yangiTolov : x; }) }) : tolovQoshilganQarz(q, r.tolov);
      saqla.disabled = true;
      // Hisobda pul yetmasa (TZ 50): olingan qarzni qaytarish hisobdan chiqadi; berilgan qarzning qaytarilishi kirim (tekshirilmaydi)
      manfiyTekshiruvi({ tur: 'tolov', yonalish: q.yonalish, hisob_id: yangiTolov.hisob_id, summa: yangiTolov.summa },
        t ? { tolov: { qarzId: q.id, tolovId: t.id } } : null).then(function (m) {
        if (m !== 'saqla') { saqla.disabled = false; if (m === 'hisob') hisob.focus(); return; }
        return qarzniSaqlash(yangi).then(function (s) {
          qisqaXabar(Calc.qarzYopilganmi(s) ? 'Qarz to\'liq yopildi' : (t ? 'To\'lov yangilandi' : 'To\'lov qo\'shildi'));
          orqaga();
        });
      }).catch(function (xato) {
        saqla.disabled = false;
        summa.xato.textContent = 'Saqlab bo\'lmadi: ' + xato;
      });
    });
    bloklar.push(forma);
    if (t) bloklar.push(tugma('To\'lovni bekor qilish', 'xavfli-tugma', function () { tolovBekorTasdigi(q.id, t.id, true); }));
    return bloklar;
  }

  // To'lov qatori va tahrir shaklida hisob nomi: arxivlangan "(arxiv)", topilmasa tushunarli matn
  function tolovHisobMatni(id) {
    var h = hisobOl(id);
    return h ? h.nom + (h.arxivlangan ? ' (arxiv)' : '') : 'Hisob topilmadi';
  }

  // "⋯": to'lovni tahrirlash yoki bekor qilish (TZ 51)
  function tolovAmallariOynasi(qarzId, tolovId) {
    if (!yozishMumkin()) return;
    var q = qarzniOl(qarzId), t = q && q.tolovlar.filter(function (x) { return x.id === tolovId; })[0];
    if (!t) return;
    pastkiOyna('To\'lov', function (oyna, yop) {
      oyna.appendChild(el('p', Calc.sanaKorsat(t.sana) + ' · ' + Calc.sumFormat(t.summa) + ' · ' + tolovHisobMatni(t.hisob_id), 'xira tolov-oyna-qator'));
      var a = tugma(undefined, 'tolov-amal tolov-tahrir', function () { yop(false); ochish(function () { return tolovShakli(qarzId, tolovId); }, true); });
      a.appendChild(el('span', undefined, 'tolov-amal-belgi')).appendChild(Ikonlar.chiz('pencil', 22));
      a.appendChild(el('strong', 'To\'lovni tahrirlash'));
      oyna.appendChild(a);
      var b = tugma(undefined, 'tolov-amal tolov-bekor', function () { yop(false); tolovBekorTasdigi(qarzId, tolovId, false); });
      b.appendChild(el('span', undefined, 'tolov-amal-belgi qizil')).appendChild(Ikonlar.chiz('arrow-back-up', 22));
      var m = el('span', undefined, 'tolov-amal-matn');
      m.appendChild(el('strong', 'To\'lovni bekor qilish'));
      m.appendChild(el('span', Calc.tolovBekorMatni(q.yonalish), 'xira'));
      b.appendChild(m);
      oyna.appendChild(b);
    }, 'tanlov-oynasi tolov-oynasi');
  }
  function tolovBekorTasdigi(qarzId, tolovId, formadan) {
    if (!yozishMumkin()) return;
    pastkiOyna('Bu to\'lovni bekor qilasizmi?', function (oyna, yop) {
      var q = qarzniOl(qarzId), t = q && q.tolovlar.filter(function (x) { return x.id === tolovId; })[0];
      if (t) oyna.appendChild(el('p', Calc.sanaKorsat(t.sana) + ' · ' + Calc.sumFormat(t.summa) + ' · ' + tolovHisobMatni(t.hisob_id) + '\n' + Calc.tolovBekorMatni(q.yonalish), 'tolov-tasdiq-matn'));
      var qator = el('div', undefined, 'manfiy-tugmalar');
      var yoq = tugma('Yo\'q', 'ikkinchi-tugma', function () { yop(); });
      yoq.id = 'tolov-bekor-yoq';
      var ha = tugma('Ha, bekor qilish', 'qizil-tugma', function () { yop(false); tolovniBekorQilish(qarzId, tolovId, formadan); });
      ha.id = 'tolov-bekor-ha';
      qator.appendChild(yoq); qator.appendChild(ha);
      oyna.appendChild(qator);
    });
  }

  // To'lovni MANTIQIY o'chiradi (qarz saqlanganda to'lov deleted = true bo'ladi, qator o'chmaydi) va 10 soniya "Bekor qilish" beradi.
  // §50 (manfiy qoldiq) bu yerda tekshirilmaydi. Qarz komissiyasiga tegilmaydi. formadan — tahrir shaklidan chaqirilsa, ro'yxatga qaytiladi.
  // xabar — toast matni (62-band "Qayta ochish" uchun 'Qarz qayta ochildi'), bo'lmasa 'To\'lov bekor qilindi'
  function tolovniBekorQilish(qarzId, tolovId, formadan, xabar) {
    if (!yozishMumkin()) return;
    var q = qarzniOl(qarzId), t = q && q.tolovlar.filter(function (x) { return x.id === tolovId; })[0];
    if (!t) return;
    qarzniSaqlash(Calc.tolovniBekorQil(q, tolovId)).then(function () {
      if (formadan) orqaga(); else yangilash();
      qisqaXabar(xabar || 'To\'lov bekor qilindi', { nom: 'Bekor qilish', fn: function () {
        var joriy = qarzniOl(qarzId), qaytgan = joriy && Calc.tolovniQaytar(joriy, t);
        if (!qaytgan) { qisqaXabar(joriy ? 'Qaytarib bo\'lmadi: to\'lovlar yig\'indisi qarzdan oshib ketadi' : 'Qarz topilmadi'); return; }
        qarzniSaqlash(qaytgan).then(function () { qisqaXabar('To\'lov qaytarildi'); yangilash(); });
      } }, 10000);
    }).catch(function (xato) { qisqaXabar('Bekor qilib bo\'lmadi: ' + xato); });
  }

  // O'chiradi va 10 soniya davomida "Bekor qilish" imkonini beradi
  // Qarz o'chirilsa, unga bog'langan komissiya ham o'chadi (bitta tranzaksiya); "Bekor qilish" ikkalasini birga qaytaradi
  function qarzniOchirish(q) {
    if (!yozishMumkin()) return;
    Data.qarzniKomissiyasiBilanOchirish(q.id).then(function (o) {
      var idlar = {};
      o.komissiyalar.forEach(function (y) { idlar[y.id] = true; });
      malumot.qarzlar = malumot.qarzlar.filter(function (x) { return x.id !== q.id; });
      malumot.yozuvlar = malumot.yozuvlar.filter(function (y) { return !idlar[y.id]; });
      orqaga();   // qarz ekranidan ro'yxatga qaytamiz
      qisqaXabar('Qarz o\'chirildi', { nom: 'Bekor qilish', fn: function () {
        Data.qarzniKomissiyasiBilanQaytarish(q, o.komissiyalar).then(function () {
          malumot.qarzlar = malumot.qarzlar.filter(function (x) { return x.id !== q.id; }).concat([q]);
          o.komissiyalar.forEach(function (y) { malumot.yozuvlar.push(Object.assign({}, y, { deleted: false })); });
          qisqaXabar('Qarz qaytarildi'); yangilash();
        });
      } }, 10000);
    }).catch(function (xato) { qisqaXabar('O\'chirib bo\'lmadi: ' + xato); });
  }


  // ---- "+" tugmasi: pastdan chiqadigan tanlov oynasi ("Yangi yozuv yaratish") ----
  var qoshishRejimi = 'yozuv';   // "qoshish" bo'limida nima ko'rinadi: yozuv shakli (wizard) yoki qarz shakli
  var tanlovOynasi = null;       // ochiq oyna (bo'lsa)
  var qoshishOldingi = 'bosh';   // "+" bosilgan paytdagi bo'lim
  var qoshishManba = 'oyna';     // qarz/yozuv shakli qayerdan ochildi: 'oyna' ("+" tanlov oynasi) yoki 'tez' (Asosiydagi tez qo'shish)
  var qarzBoshYonalish = 'berdim';

  function yangiYozuvOynasi() {
    if (!yozishMumkin()) return;
    if (tanlovOynasi) return;
    var oldingiFokus = document.activeElement, oldingiOverflow = document.body.style.overflow;
    if (joriy !== 'qoshish') qoshishOldingi = joriy;   // qarz oynasidan "Orqaga" shu bo'limga qaytaradi
    var parda = el('div', undefined, 'sheet-parda');
    var oyna = el('div', undefined, 'sheet tanlov-oynasi');
    oyna.setAttribute('role', 'dialog');
    oyna.setAttribute('aria-modal', 'true');
    oyna.setAttribute('aria-labelledby', 'yy-sarlavha');
    oyna.tabIndex = -1;
    parda.appendChild(oyna);
    tanlovOynasi = parda;

    function yop(fokus) {
      document.removeEventListener('keydown', tugmaBosildi, true);
      if (parda.parentNode) parda.parentNode.removeChild(parda);
      document.body.style.overflow = oldingiOverflow;
      tanlovOynasi = null;
      if (fokus !== false && oldingiFokus && oldingiFokus.focus && oldingiFokus.isConnected) oldingiFokus.focus();
    }
    function tugmaBosildi(e) {
      if (e.key === 'Escape') { e.preventDefault(); yop(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.slice.call(oyna.querySelectorAll('button:not([disabled])'));
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }

    var bosh = el('div', undefined, 'sheet-bosh tanlov-bosh');
    var orqa = tugma('← Orqaga', 'matn-tugma', function () { yop(); });
    orqa.setAttribute('aria-label', 'Orqaga, oynani yopish');
    bosh.appendChild(orqa);
    var yopTugma = belgiTugmasi('yopish', 'Yopish', function () { yop(); });
    yopTugma.classList.add('yopish-tugma');
    bosh.appendChild(yopTugma);
    oyna.appendChild(bosh);
    var sarlavha = el('h2', 'Yangi yozuv yaratish');
    sarlavha.id = 'yy-sarlavha';
    oyna.appendChild(sarlavha);

    function qator(klass, belgi, nom, izoh, bosilganda) {
      var b = tugma(undefined, 'tanlov-qator ' + klass, bosilganda);
      b.setAttribute('aria-label', nom + '. ' + izoh);
      var rasm = el('span', undefined, 'tanlov-belgi');
      rasm.appendChild(svgBelgi(belgi, 24));
      b.appendChild(rasm);
      var matn = el('span', undefined, 'tanlov-matn');
      matn.appendChild(el('strong', nom));
      matn.appendChild(el('span', izoh, 'xira'));
      b.appendChild(matn);
      var q = svgBelgi('keyingi', 20);
      q.classList.add('tanlov-keyingi');
      b.appendChild(q);
      oyna.appendChild(b);
      return b;
    }
    // Birinchi qator ajralib turadi va oyna ochilganda tayyor turadi: Enter bilan tezkor yo'l
    var tranzaksiya = qator('birinchi', 'almashuv', 'Tranzaksiya qo\'shish', 'Daromad, xarajat yoki o\'tkazma qo\'shing', function () {
      yop(false);
      qoshishRejimi = 'yozuv';
      qoshishManba = 'oyna';
      korsat('qoshish');
    });
    tranzaksiya.id = 'yy-tranzaksiya';
    var qarz = qator('', 'qarz', 'Qarz qo\'shish', 'Berilgan yoki olingan qarz. Hisob qoldig\'ini o\'zgartiradi, hisobotga kirmaydi', function () {
      yop(false);
      qoshishRejimi = 'qarz';
      qoshishManba = 'oyna';
      qarzBoshYonalish = 'berdim';
      korsat('qoshish');
    });
    qarz.id = 'yy-qarz';

    parda.addEventListener('click', function (e) { if (e.target === parda) yop(); });
    document.body.appendChild(parda);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', tugmaBosildi, true);
    tranzaksiya.focus();
  }

  // Qarz oynasidan "Orqaga": avvalgi bo'limga qaytib, tanlov oynasini qayta ochadi
  function qarzdanOrqaga() {
    qoshishRejimi = 'yozuv';
    korsat(qoshishOldingi);
    yangiYozuvOynasi();
  }

  // ---- Excelga yuklab olish (eksport) ----
  var eksportHolat = { tur: 'hammasi', yil: null, oy: null };   // CSV davri

  // Faylni yuklab berish (Blob). Hech qayerga yuborilmaydi: hammasi qurilmada
  function faylYuklash(nom, matn, tur) {
    var url = URL.createObjectURL(new Blob([matn], { type: tur }));
    var a = document.createElement('a');
    a.href = url;
    a.download = nom;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1000);
  }

  function eksportEkrani() {
    var bloklar = [orqagaTugmasi(), el('h1', 'Excelga yuklab olish')];
    // Excel uchun eksport (CSV)
    var e = karta();
    e.appendChild(el('h2', 'Excelga yuklab olish'));
    var buYil = parseInt(bugunSana().slice(0, 4), 10), buOy = parseInt(bugunSana().slice(5, 7), 10);
    var birinchi = malumot.yozuvlar.concat(malumot.qarzlar).reduce(function (a, y) { return !a || y.sana < a ? y.sana : a; }, '');
    var yillar = Calc.filtrYillari(birinchi, bugunSana());
    if (!eksportHolat.yil) { eksportHolat.yil = buYil; eksportHolat.oy = buOy; }
    var davrMaydon = el('div', undefined, 'maydon');
    davrMaydon.appendChild(el('span', 'Davr', 'belgi'));
    var turQator = el('div', undefined, 'tanlov');
    [['hammasi', 'Hammasi'], ['oy', 'Oy'], ['yil', 'Yil']].forEach(function (t) {
      var b = tugma(t[1], undefined, function () { eksportHolat.tur = t[0]; chizish(eksportEkrani(), true); });
      b.setAttribute('aria-pressed', String(eksportHolat.tur === t[0]));
      b.setAttribute('data-davr', t[0]);
      turQator.appendChild(b);
    });
    davrMaydon.appendChild(turQator);
    e.appendChild(davrMaydon);
    if (eksportHolat.tur !== 'hammasi') {
      var tanlar = el('div', undefined, 'juft');
      var yilT = tanlov('e-yil', 'Yil', yillar.map(function (y) { return [String(y), String(y)]; }), String(eksportHolat.yil), function (v) { eksportHolat.yil = parseInt(v, 10); chizish(eksportEkrani(), true); });
      yilT.quti.style.flex = '1';
      tanlar.appendChild(yilT.quti);
      if (eksportHolat.tur === 'oy') {
        var oyT = tanlov('e-oy', 'Oy', OY_NOMLARI_UI.map(function (n, i) { return [String(i + 1), n]; }), String(eksportHolat.oy), function (v) { eksportHolat.oy = parseInt(v, 10); chizish(eksportEkrani(), true); });
        oyT.quti.style.flex = '1';
        tanlar.appendChild(oyT.quti);
      }
      e.appendChild(tanlar);
    }
    var davr = { tur: eksportHolat.tur, yil: eksportHolat.yil, oy: eksportHolat.oy };
    var ek = Calc.eksport({ yozuvlar: malumot.yozuvlar, hisoblar: malumot.hisoblar, kategoriyalar: malumot.kategoriyalar, qarzlar: malumot.qarzlar }, davr);
    var faylNomi = ILOVA.faylBelgisi + '-eksport-' + Calc.bugun();
    e.appendChild(el('p', 'Bitta jadval: yozuvlar va qarz amallari birga, eng yangisi tepada. CSV: UTF-8, ustunlar ";" bilan ajratilgan.', 'xira'));
    var xTugma = tugma('Excelga yuklab olish (' + ek.soni + ' ta qator)', 'ikkinchi-tugma', function () {
      if (!ek.soni) { qisqaXabar('Tanlangan davrda yozuv yo\'q'); return; }
      faylYuklash(faylNomi + '.xlsx', Xlsx.fayl(ek), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      qisqaXabar('Excel fayli yuklab olindi');
    });
    xTugma.id = 'eksport-xlsx';
    e.appendChild(xTugma);
    var cTugma = tugma('CSV yuklab olish (' + ek.soni + ' ta qator)', 'ikkinchi-tugma', function () {
      if (!ek.soni) { qisqaXabar('Tanlangan davrda yozuv yo\'q'); return; }
      faylYuklash(faylNomi + '.csv', Calc.eksportCSV(ek), 'text/csv;charset=utf-8');
      qisqaXabar('CSV fayli yuklab olindi');
    });
    cTugma.id = 'eksport-csv';
    e.appendChild(cTugma);
    bloklar.push(e);
    return bloklar;
  }
  var OY_NOMLARI_UI = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

  // Asosiydagi Xarajat / Daromadlar tanlovi qurilmada eslab qolinadi (xotira ishlamasa, xarajat)
  function asosiyTurniOl() {
    try { return localStorage.getItem('moliya-asosiy-tur') === 'daromad' ? 'daromad' : 'xarajat'; } catch (e) { return 'xarajat'; }
  }
  function asosiyTurniSaqla(t) {
    try { localStorage.setItem('moliya-asosiy-tur', t); } catch (e) { /* ahamiyatsiz */ }
  }

  // ---- Asosiy sahifa (faqat ko'rinish; hisob-kitoblar Calc dan) ----
  var asosiyOy = bugunSana().slice(0, 7);   // "Naqd pul oqimi" va "Kategoriyalar" uchun tanlangan oy (YYYY-MM)
  var kategoriyaRoyxatOchiq = false;         // "Kategoriyalar" ro'yxati: yopiq (5 ta) yoki to'liq; ilova ichida eslab qolinadi, tur almashsa yopiladi
  var KATEGORIYA_QISQA = 5;
  var asosiyTur = asosiyTurniOl();           // "Kategoriyalar": xarajat yoki daromad (qurilmada eslab qolinadi)

  // Summalar yashirilgan bo'lsa ••••
  function pul(n) { return malumot.balansYashirin ? '••••' : Calc.sumFormat(n); }
  function pulBelgili(n) { return malumot.balansYashirin ? '••••' : (n > 0 ? '+' : '') + Calc.sumFormat(n); }
  function asosiyniQayta() { chizish(bolimlar.bosh(malumot), true); }

  // Mavzu: darhol qo'llanadi (qayta yuklamasdan), sozlamalarda saqlanadi
  function temaniTanlash(tema) {
    Tema.qollash(tema);
    return Data.olish('sozlamalar', 'asosiy').then(function (z) {
      return Data.saqlash('sozlamalar', Object.assign({ kalit: 'asosiy', sxema_versiyasi: Data.SXEMA_VERSIYASI, oxirgi_zaxira_sanasi: null }, z || {}, { tema: tema }));
    }).then(function () { malumot.tema = tema; chizish(menyuEkrani(), true); })
      .catch(function (x) { qisqaXabar('Saqlab bo\'lmadi: ' + x); });
  }

  function balansniYashirish(yashirin) {
    var sozlama;
    return Data.olish('sozlamalar', 'asosiy').then(function (z) {
      sozlama = Object.assign({ kalit: 'asosiy', sxema_versiyasi: Data.SXEMA_VERSIYASI, oxirgi_zaxira_sanasi: null }, z || {}, { balans_yashirin: yashirin });
      return Data.saqlash('sozlamalar', sozlama);
    }).then(function () { malumot.balansYashirin = yashirin; asosiyniQayta(); })
      .catch(function (x) { qisqaXabar('Saqlab bo\'lmadi: ' + x); });
  }

  function bolimSarlavhasi(nom, ustId, hammasiMatni, hammasiFn, hammasiId) {
    var bosh = el('div', undefined, 'bolim-bosh');
    bosh.appendChild(el('h2', nom));
    if (hammasiFn) {
      var t = tugma(hammasiMatni || 'Hammasi', 'matn-tugma', hammasiFn);
      if (hammasiId) t.id = hammasiId;
      t.setAttribute('aria-label', nom.replace(/\s*\(.*\)/, '') + ': ' + (hammasiMatni || 'Hammasi'));
      bosh.appendChild(t);
    }
    return bosh;
  }

  function balansKartasi() {
    var k = karta();
    k.classList.add('balans-karta');
    var yuqori = el('div', undefined, 'balans-yuqori');
    yuqori.appendChild(el('span', 'Umumiy balans', 'xira'));
    var koz = belgiTugmasi(malumot.balansYashirin ? 'kozYopiq' : 'koz', malumot.balansYashirin ? 'Summalarni ko\'rsatish' : 'Summalarni yashirish',
      function () { balansniYashirish(!malumot.balansYashirin); }, 'koz-tugma');
    koz.setAttribute('aria-pressed', String(malumot.balansYashirin));
    koz.id = 'koz-tugma';
    yuqori.appendChild(koz);
    k.appendChild(yuqori);
    var katta = el('div', pul(Calc.umumiyBalans(malumot.hisoblar, malumot.yozuvlar, malumot.qarzlar)), 'balans-katta');
    katta.id = 'umumiy-balans';
    k.appendChild(katta);
    var past = el('div', undefined, 'balans-past');
    var son = el('span', faolHisoblar().length + ' ta hisob', 'xira hisob-soni');
    son.id = 'hisob-soni';
    past.appendChild(son);
    var bosh = tugma('Boshqarish ›', 'matn-tugma', function () { hisoblarniOchish(); });
    bosh.id = 'hisoblarni-boshqarish';
    past.appendChild(bosh);
    k.appendChild(past);
    return k;
  }

  // Hisobotni berilgan oy bilan ochadi
  function hisobotniOchish(oyKalit) {
    hisobotHolat.tur = 'oy';
    hisobotHolat.sana = oyKalit + '-01';
    hisobotHolat.hisob = '';
    ochish(hisobotEkrani, false);
  }

  function oqimKartasi() {
    var k = karta();
    k.classList.add('oqim-karta');
    var bosh = el('div', undefined, 'bolim-bosh oqim-bosh');
    bosh.appendChild(el('h2', 'Naqd pul oqimi'));
    var birinchi = hisobotYozuvlari().reduce(function (a, y) { return !a || y.sana < a ? y.sana : a; }, '');
    var oylar = Calc.oqimOylari(birinchi, bugunSana());
    if (oylar.indexOf(asosiyOy) === -1) asosiyOy = oylar[0];
    var sel = document.createElement('select');
    sel.id = 'asosiy-oy';
    sel.className = 'oy-tanlagich oy-pill';
    sel.setAttribute('aria-label', 'Oyni tanlash');
    oylar.forEach(function (o) {
      var op = el('option', OY_NOMLARI_UI[parseInt(o.slice(5, 7), 10) - 1] + ' ' + o.slice(0, 4));
      op.value = o;
      sel.appendChild(op);
    });
    sel.value = asosiyOy;
    sel.addEventListener('change', function () { asosiyOy = sel.value; asosiyniQayta(); });
    bosh.appendChild(sel);
    k.appendChild(bosh);
    var oj = Calc.oyJami(hisobotYozuvlari(), asosiyOy);
    var b = tugma(undefined, 'oqim-qator', function () { hisobotniOchish(asosiyOy); });
    b.id = 'oqim-qator';
    b.setAttribute('aria-label', 'Hisobotni ochish: ' + OY_NOMLARI_UI[parseInt(asosiyOy.slice(5, 7), 10) - 1] + ' ' + asosiyOy.slice(0, 4));
    // 0.30.0 ("C varianti"): Xarajat va Daromad yonma-yon kichik kataklarda, eng pastida to'liq kenglikdagi "Sof balans" tasmasi
    function oqimRaqami(n, belgili, klass) {
      var e = sigRaqam(malumot.balansYashirin ? '••••' : raqam(n, belgili), malumot.balansYashirin ? undefined : n, belgili, klass);
      return e;
    }
    var juft = el('div', undefined, 'oqim-juft');
    [['Xarajat', -oj.xarajat, false, 'minus', 'oqim-xarajat'], ['Daromad', oj.daromad, true, 'plus', 'oqim-daromad']].forEach(function (x) {
      var c = el('div', undefined, 'oqim-katak ' + x[4]);
      c.appendChild(el('div', x[0], 'oqim-nom'));
      c.appendChild(oqimRaqami(x[1], x[2], 'oqim-raqam ' + x[3]));
      juft.appendChild(c);
    });
    b.appendChild(juft);
    var sof = el('div', undefined, 'oqim-katak oqim-sof');
    sof.appendChild(el('span', 'Sof balans', 'oqim-nom'));
    sof.appendChild(oqimRaqami(oj.qoldiq, true, 'oqim-raqam oqim-sof-raqam'));
    b.appendChild(sof);
    k.appendChild(b);
    return k;
  }

  // Tez qo'shish: tegishli tur oldindan tanlangan holda yozuv (5 qadam) yoki qarz oynasini ochadi
  function tezQoshish(tur) {
    if (!yozishMumkin()) return;
    qoshishOldingi = joriy === 'qoshish' ? qoshishOldingi : joriy;
    qoshishManba = 'tez';
    if (tur === 'berdim' || tur === 'oldim') {
      wiz = null;
      qoshishRejimi = 'qarz';
      qarzBoshYonalish = tur;
    } else {
      qoshishRejimi = 'yozuv';
      wiz = Calc.wizardTurAlmashtir(wizardYangi(), tur, faolHisoblar().map(function (h) { return h.id; }));
    }
    korsat('qoshish');
  }

  function tezQoshishKartasi() {
    var k = karta();
    k.classList.add('tez-karta-quti');
    k.appendChild(el('h2', 'Tez qo\'shish'));
    var surma = el('div', undefined, 'surma');
    surma.setAttribute('role', 'list');
    [['otkazma', 'O\'tkazma', 'almashuv'], ['xarajat', 'Xarajat qo\'shish', 'minus'], ['daromad', 'Daromad qo\'shish', 'plus'], ['berdim', 'Qarz berish', 'chiqim'], ['oldim', 'Qarz olish', 'kirim']].forEach(function (x) {
      var b = tugma(undefined, 'tez-karta', function () { tezQoshish(x[0]); });
      b.setAttribute('role', 'listitem');
      b.setAttribute('data-tez', x[0]);
      b.setAttribute('aria-label', x[1]);
      var rasm = el('span', undefined, 'tanlov-belgi');
      rasm.appendChild(svgBelgi(x[2], 24));
      b.appendChild(rasm);
      b.appendChild(el('span', x[1], 'tez-nom'));
      surma.appendChild(b);
    });
    k.appendChild(surma);
    return k;
  }

  function hisoblarKartasi() {
    var k = karta();
    k.classList.add('hisoblar-karta');
    var faol = faolHisoblar();
    var bosh = bolimSarlavhasi('Hisoblar (' + faol.length + ')', null, 'Hammasi', function () { hisoblarniOchish(); }, 'hisoblar-hammasi');
    bosh.querySelector('h2').id = 'hisoblar-sarlavha';
    k.appendChild(bosh);
    var surma = el('div', undefined, 'surma');
    surma.setAttribute('role', 'list');
    faol.forEach(function (h) {
      var b = tugma(undefined, 'hisob-mini', function () { ochish(function () { return hisobShakli(h); }, true); });
      b.setAttribute('role', 'listitem');
      b.setAttribute('data-hisob', h.id);
      var ust = el('span', undefined, 'hisob-mini-ust');
      ust.appendChild(hisobBadge(h, 30));
      ust.appendChild(el('span', h.nom, 'hisob-mini-nom'));
      b.appendChild(ust);
      b.appendChild(el('strong', pul(Calc.hisobQoldigi(h, malumot.yozuvlar, malumot.qarzlar)), 'hisob-mini-qoldiq'));
      b.appendChild(el('span', hisobTuriNomi(h.tur) + (Calc.hisobMaskasi(h) ? ' · ' + Calc.hisobMaskasi(h) : ''), 'xira hisob-mini-tur'));
      surma.appendChild(b);
    });
    k.appendChild(surma);
    return k;
  }

  function kategoriyalarKartasi() {
    var k = karta();
    k.classList.add('kategoriyalar-karta', 'diagramma-karta');
    var birinchi = hisobotYozuvlari().reduce(function (a, y) { return !a || y.sana < a ? y.sana : a; }, '');
    var oylar = Calc.oqimOylari(birinchi, bugunSana());
    if (oylar.indexOf(asosiyOy) === -1) asosiyOy = oylar[0];
    // Umumiy | Haqiqiy | Taqqoslash (TZ 65): hisob StatSof.kategoriyaRejimi da (Umumiy — avvalgi qoida, Haqiqiy — qarz kategoriyalarisiz)
    var davr = Calc.hisobotDavri('oy', asosiyOy + '-01'), rejim = oqimRejiminiOl(), xarajat = asosiyTur === 'xarajat';
    var kr = StatSof.kategoriyaRejimi(malumot.yozuvlar, malumot.qarzlar, davr.dan, davr.gacha, asosiyTur);
    var tanlangan = rejim === 'haqiqiy' ? kr.haqiqiy : kr.umumiy, taqsimot = tanlangan.taqsimot;

    // sarlavha: nom, kichik son belgisi (tanlangan oy va turdagi, yozuvi bor kategoriyalar soni), "Hammasi"
    var bosh = el('div', undefined, 'bolim-bosh');
    var nomQism = el('div', undefined, 'bolim-nom');
    nomQism.appendChild(el('h2', 'Kategoriyalar'));
    var son = el('span', String(taqsimot.length), 'son-belgi');
    son.id = 'kategoriya-soni';
    son.setAttribute('aria-label', taqsimot.length + ' ta kategoriya');
    nomQism.appendChild(son);
    bosh.appendChild(nomQism);
    // Hisobotni ochish havolasi (ilgari "Hammasi" deb atalgan, mantig'i o'sha; joy tejash uchun faqat ikon) va ro'yxatni ochib-yopuvchi "Hammasi" (5 tadan ko'p bo'lsa)
    var hisobotH = tugma(undefined, 'matn-tugma ro-tugma', function () { hisobotniOchish(asosiyOy); });
    hisobotH.appendChild(Ikonlar.chiz('chart-pie', 20));
    hisobotH.id = 'kategoriyalar-hisobot';
    hisobotH.setAttribute('aria-label', 'Kategoriyalar: Hisobotni ochish');
    bosh.appendChild(hisobotH);
    if (taqsimot.length > KATEGORIYA_QISQA) {
      var och = kategoriyaRoyxatOchiq;
      var hammasi = tugma(undefined, 'matn-tugma ro-tugma', function () { kategoriyaRoyxatOchiq = !och; asosiyniQayta(); });
      hammasi.id = 'kategoriyalar-hammasi';
      hammasi.setAttribute('aria-expanded', String(och));
      hammasi.setAttribute('aria-label', och ? 'Kategoriyalar ro\'yxatini yig\'ish' : 'Barcha kategoriyalarni ko\'rsatish');
      hammasi.appendChild(el('span', och ? 'Yig\'ish' : 'Hammasi'));
      hammasi.appendChild(Ikonlar.chiz(och ? 'chevron-up' : 'chevron-down', 16));
      bosh.appendChild(hammasi);
    }
    k.appendChild(bosh);

    // Xarajat / Daromadlar: tugmaga o'xshash (tanlangani asosiy rangda to'ldirilgan); tanlov qurilmada eslab qolinadi
    var turlar = el('div', undefined, 'tanlov tur-tugmalari');
    turlar.setAttribute('role', 'group');
    turlar.setAttribute('aria-label', 'Kategoriya turi');
    [['xarajat', 'Xarajat'], ['daromad', 'Daromadlar']].forEach(function (t) {
      var b = tugma(t[1], undefined, function () { asosiyTur = t[0]; kategoriyaRoyxatOchiq = false; asosiyTurniSaqla(t[0]); asosiyniQayta(); });
      b.setAttribute('aria-pressed', String(asosiyTur === t[0]));
      b.setAttribute('data-turi', t[0]);
      turlar.appendChild(b);
    });
    k.appendChild(turlar);
    // Umumiy | Haqiqiy | Taqqoslash: Xarajat / Daromadlar ostida; Statistika bilan bitta umumiy tanlov (qurilmada)
    k.appendChild(Stat.rejimTugmalari(rejim, function (r) { oqimRejiminiSaqla(r); asosiyniQayta(); }, 'asosiy-rejim'));

    // oy strelkalari: "Naqd pul oqimi" oy tanlagichi bilan bitta umumiy oy holati (asosiyOy)
    function kochir(n) { asosiyOy = Calc.oyKochir(oylar, asosiyOy, n).oy; asosiyniQayta(); }
    var yon = [
      { belgi: '‹', ikon: 'chevron-left', ariya: 'Oldingi oy', bosilganda: function () { kochir(-1); }, ochiq: oylar.indexOf(asosiyOy) < oylar.length - 1 },
      { belgi: '›', ikon: 'chevron-right', ariya: 'Keyingi oy', bosilganda: function () { kochir(1); }, ochiq: oylar.indexOf(asosiyOy) > 0, yashirin: true }
    ];
    var royxatSoni = kategoriyaRoyxatOchiq ? 0 : KATEGORIYA_QISQA;
    if (rejim === 'taqqoslash') {
      var juft = el('div', undefined, 'kd-juft');
      juft.id = 'kategoriya-taqqoslash';
      [['Umumiy', kr.umumiy], ['Haqiqiy', kr.haqiqiy]].forEach(function (x) {
        juft.appendChild(Diagramma.kichikDona({ nom: x[0], taqsimot: x[1].taqsimot, jami: x[1].jami, kategoriya: kategoriyaOl, yashirin: malumot.balansYashirin }));
      });
      k.appendChild(Diagramma.donaQatori(juft, yon));
      k.appendChild(kategoriyaTaqqoslashRoyxati(kr.qatorlar, royxatSoni));
      return k;
    }
    k.appendChild(Diagramma.dona({
      taqsimot: taqsimot, jami: tanlangan.jami, kategoriya: kategoriyaOl, turNomi: xarajat ? 'Xarajatlar' : 'Daromadlar', markazNom: davr.nom, yashirin: malumot.balansYashirin,
      markazMatn: OY_NOMLARI_UI[parseInt(asosiyOy.slice(5, 7), 10) - 1] + ' oyi uchun ' + (xarajat ? 'xarajatlar' : 'daromadlar'),
      yonTugmalari: yon, royxatSoni: royxatSoni,
      bosilganda: function (id) { yozuvlarniOchish({ tur: asosiyTur, kategoriya: id, dan: davr.dan, gacha: davr.gacha, hisob: '' }); }
    }));
    if (rejim === 'haqiqiy' && kr.chiqarildi.length) {   // ro'yxat ostida: chiqarilgan qarz kategoriyasi summasi bilan
      var izoh = el('p', kr.chiqarildi.map(function (c) { return kategoriyaOl(c.kategoriya_id).nom + ' ' + pul(c.summa); }).join(', ') + ' hisobga kirmadi', 'xira kategoriya-chiqarildi');
      izoh.id = 'kategoriya-chiqarildi';
      k.appendChild(izoh);
    }
    return k;
  }

  // Taqqoslash ro'yxati: kategoriya, ikki ustun Umumiy | Haqiqiy (qarz kategoriyasida Haqiqiy — "—"); "Hammasi ▾" bilan bir xil cheklov
  function kategoriyaTaqqoslashRoyxati(qatorlar, soni) {
    var jad = el('table', undefined, 'kt-jadval');
    var tr0 = el('tr');
    [['Kategoriya', 'kt-bosh-nom'], ['Umumiy', ''], ['Haqiqiy', '']].forEach(function (x) { var th = el('th', x[0], x[1] || undefined); th.scope = 'col'; tr0.appendChild(th); });
    var thead = el('thead'); thead.appendChild(tr0); jad.appendChild(thead);
    var tbody = el('tbody');
    (soni ? qatorlar.slice(0, soni) : qatorlar).forEach(function (q) {
      var kat = kategoriyaOl(q.kategoriya_id), tr = el('tr');
      tr.setAttribute('data-kategoriya', q.kategoriya_id);
      var th = el('th', undefined, 'kt-nom'); th.scope = 'row';
      th.appendChild(kategBadge(kat, 24));
      th.appendChild(el('span', kat ? kat.nom : 'Kategoriyasiz'));
      tr.appendChild(th);
      tr.appendChild(el('td', malumot.balansYashirin ? '••••' : raqam(q.umumiy)));
      tr.appendChild(el('td', q.haqiqiy === null ? '—' : (malumot.balansYashirin ? '••••' : raqam(q.haqiqiy)), q.haqiqiy === null ? 'kt-yoq' : undefined));
      tbody.appendChild(tr);
    });
    jad.appendChild(tbody);
    if (!qatorlar.length) { var bo = el('p', 'Bu oyda yozuv yo\'q.', 'xira'); bo.id = 'kategoriya-taqqoslash-bosh'; return bo; }
    var quti = el('div', undefined, 'kt-quti');
    quti.appendChild(jad);
    quti.appendChild(el('p', 'Summalar so\'mda.', 'xira kt-izoh'));
    return quti;
  }

  function byudjetlarKartasi() {
    var k = karta();
    k.classList.add('byudjetlar-karta', 'byudjet-karta');
    var h = byudjetHisobi(), bor = h.chegarali.length || h.umumiy;
    k.appendChild(bolimSarlavhasi('Byudjetlar', null, bor ? 'Hammasi' : null, bor ? function () { ochish(byudjetEkrani, false); } : null, 'byudjetlar-hammasi'));
    if (!bor) {
      var q = tugma('+ Byudjet qo\'shish', 'ikkinchi-tugma byudjet-qoshish yozish-amal', function () { if (yozishMumkin()) ochish(byudjetEkrani, false); });
      q.id = 'byudjet-qoshish';
      k.appendChild(q);
      return k;
    }
    if (!h.ogohlantirishlar.length) {
      k.appendChild(el('p', '✓ Hamma chegara me\'yorda (80% dan past).', 'xira'));
      return k;
    }
    h.ogohlantirishlar.forEach(function (x) {
      k.appendChild(byudjetQatori(x.umumiy ? 'Umumiy oylik chegara' : x.kategoriya.nom, x.umumiy ? null : x.kategoriya, x.holat, function () { ochish(byudjetEkrani, false); }, true, malumot.balansYashirin));
    });
    return k;
  }

  function qarzlarKartasi() {
    var k = karta();
    k.classList.add('qarzlar-karta');
    var bugun = bugunSana(), g = Calc.qarzlarShaxsBoyicha(malumot.qarzlar, bugun), ochiq = [];
    g.ochiq.forEach(function (gr) { gr.qarzlar.forEach(function (q) { ochiq.push(q); }); });
    var bosh = bolimSarlavhasi('Qarzlar (' + ochiq.length + ')', null, 'Hammasi', function () { korsat('qarzlar'); }, 'qarzlar-hammasi');
    bosh.querySelector('h2').id = 'qarzlar-sarlavha';
    k.appendChild(bosh);
    if (!ochiq.length) { k.appendChild(el('p', 'Ochiq qarzlar yo\'q.', 'xira')); return k; }
    var surma = el('div', undefined, 'surma');
    surma.setAttribute('role', 'list');
    ochiq.forEach(function (q) { var c = qarzKartasi(q, bugun, true); c.setAttribute('role', 'listitem'); surma.appendChild(c); });
    k.appendChild(surma);
    return k;
  }

  // Yuqori sarlavha qatori (Asosiy, Tarix, Qarzlar, Ko'proq): chapda menyu tugmasi va ekran nomi, o'ngda ixtiyoriy tugmalar, pastida ixtiyoriy qism
  // (masalan Tarixdagi oylar qatori). Hammasi bitta sticky blok: sahifa aylanganda ham tepada turadi (TZ 22.4)
  function stickyBosh(nom, ongTugmalar, pastki) {
    var q = el('div', undefined, 'sticky-bosh');
    var qator = el('div', undefined, 'bosh-qator');
    var m = belgiTugmasi('menyu', 'Menyu', function () { ochish(menyuEkrani, false); }, 'menyu-tugma');
    m.id = 'menyu-tugma';
    m.setAttribute('aria-haspopup', 'true');
    qator.appendChild(m);
    qator.appendChild(el('h1', nom));
    if (ongTugmalar && ongTugmalar.length) {
      var ong = el('div', undefined, 'belgilar bosh-ong');
      ongTugmalar.forEach(function (t) { ong.appendChild(t); });
      qator.appendChild(ong);
    }
    q.appendChild(qator);
    if (pastki) q.appendChild(pastki);
    return q;
  }
  function asosiyBosh() { return stickyBosh('Asosiy'); }

  function asosiyBolimi() {
    return [asosiyBosh(), eslatmaKartasi(), balansKartasi(), oqimKartasi(), tezQoshishKartasi(), hisoblarKartasi(), kategoriyalarKartasi(), byudjetlarKartasi(), qarzlarKartasi()].filter(Boolean);
  }

  // ---- Bo'limlar ----
  var bolimlar = {
    bosh: asosiyBolimi,
    tarix: function () { return yozuvlarEkrani(true); },
    qoshish: function () {
      if (qoshishRejimi !== 'qarz') return wizardEkrani();
      var tez = qoshishManba === 'tez';
      return qarzShakli(null, {
        orqaga: tez ? function () { qoshishRejimi = 'yozuv'; korsat(qoshishOldingi); } : qarzdanOrqaga,
        saqlandi: function () { qoshishRejimi = 'yozuv'; korsat('qarzlar'); }
      }, qarzBoshYonalish);
    },
    qarzlar: qarzlarBolimi,
    koproq: koproqMenyusi
  };

  function chizish(bloklar, scrollniSaqla) {
    var y = window.pageYOffset;
    Diagramma.maslahatYashir();
    ekran.textContent = '';
    bloklar.forEach(function (b) { ekran.appendChild(b); });
    var ust = stek[stek.length - 1];
    if (vaqtM && !(ust && ust.forma)) {
      vmTasmaniQoy();   // Vaqt mashinasi tasmasi har bir ko'rish ekranida
      Array.prototype.forEach.call(ekran.querySelectorAll('.yozish-amal, .tez-karta'), function (b) { b.setAttribute('aria-disabled', 'true'); });   // xira, bosilsa xabar
    }
    window.scrollTo(0, scrollniSaqla ? y : 0);
    Sigdir.hammasi(ekran);   // raqamlar kartadan chiqib ketmasin
    Yordamchi.yangila();   // suzuvchi tugma faqat Asosiy sahifada ko'rinadi
    // data-fokus belgili maydon (yozuv qo'shishning 1-qadamida summa) tayyor turadi: telefonda raqamli klaviatura ochiladi
    var f = ekran.querySelector('[data-fokus]');
    if (f) f.focus();
  }

  Sigdir.kuzat(ekran);

  // AI yordamchi kartalaridagi tugmalar (25-band): tegishli bo'limni ochadi
  function yordamchiOchish(nom, p) {
    if (nom === 'hisobot') {
      var oy = Calc.davrChegarasi('oy', p.dan);
      hisobotHolat.turi = p.tur === 'daromad' ? 'daromad' : 'xarajat';
      hisobotHolat.hisob = p.hisob_id && hisobOl(p.hisob_id) ? p.hisob_id : '';
      if (oy.dan === p.dan && oy.gacha === p.gacha) { hisobotHolat.tur = 'oy'; hisobotHolat.sana = p.dan; }
      else { hisobotHolat.tur = 'davr'; hisobotHolat.dan = p.dan; hisobotHolat.gacha = p.gacha; hisobotHolat.sana = p.dan; }
      ochish(hisobotEkrani, false);
    } else if (nom === 'qarzlar') korsat('qarzlar');
    else if (nom === 'hisoblar') hisoblarniOchish();
    else if (nom === 'byudjet') ochish(byudjetEkrani, false);
    else if (nom === 'yozuv') {
      var y = malumot.yozuvlar.filter(function (x) { return x.id === p.id; })[0];
      if (y) ochish(function () { return tahrirShakli(y); }, true);
    }
  }

  // AI yordamchi (24-band): suzuvchi tugma va chat ekrani js/yordamchi.js da; bu yerdan faqat ma'lumot, joy va xabar beriladi
  Yordamchi.boshlash({
    malumot: function () { return malumot; },
    korinadi: function () { return joriy === 'bosh' && !stek.length; },
    xabar: function (m) { qisqaXabar(m); },
    belgi: function (k, o) { return kategBadge(k, o); },
    ochish: yordamchiOchish
  });

  // "Gap bilan qo'shish" (29-band): js/gap.js. Saqlash AYNAN mavjud funksiyalar bilan: yozuv — yozuvniSaqlash (yozuv qo'shish shakli bilan bir xil),
  // qarz va to'lov — qarzniSaqlash (qarz va to'lov shakllari bilan bir xil). Tekshiruv Calc funksiyalarida (js/gap-sof.js ularni chaqiradi).
  // Hisobda pul yetmasa (TZ 50) shu yerda ham, saqlashdan oldin: bloklansa hech narsa yozilmaydi va { saqlanmadi: true, hisob: true|false } qaytadi
  // (karta ochiq qoladi; hisob: true — "Hisobni o'zgartirish" bosilgan).
  function gapSaqlash(r) {
    if (!yozishMumkin()) return Promise.reject(new Error(VM_YOZISH_XABARI));
    var q = r.amal === 'tolov' ? qarzniOl(r.qarzId) : null;
    if (r.amal === 'tolov' && !q) return Promise.reject(new Error('Qarz topilmadi'));
    var amal = r.amal === 'yozuv' ? { tur: r.yozuv.tur, hisob_id: r.yozuv.hisob_id, qabul_hisob_id: r.yozuv.qabul_hisob_id, summa: r.yozuv.summa }
      : r.amal === 'qarz' ? { tur: 'qarz', yonalish: r.qarz.yonalish, hisob_id: r.qarz.hisob_id, summa: r.qarz.summa }
      : { tur: 'tolov', yonalish: q.yonalish, hisob_id: r.tolov.hisob_id, summa: r.tolov.summa };
    return manfiyTekshiruvi(amal).then(function (m) {
      if (m !== 'saqla') return { saqlanmadi: true, hisob: m === 'hisob' };
      if (r.amal === 'yozuv') return yozuvniSaqlash(r.yozuv);
      if (r.amal === 'qarz') return qarzniSaqlash(yangiQarzObyekti(r.qarz));
      return qarzniSaqlash(tolovQoshilganQarz(q, r.tolov));
    });
  }
  Gap.boshlash({
    malumot: function () { return malumot; },
    bloklangan: function () { return vaqtM ? VM_YOZISH_XABARI : ''; },   // Vaqt mashinasida "Gap bilan" ochilmaydi (66-band)
    xabar: function (m) { qisqaXabar(m); },
    saqla: gapSaqlash,
    // Oxirgi ishlatilgan hisoblar: faqat shu qurilmada (localStorage), serverga va sinxronlashga tushmaydi (TZ-sinxronlash.md 30-band)
    oxirgiOl: function () { try { var o = JSON.parse(localStorage.getItem('moliya-oxirgi-hisob') || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } },
    oxirgiYoz: function (o) { try { localStorage.setItem('moliya-oxirgi-hisob', JSON.stringify(o)); } catch (e) { /* ahamiyatsiz */ } },
    // Chek kartasidagi "Tahrirlash" (36-band): oddiy yozuv formasi (5 qadam) karta qiymatlari bilan to'ldirilib ochiladi. Bu yerda hech narsa saqlanmaydi.
    tahrirla: function (k) {
      qoshishOldingi = joriy === 'qoshish' ? qoshishOldingi : joriy;
      qoshishRejimi = 'yozuv';
      var w = wizardYangi();
      w.tur = k.tur === 'daromad' || k.tur === 'otkazma' ? k.tur : 'xarajat';
      w.summa = k.summa || '';
      w.kategoriya = w.tur === 'otkazma' ? null : (k.kategoriya || null);
      if (k.hisob) w.hisob = k.hisob;
      if (w.tur === 'otkazma') w.qabul = k.hisob2 || '';
      var hozir = Calc.hozir();
      w.vaqt = k.sana ? { sana: k.sana, vaqt: k.vaqt || (k.sana === hozir.sana ? hozir.vaqt : '00:00') } : null;
      w.izoh = k.izoh || '';
      wiz = w;
      korsat('qoshish');
    },
    tugadi: function (n) {
      if (joriy === 'bosh' && !stek.length) asosiyniQayta();   // yangi yozuvlar Asosiy sahifada ko'rinsin
      qisqaXabar(n + ' ta yozuv saqlandi');
    }
  });

  function korsat(nom) {
    if (nom === 'yana' || nom === 'hisobot' || nom === 'byudjet') nom = 'koproq';   // eski saqlangan tanlov
    if (!bolimlar[nom]) nom = 'bosh';
    if (nom === 'qoshish' && !yozishMumkin()) return;   // Vaqt mashinasida yozuv qo'shish bo'limi ochilmaydi
    if (nom !== 'qoshish') { wiz = null; qoshishRejimi = 'yozuv'; }   // boshqa bo'limga o'tilsa, yozuv shakli tozalanadi
    if (nom === 'qarzlar' && joriy !== 'qarzlar') muddatTanlov = null;   // Qarzlar sahifasi ochilganda eng yaqin muddat tanlanadi (58-band)
    joriy = nom;
    stek = [];
    tugmalar.forEach(function (t) {
      var faol = t.getAttribute('data-bolim') === nom;
      t.classList.toggle('faol', faol);
      if (faol) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    try { sessionStorage.setItem('bolim', nom); } catch (e) { /* ahamiyatsiz */ }
    chizish(bolimlar[nom](malumot));
  }

  // Bo'lim ichidagi ekranni ochadi. forma=true bo'lsa, ro'yxatlar yangilanganda u buzilmaydi.
  function ochish(yasash, forma) {
    if (forma && !yozishMumkin()) return;   // Vaqt mashinasida shakl (qo'shish, tahrirlash) ochilmaydi
    stek.push({ yasash: yasash, forma: !!forma });
    chizish(yasash());
  }

  // Bitta ekran orqaga: oldingi ichki ekranga (yangi ma'lumot bilan), yo'q bo'lsa bo'limning o'ziga
  function orqaga() {
    stek.pop();
    if (stek.length) chizish(stek[stek.length - 1].yasash());
    else korsat(joriy);
  }

  // Ko'rinib turgan ro'yxatni yangilaydi (yozilayotgan shaklga tegmaydi)
  function yangilash() {
    var oxirgi = stek[stek.length - 1];
    if (oxirgi) { if (!oxirgi.forma) chizish(oxirgi.yasash()); }
    else if (joriy === 'bosh' || joriy === 'tarix' || joriy === 'qarzlar' || joriy === 'koproq') korsat(joriy);
  }

  tugmalar.forEach(function (t) {
    t.addEventListener('click', function () {
      // "+" darhol shaklni emas, tanlov oynasini ochadi
      if (t.getAttribute('data-bolim') === 'qoshish') yangiYozuvOynasi(); else korsat(t.getAttribute('data-bolim'));
    });
  });

  function yuklash() {
    return Promise.all([Data.hammasi('hisoblar'), Data.hammasi('kategoriyalar'), Data.hammasi('yozuvlar'), Data.hammasi('byudjetlar'), Data.hammasi('qarzlar')]).then(function (r) {
      malumot.byudjetlar = r[3];
      malumot.hisoblar = r[0].sort(function (a, b) { return a.yaratilgan < b.yaratilgan ? -1 : 1; });
      // Vaqt mashinasi yoqilgan bo'lsa ekranlar chegaragacha bo'lgan qismini o'qiydi (66-band); o'chiq bo'lsa ma'lumot o'zi
      xom = { yozuvlar: r[2], qarzlar: r[4] };
      vmFiltrla();
      malumot.kategoriyalar = r[1].sort(function (a, b) { return a.yaratilgan < b.yaratilgan ? -1 : 1; });
      return Data.olish('sozlamalar', 'asosiy');
    }).then(function (sozlama) {
      malumot.balansYashirin = !!(sozlama && sozlama.balans_yashirin === true);
      malumot.tema = Tema.togrimi(sozlama && sozlama.tema) ? sozlama.tema : 'qurilma';
      Tema.qollash(malumot.tema);   // ilova ochilganda saqlangan mavzu qo'llanadi
    });
  }

  // Bir martalik boshlang'ich ikon va rang (TZ 22.3): yangi (Tabler) to'plamdan ikon tanlanmagan, ya'ni eski kalitli kategoriyalarga nomga qarab beriladi.
  // Foydalanuvchi keyin ikon tanlasa, kategoriyada yangi kalit bo'ladi va qayta ustiga yozilmaydi (alohida belgi kerak emas). Boshqa qurilmada ham bir xil natija
  // (nom va hash bo'yicha barqaror), shuning uchun sinxronda to'qnashuv qo'shimcha o'zgarish keltirmaydi. Natija: o'zgargan kategoriyalar soni.
  function ikonlarniBoshlash() {
    var reja = Ikonlar.boshlangichRejasi(malumot.kategoriyalar);
    if (!reja.length) return Promise.resolve(0);
    return reja.reduce(function (p, r) {
      return p.then(function () {
        var k = malumot.kategoriyalar.filter(function (x) { return x.id === r.id; })[0];
        return Data.saqlash('kategoriyalar', Object.assign({}, k, { belgi: r.belgi, rang: r.rang }));
      });
    }, Promise.resolve()).then(yuklash).then(function () { return reja.length; });
  }

  // Kirish: PIN va baza tayyor bo'lishini kutmaydi (Google'dan qaytgan kodni darhol qayta ishlash uchun); ma'lumotga tegmaydi
  Kirish.boshlash();
  var kirishImzosi = '';
  Kirish.kuzat(function (h) {
    // Token yangilanishi ham hodisa beradi: ekran faqat ko'rinadigan narsa (kirgan, email, xato, "o'tilmoqda") o'zgarganda qayta chiziladi
    var imzo = [h.kirgan, h.email, h.xato, h.kirmoqda].join('|');
    if (imzo === kirishImzosi) return;
    kirishImzosi = imzo;
    var oxirgiEkran = stek[stek.length - 1];
    if (oxirgiEkran && (oxirgiEkran.yasash === profilEkrani || oxirgiEkran.yasash === menyuEkrani)) chizish(oxirgiEkran.yasash(), true);
  });

  // Sinxron holati o'zgarsa: ko'rinib turgan ekran yangilanadi (Profil/Menyu qayta chiziladi, matn almashadi). Serverdan yangi ma'lumot kelsa, ro'yxatlar yangilanadi.
  Sinxron.kuzat(function (h) {
    if (h.tur === 'tayyor' || h.tur === 'kutilmoqda') sinxronUI.xato = '';
    // muvaffaqiyatli sinxrondan keyin eski xato xabari qolmasin
    var oxirgiEkran = stek[stek.length - 1];
    if (h.tur === 'ishlayapti') sinxronUI.natija = '';
    if (oxirgiEkran && oxirgiEkran.yasash === menyuEkrani) {   // Menyu qayta chizilmaydi (bosilayotgan qator almashib ketmasin): faqat Profil qatorining matni yangilanadi
      var q = document.querySelector('#mn-profil .yozuv-izoh');
      if (q) q.textContent = profilQatoriIzohi() + ' ›';
    } else if (oxirgiEkran && oxirgiEkran.yasash === profilEkrani && !sinxronUI.band && sinxronUI.imzo !== sinxronImzosi()) chizish(oxirgiEkran.yasash(), true);
    sinxronMatnlari();
  });
  Sinxron.tortildiKuzat(function () { yuklash().then(ikonlarniBoshlash).then(function () { yangilash(); }); });

  Data.boshlash().then(Pin.boshlash).then(yuklash).then(ikonlarniBoshlash).then(function () { Sinxron.boshlash(); }).then(function () {
    var oxirgi = 'bosh';
    try { oxirgi = sessionStorage.getItem('bolim') || 'bosh'; } catch (e) { /* ahamiyatsiz */ }
    korsat(oxirgi);
    // Bildirishnomadan kelgan yo'nalish (TZ 47). Bu yerga PIN ochilgach yetib keladi (Pin.boshlash zanjirda oldinda). Parametr darhol olib tashlanadi: qayta yuklashda takrorlanmaydi
    var yon = EslatmaSof.manzilYonalishi(location.search);
    if (yon) {
      try { history.replaceState(history.state, '', EslatmaSof.yonalishsizManzil(location.pathname, location.search, location.hash)); } catch (e) { /* ahamiyatsiz */ }
      if (yon === 'qarzlar') korsat('qarzlar'); else yangiYozuvOynasi();   // yangi: mavjud "+" tugmasi bilan bir xil yo'l
    }
    // Google'dan qaytgan bo'lsa: natija (kirildi yoki xato) ko'rinadigan ekranni ochamiz
    Kirish.tayyor().then(function () {
      if (!Kirish.qaytishniOl()) { return salomniKorsat(Kirish.holat()).catch(function () { /* ekran chiqmasa ham ilova ishlayveradi */ }); }
      if (Kirish.holat().kirgan) Salom.tanlovYoz('kirdi');
      var h = Kirish.holat();
      ochish(menyuEkrani, false);
      ochish(profilEkrani, false);
      qisqaXabar(h.kirgan ? 'Kirdingiz: ' + (h.email || h.ism) : (h.xato || 'Kirish tugamadi'), undefined, 6000);
    });
  }).catch(function (xato) {
    ekran.textContent = '';
    var k = karta();
    k.appendChild(el('p', 'Ma\'lumotni ochib bo\'lmadi. Sahifani qayta yuklang. (' + xato + ')'));
    ekran.appendChild(k);
  });
})();
