# Chuntak AI

Shaxsiy moliya ilovasi (telefon uchun veb-ilova, PWA): xarajat, daromad, qarz, byudjet va hisobotlar.
Ma'lumot qurilma brauzerida (IndexedDB) saqlanadi va ilova **kirmasdan ham to'liq ishlaydi**. Google bilan kirsangiz (rozilik bilan),
ma'lumot Supabase serveriga nusxalanadi va boshqa qurilmalarda ko'rinadi (sinxronlash). Texnik topshiriq: `TZ.md`, sinxronlash: `TZ-sinxronlash.md`.

## Qanday ishlatish (ilova egasi uchun)

1. **Kirmasdan:** ilovani oching va ishlating. Hech narsa serverga ketmaydi.
2. **Sinxronlashni yoqish:** Menyu (☰) → Profil va sinxronlash → "Google bilan kirish". Tugmani bosish — tugma ustidagi rozilik matniga rozilik.
   Kirgan zahoti birinchi sinxron o'zi ishlaydi, hech narsa so'ramasdan: serverda ma'lumot BOR bo'lsa, server yutadi (qurilma serverdagidek
   bo'ladi, shu qurilmadagi serverga yuborilmagan ma'lumot tashlanadi); serverda ma'lumot YO'Q bo'lsa, qurilmadagi ma'lumot serverga yuklanadi;
   ikkalasi bo'sh bo'lsa shunchaki yoqiladi. Bu faqat birinchi kirishda; keyingi sinxronlashlarda oxirgi yozgan yutadi (TZ-sinxronlash.md, 20-band).
3. **Keyin:** o'zgarishlar avtomatik yuboriladi, boshqa qurilmadagilari avtomatik olinadi. Holat Menyu → Profil va sinxronlash ichida: "Sinxronlangan",
   "Kutilmoqda (N ta o'zgarish)", "Internet yo'q", "Xato" (sabab "(kod: ...)" bilan va "Qayta urinish").
4. **Chiqish** faqat shu qurilmadan chiqadi (ma'lumot qoladi). **Hisobni o'chirish** serverdagi akkaunt va hamma ma'lumotni o'chiradi (shu qurilmadagi ma'lumot qoladi).
5. **Excelga yuklab olish** (Menyu) — daromad, xarajat va o'tkazmalar chiroyli .xlsx faylga. **Fayldan yuklash** (Menyu → Profil) — Excel (.xlsx) fayldan yozuvlarni oldindan ko'rib, tasdiqlab yuklash; "Oxirgi yuklashni bekor qilish" bor (TZ-sinxronlash.md, 18-band).
6. **Eslatmalar** (Menyu → Eslatmalar): kunlik va qarz muddati eslatmalarini sozlash, qurilmani bildirishnomaga ulash, "Sinab ko'rish". Serverda bir martalik sozlash kerak: `supabase/README.md`, 9-bo'lim. Eslatmalar serverda cron orqali vaqtida yuboriladi (`TZ-sinxronlash.md`, 47-band; bir martalik sozlash: `supabase/README.md`, 10-bo'lim).
7. **Telefon yo'qolsa / almashsa:** yangi qurilmada ilovani oching, shu Google bilan kiring: serverdagi ma'lumot o'zi qaytadi.

## Tuzilma

| Papka/fayl | Nima |
|---|---|
| `index.html`, `style.css`, `manifest.json`, `sw.js` | Ilova sahifasi, uslub, PWA, service worker (kesh; IndexedDB ga tegmaydi) |
| `js/calc.js`, `js/data.js` | Hisob-kitob qoidalari (sof), mahalliy baza (IndexedDB `moliya`, sxema 7, navbat) |
| `js/ui.js`, `js/glidirak.js`, `js/diagramma.js`, `js/tema.js`, `js/pin*.js`, `js/pwa.js` | Ekranlar va ular bilan bog'liq narsalar |
| `js/kirish.js`, `js/sinxron-sof.js`, `js/sinxron.js`, `js/yuklash.js` | Google bilan kirish, sinxron qoidalari (sof), sinxron tsikli va birinchi sinxron, serverga yuborish yordamchilari |
| `js/yordamchi*.js`, `js/chat-sof.js`, `js/stat-sof.js`, `js/stat.js`, `js/gap-sof.js`, `js/gap.js` | AI yordamchi (chat, kartalar) va "Gap bilan qo'shish" (sof mantiq va ekran; `TZ-sinxronlash.md` 24–29, 33 va 34-bandlar) |
| `js/vendor/` | Ichki kutubxonalar (`@supabase/auth-js`, `@supabase/postgrest-js`, MIT); CDN yo'q |
| `js/ikonlar.js` | Kategoriya ikonlari: [Tabler Icons](https://tabler.io/icons) (MIT litsenziya, © Paweł Kuna) dan faqat kerakli outline SVG yo'llari; internet kerak emas |
| `js/eslatma-sof.js`, `js/eslatma.js`, `sw-push.js` | Eslatmalar (Web Push): sof mantiq, ekran va qurilmani ulash, service worker'dagi `push`/`notificationclick` (`TZ-sinxronlash.md` 46-band) |
| `supabase/` | Serverdagi baza: SQL fayllar (001–016), Edge Function'lar (`yordamchi`, `bildirishnoma`, `eslatma-yuborish`), testlar, `README.md` (qadamma-qadam) |
| `maxfiylik.html` | Maxfiylik va foydalanish shartlari (alohida ochiq sahifa) |
| `tests.html` | Avtomatik birlik testlari (brauzerda). Faqat tegishlilari: `tests.html?faqat=komissiya` (nomida shu so'z bor testlar) |
| `tools/push-nusxa.sh`, `tools/edge-bitta-fayl.mjs` | `supabase/functions/_shared/push.ts` ni funksiya papkalariga nusxalash; funksiyani bitta faylga birlashtirish (Dashboard ikkinchi fayl qabul qilmasa) |
| `tools/vapid-kalit-yasash.html` | VAPID kalit juftligini yasash (internetsiz, faqat brauzer WebCrypto'si; maxfiy kalitni faqat Supabase Secrets'ga qo'ying) |
| `tools/eslatma-brauzer-sinovi.js` | Eslatmalar brauzer sinovi: haqiqiy ilova, soxta Notification/PushManager va soxta server, 360 px yorug'/qorong'i (`node tools/eslatma-brauzer-sinovi.js`) |
| `tools/gap-brauzer-sinovi.js` | "Gap bilan qo'shish" brauzer sinovi: haqiqiy ilova, soxta server javobi, 360 px yorug'/qorong'i (`python3 -m http.server 8000`, so'ng `node tools/gap-brauzer-sinovi.js`; Playwright kerak) |
| `tools/hisob-sana-brauzer-sinovi.js` | Sana bo'yicha hisob qoldig'i brauzer sinovi: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (`node tools/hisob-sana-brauzer-sinovi.js`) |
| `tools/vaqt-mashinasi-brauzer-sinovi.js` | Vaqt mashinasi (o'tgan paytdagi holatni ko'rish) brauzer sinovi: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (`node tools/vaqt-mashinasi-brauzer-sinovi.js`) |
| `tools/vaqt-yurish-brauzer-sinovi.js` | Vaqt mashinasi: birma-bir yurish paneli brauzer sinovi: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (`node tools/vaqt-yurish-brauzer-sinovi.js`) |
| `tools/izoh-brauzer-sinovi.js` | Ko'p qatorli izoh brauzer sinovi: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (`node tools/izoh-brauzer-sinovi.js`) |
| `tools/komissiya-brauzer-sinovi.js` | O'tkazma komissiyasi brauzer sinovi: haqiqiy ilova va IndexedDB, uydirma ma'lumot, 360 px yorug'/qorong'i (`python3 -m http.server 8000`, so'ng `node tools/komissiya-brauzer-sinovi.js`) |
| `tools/kategoriya-birlashtirish-brauzer-sinovi.js` | Kategoriyalarni birlashtirish brauzer sinovi: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (`node tools/kategoriya-birlashtirish-brauzer-sinovi.js`) |
| `tools/qarz-komissiya-brauzer-sinovi.js` | Qarz komissiyasi brauzer sinovi: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (`node tools/qarz-komissiya-brauzer-sinovi.js`) |
| `tools/qarz-tartib-brauzer-sinovi.js` | Qarzlar tartibi brauzer sinovi: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (`node tools/qarz-tartib-brauzer-sinovi.js`) |
| `tools/qarz-odam-brauzer-sinovi.js` | Qarzlar ekrani (odam qatorlari, jami, filtr, qidiruv, odam ekrani) brauzer sinovi: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (`node tools/qarz-odam-brauzer-sinovi.js`) |

## Ma'lum cheklovlar

- **To'qnashuv:** bir qator ikki qurilmada o'zgartirilsa, serverga OXIRGI YETIB BORGAN o'zgarish saqlanadi (maydonlar alohida birlashtirilmaydi). Tafsilot: `TZ-sinxronlash.md`, 15-band.
- **Takror nomlar:** ikki qurilmada bir vaqtda bir xil nomli hisob/kategoriya qo'shilsa, ikkita bo'lib qoladi (ma'lumot yo'qolmaydi; ortiqchasini arxivlang).
- **Shifrlanmagan:** serverdagi ma'lumot shifrlanmagan; dasturchi texnik jihatdan ko'ra oladi (maxfiylik sahifasida ochiq aytilgan).
- O'chirilgan qatorlar serverda 90 kun saqlanadi, keyin tozalanadi (`supabase/005_sinxron_xizmat.sql`; pg_cron kerak).
- Boshqa qurilmada hisob o'chirilsa, bu qurilmada "akkaunt o'chirilgan" xabari chiqadi: chiqib, qayta kiring.

Ilova nomi `js/ilova.js` dagi `ILOVA` o'zgaruvchisida **bitta joyda** turadi (ilova ichidagi matnlar, sahifa sarlavhasi, fayl nomlari
shundan olinadi). `manifest.json` va `index.html` statik fayl bo'lgani uchun o'zgaruvchini o'qiy olmaydi: nomni o'zgartirsangiz,
ularni ham qo'lda yangilang (`tests.html` ularning bir xilligini tekshiradi).

## Kompyuterda ishga tushirish va sinash

Ilovani `index.html` ni ikki marta bosib emas, lokal server orqali oching (service worker `file://` da ishlamaydi).
`localhost` xavfsiz manzil hisoblanadi, shuning uchun HTTPS kerak emas. Papkada:

    python3 -m http.server 8000

So'ng brauzerda oching:

- Ilova: http://localhost:8000/
- Testlar: http://localhost:8000/tests.html

**Internetsiz ishlashni sinash:** ilovani bir marta oching va bir-ikki soniya kuting (fayllar keshlanadi). Keyin
brauzer DevTools → Application → Service Workers da "Offline" ni yoqing (yoki serverni to'xtating) va sahifani yangilang:
ilova to'liq ishlaydi.

**Yangilanishni sinash:** ilovani oching, so'ng versiyani oshiring (pastga qarang), saqlang va ilovaga qaytib
sahifani bir marta ko'ring (yoki bir necha soniya kuting): pastda "Yangi versiya tayyor" va "Yangilash" tugmasi chiqadi.
Tugma bosilganda ilova yangi versiyada qayta ochiladi; ma'lumotlar o'zgarmaydi.

## Versiya

Ilova versiyasi `index.html` dagi `<meta name="versiya" content="...">` da yoziladi va "Ko'proq" bo'limining
pastida ko'rinadi. Shu raqam `style.css?v=...` va `js/*.js?v=...` havolalarida ham turadi, service worker esa `sw.js?v=...`
orqali shu versiyadagi keshni yaratadi va eski keshni o'chiradi.

**Har yangilanishda versiyani oshiring** (misol: 0.31.0 → 0.28.1), `index.html` va `tests.html` da hammasini birdaniga:

    sed -i 's/0\.23\.0/0.28.1/g' index.html tests.html

`sw.js` ning o'zida versiya yo'q: u o'z manzilidagi `?v=` dan oladi (alohida o'zgartirish kerak emas). Agar `js/` ga yangi fayl qo'shsangiz, uni `index.html` ga
va `sw.js` dagi `royxat()` ga ham qo'shing (`tests.html` mosligini tekshiradi).

## Ilova belgisi

`icons/icon.svg` — o'zimiz chizgan belgi. PNG variantlari (192, 512, maskable, apple-touch) undan yasaladi:

    node tools/ikonka-yasash.js        # Playwright va Chromium kerak

## Joylash (GitHub Pages)

Repozitoriya sozlamalarida Settings → Pages → "Deploy from a branch" → `main` / `/ (root)`. Service worker faqat HTTPS da
ishlaydi (GitHub Pages HTTPS beradi). Barcha yo'llar nisbiy, shuning uchun ilova `https://<nom>.github.io/<repo>/` kabi
pastki yo'lda ham ishlaydi.

## Google bilan kirish (Supabase)

Kirish ixtiyoriy: kirmasdan ilova to'liq ishlaydi. Ochiq (publishable) kalit va loyiha manzili `js/kirish.js` da turadi; **maxfiy kalit
(`service_role`), Google Client Secret va parollar repozitoriyga hech qachon yozilmaydi.**

Supabase sozlamasi (bir marta): Authentication → URL Configuration → **Redirect URLs** ga qo'shing:
`http://localhost:8000/` (kompyuterda sinash uchun) va joylangan manzil (`https://<nom>.github.io/moliya-bulut/`).

Kutubxona `js/vendor/supabase-auth.min.js` (ichki nusxa, MIT; kerak bo'lsa qayta yig'ish: `bash tools/supabase-auth-yasash.sh`). Jadval kutubxonasi (S4, serverga yuklash): `js/vendor/supabase-postgrest.min.js` (`bash tools/supabase-postgrest-yasash.sh`).

## Maxfiylik sahifasi

`maxfiylik.html` — alohida ochiq sahifa (GitHub Pages: `https://jahon-gir.github.io/moliya-bulut/maxfiylik.html`). Google Cloud → Branding dagi "privacy policy" manzili shu bo'lishi kerak.

## Litsenziyalar
- **Tabler Icons** (outline uslub), MIT litsenziya, Copyright (c) 2020-2024 Paweł Kuna: https://github.com/tabler/tabler-icons. Kategoriya ikonlari va yuqori/pastki menyu ikonlari uchun faqat kerakli SVG yo'llari `js/ikonlar.js` va `index.html` ga ko'chirilgan. MIT litsenziyasi shartiga ko'ra mualliflik va litsenziya eslatmasi shu yerda saqlanadi.
- `@supabase/auth-js`, `@supabase/postgrest-js` — MIT (`js/vendor/`).
