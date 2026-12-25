# TZ: Chuntak AI, profil va sinxronlash (3-versiya, 1-qism)

Hujjat versiyasi: 32 (27.10.2026): 49-band (Sana bo'yicha hisob qoldig'i, ilova 0.52.0) qo'shildi. Oldingi: 31 (27.10.2026): 48-band (Ko'p qatorli izoh, ilova 0.51.0) qo'shildi. Oldingi: 30 (27.10.2026): 47-band (Eslatmalarni vaqtida yuborish: cron, Edge Function `eslatma-yuborish`, jurnal, ilova 0.50.0) qo'shildi. Oldingi: 29 (27.10.2026): 46-band (Bildirishnoma asosi / Web Push: sozlamalar ekrani, qurilmani ulash, "Sinab ko'rish", ilova 0.49.0) qo'shildi. Oldingi: 28 (26.10.2026): 45-band (Qarzlar ekrani: odam qatorlari, jami, filtr, qidiruv, ilova 0.48.0) qo'shildi. Oldingi: 27 (26.10.2026): 44-band (Qarzlar tartibi, ilova 0.47.0) qo'shildi. Oldingi: 26 (17.10.2026): 42-band (Qarz komissiyasi / mikroqarz, ilova 0.45.0) qo'shildi. Oldingi: 25 (17.10.2026): 41-band (Kategoriyalarni birlashtirish va komissiya kategoriyasini topish, ilova 0.44.1) qo'shildi. Oldingi: 24 (17.10.2026): 40-band (O'tkazma komissiyasi, ilova 0.44.0) qo'shildi. Oldingi: 23 (13.10.2026): 29-band (Gap bilan qo'shish, ilova qismi, ilova 0.36.0) va 28.4 ga "narx jami" qoidasi qo'shildi. Oldingi: 22 (09.10.2026): 27-band (Tarix jamlarida qarz amallari, ilova 0.35.0) qo'shildi. Oldingi: 21 (09.10.2026): 26-band (AI yordamchi: erkin savollar va suhbat xotirasi, ilova 0.34.0) qo'shildi. Oldingi: 20 (09.10.2026): 25-band (AI yordamchi: kartochkali javoblar va tuzatishlar, ilova 0.33.0) qo'shildi. Oldingi: 19 (09.10.2026): 24-band (AI yordamchi: tugma, chat ekrani va hisoblash, ilova 0.32.0) qo'shildi. Oldingi: 18 (09.10.2026): 23-band (AI yordamchi: server qismi) qo'shildi. Oldingi: 17 (09.10.2026): 22-band (kategoriya ikonlari va Tarix ko'rinishi) qo'shildi. Oldingi: 16 (09.10.2026): 21-band (yangi dizayn) qo'shildi. Oldingi: 15 (09.10.2026): 20-band (soddalashtirish) qo'shildi. Oldingi: 14 (24.10.2026): 19-band (qarz amallari hisobotda) qo'shildi. Oldingi: 13 (23.10.2026): 18.5 (daromad/xarajat rangi va bog'liqlik xatosi) qo'shildi. Oldingi: 12 (22.10.2026): 18.4 (importdagi jiddiy xatolarni tuzatish, hisob qoldiqlarini moslash, sinxron xatosini ko'rsatish) qo'shildi. Oldingi: 11 (21.10.2026): 18.3 (qarz qatorlarini yuklash) qo'shildi. Oldingi: 10 (20.10.2026): 18-band (kirish ekrani va fayldan yuklash) qo'shildi. Oldingi: 8 (19.10.2026): S8 (yakuniy bosqich) bajarildi (17-band). Oldingi: 7 (18.10.2026): S6 va S7 bajarildi (16-band). Oldingi: 6 (17.10.2026): 0.20.1 xato tuzatish (15-band oxiri). Oldingi: 5 (16.10.2026): S5 bajarildi (15-band). S4: 14-band. Oldingi: S1 va S2 bajarildi (S2: faqat Google bilan kirish), 7-band "Menyu" ga moslandi, 13-band (S2 natijasi) qo'shildi. Bu TZ asosiy TZ.md ga qo'shimcha: undagi qoidalar (bir vaqtda bitta bosqich, TZ'da yo'q narsani qo'shmaslik, noaniq joyda so'rash, o'zbekcha matn, "vaqt hozirdan keyin bo'lmaydi", zaxira va migratsiya qoidalari) o'z kuchida.

## 1. Maqsad

Ilova ma'lumotini telefon brauzeridan tashqarida, himoyalangan serverda ham saqlash:

1. Telefon yo'qolsa yoki almashsa, profilga kirib ma'lumotni qaytarish.
2. Telefon va kompyuterda bir xil ma'lumotni ko'rish.
3. Hozirgi afzalliklarni yo'qotmaslik: ilova internetsiz to'liq ishlashi va tez bo'lishi.

## 2. Asosiy qarorlar

| Qaror | Tanlov | Sababi |
|---|---|---|
| Xizmat | Supabase (bepul tarif) | Baza, kirish va funksiya bitta joyda |
| Yondashuv | "Avval qurilma" (local-first) | Ilova hozirgidek IndexedDB bilan ishlaydi, server unga qo'shimcha. Internet bo'lmasa ham ishlaydi |
| Kirish | Email (bir martalik kod) va Google | Parol saqlash va unutish muammosi yo'q |
| Shifrlash | 1-qismda yo'q (server himoyasi va RLS bilan) | Murakkablik va "parolni unutsangiz ma'lumot yo'qoladi" xavfi. Keyin alohida qaror |
| Kirish majburiy emas | Ha | Kirmagan foydalanuvchi ilovani hozirgidek serversiz ishlatadi |
| Qo'lda zaxira | Qoladi | Bepul tarifda serverda avtomatik zaxira yo'q |

## 3. Qilinmaydi (bu qismda)

- Ma'lumotni foydalanuvchi parolida shifrlash (end-to-end).
- Bir nechta foydalanuvchi o'rtasida umumiy hisob.
- Sun'iy intellekt (matndan yozuv, chek rasmi). Bu alohida TZ.
- Valyuta, takroriy to'lovlar, PIN-kod (2-versiya).
- Bildirishnoma va fon rejimida sinxronlash.

## 4. Xavfsizlik talablari (majburiy)

1. **Qator darajasidagi himoya (RLS)** barcha jadvallarda yoqilgan. Har qator faqat egasiga (`auth.uid()`) ko'rinadi va o'zgartiriladi. RLS o'chiq jadval bo'lmasligi shart.
2. Ilova kodida va repozitoriyda (u ochiq) faqat Supabase **ochiq (anon/publishable) kaliti** bo'ladi. `service_role` yoki boshqa maxfiy kalit ilovaga va repozitoriyga hech qachon yozilmaydi.
3. Foydalanuvchi faqat o'z qatorlarini yoza oladi: `user_id` serverda `auth.uid()` ga majburiy tenglashtiriladi, ilovadan kelgan qiymatga ishonilmaydi.
4. Kirish: email kodi yoki Google. Bir urinish chegarasi va kod muddati Supabase sozlamalarida yoqilgan.
5. Foydalanuvchi o'z hisobini va serverdagi barcha ma'lumotini ilovadan o'chira oladi.
6. Serverga ketadigan ma'lumot: yozuvlar, hisoblar, kategoriyalar, byudjet, qarzlar va ularning to'lovlari. Xarajat izohlari ham. To'liq karta raqami saqlanmaydi (ilovada ham yo'q, faqat oxirgi 4 raqam).
7. Birinchi kirishda aniq ogohlantirish: "Ma'lumotlaringiz Supabase serverida saqlanadi".
8. Supabase va GitHub hisoblarida ikki bosqichli himoya yoqilgan (bu sizning ishingiz).

## 5. Ma'lumot tuzilishi (serverda)

Har jadvalda: `id` (UUID), `user_id`, `created_at`, `updated_at` (serverda avtomatik), `deleted` (mantiqiy o'chirish, "tombstone").

Jadvallar: `hisoblar`, `kategoriyalar`, `yozuvlar`, `byudjetlar`, `qarzlar`, `qarz_tolovlari`, `sozlamalar`. Maydonlar ilovadagi bilan bir xil (TZ.md 7-band), faqat yuqoridagi umumiy maydonlar qo'shiladi.

**Haqiqiy tuzilma (S1, `supabase/001_sxema.sql`).** Ilovadagi sxema 6 maydonlari serverdagi ustunlarga quyidagicha mos keladi. Hamma jadvalda umumiy ustunlar: `id` (UUID), `user_id` (auth.users ga bog'langan, serverda `auth.uid()` ga majburlanadi), `created_at`, `updated_at` (ikkalasi serverda belgilanadi; `user_id` va `created_at` o'zgarmaydi), `deleted`.

| Jadval | Ilovadagi maydon → serverdagi ustun |
|---|---|
| `hisoblar` | `yaratilgan` → `yaratilgan` (timestamptz); `nom`, `tur` (karta/bank/naqd/boshqa), `belgi`, `rang`, `oxirgi4` (bo'sh yoki aynan 4 raqam), `boshlangich_qoldiq` (butun son), `arxivlangan` → shu nomli ustunlar |
| `kategoriyalar` | `yaratilgan`, `nom`, `tur` (daromad/xarajat), `rang`, `belgi`, `arxivlangan` → shu nomli ustunlar |
| `yozuvlar` | `yaratilgan`; `tur` (daromad/xarajat/otkazma); `summa` → bigint (> 0); `sana` → date; `vaqt` ("HH:MM") → time; `hisob_id`, `qabul_hisob_id`, `kategoriya_id` → UUID (o'z qatoriga tashqi kalit); `izoh` |
| `byudjetlar` | `kategoriya_id` (kategoriya yoki `"umumiy"`) → `kategoriya_id` (UUID; **"umumiy" = NULL**); `oylik_limit` → bigint. Ilovada kalit `kategoriya_id` edi, serverda alohida `id` bor |
| `qarzlar` | `yaratilgan`, `yonalish` (berdim/oldim), `shaxs`, `summa`, `hisob_id`, `sana`, `vaqt`, `muddat` (bo'sh = **NULL**), `izoh`, `yopilgan` |
| `qarz_tolovlari` | ilovada `qarz.tolovlar[]` ro'yxati → alohida jadval: `qarz_id` (UUID), `sana`, `vaqt`, `summa`, `hisob_id`; to'lovning ilovadagi `id` si → `id` |
| `sozlamalar` | ilovadagi `asosiy` yozuvi → har foydalanuvchiga **bitta qator** (`user_id` unikal): `sxema_versiyasi`, `oxirgi_zaxira_sanasi` (date), `balans_yashirin`, `tema`. **PIN yozuvi (`pin`) serverga yozilmaydi** (faqat qurilmada) |

Serverda tekshiriladigan qoidalar faqat TZ.md 7-bandidagi tuzilmadan: tur qiymatlari, summa > 0, `oxirgi4`, o'tkazmada qabul qiluvchi hisob (boshqa hisob) va kategoriya yo'qligi, boshqa turlarda kategoriya majburiy. Nom takrorlanmasligi va jadvallararo qoidalar (kategoriya turi yozuv turiga mos, to'lovlar yig'indisi qarzdan oshmasligi) bazada tekshirilmaydi: sinxronlashda to'qnashuv chiqarmasligi uchun ularni ilova tekshiradi. Himoya: faqat `authenticated` roliga ruxsat, `anon` ga hech narsa, RLS (egasi), server triggeri. Ishga tushirish va tekshirish: `supabase/README.md`.

**Hisoblanadigan narsa serverga yozilmaydi:** balans, hisob qoldig'i, hisobot jamlari ilovada yozuvlardan hisoblanadi. Shunda ikki qurilmada raqam farq qilmaydi.

**Mahalliy ID.** Hozirgi ID lar (hisob, yozuv va h.k.) qurilmalar orasida takrorlanishi mumkin. Shuning uchun ular UUID ga o'tkaziladi (migratsiya). Eksportdagi "Y-000123" ko'rinishidagi ID lar faqat ko'rsatish uchun, ularga tegilmaydi.

## 6. Sinxronlash qoidalari

1. **Yozish doim avval mahalliy bazaga** (hozirgidek). Keyin o'zgarish "yuborish navbati"ga (outbox) tushadi va internet bo'lganda serverga yuboriladi.
2. **O'qish:** ilova hamma narsani mahalliy bazadan ko'rsatadi. Server o'zgarishlari alohida tortib olinadi (oxirgi sinxron vaqtidan keyingilar) va mahalliy bazaga qo'shiladi.
3. **To'qnashuv:** bir qator ikki qurilmada o'zgargan bo'lsa, `updated_at` bo'yicha oxirgisi g'olib ("oxirgi yozgan g'olib"), har qator alohida hal qilinadi.
4. **O'chirish:** qator darhol o'chirilmaydi, `deleted = true` bo'ladi, shunda boshqa qurilma ham o'chirishni biladi. 90 kundan keyin serverda tozalanadi.
5. **Bog'liqlik:** yozuv hali serverda yo'q hisob yoki kategoriyaga bog'langan bo'lsa, avval bog'langan qator yuboriladi (tartib: hisoblar, kategoriyalar, qolganlari).
6. **Takrorlanmaslik:** bir qator ikki marta yuborilsa ham bitta bo'ladi (UUID bo'yicha "upsert").
7. **Birinchi sinxron:** mahalliy ma'lumot serverga yuklanadi. Boshqa qurilmada birinchi kirishda mahalliy ma'lumot bo'sh bo'lsa, serverdan tortiladi. Ikkala tomonda ham ma'lumot bor bo'lsa, foydalanuvchiga tanlov beriladi: "Birlashtirish" yoki "Faqat serverdagini olish" yoki "Faqat shu qurilmadagini yuborish". Hech narsa jimgina o'chirilmaydi, tanlashdan oldin joriy holatning zaxirasi avtomatik yuklab beriladi.
8. **Holat ko'rsatkichi:** "Sinxronlangan (3 daqiqa oldin)", "Kutilmoqda (5 ta o'zgarish)", "Internet yo'q", "Xato".
9. **Vaqt qoidasi:** serverga yuboriladigan va tortiladigan yozuvlar uchun ham "vaqt hozirdan keyin bo'lmasin" tekshiriladi; buzuq qator rad etilib, xato ro'yxatida ko'rsatiladi, qolganlar to'xtamaydi.
10. **Zaxira va tiklash** (JSON) o'zgarmaydi. Zaxiradan tiklashdan keyin sinxronlash: tiklangan ma'lumot yangi o'zgarish sifatida serverga yuboriladi.

## 7. Ekranlar

- "Menyu" (☰, Asosiy sahifaning chap yuqori burchagi) → "Asosiy sozlamalar" kartochkasida "Profil va sinxronlash" qatori (u ochadigan ekranda): kirmagan holatda rozilik matni va "Google bilan kirish" (tugmani bosish = rozilik); kirgan holatda "Siz shu akkauntdasiz: email", "Chiqish" (faqat shu qurilmadan), "Hisobni o'chirish" (tasdiq oynasi), sinxron holati, "Hozir sinxronlash" (va xatoda "Qayta urinish"). Birinchi sinxron kirgan zahoti o'zi ishlaydi (17-band).
- Kirish oynasi: email maydoni (kod yuboriladi), "Google bilan kirish", maxfiylik izohi.
- Asosiy sahifada kichik sinxron holat belgisi.
- Barcha ekranlar 360 pikselda, yorug' va qorong'i rejimda; tugmalar 44 pikseldan kichik emas.

## 8. Qurish bosqichlari

Har bosqich alohida pull request, oldingisi tekshirilgandan keyin keyingisiga o'tiladi.

| Bosqich | Nima | Kim | Tekshirish |
|---|---|---|---|
| S0 | Tayyorgarlik: Supabase hisobi, loyiha, ikki bosqichli himoya, ochiq kalitni olish | **Foydalanuvchi** | Loyiha ochilgan, kalit yozib olingan |
| S1 ✅ | Baza sxemasi (jadvallar, indekslar, RLS, `updated_at` trigger) va xavfsizlik testlari. Ilovaga tegilmaydi | Claude Code | Ikkita sinov foydalanuvchi bir-birining ma'lumotini ko'ra olmaydi va o'zgartira olmaydi; kirmagan so'rov rad etiladi Fayllar tayyor (`supabase/`); foydalanuvchi Supabase'da qo'lda ishga tushirib tekshiradi (`supabase/README.md`) |
| S2 ✅ | Kirish ekrani (email kodi, Google), kirish holati; kirish majburiy emas. Sinxronlash hali yo'q | Claude Code | Kirish, chiqish, qayta ochilganda sessiya; kirmasdan ilova avvalgidek |
| S3 | Mahalliy ma'lumotga UUID, `updated_at`, `deleted` qo'shish; sxema versiyasi va migratsiya; o'chirish "mantiqiy" bo'ladi | Claude Code | Migratsiya eski bazaning nusxasida, hamma raqam bir xil, zaxira va tiklash ishlaydi | **Bajarildi (0.18.0).** Eslatma S4 uchun: sxema 7; `eski_id` — faqat mahalliy maydon (serverga yuborilmaydi); to'lovlar qarz ichida (`tolovlar[]`, o'chirilganlari `deleted`); byudjet qatoriga ham `id` qo'shildi (kalit `kategoriya_id` qoldi, `'umumiy'` ↔ serverda NULL); `pin` va `migratsiya-zaxira` sozlamalari sinxronlanmaydi |
| S4 ✅ | Birinchi yuklash: mahalliy ma'lumotni serverga yuborish (avtomatik zaxira bilan) | Claude Code | Server qatorlari soni mahalliy bilan mos | **Bajarildi (0.19.0)**, 14-bandga qarang |
| S5 ✅ | Ikki tomonlama sinxronlash: yuborish navbati, tortib olish, to'qnashuv, o'chirish, holat ko'rsatkichi | Claude Code | Ikki qurilmada yozuv qo'shish, tahrirlash, o'chirish bir-biriga o'tadi | **Bajarildi (0.20.0)**, 15-bandga qarang |
| S6 ✅ | Boshqa qurilmada birinchi kirish (tanlov oynasi), internetsiz rejim va qaytganda yuborish | Claude Code | Samolyot rejimida yozilgan yozuv internet qaytgach serverga o'tadi | **Bajarildi (0.21.0)**: asosiy qismi S5 da; bo'shliqlar 16-bandda |
| S7 ✅ | Hisobni va serverdagi ma'lumotni o'chirish, maxfiylik matni, xato holatlari | Claude Code | O'chirgandan keyin serverda hech narsa qolmaydi, mahalliy ma'lumot saqlanadi | **Bajarildi (0.21.0)**, 16-bandga qarang |
| S8 ✅ | Yakuniy sinov va hujjat yangilash | Claude Code va foydalanuvchi | 9-band mezonlari | **Bajarildi (0.22.0)**: avtomatik birinchi sinxron, rozilik, hisobni o'chirish yangi ko'rinishda, 90 kunlik tozalash; mezonlar jadvali 17-bandda. Haqiqiy serverdagi sinovlar foydalanuvchi uchun |

## 9. Qabul mezonlari

1. Ikki xil hisob (A va B) ochiladi: A ning ma'lumotini B hech qanday yo'l bilan ko'ra olmaydi, o'zgartira olmaydi va o'chira olmaydi (to'g'ridan-to'g'ri server so'rovi bilan ham).
2. Kirmasdan ilova hozirgidek to'liq ishlaydi.
3. Telefonda 5 ta yozuv, bitta o'tkazma, bitta qarz qo'shiladi, kompyuterda kirgach hammasi ko'rinadi, balans va hisob qoldiqlari ikki joyda bir xil.
4. Kompyuterda yozuv tahrirlanadi va o'chiriladi: telefonda ham shunday bo'ladi.
5. Samolyot rejimida yozilgan yozuv internet qaytgach serverga o'tadi va ikki marta yozilmaydi.
6. Bir yozuv ikki qurilmada turli o'zgartirilsa, oxirgisi g'olib, ma'lumot buzilmaydi.
7. Telefon almashtirilgani modellanadi: yangi qurilmada kirgach barcha ma'lumot qaytadi.
8. Eski zaxira fayli (sxema 1 dan hozirgigacha) tiklanadi va keyin sinxronlanadi.
9. Mavjud ma'lumot migratsiyadan keyin raqamma-raqam bir xil.
10. 5 000 yozuv bilan birinchi yuklash 60 soniyadan, oddiy sinxron 3 soniyadan oshmaydi.
11. Ilova kodi va repozitoriyda maxfiy kalit yo'q (tekshiruv: qidiruv).
12. Serverdagi ma'lumotni o'chirish ishlaydi.

## 10. Xavflar va cheklovlar

- **Bepul tarif:** 7 kun ishlatilmasa loyiha uxlaydi (uyg'otish kerak), bepul tarifda serverda avtomatik zaxira yo'q. Shuning uchun qo'lda zaxira (JSON) qoladi va ilova eslatadi.
- **Tarif o'zgarishi:** bepul limitlar o'zgarishi mumkin. Joriy limitlarni S0 da supabase.com/pricing da tekshiring.
- **Maxfiylik:** server egasi (Supabase) texnik jihatdan ma'lumotni ko'ra oladi, chunki u shifrlanmagan. Bu qaror 2-bandda ochiq yozilgan.
- **To'qnashuv:** "oxirgi yozgan g'olib" ba'zan eski o'zgarishni ustiga yozadi. Moliya yozuvlari kam o'zgaradi, shuning uchun qabul qilinadi.
- **Qurilma soati noto'g'ri bo'lsa** `updated_at` buziladi. Shuning uchun `updated_at` serverda belgilanadi.
- **O'zbekistondan** Supabase va Google kirishiga ulanish tezligi va to'siqlar tekshirilishi kerak (S0 da, sinov kirish bilan).

## 11. Foydalanuvchi bajaradigan ishlar (S0)

1. supabase.com da hisob oching (GitHub orqali kirish mumkin). Ikki bosqichli himoyani yoqing.
2. Yangi loyiha yarating: nomi `chuntak`, hudud sifatida eng yaqini (Yevropa), baza paroli kuchli va faqat sizda saqlansin (hech qachon repozitoriyga yoki sessiyaga yozilmasin).
3. Settings → API dan **faqat ochiq (anon/publishable) kalit va loyiha manzilini** nusxalang.
4. `service_role` kalitini hech kimga va hech qayerga (sessiya, repozitoriy, chat) bermang.

## 12. Ochiq savollar

1. ~~Google yoki email kodi?~~ S2 da **faqat Google** bilan kirish qilindi (foydalanuvchi qarori). Email kodi bilan kirish hozircha yo'q; kerak bo'lsa alohida bosqich.
2. Birinchi versiyada shifrlashsiz, RLS bilan boshlash qabul qilinadimi?
3. Ma'lumot saqlash hududi (Yevropa) qabul qilinadimi?
4. Eski qurilmalardagi ma'lumot birlashtirilganda takror yozuvlar (bir xil sana, vaqt, summa) ogohlantirilsinmi?

## 13. S2 natijasi (Google bilan kirish, 0.17.0)

- **Ekran:** Menyu (☰) → "Asosiy sozlamalar" → "Profil va sinxronlash" (kirmagan: "Kirish ixtiyoriy. Kirmasangiz ham ilova hozirgidek ishlaydi." va "Google bilan kirish"; kirgan: ism, email, "Chiqish"). Ma'lumot serverga yuborilmaydi, jadvallarga murojaat yo'q.
- **Kutubxona:** `@supabase/auth-js` 2.117.2 (supabase-js ning kirish qismi, MIT), `esbuild` bilan bitta faylga yig'ilgan: `js/vendor/supabase-auth.min.js` (~104 KB; to'liq `supabase-js` ~213 KB, jadval, real-time va fayl qismlari bilan). Sababi: CLAUDE.md "tashqi kutubxona ishlatilmaydi" deydi, shuning uchun faqat kerakli (kirish) qism olindi; jadvallar bilan ishlash qismi S4–S5 da kerak bo'lsa qo'shiladi. Fayl repoga ichki nusxa sifatida qo'shilgan (CDN yo'q) va service worker keshida (oflayn ishlaydi). Qayta yig'ish: `tools/supabase-auth-yasash.sh`.
- **Oqim:** PKCE (Google'dan faqat bir martalik kod qaytadi, token manzilda ko'rinmaydi). Sessiya qurilmada (`localStorage`, kalit `moliya-supabase-auth`) saqlanadi, token muddati tugamasdan o'zi yangilanadi. Internetsiz ilova ochiladi va saqlangan ism/email ko'rinadi; kirish tugmasi internet yo'q bo'lsa tushunarli xabar beradi (Google sahifasiga o'tmaydi). Chiqish faqat shu qurilmadagi sessiyani yopadi (internetsiz ham ishlaydi). "PINni unutdim" to'liq tozalashi sessiyani ham o'chiradi.
- **Google'dan qaytgach:** ilova o'z manziliga qaytadi (PIN yoqilgan bo'lsa avval PIN so'raladi, kirish fonda tugaydi), keyin Profil ekrani natija (kirdingiz yoki xato) bilan ochiladi.
- **Sozlash (foydalanuvchi, Supabase):** Authentication → URL Configuration → Redirect URLs ga ilovaning manzillari qo'shilgan bo'lishi kerak: `http://localhost:8000/` (kompyuterda sinash) va joylangan manzil (masalan, `https://<nom>.github.io/moliya-bulut/`). Google provayderi yoqilgan, Google Cloud'da ruxsat etilgan qaytish manzili `https://cqajcalwisdnsvadekxy.supabase.co/auth/v1/callback`.
- **Telefon (PWA) bo'yicha ehtiyot:** bosh ekranga o'rnatilgan ilovada Google sahifasi ilova ichida yoki alohida oynada ochilishi brauzerga bog'liq. Android (Chrome) odatda ilovaga qaytaradi. iPhone: o'rnatilgan ilovaning xotirasi Safari'dan alohida, shuning uchun Safari ochib qo'ysa, kirish ilovaga o'tmasligi mumkin. Bunda ilova "Kirish tugamadi" xabarini ko'rsatadi. Haqiqiy telefonda sinab ko'rilishi kerak.

## 14. S4 natijasi (birinchi yuklash, 0.19.0)

- **Ekran:** Menyu → Profil va sinxronlash (faqat kirgan foydalanuvchiga) → "Serverga yuklash" kartasi: "Oxirgi yuklash: sana va vaqt" (yoki "Hali yuklanmagan"), "Ma'lumotni serverga yuklash" tugmasi, progress ("1200 / 2500 (Yozuvlar)"), tugagach har jadval bo'yicha "Hisoblar: 6/6, Yozuvlar: 2500/2500 …" (server/mahalliy). Matnda: "Keyingi o'zgarishlar hozircha avtomatik yuborilmaydi."
- **Tasdiq oynasi:** ma'lumot xavfsiz serverga nusxalanishi, faqat o'z akkauntingiz ko'ra olishi, va halol ogohlantirish (shifrlanmagan, dasturchi texnik jihatdan bazani ko'ra oladi), PIN yuborilmasligi, avtomatik zaxira.
- **Zaxira:** boshlashdan oldin joriy holatning JSON zaxirasi avtomatik yuklab beriladi (`chuntak-zaxira-yuklashdan-oldin-…json`). Mahalliy ma'lumot o'zgarmaydi: faqat qurilmaning ichki `yuklash` yozuvi (user_id, boshlangan, tugagan, soni) yoziladi; u zaxira va eksportga kirmaydi va tiklashda saqlanadi.
- **Tartib:** hisoblar → kategoriyalar → yozuvlar → byudjetlar → qarzlar → qarz_tolovlari → sozlamalar; 300 qatorlik bo'laklar; upsert (`on_conflict=id`). `deleted = true` qatorlar ham yuklanadi. Yuborilmaydi: `eski_id`, `updated_at`/`created_at`/`user_id` (serverda), balans, PIN va boshqa mahalliy yozuvlar. Byudjet `"umumiy"` → NULL, qarzdagi `tolovlar[]` → `qarz_tolovlari`, bo'sh `muddat` → NULL.
- **Oldindan tekshiruv:** serverdagi qoidalarga mos kelmaydigan qator (noto'g'ri sana, summa, uzilgan havola va h.k.) bo'lsa, hech narsa yuborilmaydi va qaysi qatorlar ekani aytiladi.
- **Serverda ma'lumot bor bo'lsa:** hech narsa yozilmaydi va o'chirilmaydi; "Serverda allaqachon ma'lumot bor. Bu holat keyingi bosqichda hal qilinadi." Faqat quyidagi holatda davom etiladi: shu foydalanuvchi uchun shu qurilmada `yuklash` yozuvi bor VA serverdagi har bir ID mahalliy bazada ham bor (ya'ni bu bizning o'zimizning yarim qolgan yoki tugagan yuklashimiz). Bu "uzilgandan keyin davom etish" va "yana yuklash"ni ta'minlaydi, lekin boshqa qurilma ma'lumotiga tegmaydi. Qurilmadagi `yuklash` yozuvi yo'qolsa (masalan, "PINni unutdim" bilan to'liq tozalash), yuklash to'xtaydi: S5 da hal qilinadi.
- **Tekshiruv:** yuklangach har jadvalning server soni (`count`) mahalliy bilan solishtiriladi; mos kelmasa aniq xato va jadval nomi ko'rsatiladi, "tugagan" deb belgilanmaydi.
- **Kutubxona:** `@supabase/postgrest-js` 2.117.2 (MIT), `js/vendor/supabase-postgrest.min.js` (~18 KB, qayta yig'ish: `bash tools/supabase-postgrest-yasash.sh`). Faqat ochiq (publishable) kalit; kirish tokeni `Kirish.tokenOl()` dan olinadi.
- **Cheklov (S5 ga):** serverdagi `updated_at` yuklash vaqtida serverda belgilanadi (mahalliy `updated_at` yuborilmaydi), shuning uchun S5 da to'qnashuvni hal qilish serverdagi vaqtga tayanadi. Avtomatik yuborish, tortib olish va to'qnashuv hali yo'q.

## 15. S5 natijasi (ikki tomonlama sinxronlash, 0.20.0)

**Fayllar:** `js/sinxron.js` (tsikl, birinchi sinxron, holat), `js/sinxron-sof.js` (sof qoidalar: moslashtirish, to'qnashuv, birlashtirish), `js/data.js` (navbat va tortib olishni bazaga yozish), `js/yuklash.js` (S4: serverga yuborish yordamchilari; birinchi yuklashda ham ishlatiladi).

**Birinchi sinxron** ("Sinxronlashni boshlash", Profil): sinxronlash foydalanuvchi roziligisiz boshlanmaydi. Ikki tomon solishtiriladi:
- ikkalasi bo'sh (mahalliy faqat tayyor "Naqd pul" va kategoriyalar) — sinxron yoqiladi;
- mahalliy bor, server bo'sh — serverga yuklanadi (S4 mexanizmi, zaxira fayli, tasdiq, tekshiruv);
- mahalliy bo'sh, serverda bor — serverdan olinadi ("PINni unutdim" dan keyingi tiklash yo'li shu);
- ikkalasida ham bor — **tanlov ekrani**: "Birlashtirish" (hamma saqlanadi; bir xil nomli hisob/kategoriya bittadan; nomi bir xil, qoldig'i boshqa hisobning nomiga "(shu qurilma)" qo'shiladi; bir kategoriyaga ikkala tomonda chegara bo'lsa serverdagisi qoladi; sozlamalarda qurilmaning qiymati, serverdagi id), "Faqat serverdagini olish" (shu qurilma serverdagi bilan almashtiriladi), "Faqat shu qurilmadagini yuborish" (server shu qurilmadagi bilan bir xil bo'ladi: serverdagi ortiqcha qatorlar o'chirilgan deb belgilanadi, qatorlar saqlanadi). Har variantdan oldin joriy holatning zaxira fayli avtomatik yuklab beriladi; ikkita buzuvchi variant qo'shimcha tasdiq so'raydi. Natija tekshiruvdan o'tmasa (zaxira tekshiruvi bilan bir xil) hech narsa o'zgarmaydi.
- Sinxron holati va navbat qurilmada `sozlamalar` ichidagi mahalliy yozuvlarda (`sinxron`, `sinxron-navbat`) turadi: zaxiraga, eksportga va serverga tushmaydi, tiklashda saqlanadi.

**Yuborish (navbat):** sinxron yoqilgach har o'zgarish (qo'shish, tahrirlash, mantiqiy o'chirish, tiklash) o'zgargan qatorning KALITI sifatida navbatga yoziladi (qator bilan bitta tranzaksiyada). Yuborishda qator bazadan o'qiladi, shuning uchun ko'p marta o'zgargan qator bir marta yuboriladi; faqat o'zgarganlar yuboriladi (butun baza emas). Tartib: hisoblar, kategoriyalar, yozuvlar, byudjetlar, qarzlar, to'lovlar, sozlamalar (server tashqi kalitni tekshiradi). 300 qatorlik bo'laklar; yuborilgani navbatdan faqat qiymati (`updated_at`) o'zgarmagan bo'lsa olinadi (yuborish paytida yana o'zgartirilgan qator navbatda qoladi). Navbat ilova yopilsa ham saqlanadi. Serverga mos kelmaydigan qator butun navbatni to'xtatmaydi: chetga olinadi va Profilda ko'rsatiladi. Yuborish o'zgarishdan 2,5 soniya keyin (ketma-ket o'zgarishlar bitta so'rovga yig'iladi), internet qaytganda va ilova ochilganda ishlaydi.

**Tortib olish:** har jadvaldan `updated_at >= kursor − 5 soniya` bo'yicha (kursor — serverdagi eng oxirgi `updated_at`, har jadval uchun alohida), 1000 talik sahifalar. Ilova ochilganda, ilovaga qaytganda (fokus, kamida 8 soniya oraliq bilan), internet qaytganda va ilova ochiq turganda har 60 soniyada (faqat ko'rinib turganda). Har tsikl: avval tortish, keyin yuborish (kichik so'rovlar soni: tortishda 6 ta GET). Tortilgan qatorlar bitta tranzaksiyada qo'llanadi; yangi, o'zgargan va o'chirilgan (`deleted`) qatorlar o'tadi, ro'yxatlar o'zi yangilanadi. `sozlamalar` (mavzu, balans ko'zi, zaxira sanasi) tortilmaydi: ular har qurilmada alohida; yangi qurilmada birinchi sinxronda serverdagisi olinadi.

**TO'QNASHUV QOIDASI ("oxirgi yuborgan yutadi", har qator alohida).** `updated_at` serverda trigger bilan qo'yiladi, shuning uchun "oxirgi" — serverga OXIRGI YETIB BORGAN o'zgarish (qurilma soati hisobga olinmaydi). Yuborilmagan mahalliy o'zgarish tortib olishda HECH QACHON ustiga yozilmaydi: u keyin yuboriladi va serverdagisini almashtiradi. Misol: telefon va kompyuter bir yozuvni ko'rib turibdi (summa 100). Telefon internetsiz summani 111 qildi. Kompyuter 222 qildi va yubordi (server: 222). Telefon internetga ulandi: 222 ni tortadi, lekin o'zining yuborilmagan 111 ini saqlab qoladi va yuboradi: server 111 bo'ladi, kompyuter keyingi tortishda 111 ni oladi. Ikkala qurilmada ham 111, ma'lumot buzilmaydi, lekin kompyuterning 222 si almashtirildi. Bunday holat Profilda "To'qnashuv: N ta qator" deb sanaladi (o'zimiz yuborganimizning aks-sadosi sanalmaydi); zaxira fayli bor. Chegaralar: (1) telefon o'zgarishni kompyuterdan KEYIN, lekin internetga ERTAROQ yuborsa, u yutadi; (2) bir qatorning ikki qismini ikki qurilmada o'zgartirsangiz (masalan, biri summani, ikkinchisi izohni) qator butunlay oxirgi yuborganniki bo'ladi (maydonlar alohida birlashtirilmaydi). Moliya yozuvlari kam o'zgaradi, shuning uchun bu qabul qilindi (10-band). Byudjet: bir kategoriyaga ikki qurilma alohida chegara qo'ysa, ikkalasi ham bir xil g'olibni (katta id) tanlaydi, yutqazgani serverda o'chirilgan deb belgilanadi. Qarz to'lovlari: boshqa qurilmaning yangi to'lovi qarz yuborilmagan bo'lsa ham qo'shiladi.

**O'chirish:** mantiqiy o'chirish (`deleted = true`) boshqa qurilmaga o'tadi va u yerda ham ko'rinmaydi, balansga/hisobotga kirmaydi; qator ikkala joyda saqlanadi. Tiklash (zaxira fayli) bazani almashtirsa, tiklangan hamma qator yuboriladigan o'zgarish bo'ladi; zaxirada yo'q, lekin serverda bor qatorlar o'chirilmaydi va qaytib keladi.

**Holat:** Asosiy ekranda kichik belgi va Profilda matn: "Sinxronlangan (3 daqiqa oldin)", "Kutilmoqda (5 ta o'zgarish)", "Internet yo'q (N ta o'zgarish kutmoqda)", "Xato" (sabab va "Qayta urinish" tugmasi), "Sinxronlanmoqda…". Kirmagan foydalanuvchi uchun hech narsa ishlamaydi. Boshqa akkaunt bilan kirilsa, avtomatik yuborilmaydi (birinchi sinxron qaytadan so'raladi). Chiqishda yuborilmagan o'zgarish bo'lsa ogohlantiriladi; mahalliy ma'lumot o'chmaydi. "Serverga yuklash" tugmasi (S4) birinchi sinxronga qo'shildi (yuklash varianti), alohida tugma qolmadi.

**Ma'lum cheklovlar:** nomlar takrorlanmasligi qoidasini ikki qurilmada bir vaqtda bir xil nom qo'shilsa ilova bir lahzada tekshira olmaydi (ikkita bir xil nomli hisob/kategoriya paydo bo'lishi mumkin; birinchi sinxronda Birlashtirish ularni bitta qiladi). Oflayn rejim batafsil sinovi S6, hisob va server ma'lumotini o'chirish S7.

**0.20.1 (xato tuzatish).** Haqiqiy brauzerda tanlov ekranidan "Faqat serverdagini olish" bosilganda "Sinxronlash hozir davom etmoqda" chiqardi. Sabab: tasdiq oynasi (`confirm`) yopilgach brauzer `focus` hodisasini beradi, u fon sinxron tsiklini boshlardi, tsikl esa birinchi sinxron bilan BIR XIL qulfni ushlab turardi; birinchi sinxron qulfni band topib to'xtardi (zaxira fayli esa shu paytga kelib yuklab bo'lingan edi, shuning uchun har urinishda yangi fayl chiqardi). Tuzatish: birinchi sinxron alohida belgi (faqat xotirada, har doim olib tashlanadi) bilan ishlaydi; fon tsikli ketayotgan bo'lsa birinchi sinxron uni kutadi, birinchi sinxron paytida fon tsikli boshlanmaydi; "davom etmoqda" faqat haqiqatan boshqa birinchi sinxron ketayotganda chiqadi (kod: SYNC_LOCKED). Zaxira fayli bir urinishda bir marta va faqat qulf olinib, server javob berib, tekshiruvdan o'tgandan keyin (yozishdan oldin) yuklanadi. Xato matnlarida qisqa texnik kod: `NETWORK`, `HTTP_<holat>`, `PG_<kod>`, `SYNC_LOCKED`, `BACKUP_FAILED`, `DATA_INVALID`, `JS_<nom>`, `UI_<nom>`.

## 16. S6 va S7 natijasi (0.21.0)

**S6 — topilgan va tuzatilgan bo'shliqlar** (oflayn va ikkinchi qurilma S5 da bajarilgan):
1. Token yangilanmasa va internet yo'q bo'lsa, ilova "Kirish muddati tugagan" deb noto'g'ri aytardi. Endi server javob bermasa tarmoq xatosi hisoblanadi ("Internet..." , kod NETWORK), navbat saqlanadi, ulangach yuboriladi; faqat server javob berib token yaroqsiz bo'lsa "Kirish muddati tugagan" (chiqib, qayta kirish kerak; shu akkaunt bilan qayta kirsa navbat yuboriladi).
2. Serverdan 401 kelsa (token yo'lda eskirdi yoki qurilma soati noto'g'ri) token bir marta majburan yangilanib, so'rov qayta yuboriladi.
3. Akkaunt boshqa qurilmada o'chirilgan bo'lsa, tushunarli xabar: "Bu akkaunt serverdan o'chirilgan. Chiqib, qayta kiring" (navbat va mahalliy ma'lumot saqlanadi).
4. Juda katta navbat (3 000 qator) 300 talik bo'laklab yuboriladi, uzilsa davom etadi (sinaldi). Uzoq oflayn davr: navbat saqlanadi, tortish kursori eskirmaydi, to'qnashuv qoidasi o'zgarmagan. Bo'shliq topilmadi.

**S7 — maxfiylik, hisobni o'chirish**
- **Maxfiylik sahifasi:** `maxfiylik.html` (ilova bilan bir sayt, GitHub Pages: `https://jahon-gir.github.io/moliya-bulut/maxfiylik.html`): qanday ma'lumot, nima uchun, qayerda (Supabase, Yevropa/Irlandiya), shifrlanmagan va dasturchi texnik jihatdan ko'ra olishi, uchinchi tomonlar (Google, Supabase), reklama/analitika yo'qligi (kodda tekshirilgan: tashqi so'rovlar faqat Supabase), hisobni o'chirish, foydalanish shartlari (kafolatsiz, zaxira olib turish), bog'lanish. Ilovada: Profil → "Maxfiylik" (yangi oynada). Sahifa oflayn keshda.
- **Hisobni o'chirish (ilova):** Profil → "Hisobimni va serverdagi ma'lumotimni o'chirish" → ekranda nima bo'lishi, `O'CHIRISH` so'zini yozish (kichik harf va apostrof turlariga e'tiborsiz), oxirgi tasdiq oynasi, zaxira fayli avtomatik yuklanadi; yuborilmagan o'zgarish bo'lsa ogohlantiriladi va "Avval yuborib olish" taklif qilinadi. Natija: serverdagi hamma narsa va akkaunt o'chadi, shu qurilmadagi sessiya yopiladi, sinxron holati va navbat o'chadi, MAHALLIY MA'LUMOT SAQLANADI, "Hisob o'chirildi" xabari. Qayta kirsa (yangi akkaunt) server bo'sh bo'ladi: birinchi sinxronda mahalliy ma'lumot yuklanadi. Xatolar (internet yo'q, funksiya yo'q, kirish muddati tugagan, server xatosi) oddiy o'zbekcha va "(kod: ...)" bilan; xatoda hech narsa o'chmaydi.
- **Server:** `supabase/003_hisobni_ochirish.sql` (funksiya `public.hisobni_ochirish()`: parametrsiz, faqat `auth.uid()`, SECURITY DEFINER, bo'sh search_path, EXECUTE faqat authenticated; qatorlarni HAQIQATAN o'chiradi, keyin akkauntni) va `004_hisobni_ochirish_testi.sql` (18 tekshiruv: A o'chirsa B saqlanadi, anon va kirmagan o'chira olmaydi). Foydalanuvchi SQL Editor'da qo'lda ishga tushiradi (`supabase/README.md`, 1-b).
- **Xato matnlari:** barcha sinxron, o'chirish va kirish xatolarida qisqa texnik kod (NETWORK, NETWORK_OFFLINE, HTTP_*, PG_*, AUTH_*, SYNC_LOCKED, BACKUP_FAILED, DATA_INVALID, NOT_SIGNED_IN, UI_*, JS_*).
- **Cheklov:** boshqa qurilmadagi token hisob o'chirilgandan keyin ham ~1 soat amalda bo'lishi mumkin, lekin server akkaunt yo'qligi uchun yozishni rad etadi (bu holat yuqoridagi 3-xabar bilan ko'rsatiladi).

## 17. S8 natijasi (yakuniy bosqich, 0.22.0)

**Avtomatik birinchi sinxron.** "Google bilan kirish" tugmasi ustida rozilik matni (nima saqlanadi va boshqa qurilmalarda ko'rinadi, faqat siz ko'rasiz, shifrlanmagan va dasturchi texnik jihatdan ko'ra oladi, hisobni o'chirish mumkin, Maxfiylik havolasi). Tugmani bosish = rozilik: belgi qurilmada saqlanadi, Google dan qaytgach akkauntga bog'lanadi va **shu akkaunt uchun bir marta** mahalliy yozuvda (`rozilik`; zaxiraga kirmaydi) turadi. Alohida "Sinxronlashni boshlash" tugmasi olib tashlandi (faqat rozilik yozuvi yo'q eski kirgan foydalanuvchi uchun "Roziman, sinxronlashni yoqish"). Kirgan zahoti ikki tomon solishtiriladi: ikkalasi bo'sh — yoqiladi; qurilmada bor, server bo'sh — yuklanadi; qurilma bo'sh, serverda bor — tortiladi; ikkalasida ham bor — **tanlov ekrani** (zaxira fayli va tushuntirish bilan; Profil ochiq bo'lsa ekran o'zi ochiladi). Hech narsa jimgina o'chirilmaydi.
- **"Bo'sh" qurilma:** ilova birinchi ochilganda yaratgan standart ma'lumot (bitta "Naqd pul" hisobi, qoldig'i 0; standart kategoriyalar) "bo'sh" hisoblanadi: foydalanuvchining yozuvi, qarzi, byudjeti, boshqa hisobi, o'zgargan qoldiq yoki o'zgargan/arxivlangan kategoriya bo'lsa — "ma'lumot bor". Bo'sh qurilmada serverdagi ma'lumot to'g'ridan-to'g'ri tortiladi (standartlar serverdagilari bilan almashadi, takror bo'lmaydi). "Birlashtirish"da bir xil nomli (nom va tur bo'yicha) hisob/kategoriya bitta bo'ladi; mahalliy hisobning boshlang'ich qoldig'i 0 bo'lsa, u serverdagi bir xil nomli hisobga qo'shiladi (jami balans o'zgarmaydi).
- **Boshqa akkaunt:** bu qurilmadagi ma'lumot boshqa akkaunt bilan sinxronlangan bo'lsa va hozirgi akkauntning serveri bo'sh bo'lsa, ma'lumot o'z-o'zidan YUBORILMAYDI: "Ha, shu akkauntga saqlash" / "Yo'q, chiqish" tanlovi chiqadi. Serverda ma'lumot bo'lsa — oddiy tanlov ekrani (ogohlantirish bilan).
- **To'xtash:** chiqish (sessiya yo'q), hisobni o'chirish (sinxron holati, navbat va rozilik o'chadi) va rozilik yo'q holatda avtomatik sinxron ishlamaydi.
- **Uzilgan birinchi sinxron:** sahifa yangilansa (shu jumladan "Yangi versiya tayyor" → "Yangilash"), ilova yopilsa yoki internet uzilsa, keyingi ochilishda avtomatik davom etadi (yuklash — qolgan joyidan; takror yo'q). "Yangilash" bosilganda sinxron ketayotgan bo'lsa, u tugashi (15 soniyagacha) kutiladi.
- **Xatoda** faqat "Qayta urinish" tugmasi va sabab "(kod: ...)" bilan.

**Profil:** "Siz shu akkauntdasiz: email" (adashib boshqa Google akkaunt bilan kirmaslik uchun); ikkita alohida tugma: "Chiqish" va "Hisobni o'chirish". Hisobni o'chirish: tasdiq oynasi (nima o'chadi: serverdagi akkaunt va hamma ma'lumot; nima saqlanadi: shu qurilmadagi ma'lumot), "Bekor qilish" va qizil "O'chirish"; zaxira fayli avtomatik, yuborilmagan o'zgarish ogohlantirishi va xato kodlari avvalgidek ("O'CHIRISH" so'zini yozdirish olib tashlandi).

**Tortish tezligi va batareya:** fon tortishi faqat sahifa ko'rinib turganda va internet bor paytda (sahifa yashirinsa vaqt belgisi to'xtatiladi); foydalanuvchi 3 daqiqa tegmasa, tekshiruv 5 daqiqada bir marta. Bo'sh turganda har tsikl: `supabase/005_sinxron_xizmat.sql` o'rnatilgan bo'lsa **1 ta so'rov** (`rpc sinxron_holati`), faqat o'zgargan jadval tortiladi; o'rnatilmagan bo'lsa **6 ta GET**. Ilova ochilganda, "Hozir sinxronlash" va har 10-tsiklda hamma jadval tekshiriladi. Yuborish: faqat o'zgargan qatorlar (bo'laklar ≤300). Internet yo'q yoki sahifa yashirin bo'lsa so'rov ketmaydi. Kirish hodisalari (token yangilanishi) tsiklni qayta-qayta boshlamaydi (S8 da shunday to'fon topilib tuzatildi: akkaunt boshqa qurilmada o'chirilganda 401 → token yangilash → tsikl → 401 ... aylanasi; endi tsikl faqat akkaunt o'zgarganda boshlanadi, token yangilash 20 soniyada bir martadan ko'p emas).

**Tombstone tozalash (6-band 4):** S1–S7 da BAJARILMAGAN edi (faqat o'chirish ruxsati bor edi). S8 da qo'shildi: `public.tombstone_tozalash(90)` (faqat jadval egasi) + pg_cron kunlik 03:15 UTC (`005_sinxron_xizmat.sql`, qadamlar `supabase/README.md` 1-c). Bog'langan ota qatorlar (hisob, kategoriya, qarz) unga bog'langan qator bor ekan o'chirilmaydi. Mahalliy PostgreSQL 16 da 16/16 tekshiruv o'tdi; haqiqiy Supabase'da foydalanuvchi ishga tushiradi.

**Takror nomlar (12-band 4, ochiq savol):** hozirgi holat: ikki qurilmada bir vaqtda bir xil nomli YANGI hisob/kategoriya qo'shilsa, ikkalasi qoladi (ikkita bir xil nomli), ma'lumot yo'qolmaydi va buzilmaydi (testlangan). Birinchi sinxronda "Birlashtirish" bir xil nomlilarni bitta qiladi. Doimiy sinxronda avtomatik birlashtirish qilinmadi (yangi imkoniyat; noto'g'ri birlashtirish xavfi bor): foydalanuvchi ortiqchasini arxivlaydi.

**Boshqa o'zaro ta'sirlar (tekshirildi):** sessiya muddati (token yangilanmasa: internet bor-yo'qligi ajratiladi; 401 da bir marta yangilash), internetsiz ochish (saqlangan akkaunt ko'rinadi, o'zgarishlar navbatda, so'rov ketmaydi), PWA "Yangilash" (sinxron tugashini kutadi; birinchi sinxron uzilsa davom etadi).

### 9-band mezonlari: holat jadvali

| № | Mezon | Holat | Qanday tekshirildi |
|---|---|---|---|
| 1 | A ning ma'lumotini B ko'ra, o'zgartira, o'chira olmaydi (to'g'ridan-to'g'ri server so'rovi bilan ham) | O'tdi (mahalliy PostgreSQL); Supabase'da foydalanuvchi | `002_xavfsizlik_testi.sql` 75/75, `004` 18/18, `006` 16/16 mahalliy PostgreSQL 16 da (ikkita sinov foydalanuvchi, RLS, anon rad etiladi). Haqiqiy Supabase'da bu fayllarni foydalanuvchi ishga tushiradi |
| 2 | Kirmasdan ilova hozirgidek to'liq ishlaydi | O'tdi | Hamma e2e (S2, menyu, PIN, PWA, eksport, migratsiya) kirmasdan; kirmagan holatda serverga so'rov yo'qligi tekshirilgan; birlik testi: kirmagan uchun tsikl ishlamaydi |
| 3 | 5 yozuv, 1 o'tkazma, 1 qarz — ikkinchi qurilmada hammasi, balans va qoldiqlar bir xil | O'tdi (taqlid server) | Birlik testi "9-band/3": ikki alohida mahalliy baza, raqamlar JSON bilan aynan teng |
| 4 | Ikkinchi qurilmada tahrirlash va o'chirish ikkinchisida ham | O'tdi (taqlid) | Birlik testlari (ikki qurilma, qarz to'lovi) va brauzer testi (3 ta alohida brauzer konteksti) |
| 5 | Samolyot rejimida yozilgan yozuv internet qaytgach serverga o'tadi, ikki marta yozilmaydi | O'tdi (taqlid) | Birlik (navbat ilova qayta ochilgandan keyin ham, uzilishdan keyin dublikatsiz) va brauzer (`offline` rejim, `online` hodisasi) testlari |
| 6 | Bir yozuv ikki qurilmada turlicha o'zgartirilsa, oxirgisi yutadi, ma'lumot buzilmaydi | O'tdi (taqlid) | Birlik testi (yuborilmagan mahalliy o'zgarish ustiga yozilmaydi, to'qnashuv sanaladi); qoida 15-bandda |
| 7 | Telefon almashtirish: yangi qurilmada kirgach hamma ma'lumot qaytadi | O'tdi (taqlid) | Birlik va brauzer: baza tozalanib, qayta kirishda raqamlar aynan bir xil; "bo'sh qurilma" standart ma'lumot bilan tanlovsiz tortiladi |
| 8 | Eski zaxira fayli (1-sxemadan hozirgigacha) tiklanadi va keyin sinxronlanadi | O'tdi (taqlid); shu bilan birga 1–6 sxema fayllari oldingi bosqichlarda | Birlik: 1-sxema fayli tiklanadi → sinxron → ikkinchi qurilmada raqamlar bir xil; 3, 4, 5, 6 sxema fayllari S3 testlarida |
| 9 | Mavjud ma'lumot migratsiyadan keyin raqamma-raqam bir xil | O'tdi | S3: 2 500 yozuvli eski (0.17.0) bazada balans, kategoriya jami, byudjet, qarz, eksport ID lari aynan teng (birlik va brauzer testlari) |
| 10 | 5 000 yozuv birinchi yuklash < 60 s; oddiy sinxron < 3 s | Taqlid serverda o'tdi; **haqiqiy tarmoqda sinalmadi** | Birlik testi: 5 000 yozuv va bitta o'zgarish vaqti o'lchanadi. Haqiqiy tezlik internetga va Supabase hududiga bog'liq: foydalanuvchi o'lchaydi |
| 11 | Kodda va repozitoriyda maxfiy kalit yo'q | O'tdi | Avtomatik qidiruv testi (`service_role`, `sb_secret_`, JWT, parol) va qo'lda `grep`; faqat ochiq (publishable) kalit |
| 12 | Serverdagi ma'lumotni o'chirish ishlaydi | O'tdi (mahalliy PostgreSQL + taqlid); Supabase'da foydalanuvchi | `004` 18/18 (A o'chirsa B saqlanadi); brauzer testi: tasdiq oynasi, zaxira, mahalliy ma'lumot saqlanadi, qayta kirishda bo'sh server |

**Haqiqiy serverda faqat foydalanuvchi sina oladigan narsalar:** (a) `001`, `002`, `003`, `004`, `005`, `006` ni Supabase SQL Editor'da ishga tushirish va natijalarni ko'rish; (b) pg_cron yoqilishi va `cron.job` da kunlik topshiriq; (c) Google bilan haqiqiy kirish (telefon PWA'sida ham: iPhone/Android), Google Cloud Branding dagi maxfiylik manzili; (d) ikki haqiqiy qurilma orasida sinxron tezligi (5 000 yozuv, oddiy sinxron); (e) `delete from auth.users` ning funksiya ichidan haqiqiy Supabase'da ishlashi (ikkinchi sinov akkaunti bilan); (f) uzoq muddatli (soatlab/kunlab) oflayn va haqiqiy token muddati tugashi.

## 18. Kirish ekrani va fayldan yuklash (0.23.0 – 0.27.0)

Bu band asosiy TZ'da yo'q edi; foydalanuvchi talabi bilan qo'shildi. Sinxron mantig'iga (navbat, qulf, tortish) TEGILMAYDI. Ikkita alohida PR.

### 18.1. Kirish ekrani va zaxira tugmasini yashirish (0.23.0)

1. **Salomlashuv ekrani.** Ilova BIRINCHI ochilganda (bu qurilmada kirish bo'yicha tanlov hali qilinmagan bo'lsa) to'liq ekranli salomlashuv chiqadi: katta "Google bilan kirish" tugmasi, ustida qisqa izoh (ma'lumotlar serverda saqlanadi va hamma qurilmalarda ko'rinadi) va profildagi rozilik matni (bir xil matn); pastda kichik havola "Hozircha kirmasdan davom etish" (kamida 44 px). Tanlov (`kirdi` yoki `davom`) shu qurilmada `localStorage` (`moliya-kirish-tanlovi`) da saqlanadi va ekran qayta chiqmaydi. "PINni unutdim" to'liq tozalashi uni ham o'chiradi (qurilma yangidek boshlanadi). Kirish MAJBURIY emas, ilova internetsiz ham ishlaydi (Google tugmasi internet yo'q bo'lsa tushunarli xabar beradi, "kirmasdan davom etish" doim ishlaydi).
   - Allaqachon kirgan foydalanuvchi, yoki bu qurilmada o'z ma'lumoti bor (standart "Naqd pul" va kategoriyalardan boshqa) eski foydalanuvchi uchun salomlashuv chiqmaydi (tanlov o'zi belgilanadi): ular uchun faqat yumshoq eslatma.
   - Google'dan qaytish xato bilan tugasa, Profil xato matni bilan ochiladi; tanlov belgilanmaydi (keyingi ochilishda salomlashuv yana chiqadi).
2. **Yumshoq eslatma** (kirmaganlarga): bosh sahifada kartochka "Ma'lumotlaringiz faqat shu qurilmada. Saqlab qo'yish uchun Google bilan kiring." Kuniga ko'pi bilan bir marta (kun — qurilmaning mahalliy sanasi); "Yopish" bosilsa 7 kungacha qaytmaydi; "Kirish" Profilni ochadi. Salomlashuvda "kirmasdan davom etish" tanlangan kuni eslatma chiqmaydi.
3. **JSON zaxira tugmalari oddiy ko'rinishdan olib tashlandi** ("Zaxira nusxa olish", "Zaxiradan tiklash" va bosh sahifadagi zaxira kartochkasi). Menyudagi qator va ekran "Excelga yuklab olish" deb nomlandi; Excel tugmasi "Excelga yuklab olish (N ta qator)". Birinchi sinxrondagi, hisobni o'chirishdagi va tiklashdagi avtomatik zaxira ICHKI holda to'liq qoladi (o'zgarmagan). Yangilanishdan oldingi avtomatik nusxa kartochkasi (agar nusxa bor bo'lsa) qoladi. **Ilg'or rejim:** Menyu pastidagi versiya qatorini 7 marta bossangiz zaxira tugmalari qaytadi (o'chirmoqchi bo'lsangiz yana 7 marta); bu eski JSON zaxira fayllarini tiklash uchun.

### 18.2. Fayldan yuklash (Excel import) va chiroyli Excel eksport (0.24.0)

**Bajarildi (0.24.0).** Profil → "Fayldan yuklash" (faqat Excel `.xlsx`; CSV va eski `.xls` rad etiladi, `IMPORT_FORMAT`).

**Oqim.** Fayl tanlanadi → ustunlar nomidan taxmin qilinadi (sana, summa, tur, kategoriya, hisob, qayerga, izoh, ID, valyuta; har biri ro'yxatdan tuzatiladi) → **oldindan ko'rish** (qator soni, birinchi 10 ta yozuv, xato/takror/o'tkazib yuborilganlar sababi va kodi bilan) → "Yuklash" tasdig'i. Tasdiqlanmaguncha bazaga hech narsa yozilmaydi. Fayl qurilmadan chiqmaydi.

**O'qish.** Tashqi kutubxona yo'q (vendor qo'shilmadi, hajm qo'shilmadi): `js/xlsx-oqi.js` ZIP ni o'zi o'qiydi, siqilgan qismni brauzerning `DecompressionStream` i ochadi (eski brauzerda `IMPORT_BRAUZER`). Katak shrifti rangi (qizil/yashil) `styles.xml` dan o'qiladi; mavzu (theme) ranglari o'qilmaydi.

**Qoidalar** (`js/import-sof.js`, sof, testlanadi):
- Sarlavhalar katta-kichik harf va bo'shliqqa e'tiborsiz: begona jadval (DateTime, TransactionID, TransactionType, AccountFrom, TransferedTo, Category, EnteredAmount, Amount, TransactionCurrency, AccountChargedAmount, LoanName, LoanType, LoanChargedAmount, Comment) va o'zimizning eksport ustunlari.
- Summa: matn ("27 640,00 UZS", oddiy/buzilmas bo'shliq, vergul/nuqta kasr va minglik, oxirgi valyuta, qavs/minus) yoki raqam. Kasr eng yaqin butun so'mga yaxlitlanadi va qatorda ogohlantirish chiqadi. 0 yoki o'qilmasa — xato (`R_SUMMA`).
- Sana: `2026-10-05 09:12:33`, `2026-10-08`, `08.10.2026`, `08/10/2026` (kun birinchi), Excel seriya raqami; vaqt daqiqagacha saqlanadi, bo'lmasa 00:00. Kelajak vaqti — xato (`R_KELAJAK`), noto'g'ri sana — `R_SANA`. Ko'p qatorli izoh o'zgarmaydi.
- **Tur aniqlash tartibi:** "Tur" ustuni (Daromad/Xarajat/O'tkazma) → foydalanuvchining kategoriya bo'yicha tanlovi → summa manfiy (xarajat) → summa katagi shrifti rangi (qizil — xarajat, yashil — daromad) → kategoriya bo'yicha tanlov (standart: xarajat). Qaysi usul nechta qatorga ishlagani ko'rinishda yoziladi, har kategoriya uchun tuzatish mumkin. "Manual" turni aniqlamaydi.
- **O'tkazma:** `Transfer` / "O'tkazma" qatori ilovaning o'z o'tkazmasi bo'ladi (qayerdan va qayerga hisob kerak, ikkalasi har xil); aks holda o'tkazib yuboriladi (`R_OTKAZMA`). Qoldiqlar o'tkazma qoidasi bilan hisoblanadi, hisobotga kirmaydi.
- **Qarz qatorlari** (Tur=Qarz/Qarz to'lovi yoki LoanName/LoanType to'ldirilgan) yuklanmaydi, o'tkazib yuboriladi (`R_QARZ`): qarz yozuvlari alohida tuzilishga ega. Valyuta UZS emas — ogohlantirib o'tkazib yuboriladi (`R_VALYUTA`).
- **Noma'lum kategoriya/hisob:** nom bo'yicha guruhlanadi, har nom bir marta so'raladi: yangi yaratish yoki mavjudiga biriktirish. Yangi hisobning boshlang'ich qoldig'i 0. Kategoriyasiz qator — "Boshqa"ga, hisobsiz qator — birinchi hisobga.
- **Takror:** (1) ID bo'yicha (yangi maydon qo'shilmagan: yuklangan ID lar shu qurilmadagi mahalliy `import-tarixi` yozuvida, zaxira va serverga kirmaydi; bizning `Y-000001` ko'rinishidagi tartib raqamlari ID hisoblanmaydi), (2) sana + summa + kategoriya + izoh bo'yicha (har mavjud yozuv faqat bir qatorga mos keladi). Standart: o'tkazib yuborish, foydalanuvchi "baribir yuklash"ni tanlashi mumkin. Bir fayl ikki marta yuklansa ikkilanmaydi.

**Xavfsizlik.** Yuklashdan oldin joriy holatning zaxira fayli avtomatik yuklab beriladi; keyin hamma yozuv, yangi hisob va kategoriyalar **bitta tranzaksiyada** yoziladi (xato bo'lsa hech narsa o'zgarmaydi, `IMPORT_YOZISH`) va oddiy saqlash bilan bir xil maydonlar (`updated_at`, `deleted`) hamda sinxron navbatiga tushadi. Server sxemasi o'zgarmadi, sinxron mantig'iga (navbat, qulf, tortish) tegilmadi: faqat `Data.importYozish` navbat yozuvini oddiy saqlash formatida yozadi. **"Oxirgi yuklashni bekor qilish"** (Profil): yuklangan yozuvlar mantiqiy o'chiriladi, yaratilgan hisob/kategoriya — boshqa joyda ishlatilmasa; ID lar tarixdan chiqadi (`IMPORT_BEKOR`).

**Xato kodlari:** `IMPORT_PARSE` (buzilgan fayl), `IMPORT_EMPTY` (bo'sh), `IMPORT_FORMAT` (xlsx emas / .xls / CSV), `IMPORT_KATTA` (30 MB yoki 50 000 qatordan katta), `IMPORT_BRAUZER`, `IMPORT_YOZISH`, `IMPORT_BEKOR`; qator kodlari: `R_SANA`, `R_SUMMA`, `R_VALYUTA`, `R_KELAJAK`, `R_OTKAZMA`, `R_QARZ`, `R_HISOB`, `R_TAKROR`.

**Excel eksporti (yaxshilandi).** Xarajat summasi qizil, daromad yashil, o'tkazma va qarz oddiy; sarlavha qatori to'q fonda oq qalin matn; ustun kengligi mazmunga moslanadi; ko'p qatorli izoh o'raladi (qator balandligi bilan); sana va summa haqiqiy Excel turida; sarlavhalar o'zbekcha. Aylanish: eksport → toza baza → yuklash → eksport bir xil (testlangan).

### 18.3. Qarz qatorlarini yuklash (0.25.0)

**Muammo.** 0.24.0 da qarz qatorlari `R_QARZ` bilan o'tkazib yuborilardi. Qarz amallari hisob qoldig'iga ta'sir qiladi, shuning uchun ularsiz hisoblar boshqa ilovadagi qoldiqlardan farq qiladi. Endi qarzlar ham yuklanadi.

**Ilovada qarz qanday ishlaydi (mavjud mantiq, o'zgarmaydi).** Qarz = bitta yozuv: `{ yonalish: 'berdim' | 'oldim', shaxs, summa, hisob_id, sana, vaqt, muddat, izoh, tolovlar: [{ summa, hisob_id, sana, vaqt }] }`. "Berdim" (men berdim): qarz summasi hisobdan CHIQADI, qaytarilgan to'lovlar hisobga KIRADI. "Oldim" (men oldim): qarz summasi hisobga KIRADI, qaytarishlar hisobdan CHIQADI. To'lovlar yig'indisi qarz summasidan oshmaydi; to'lov vaqti qarz vaqtidan oldin bo'lmaydi; vaqt hozirdan keyin bo'lmaydi. Qolgan = summa − to'langan; hisob qoldig'i `Calc.hisobQoldigi` da yozuvlar va qarzlardan hisoblanadi (alohida saqlanmaydi). Qarz amallari hisobotga, byudjetga va diagrammalarga kirmaydi. Bir shaxsga bir nechta qarz yozuvi bo'lishi mumkin (ro'yxatda shaxs bo'yicha guruhlanadi).

**Talablar.**
1. `TransactionType = Loan` qatorlari o'tkazib yuborilmaydi; oldindan ko'rishda alohida "Qarzlar" bo'limida chiqadi. Qarz qatorlarida Category va TransferedTo "-" bo'lishi mumkin ("-" bo'sh deb o'qiladi).
2. Ilovaning o'z qarz mantiqi qayta ishlatiladi: qarz va to'lovlar `Calc.qarzniTekshir`, `Calc.tolovniTekshir`, `Calc.qarzniYangilash` va saqlashdagi `Calc.tolovlarniBirlashtir` orqali, qo'lda qo'shilgandek yaratiladi. Hisob qoldig'iga ta'sir ham aynan `Calc.hisobQoldigi` yo'li bilan.
3. Yo'nalish: standart — `Borrowing` = pul hisobga KIRDI (qarz olindi), `Lending` = pul hisobdan CHIQDI (qarz berildi yoki qaytarildi). Oldindan ko'rishda shu taxmin yoziladi va BITTA almashtirgich bilan teskarisiga o'zgartiriladi (foydalanuvchi tasdiqlaydi); qoldiqlarga ta'siri darhol yangilanadi.
4. **Hech narsa taxmin qilinmaydi, birlashtirilmaydi, juftlanmaydi.** Har qarz qatori boshqa ilovadagidek AYNAN ko'chadi: nom (`LoanName` matni o'zgarishsiz; faqat ortiqcha bo'shliqlar bitta bo'shliqqa keltiriladi, chunki ilovaning qarz shaxs maydoni shuni qiladi), sana-vaqt, summa, hisob, izoh, tur. O'xshash nomlar ("Tez karta" / "Tez kartada") birlashtirilmaydi, harf kattaligi ham farq qiladi; Lending ni Borrowing ga o'zimiz bog'lamaymiz. Ilovaning qarz modeli (qarz = asosiy summa + qaytarishlar) talab qilgan joydagina bog'lash bor va u FAQAT `LoanName` ning aynan o'zi bo'yicha, sana tartibida: shu nomning ochiq qarzi bo'lsa va amal teskari yo'nalishda bo'lsa — u qarzning qaytarishi (to'liq sig'adigan eng birinchi qarzga, sig'masa eng eskisidan boshlab bo'laklanadi); aks holda amal o'zi alohida qarz yozuvi bo'ladi. Qaytarish qarzdan oshsa, ortiqcha qismi teskari yo'nalishdagi yangi qarz bo'ladi (ogohlantirish bilan). Shu tariqa har amalning sanasi, summasi va hisobi saqlanadi, hisob qoldiqlari amallar yig'indisiga teng chiqadi.
5. Takror: `TransactionId` bo'yicha (qarz qatorlari uchun ham); ID bo'lmasa (yoki o'zimizning `Q-000001` tartib raqami bo'lsa) — yo'nalish, sana, summa, hisob va nom bo'yicha mavjud qarz amallari bilan solishtiriladi. Shu fayl ikki marta yuklansa qarz ikkilanmaydi. Oldin yuklangan oddiy qatorlarga tegilmaydi.
6. `AccountFrom` bizdagi hisobga moslanadi (oddiy qatorlardagi kabi: noma'lum bo'lsa bir marta so'raladi).
7. "Oxirgi yuklashni bekor qilish" qarz yozuvlarini ham to'liq qaytaradi (qarzlar mantiqiy o'chadi, hisob qoldiqlari avvalgi holatga qaytadi).
8. Oldindan ko'rishda: nechta qarz qatori va qarz yozuvi, nom bo'yicha ro'yxat (har nom: qator soni, kirdi/chiqdi yig'indisi), har qatorning sanasi, summasi va yo'nalishi (kirdi/chiqdi), har qarzning yakuniy qoldig'i va hisob qoldiqlariga ta'siri.
9. Excel eksporti qarz amallarini shu ustunlar bilan chiqaradi: "Tur" = Qarz / Qarz to'lovi (`TransactionType = Loan` ning o'zimizdagi ko'rinishi), "Qarz nomi" (`LoanName`), "Qarz turi" = Berilgan / Olingan (`LoanType`), "Hisob" (`AccountFrom`). Qaytarish muddati ham chiqadi ("Qaytarish muddati" ustuni, eksportning oxirgi ustuni; Excelda haqiqiy sana). Eksport → toza baza → yuklash → eksport qarzlar uchun ham bir xil chiqadi.

**Cheklovlar (ochiq aytiladi).** To'lov (qaytarish) izohi saqlanmaydi: ilovadagi to'lovda izoh maydoni yo'q (server sxemasi o'zgartirilmaydi). Qarz yozuvi modeli bitta asosiy summa va qaytarishlardan iborat, shuning uchun bir nom ostida qaytarishdan keyingi yangi Borrowing/Lending yangi qarz yozuvi bo'ladi. Fayl qisman yangilangan bo'lsa (oldin yuklangan qarzga yangi amallar qo'shilgan), yangi amallar alohida qarz yozuvi bo'ladi (ro'yxatda shaxs bo'yicha guruhlanib ko'rinadi).

### 18.4. Importdagi jiddiy xatolarni tuzatish va yaxshilash (0.26.0)

**Maqsad.** Boshqa ilovadan eksport qilingan Excel ni import qilgach, natija o'sha ilovadagi holat bilan bir xil bo'lishi kerak: bir xil hisoblar, yozuvlar, o'tkazmalar, qarzlar. Hech narsa o'zgartirilmaydi va taxmin qilinmaydi.

**Xato 1 — o'tkazma qatorlaridan soxta hisoblar.** Faylda `TransferedTo` (ba'zan `AccountFrom`, `Category`, `LoanName`) katagida nom summa va valyuta bilan birga yozilishi mumkin ("TBS salom 400 000,00 UZS", "Cash UZS 100 000,00 UZS"). Eski import shu butun matnni hisob nomi deb olib, har summa uchun yangi hisob yaratardi. Talablar:
 a) Oxiridagi "<summa> <valyuta kodi>" qismi (bo'sh joy yoki uzilmas bo'sh joy, vergul/nuqta kasr) ajratib tashlanadi. Faqat summadan keyin valyuta kodi (UZS, USD…) turgan bo'lsa tashlanadi: "Visa 1234" kabi oxirgi 4 raqam o'zgarmaydi. Ajratilgan summa o'tkazma summasiga mos kelmasa — qatorda ogohlantirish.
 b) Tozalangan nom mavjud hisobga (katta-kichik harf, bo'shliq, apostrof turlariga befarq) moslashadi, aks holda ko'rinishda "yangi hisob".
 c) Hisob nomi sifatida "-" yoki bo'sh qiymat hech qachon yangi hisob yaratmaydi: hisobsiz qator yuklanmaydi (`R_HISOB`), foydalanuvchi ko'rinishda hisob tanlasagina yuklanadi (avvalgi "birinchi hisobga" taxmini olib tashlandi).
 d) Ko'rinishda "yangi hisoblar: N ta". N fayldagi noyob (tozalangan) hisob nomlari sonidan ko'p bo'lsa yoki 15 dan oshsa — KATTA OGOHLANTIRISH va yuklash qo'shimcha tasdiq talab qiladi.
 e) O'tkazma `AccountFrom` dan chiqadi, `TransferedTo` ga kiradi; ikkalasi haqiqiy hisob bo'lishi shart; umumiy balansni o'zgartirmaydi.
 f) `Category` va `LoanName` ham shunday tozalanadi. `Comment` (izoh) O'ZGARTIRILMAYDI: izohdagi summa foydalanuvchining matni.
 Fayldan o'qilgan hamma matndan boshqaruv belgilari (NUL va boshqalar) va yarim surrogatlar olib tashlanadi: serverning matn maydoni ularni rad etadi.

**Xato 2 — sinxron "Xato (N ta o'zgarish kutmoqda)".** Import bitta tranzaksiyada yuzlab qator yaratadi; serverga yuborishda bitta rad etilgan qator butun paketni (va keyingi hamma urinishni) to'xtatib qo'yardi. Tuzatish (navbat, qulf, last-write-wins qoidalari o'zgarmagan): yuborish bo'laklab (≤ 150 qator) davom etadi; bo'lak ma'lumot xatosi (PG 22xxx/23xxx, HTTP 400/409/413/422) bilan rad etilsa, u teng ikkiga bo'linib qayta yuboriladi va xatoli qator(lar) ajratiladi: ular navbatdan chiqarilib "rad etilgan" ro'yxatiga kod, jadval, qator ID si va sabab bilan yoziladi; qolgan qatorlar yuboriladi. Tarmoq, kirish (401/403) va server (5xx) xatolari esa avvalgidek butun tsiklni to'xtatadi va navbat saqlanadi.

**Qo'shimcha 1 — xatoni telefonda ko'rish.** Bosh sahifadagi "Xato (N ta o'zgarish kutmoqda)" belgisi bosilganda oyna: xato KODI, qisqa sabab (o'zbekcha), kutayotgan o'zgarishlar soni, rad etilgan qatorlar (kod, jadval, ID), "Qayta urinish" va "Kodni nusxalash" tugmalari.

**Qo'shimcha 2 — hisob qoldiqlarini moslash (ixtiyoriy).** Excelda boshlang'ich qoldiq yo'q. Ko'rinishda har hisob uchun "Boshqa ilovadagi hozirgi qoldiq" kiritish mumkin. Kiritilsa: boshlang'ich = kiritilgan − (importdan kelgan jami o'zgarish: yozuvlar, o'tkazmalar va qarz amallari). Yangi hisobda shu qiymat boshlang'ich qoldiq bo'ladi; mavjud hisobning boshlang'ich qoldig'i faqat alohida tasdiq bilan (belgi) o'zgaradi, sukut bo'yicha o'zgarmaydi. "Hozir → keyin" kiritilgan qiymatga aynan teng chiqadi. Bo'sh qoldirilsa hech narsa o'zgarmaydi (hisob 0 dan hisoblanadi). Majburiy emas.

**Tozalash.**
 - "Oxirgi yuklashni bekor qilish" import yaratgan YANGI hisob va kategoriyalarni ham (boshqa yozuv bog'lanmagan bo'lsa) olib tashlaydi; o'zgartirilgan boshlang'ich qoldiqlar avvalgi holatga qaytadi. Yuklashlar steki saqlanadi: har yuklash o'zining bekor qilish yozuvi bilan, oxirgisidan boshlab ketma-ket qaytariladi (avval faqat oxirgi yuklashning hisoblari qaytardi, oldingi yuklashlardagilar qolib ketardi).
 - Hisoblar → "Soxta/bo'sh hisoblarni tozalash": nomi "… <summa> <valyuta>" bilan tugaydigan va yozuvi yo'q yoki faqat import yozuvlari bor hisoblar ro'yxati. Har biri uchun tasdiq bilan: yozuvi yo'q — o'chirish; yozuvi bor va tozalangan nomdagi haqiqiy hisob bor — yozuvlarni (o'tkazma qabul tomoni va qarz hisobi ham) shu hisobga ko'chirish va soxta hisobni o'chirish. Hech narsa avtomatik o'chirilmaydi; boshqa yozuvi bor hisobga tasdiqsiz tegilmaydi. Bu ko'chirish yuklashni bekor qilishning o'rniga toza qayta import qilishga muqobil; yo'l: avval "Oxirgi yuklashni bekor qilish" (takroran), keyin yangi versiya bilan qayta yuklash.

### 18.5. Daromad/xarajat aniqlash va sinxron bog'liqlik (PG_23503) xatolari (0.27.0)

**Xato A — barcha qator xarajat bo'lib qoldi (shrift rangi o'qilmadi).** Sabab (to'qima faylda takrorlandi): faylda shrift rangi `Amount` katagida, ilova esa faqat tanlangan summa ustunining (`EnteredAmount`) rangini o'qirdi; u rangsiz bo'lgani uchun hamma qator "kategoriya bo'yicha tanlov" (standart: xarajat) ga tushdi. Talablar:
 1. Rang avval tanlangan summa katagidan, rangsiz bo'lsa shu qatordagi boshqa summa ustunlaridan (`EnteredAmount`, `Amount`, `AccountChargedAmount`, "Summa") o'qiladi. Qizil (FFFF0000) — xarajat, yashil (FF008000) — daromad.
 2. Excel XML qismlari (workbook, rels, sharedStrings, styles, sheet) nom fazosi old qo'shimchasiga ("x:", "ss:", "main:" yoki yo'q) va BOM ga befarq o'qiladi (localName bo'yicha; rels ham, varaq yo'li ham, `r:id` ham).
 3. Himoya: 100 va undan ko'p oddiy qator bo'lib, na rang, na manfiy summa bilan hech biri aniqlanmasa (va foydalanuvchi kategoriya bo'yicha o'zi belgilamagan bo'lsa), ko'rinishda KATTA OGOHLANTIRISH: "Rang o'qilmadi, hamma qator xarajat deb olinmoqda. Kategoriya bo'yicha tekshiring." va "Yuklash" qo'shimcha tasdiq so'raydi.
 4. Ko'rinishda har doim: "xarajat: N ta, daromad: M ta, o'tkazma: K ta, qarz: L ta" va aniqlash usuli (rang / manfiy summa / "Tur" ustuni / kategoriya tanlovi).

**Xato B — sinxron "Server bog'liqlikni tasdiqlamadi" (PG_23503).** Yozuvning `hisob_id` yoki `kategoriya_id` (yoki `qabul_hisob_id`, qarz va uning to'lovi uchun `qarz_id`/`hisob_id`) serverda yo'q. Talablar:
 1. Yuborish tartibi har doim ota jadvallar oldin: hisoblar → kategoriyalar → yozuvlar → byudjetlar → qarzlar → qarz to'lovlari → sozlamalar; har jadval o'z bo'laklarida (≤ 150), rad etilgan bo'lak ikkiga bo'linganda ham tartib saqlanadi (bo'laklar bir jadval ichida).
 2. Bo'lak bog'liqlik xatosi bilan rad etilsa, u bo'linmaydi: qatorlarning ota qatorlari tekshiriladi; serverda YO'Q ota qator mahalliyda bor bo'lsa, avval o'sha yuboriladi (serverda bor qator ustiga yozilmaydi: boshqa qurilma o'zgartirgan nusxa yo'qolmasin), keyin farzandlar qayta yuboriladi.
 3. Ota qator mahalliyda ham yo'q bo'lsa, qator "rad etilgan" ro'yxatiga kod (PG_23503), jadval, ID, tavsif va qaysi ota qator yo'qligi bilan yoziladi va navbatdan chiqariladi, LEKIN doimiy xato bo'lmaydi: keyingi tsikllarda (5 marta) avtomatik qayta navbatga qo'yiladi; "Qayta urinish" cheklovsiz qayta yuboradi.
 4. Xato oynasi: har rad etilgan qator uchun yo'q ota qator ("Kategoriya: Ovqatlanish (id aaaaaaaa…) serverda topilmadi"), jami soni va 10 tadan ko'p bo'lsa "va yana N ta".
 5. Tozalash va bekor qilish ota qatorni faqat unga bog'langan tirik yozuv bo'lmaganda mantiqiy o'chiradi (yetim yozuv hosil bo'lmaydi); o'chirilgan ota qator serverda ham qator sifatida qoladi (`deleted = true`), shuning uchun bog'liqlik buzilmaydi.

## 19. Qarz amallari hisobotda — ixtiyoriy (0.28.0)

**Maqsad.** Ba'zi ilovalarda qarz amallari hisobot (Kategoriyalar diagrammasi, "Naqd pul oqimi") ga qo'shiladi: qarz olish — "Olingan qarz" nomli DAROMAD kategoriyasi, qarz berish/qaytarish — "Berilgan qarz" nomli XARAJAT kategoriyasi. Bizda esa qarz amallari hisobot, byudjet va diagrammalarga kirmaydi (TZ.md 6-qoida). Endi bu ixtiyoriy.

**Sozlama.** Menyu → Asosiy sozlamalar → "Qarzlarni hisobotga qo'shish". SUKUT: YOQIQ. Qiymat shu qurilmada saqlanadi (`localStorage`, kalit `moliya-qarz-hisobotda`). Akkauntga sinxronlanmaydi: serverdagi `sozlamalar` jadvalida bunday ustun yo'q, yangi ustun/jadval qo'shish esa taqiqlangan (server sxemasiga tegilmaydi); mavjud sozlama yozuvi serverdan tortilganda faqat serverdagi maydonlar bilan qayta quriladi, shuning uchun u yerga yozilgan qo'shimcha maydon yo'qolib ketardi. Yangi qurilmada sukut (yoqiq) amal qiladi.

**Qaysi amal qaysi tomonga tushadi** (oy — amal sanasiga qarab):
 - Hisobga PUL KIRDI = daromad tomoni, "Olingan qarz": olingan qarzning asosiy summasi; berilgan qarz qaytarib olinganda har bir qaytarish.
 - Hisobdan PUL CHIQDI = xarajat tomoni, "Berilgan qarz": berilgan qarzning asosiy summasi; olingan qarz qaytarilganda har bir qaytarish.
 - Mantiqiy o'chirilgan qarz va qaytarishlar hisobga olinmaydi.

**Qayerda ko'rinadi (yoqiq bo'lsa):** Asosiydagi "Kategoriyalar" (diagramma va ro'yxatda alohida qatorlar: daromad tomonida "Olingan qarz", xarajat tomonida "Berilgan qarz"), "Naqd pul oqimi" (Xarajat, Daromad, Sof balans), Hisobot ekrani (jami, oldingi davr bilan taqqoslash, doira va ustunli diagramma). "Olingan qarz" / "Berilgan qarz" qatori bosilsa Qarzlar bo'limi ochiladi (ular haqiqiy kategoriya emas, Tarix filtriga qo'yib bo'lmaydi).

**O'chiq bo'lsa:** hozirgi xatti-harakat saqlanadi (qarz hisobotga kirmaydi).

**Nimaga ta'sir QILMAYDI (qaror):** byudjet (qarz byudjet sarfiga kirmaydi: byudjet kategoriyalar bo'yicha oylik chegara, qarz esa kategoriyasiz), Tarix (qarz amallari avvalgidek alohida qatorlar; ~~kun va oy jami o'zgarmaydi~~ — bu qaror 27-band bilan ALMASHTIRILGAN: Tarix jamlariga qarz amallari endi qo'shiladi), hisob qoldig'i va umumiy balans (ular hamisha yozuvlar va qarzlardan hisoblanadi, sozlamaga bog'liq emas), Excel eksport, zaxira. Hisobotdagi "Olingan qarz"/"Berilgan qarz" faqat ko'rsatish uchun hisoblanadi (bazaga yozilmaydi, sinxronlanmaydi).

## 20. Soddalashtirish va yangi dizayn (0.29.0)

Maqsad: ortiqcha narsalarni olib tashlash. Yangi funksiya qo'shilmaydi. Sinxronlash yadrosi qoidalari (outbox, qulf, tombstone, ota-bola tartibi, partiyalash, oxirgi yozgan yutadi) va server sxemasi o'zgarmaydi.

### 20.1 Birinchi sinxronlash: tanlov yo'q
"Birlashtirish", "Faqat serverdagini olish", "Faqat shu qurilmadagini yuborish" tugmalari va tanlov ekrani olib tashlanadi. Google bilan kirgandan keyin, hech narsa so'ramasdan:
- Serverda shu foydalanuvchining ma'lumoti BOR bo'lsa: server yutadi. Qurilma serverdagidek bo'lib qoladi; shu qurilmadagi, serverga hali yuborilmagan ma'lumot tashlanadi (navbat ham tozalanadi).
- Serverda ma'lumot YO'Q bo'lsa: qurilmadagi ma'lumot serverga yuklanadi (hech narsa o'chirilmaydi).
- Ikkalasi ham bo'sh bo'lsa: oldingidek (shunchaki yoqiladi).
- Bu qoida faqat shu hisob uchun BIRINCHI sinxronda ishlaydi. Keyingi sinxronlashlar eski qoida bo'yicha (outbox, oxirgi yozgan yutadi).
- Eslatma: qurilma boshqa hisob bilan sinxronlangan bo'lsa ham qoida bir xil (serverda bor bo'lsa server yutadi, yo'q bo'lsa yuklanadi).
- Xatolik bo'lsa mahalliy ma'lumot o'zgarmaydi (almashtirish bitta tranzaksiyada) va oddiy "Qayta urinish" ishlaydi.

### 20.2 Bosh ekranda sinxron banneri yo'q
"Xato (N ta o'zgarish kutilmoqda)" va shunga o'xshash kulrang/qizil banner bosh ekrandan butunlay olib tashlanadi. Sinxronlash holati oynasi (kod, sabab, "Qayta urinish", "Kodni nusxalash") Menyu → Profil va sinxronlash ichida qoladi. PG_42501 xatosi Sozlamalar qatori uchun jimgina e'tiborsiz qoldiriladi: foydalanuvchiga ko'rinmaydi, kutilayotganlar sonida hisoblanmaydi.

### 20.3 Zahiralash (JSON zaxira) olib tashlanadi
JSON zaxira olish va tiklash, bosh ekrandagi zaxira kartasi va eslatmasi, "ilg'or rejim", import/sinxron/hisobni o'chirishdan oldingi avtomatik zaxira fayli, Sozlamalardagi zaxira matnlari olib tashlanadi. Excelga yuklab olish va Excel dan yuklash QOLADI. Serverdagi `oxirgi_zaxira_sanasi` ustuni sxemada qoladi (sxema o'zgarmaydi), lekin ilova uni ishlatmaydi.

### 20.4 Qarzlar har doim hisobotda
v0.28.0 dagi "Qarzlarni hisobotga qo'shish" tugmasi olib tashlanadi. Qarz amallari doim hisobotda: "Olingan qarz" — daromad tomonida, "Berilgan qarz" — xarajat tomonida (Kategoriyalar va Naqd pul oqimi). Byudjet va hisob qoldig'iga ta'siri o'zgarmaydi. Eski sozlama kaliti (`moliya-qarz-hisobotda`) e'tiborsiz qoldiriladi. (Tarixga ta'siri 27-band bilan o'zgargan: Tarix jamlariga qarz amallari qo'shiladi, qatorlar soni o'zgarmaydi.)

### 20.5 Saqlagandan keyin Tarixga o'tish
Xarajat, daromad yoki o'tkazma yozuvi TO'LIQ saqlangach forma yopiladi, ilova avtomatik "Tarix" bo'limiga o'tadi va yangi yozuvning oyi ko'rinadi (yangi yozuv ro'yxatda ko'rinadi). Forma qayta ochilmaydi.

## 21. Yangi dizayn (0.30.0)

Faqat ko'rinish va joylashuv o'zgaradi. Ma'lumot mantig'i, sinxronlash va hisob-kitoblar o'zgarmaydi. Hamma ekran yorug' va qora (tungi) rejimda; ranglar CSS o'zgaruvchilarida (`style.css`, "0.30.0" bo'limi).

### 21.1 Umumiy
- Kartalar yumaloq (burchak 18 px), nozik chegara, ichida yetarli bo'sh joy.
- Kategoriya belgisi: 40 px yumaloq-kvadrat katak, ikonning o'zi ≈23 px, katak foni ikon rangining ≈15% tusi (qisqa chip va ro'yxatlarda 28 px).
- Ekran tepasidagi sarlavha qatori (Asosiy: yumaloq menyu tugmasi va ekran nomi) `position: sticky; top: 0`: sahifa aylanganda joyida turadi, orqa foni to'liq qoplangan, pastida nozik chiziq.
- Pastki navigatsiya (Asosiy / Tarix / "+" / Qarzlar / Ko'proq): chetdan ichkarida suzuvchi, ≈22 px burchakli panel; tanlangan bo'lim engil rangli yumaloq fonda. iPhone pastki xavfsiz zonasi (safe-area) hisobga olinadi.
- Raqamlar kartadan chiqmaydi: bitta qator, tekis (tabular) raqamlar; katak ichiga sig'masa shrift 1 pikseldan kichrayadi (eng kichigi 11 px), shunda ham sig'masa qisqa ko'rinishga o'tadi ("10,8 mln"). Gorizontal siljish yo'q (`js/sigdir.js`).

### 21.2 Naqd pul oqimi ("C varianti")
Karta engil ko'k-kulrang fonda (yorug' `#E8EEF7`, qora `#1B2130`). Tepada "Naqd pul oqimi" va oy nomi (pill, hamon oy tanlagichi). Ikki kichik katak yonma-yon: Xarajat (yorug' `#B3412F`, qora `#FF8A78`, "−8 400 000") va Daromad (yorug' `#2F7A3F`, qora `#5FD38A`, "+10 850 000"); katak foni yorug' oq, qora `#262E40`. Eng pastida to'liq kenglikdagi tasma: "Sof balans" va yirik raqam (yorug' `#2F4A72`, qora `#3A64B5`, matn oq).

### 21.3 Donut diagramma (Kategoriyalar)
- Yarqin ranglar: binafsha `#7C5CFF`, ko'k `#1E9BFF`, yashil `#19C37D`, sariq `#FFB020`, pushti `#FF5C8A` va yana `#14C8C8`, `#FF7A3D`, `#B25CFF`; har bo'lak boshqa rang; "Boshqalar" kulrang.
- Tilimlar orasida ≈7 px ochiq joy, uchlari tekis (`stroke-linecap: butt`), halqa qalinligi 22 (viewBox 180, radius 64). Markazda "Xarajat" (yoki "Daromad") va qisqa jami summa ("8,4 mln").
- ~~Eng katta 5 ta kategoriya alohida; qolgani va jami summaning 3% idan kichiklari bitta "Boshqalar" bo'lagiga yig'iladi~~ — BEKOR QILINGAN, 43-band bilan almashtirilgan: hamma kategoriya bitta halqada, "Boshqalar" yo'q.
- Ro'yxat: har kategoriya uchun ikon katagi, nomi, foizi va summasi. (~~"Boshqalar" qatori va uni bosish mantig'i~~ — 43-band bilan olib tashlangan.)

### 21.4 Tarix
Tepada engil rangli karta: "Oy balansi" va oy nomi (pill), ostida katta raqam (oy sof balansi), undan keyin Xarajat va Daromad ikki katakda YONMA-YON. Ostida sana sarlavhasi ("9-oktabr") va har kun uchun yumaloq kartada yozuvlar. Har yozuvda faqat kategoriya belgisi (40 px); hisob belgisi yo'q, hisob nomi kategoriya nomi ostida kichik oddiy matn. Summa o'ngda: xarajat qizil, daromad yashil.

### 21.5 Qarzlar
Tepada ikkita katta tugma-karta yonma-yon: "Berilgan qarzlar" va "Olingan qarzlar", har birida jami summa; tanlangani rangli fon va rangli chegara bilan. Boshlang'ich holat — Berilgan. Pastda tanlangan tur ro'yxati: odam belgisi, ism, "Muddat: …", o'ngda qolgan summa. Qatorni bosish qarz tafsilotini ochadi (avvalgidek).

## 22. Kategoriya ikonlari, ranglari va Tarix ko'rinishi (0.31.0)

Sinxronlash yadrosi qoidalari (tombstone, ota-bola tartibi, partiyalash) o'zgarmaydi. Ma'lumot mantig'i va hisob-kitoblar o'zgarmaydi.

### 22.1 Ikon to'plami
Tabler Icons (MIT litsenziya, outline uslub) dan faqat kerakli SVG lar bitta lokal faylga (`js/ikonlar.js`) joylashtiriladi; internet va CDN kerak emas. Fayl `sw.js` keshiga qo'shiladi, litsenziya eslatmasi README da. Tabler da bo'lmagan nomlar yaqin ma'noli ikon bilan almashtirildi: `taxi` → `car-suv`, `tooth` → `dental`, `piggy-bank` → `moneybag`. Eski belgilar (`js/belgilar.js`) hisoblar uchun va eski kategoriyalarni ko'rsatish uchun qoladi.

### 22.2 Kategoriyada ikon va rang
- Har kategoriyada ikon kaliti (`belgi`) va rang (`rang`, hex) saqlanadi. Bu maydonlar lokal bazada ham, serverdagi `kategoriyalar` jadvalida ham ALLAQACHON bor va sinxronlanadi, shuning uchun yangi ustun va yangi SQL migratsiya KERAK EMAS; faqat `belgi` qiymatlari yangi (Tabler) kalitlar bo'ladi.
- Kategoriya qo'shish/tahrirlash oynasida "Ikonni tanlash": guruhlangan to'plam (Oziq-ovqat, Transport, Uy va kommunal, Sog'liq va go'zallik, Ta'lim va oila, Xarid va ko'ngilochar, Sovg'a va ehson, Daromad, Moliya va qarz, Boshqa), 4 ustun, ostida qisqa o'zbekcha nom. "Rangni tanlash": 16 ta tayyor yarqin rang (`#7C5CFF #1E8FFF #00B4D8 #14B870 #2EA84F #6FBF2E #E6B800 #F5A300 #FF7A2F #E5483D #F0407A #C2409B #9B4DDB #2F5DDB #26A69A #7B8498`) va "Boshqa rang" (rang tanlagich).
- Ikon ko'rinishi: 40 px yumaloq-kvadrat katak (burchak ≈13 px), TO'LIQ tanlangan rangda, ichida ≈23 px ikon. Ikon rangi avtomatik: rang och bo'lsa (nisbiy yorqinlik > 0,55; ko'z qabul qiladigan yorug'lik 0,299 R + 0,587 G + 0,114 B, shuning uchun sariq va to'q sariq "och" hisoblanadi) to'q `#1F2A3A`, aks holda oq. O'tkazma yozuvlari: `arrows-exchange`, kulrang `#7B8498`.
- Shu ikon va rang hamma joyda: Tarix, Kategoriyalar ro'yxati, byudjet, yozuv qo'shish oynasi, donut (har bo'lak kategoriyaning o'z rangida; "Boshqalar" `#7B8498`).

### 22.3 Bir martalik boshlang'ich ikon va rang
Yangi ikon tanlanmagan (eski kalitli) kategoriyalarga qurilmada BIR MARTA, nomga qarab (kichik harf, apostrof turlariga e'tiborsiz) beriladi; foydalanuvchi keyin o'zgartirsa, qayta ustiga yozilmaydi (qurilmadagi "bajarildi" belgisi va yangi kalitli kategoriyaga tegilmaydi). Qoidalar (birinchi mos kelgani): taksi → `car-suv` #F5A300; ovqat → `tools-kitchen-2` #14B870; do'kon/dokon/market → `building-store` #2EA84F; ro'zg'or/bozor → `shopping-cart` #1E8FFF; jamoat/avtobus → `bus` #00B4D8; benzin/yoqilg'i → `gas-station` #E5483D; ijara → `key` #6A4CE0; kommunal → `bulb` #E6B800; internet → `wifi` #3F6FE0; telefon/aloqa → `device-mobile` #3F6FE0; apteka/dori → `pill` #E0356B; shifokor/klinika → `stethoscope` #E0356B; kontrakt/o'qish/kurs → `school` #E08A00; kredit → `credit-card` #2F5DDB; komissiya → `percentage` #5C6BC0; keshbek/cashback → `arrow-back-up` #1C9AE0; ish haqi/oylik → `wallet` #12B76A; avans → `cash` #6FBF2E; go'sht → `meat` #E5483D; sunniy intellekt/ai → `robot` #00A3A3; trading → `chart-line` #0FA36B; kiyim → `shirt` #F0407A; sovg'a → `gift` #FF7A2F; ta'til/dam → `beach` #00B4D8; "boshqa" → `dots` #7B8498; "nomalum"/"noma'lum" → `help-circle` #8D6E63. Boshqa nomlar: `tag` ikoni va nomdan olingan barqaror (hash) yarqin rang (16 ta tayyor rangdan).

### 22.4 Tarix ko'rinishi
- Tepa qism STICKY (`position: sticky; top: 0`, orqa foni to'liq qoplangan, pastida nozik chiziq): menyu tugmasi, "Tarix" sarlavhasi, qidiruv va filtr tugmalari va ostida oylar qatori (siljitish chizig'i yashirin, tanlangan oy o'zi ko'rinadigan joyga suriladi). "Oy balansi" kartasi sticky emas. Asosiy, Qarzlar va Ko'proq sarlavhasi ham sticky (menyu tugmasi va ekran nomi).
- Kun sarlavhasi: chapda sana ("30-sentabr", qalin, bir qator), ostida kichik kulrang "Chorshanba · 5 ta yozuv" (bugun: "Bugun · Juma · 3 ta yozuv", kecha: "Kecha · …"; hafta kuni mahalliy sana bo'yicha). O'ngda ikki yumaloq belgi: qizil "−2 750 000" (xarajat), yashil "+6 114 594" (daromad), "so'm" yo'q, bo'lmagani ko'rsatilmaydi. Joy yetmasa ikkalasi birga "mln" ko'rinishiga o'tadi ("−2,75 mln", "+6,11 mln", "−12,3 mln", 100 mln va ko'pi butun "+100 mln"; 1 mln dan kichik bo'lsa "ming"); belgilar ikkiga bo'linmaydi va chapdagi sanani siqmaydi.
- Yozuvlar kun sarlavhasi ostida bitta yumaloq kartada (18 px), qatorlar nozik chiziq bilan. Qatorda: ikon katagi, nom (14 px), ostida bir qatorda "20:23 · Hisob nomi" (ellipsis), ostida izoh (bir qator, kulrang, ellipsis), o'ngda summa "−60 000 so'm" (siqilmaydi; xarajat qizil, daromad yashil, o'tkazma oddiy rangda). O'tkazmada hisob yo'li "Birinchi → Ikkinchi".
- Izoh bir qatordan uzun bo'lsa qisqartiriladi ("…"); izoh qismi bosilsa to'liq ochiladi, yana bossa yig'iladi; butun qatorni bosish yozuvni tahrirlashga olib boradi (avvalgidek). Izoh qisqa bo'lsa hech narsa o'zgarmaydi.

### 22.5 Pastki menyu
Qarzlar — `users` (ikki odam), Asosiy — `home`, Tarix — `history`, Ko'proq — `dots`. Markazdagi "+" tugmasi o'zgarmaydi.

## 23. AI yordamchi: server qismi (1-PR, jami 3 tadan)

Bu band 3-bandda "alohida TZ" deb qoldirilgan sun'iy intellektning birinchi qismi. Bu PR da ilova ko'rinishiga va ilova fayllariga (`index.html`, `js/`, `style.css`, `sw.js`) TEGILMAYDI; chat ekrani va tugma keyingi PR larda. Qilinmaydi: chat ekrani, ilovadagi hisoblash, pullik obuna, ovoz, chek rasmi.

### 23.1. G'oya (o'zgarmas qoida)
**AI hech qachon raqam hisoblamaydi va to'qimaydi.** 1) Savol -> AI tuzilgan so'rov (JSON) qaytaradi (rejim `reja`). 2) Ilova shu so'rovni telefonda o'z ma'lumotidan hisoblaydi (keyingi PR). 3) Hisoblangan natija -> AI uni 1–2 gapli o'zbekcha matnga aylantiradi (rejim `javob`).

### 23.2. Fayllar va joylash
`supabase/functions/yordamchi/index.ts` (Supabase Edge Function): BITTA fayl, boshqa mahalliy fayldan import yo'q, tashqi paket yo'q; Supabase Dashboard muharririga nusxalab joylanadi (CLI ishlatilmaydi). Qadamlar: `supabase/README.md` 5-bo'lim. Sinov: `supabase/functions/yordamchi/test.mjs` (29 tekshiruv, AI taqlid qilinadi). Limit: `supabase/007_ai_limit.sql` (+ `008_ai_limit_testi.sql`, 11 tekshiruv).

### 23.3. So'rov tanasi (POST, JSON) va javoblar
- `reja`: `{ rejim, savol, bugun: "YYYY-MM-DD", kategoriyalar: [nom…], hisoblar: [nom…] }` (har ro'yxat ≤ 100 ta, nom ≤ 60 belgi). Javob: `{ ok: true, sorov }`.
- `javob`: `{ rejim, savol, sorov, natija }`, `natija` — obyekt (faqat raqamlar, kategoriya/hisob nomlari, mantiqiy qiymat; chuqurlik ≤ 4, ≤ 4000 belgi). Javob: `{ ok: true, matn }` (≤ 400 belgi).
- Xato: `{ xato: { kod, sabab } }`, `sabab` o'zbekcha.

**Tuzilgan so'rov (sxema, qat'iy):** `{ amal, davr: {dan, gacha}, davr2: {dan, gacha} | null, tur: "xarajat" | "daromad" | null, kategoriya: nom | null, hisob: nom | null, matn: izohdan qidiriladigan so'z | null }`. Hamma 7 kalit bo'lishi shart, ortiqcha kalit rad etiladi. `amal`: `yigindi`, `kategoriyalar`, `qidiruv`, `taqqoslash`, `qarzlar`, `hisoblar`, `oylik_hisobot`, `tushunarsiz`. Qoidalar: sanalar haqiqiy (`YYYY-MM-DD`, `dan` ≤ `gacha`); `tushunarsiz` dan boshqa amalda `davr` shart; `davr2` faqat `taqqoslash` da (va unda shart); `qidiruv` da `matn` shart (≤ 40 belgi); `kategoriya` va `hisob` `reja` rejimida yuborilgan ro'yxatdagi nom bo'lishi shart (katta-kichik harf, bo'shliq, apostrof turlariga e'tiborsiz; ro'yxatdagi aniq yozuv qaytariladi). AI javobi sxemaga mos kelmasa (JSON emas, noma'lum amal, ro'yxatda yo'q nom va h.k.) `reja` rejimida xato emas, `amal = "tushunarsiz"` (qolgan maydonlar `null`) qaytadi.

### 23.4. Raqam tekshiruvi (`javob`)
AI matnidagi har raqam kirishda bo'lishi shart. Ruxsat etilgan raqamlar: `natija` dagi barcha sonlar (nomlardagi raqamlar ham) va `sorov.davr/davr2` sanalarining yil, oy, kun qismlari. Savoldagi raqamlar ham ruxsat etiladi (25.1-band bilan o'zgargan). "1 200 000", "1200000", "1,25 mln" (faqat ko'rsatilgan aniqlik doirasida yaxlitlash) mos hisoblanadi. Birorta raqam topilmasa, matn QAYTARILMAYDI: `AI_RAQAM` (502). AI ga raqamlarni so'z bilan yozmaslik buyuriladi (so'z bilan yozilgan raqamni tekshirib bo'lmaydi: cheklov).

### 23.5. Ruxsat va cheklovlar
- **Kirish:** `Authorization: Bearer <JWT>` bo'lmasa yoki yaroqsiz bo'lsa 401 `AI_RUXSAT`. JWT Supabase Auth (`/auth/v1/user`) orqali tekshiriladi.
- **Ruxsat ro'yxati:** kirgan foydalanuvchi emaili maxfiy o'zgaruvchi `AI_RUXSAT_EMAIL` (vergul bilan) da bo'lishi shart, aks holda 403 `AI_RUXSAT`. O'zgaruvchi yo'q yoki bo'sh bo'lsa hech kimga ruxsat yo'q. Email repoga yozilmaydi (sinov fayli ham tekshiradi).
- **Savol uzunligi:** ≤ 300 belgi, aks holda 413 `AI_UZUN`. AI javob tokenlari cheklangan (reja 300, javob 250).
- **Kunlik limit:** bir foydalanuvchiga kuniga 100 ta so'rov (kun — Asia/Tashkent). Har to'g'ri shakldagi so'rov (reja ham, javob ham alohida) sanaladi, ya'ni bitta savol 2 ta so'rov = kuniga ~50 ta savol. Hisoblash `public.ai_limit_oshir()` funksiyasi orqali (007): yangi jadval `ai_limit(user_id, kun, soni)`, RLS yoqilgan va FORCE, hech qanday siyosat yo'q (ilovadan jadvalga tegib bo'lmaydi), funksiya `SECURITY DEFINER`, faqat `auth.uid()`, EXECUTE faqat `authenticated`; hisob o'chirilsa qatorlar cascade bilan ketadi; 7 kundan eski qatorlar o'zi tozalanadi. 101-chi so'rov 429 `AI_LIMIT`. Jadval yo'q bo'lsa (007 ishga tushirilmagan) so'rov rad etiladi (503 `AI_LIMIT`), chunki cheklovsiz ishlash xavfli. Mavjud jadvallarga tegilmadi.
- **CORS:** faqat `https://jahon-gir.github.io` va `http://localhost:8000`; boshqa manzilga `Access-Control-Allow-Origin` berilmaydi.

### 23.6. Xato kodlari
| Kod | HTTP | Ma'nosi |
|---|---|---|
| `AI_RUXSAT` | 401 / 403 | Kirmagan yoki ruxsat etilmagan |
| `AI_KIRISH` | 400 / 405 | So'rov shakli noto'g'ri |
| `AI_UZUN` | 413 | Savol 300 belgidan uzun |
| `AI_LIMIT` | 429 / 503 | Kunlik limit tugadi / limitni tekshirib bo'lmadi |
| `AI_PROVAYDER` | 502 | Provayder sozlanmagan, kalit yo'q, xato yoki bo'sh javob |
| `AI_SXEMA` | 502 | `javob` rejimida AI matni talabga mos emas (juda uzun) |
| `AI_RAQAM` | 502 | AI matnidagi raqam natijada yo'q |
| `NETWORK` | 503 | Tarmoq xatosi (provayder yoki Supabase Auth) |

### 23.7. Provayder va maxfiy o'zgaruvchilar
Provayder sozlama bilan almashadi: `AI_PROVAYDER` (`openai` yoki `claude`), `AI_MODEL`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`. Hammasi FAQAT Supabase Secrets da; kodga, repoga, testga yozilmaydi. `AI_MODEL` ataylab sukut qiymatsiz: model nomi o'zgarib turadi, noto'g'ri nom o'rniga aniq xato (`AI_PROVAYDER`) berilgani yaxshi. So'rov vaqti chegarasi 20 soniya.

### 23.8. AI ga nima YUBORILMAYDI (maxfiylik)
AI ga yozuvlar ro'yxati, izohlar va qarzdagi shaxs ismlari yuborilmaydi. Yuboriladi: savol, bugungi sana, kategoriya/hisob nomlari, ilova hisoblagan jamlar. `javob` rejimida `natija` da `izoh`, `shaxs`, `ism`, `yozuvlar`, `qarzdor`, `tolovlar`, `matn`, `savol` kabi kalitlar bo'lsa so'rov rad etiladi (400 `AI_KIRISH`), AI chaqirilmaydi. Funksiya savol va natijani logga yozmaydi (kodda `console.*` yo'q; sinov tekshiradi) va bazaga ham saqlamaydi (faqat kunlik son).

### 23.9. Ochiq qolgan va qabul qilingan taxminlar
- Haqiqiy Supabase'da va haqiqiy AI provayderi bilan sinalmagan (kalit yo'q); foydalanuvchi `supabase/README.md` 5.4 bo'yicha tekshiradi.
- Ilovada chat ekrani, tugma va hisoblash keyingi PR larda; `natija` ning aniq shakli (qaysi amal qanday kalitlar qaytaradi) o'sha PR da belgilanadi.
- Versiya raqami (`index.html`) bu PR da oshirilmadi: ilova fayllariga tegilmadi.

## 24. AI yordamchi: tugma, chat ekrani va hisoblash (2-PR, jami 3 tadan, 0.32.0)

Server funksiyasiga (23-band), server sxemasiga va sinxronlash mantig'iga TEGILMAGAN. Javob bu bosqichda ODDIY MATNDA; kartochkali javoblar, ovoz, chek rasmi, pullik obuna va suhbatni saqlash qilinmaydi.

### 24.1. Fayllar
`js/yordamchi-sof.js` (sof: hisoblash, natija tekshiruvi, xato matnlari, tayyor savollar; `YordamchiSof`), `js/yordamchi.js` (server bilan aloqa, suzuvchi tugma, chat ekrani; `Yordamchi`). `index.html` va `sw.js` `royxat()` ga qo'shildi; `ui.js` da faqat ikki joy: `Yordamchi.boshlash(...)` va `chizish()` oxirida `Yordamchi.yangila()`. Stillar `style.css` oxirida ("0.32.0").

### 24.2. Suzuvchi tugma ("Ko'zlar")
- Faqat Asosiy sahifada (ichki ekran ochiq bo'lmaganda), pastki menyu ustida, o'ngdan 16 px, menyudan 16 px yuqorida. 58x58, to'liq dumaloq, foni `#1F2A3A`, atrofida 3 px oq hoshiya va yumshoq soya. Tungi rejimda foni `#3A64B5`, hoshiya sahifa foni rangida.
- Ichida faqat ikki ko'z (o'zim chizgan SVG): ikkita oq tik oval, to'q qorachiq, qorachiqlar biroz o'ngga-pastga qaragan. Har 6 soniyada bir marta pirpiraydi; bosilganda qorachiqlar markazga keladi. `prefers-reduced-motion` yoqiq bo'lsa pirpirash va siljish animatsiyasi yo'q. `aria-label="Yordamchi"`.
- Faqat Google bilan kirgan foydalanuvchiga ko'rinadi (chiqsa yashirinadi). PIN qulfida yashirin.
- **Yopiq belgisi:** server 403 (`AI_RUXSAT`) qaytarsa: "Yordamchi hozircha siz uchun yopiq" xabari, chat yopiladi va tugma shu qurilmada yashiriladi. Belgi `localStorage` da (`moliya-yordamchi-yopiq`), qiymati — foydalanuvchi id si (email saqlanmaydi, kodga yozilmaydi). Boshqa akkaunt bilan kirilsa shu akkaunt uchun yopiq emas. Chiqib (sessiya tugab) qayta kirilsa belgi o'chadi. (Haqiqiy server ruxsati o'zgarmaydi: bu faqat ko'rinish.)

### 24.3. Chat ekrani
To'liq ekran (pastki menyu yopiladi), sarlavha: "Orqaga" (44 px yumaloq), "Yordamchi", o'ngda "Suhbatni tozalash" (44 px). Savol: o'ngda, fon `#E8EEF7`, matn `#2F4A72`, 14 px qalin, burchak 16 px. Javob: to'liq kenglikdagi karta (oq fon, nozik chegara, burchak 18 px, ichki bo'shliq 16 px, 15 px oddiy matn). Bo'sh suhbatda "Faqat sizning yozuvlaringizdan javob beradi" va 5 ta tayyor savol ("Shu oy xarajatim", "Shu oy eng ko'p nimaga sarfladim?", "Menga kim qarzdor?", "Hisoblarimda qancha bor?", "<Joriy oy> hisoboti"). Pastda matn maydoni (300 belgi) va 48 px dumaloq "Yuborish". Kutishda javob o'rnida uch nuqta, yuborish o'chiq. Tungi rejim: fon `#12161F`, karta `#1B2130`, chegara `#2A3245`, matn `#E8ECF3`, kulrang `#9AA6BA`, savol foni `#262E40`, savol matni `#A9C2F0`. **Suhbat faqat xotirada** (o'zgaruvchi): bazaga, serverga, zaxiraga va `localStorage` ga yozilmaydi; ilova yopilsa yoki "Tozalash" bosilsa o'chadi (chatdan chiqib qaytsa, ilova ochiq turguncha saqlanadi). Qo'shimcha: Escape yopadi; iPhone klaviaturasi ochilganda ekran ko'rinadigan oynaga moslanadi. **[33-band bilan almashtirilgan: suhbatlar endi shu qurilmada saqlanadi, "Suhbatni tozalash" tugmasi "Yangi chat" va suhbatni o'chirish bilan almashtirilgan, sarlavha va bo'sh chat yangi maketga o'tgan.]**

### 24.4. Oqim
Savol -> `rejim: "reja"` (savol, bugungi sana, kategoriya va hisob nomlari) -> tuzilgan so'rov -> ilova telefonda hisoblaydi -> `rejim: "javob"` (savol, so'rov, natija) -> matn. `amal = "tushunarsiz"` bo'lsa serverga ikkinchi so'rov yuborilmaydi: "Savolni tushunmadim. Masalan: «Shu oy taksiga qancha ketdi?»". Internet yo'q bo'lsa so'rov umuman ketmaydi. 401 bo'lsa token bir marta yangilanib qayta yuboriladi.
**Serverga faqat** raqamlar, sanalar, kategoriya va hisob nomlari ketadi. Yozuvlar ro'yxati, izoh matni va qarzdagi shaxs ismlari yuborilmaydi: natijada bunday kalit yo'q va ilova yuborishdan oldin natijani server qoidalari bilan (taqiqlangan kalitlar, kalit nomi, uzunlik, chuqurlik) o'zi tekshiradi. Kategoriya nomlari ro'yxatiga hisobotdagi "Olingan qarz" va "Berilgan qarz" ham qo'shiladi (Asosiy sahifadagi hisobotda bor). Nomlar ≤ 60 belgi, ≤ 100 ta.

### 24.5. Natija shakllari (har amal)
Hisob-kitoblar mavjud `Calc` funksiyalari bilan (`hisobot`, `yozuvlarniSuz`, `hisobQoldigi`, `umumiyBalans`, `qarzlarJami`, `taqqoslash`); yozuvlar: o'chirilmaganlar + qarz amallari (20.4: "Olingan qarz" daromad, "Berilgan qarz" xarajat, Asosiy sahifadagi hisobot bilan bir xil); o'tkazma hisobotga kirmaydi, qarz qoldig'i `qarzQolgan` dan. `tur` bo'sh bo'lsa: kategoriyaning turi, u ham bo'lmasa `xarajat`. Barcha sonlar butun va MANFIY EMAS (server raqam tekshiruvi minusni tanimaydi): yo'nalish alohida so'z bilan. Qidiruv izohdan (qarz amallari qidirilmaydi, chunki ularning "izohi" shaxs ismi).
- `yigindi`: `{ tur, jami, yozuvlar_soni, kategoriya?, hisob? }`.
- `kategoriyalar`: `{ tur, jami, eng_katta: [{ nom, summa }] (ko'pi bilan 5 ta), hisob? }`.
- `qidiruv`: `{ tur, topilgan_soni, jami, kategoriya?, hisob? }`.
- `taqqoslash`: `{ tur, davr1_jami, davr2_jami, farq (≥ 0), yonalish: "oshgan" | "kamaygan" | "teng", foiz? (≥ 0; davr2 jami 0 bo'lsa yo'q), kategoriya?, hisob? }`.
- `qarzlar`: `{ berilgan_jami, olingan_jami, kishi_soni, eng_yaqin_muddat: { sana, summa, otgan } | null }` (ochiq qarzlar; kishi — ism bo'yicha noyob; eng yaqin muddat — eng erta muddat, o'tib ketgan bo'lsa ham, `otgan: true`; summa — shu sanadagi qarzlar qoldig'i).
- `hisoblar`: `{ jami_balans, jami_manfiy?, hisoblar: [{ nom, qoldiq, manfiy? }] }` (arxivlanmaganlar, ≤ 30 ta; `hisob` berilsa faqat shu).
- `oylik_hisobot`: `{ xarajat, daromad, sof_balans, sof_yonalish: "ortiqcha" | "kamomad" | "nol", eng_katta_kategoriya: { nom, summa } | null, hisob? }`.

### 24.6. Xatolar
Har xato: oddiy o'zbekcha gap + "(kod: ...)", javob kartasi o'rnida (qizil chegara), "Qayta urinish" tugmasi bilan (savol takrorlanmaydi): `NETWORK_OFFLINE` (internet yo'q), `NETWORK`, `AI_LIMIT` (bugungi limit tugadi), `AI_PROVAYDER`, `AI_RAQAM` / `AI_SXEMA` (qayta urinib ko'ring), `AUTH_EXPIRED` / 401 (kirish muddati tugagan: chiqib qayta kiring), `HTTP_<holat>`, `JS_<nom>`. `AI_UZUN` da qayta urinish tugmasi yo'q.

### 24.7. Qabul qilingan taxminlar va cheklovlar
- `tur` ko'rsatilmasa `xarajat` deb olinadi (yuqorida). Savolda "daromad" aytilsa AI `tur: "daromad"` beradi deb kutiladi.
- Qarz amallari hisobotga kiradi (20.4), shuning uchun "xarajatim" jamiga "Berilgan qarz" ham kiradi: Asosiy sahifadagi raqam bilan bir xil bo'lishi uchun.
- Server `reja` va `javob` ni alohida so'rov deb sanaydi (23.5): bir savol = 2 ta so'rov.
- Server natijadagi raqamlarni tekshiradi, shuning uchun yo'nalish ("oshgan", "kamaygan", "manfiy") so'z bilan beriladi.
- Tungi rejimda "Yuborish" tugmasi `#3A64B5` (yorug' rejimda `#2F4A72`): `#2F4A72` qora fonda yomon ko'rinadi.
- Android "orqaga" tugmasi chatni yopmaydi (brauzer tarixiga yozilmaydi); ekrandagi "Orqaga" va Escape yopadi.

## 25. AI yordamchi: kartochkali javoblar va tuzatishlar (3-PR, oxirgisi, 0.33.0)

Sinxronlash mantig'iga va server sxemasiga tegilmagan. Server funksiyasida (`index.ts`) faqat 25.1 ning o'zgarishi va bitta prompt qatori; funksiyani Dashboard'ga qayta joylash kerak.

### 25.1. AI_RAQAM juda qattiq edi
"Sentabrning 2-haftasida eng ko'p xarajat nimaga bo'lgan?" savolida AI "2-haftasida" degani uchun javob rad etilgan. Endi ruxsat etilgan raqamlar: natija, so'rov sanalari (yil, oy, kun) va foydalanuvchining SAVOLIDAGI raqamlar. Boshqa tekshiruvlar o'zgarmagan (natijada yo'q raqam, masalan "3-haftasida" savolda bo'lmasa, yana rad etiladi). Prompt'ga bitta qator: natijada `toza_jami` va `aralash_soni` bo'lsa jamini faqat `toza_jami` deb aytish.

### 25.2. Zaxira javob
`javob` rejimi `AI_RAQAM` yoki `AI_SXEMA` (yoki bo'sh matn) bilan tugasa, ilova xato ko'rsatmaydi: kartani ilova hisoblagan raqamlar bilan, AI gapisiz ko'rsatadi. Karta yo'q amalda (yigindi) ilovaning o'z gapi chiqadi: "Oktabr · xarajat · Taksi: 35 000 so'm (2 ta yozuv)." Tarmoq, limit, ruxsat va `AI_PROVAYDER` xatolari avvalgidek xato bo'lib qoladi.

### 25.3. Izohdan qidiruv: aniq qoida
Hisobni ilova qiladi, AI emas. Faqat oddiy yozuvlar (daromad/xarajat, `tur` bo'sh bo'lsa `xarajat`) qidiriladi; qarz amallari qidirilmaydi (ularning "izohi" shaxs ismi). So'z izoh bo'laklari (harf va raqamdan tashqari belgilar bo'yicha bo'linadi; harf kattaligi, apostrof turlari va bo'shliqqa e'tiborsiz) bilan solishtiriladi:
- **TOZA** yozuv: izoh faqat qidirilgan so'zdan va ixtiyoriy BITTA butun sondan (1–999) iborat. So'z o'zbekcha qo'shimcha bilan kelishi mumkin (`-lar`, `-ga`, `-ni`, `-ning`, `-da`, `-dan`, `-ka`, `-ki`, `-gacha`, egalik `-i`, `-si`, `-im`, `-ing`, `-imiz`, `-ingiz` va ularning birikmalari). Son: "2", "3ta", "2 ta", "2 dona". Misollar: `non`, `2 ta non`, `non 3ta`, `4 non`, `nonga`, `Nonlar`, `  NON  ` — toza.
- **ARALASH** yozuv: izohda so'z bor, lekin boshqa so'z ham bor (`non-choy`, `non, sut`, `ovqat va non`, `ovqat, non-choy`, `bozor non`) yoki son aniq emas (ikkita son: `non 2 3`; 1–999 dan tashqari: `non 5000`, `non 0`). Ular jamiga QO'SHILMAYDI; kartada alohida qatorda: "Yana N ta aralash yozuv sanalmadi" (bosilsa ochiladi). Aralash yozuv izohidan summa ajratilmaydi.
- **Topilmaydi:** so'z yo'q yoki faqat harflar ketma-ketligi ichida: `limon`, `makaron`, `nonushta`, `nonvoy` ("non" qidirilganda).
- **Soni:** izohdagi son. Dona narxi = summa / son. O'rtacha dona narxi = soni ko'rsatilgan toza yozuvlar summasi / ularning jami soni (butun so'mga yaxlitlanadi). Soni yozilmagan toza yozuv jamiga kiradi, lekin donaga va o'rtacha narxga kirmaydi. Misol: 5 000 (`non`), 12 000 (`2 ta non`), 9 000 (`non 3ta`), 20 000 (`4 non`), 7 000 (`nonga`): jami 53 000, 5 ta; jami dona 9; o'rtacha (12 000+9 000+20 000)/9 = 4 556. `ovqat, non-choy` (25 000), `non, sut`, `ovqat va non` — aralash, jamiga kirmaydi.
- **Natija (serverga):** `{ tur, toza_soni, toza_jami, aralash_soni, jami_dona?, ortacha_narx?, kategoriya?, hisob? }` (`jami_dona` va `ortacha_narx` faqat soni yozilgan yozuv bo'lsa). Izoh matni serverga ketmaydi. AI gapi: "Izohi «non» bo'lgan N ta yozuv: jami X so'm." Aralash yozuvlar summasi hech qachon jami deb aytilmaydi.
- `yigindi` va `taqqoslash` da `matn` berilsa ham shu qoida ishlaydi (jamlar — toza yozuvlar jami).

### 25.4. Kartochkali javoblar (6 xil; `yigindi` uchun karta yo'q)
Fayl: `js/yordamchi-karta.js` (+ `YordamchiSof.tahlil`: `{ natija, karta }`; karta ismlar va izohlarni ham o'z ichiga oladi, ular faqat ekranda). Karta oq (tungi `#1B2130`), nozik chegara, burchak 18 px, ichki bo'shliq 16 px; tepada 12 px kulrang izoh, katta raqam 28 px qalin, tekis raqamlar, `js/sigdir.js` bilan sig'diriladi. Kartadagi HAMMA raqam ilova natijasidan. AI gapi (bo'lsa) karta ustida 15 px oddiy matn. Karta tugmalari tegishli bo'limni ochadi va chat yopiladi (suhbat xotirada qoladi). **[33-band bilan almashtirilgan: karta tugmasi chatni yopadi, suhbat esa tarixda saqlanib qoladi.]**
1. `kategoriyalar`: "Oktabr · jami xarajat", katta raqam (xarajat qizil, daromad yashil), eng katta 5 ta: 28 px kategoriya ikon katagi, nom, summa, 6 px chiziq kategoriya rangida (eng kattasi 100%). "Hisobotni ochish".
2. `qidiruv`: "Non · shu hafta"; "Jami: X so'm · N dona" (soni yo'q bo'lsa "N ta yozuv"); "O'rtacha 1 donasi: Y so'm" (soni bo'lsa); toza yozuvlar (sana, izoh bir qator, summa; 5 tadan ko'p bo'lsa "Yana N ta"); eng pastda aralash yozuvlar qatori. Toza yo'q bo'lsa "Faqat «non» deb yozilgan yozuv topilmadi" va aralashlar. Qatorni bosish yozuvni tahrirlashga olib boradi. (Bu kartada alohida 28 px raqam yo'q: "Jami" qatorining o'zi asosiy.)
3. `taqqoslash`: ikki davr ustma-ust (nom, summa, 10 px chiziq, kattasi 100%); rangli tasma "190 000 so'm (18%) ko'p/kam" (xarajat ko'paysa qizil, kamaysa yashil; daromadda aksincha; teng bo'lsa "Farq yo'q"; oldingi davr 0 bo'lsa foiz yo'q).
4. `qarzlar`: "Berilgan qarzlar · N kishi" (yoki Olingan), katta jami, qatorlar (odam belgisi, ism, "Muddat: …", qolgan summa), "Qarzlarni ochish". "Berilgan | Olingan" almashtirgich; boshlang'ich tomon: savolda "kimga", "qarzman", "oldim" kabi so'z bo'lsa Olingan, bo'lmasa Berilgan (berilgan yo'q bo'lsa Olingan). Ismlar faqat ekranda.
5. `hisoblar`: "Jami balans · N ta hisob", katta raqam; har hisob (kattadan kichikka); manfiy qoldiq qizil; "Hisoblarni ochish".
6. `oylik_hisobot`: Xarajat va Daromad ikki katakda, to'q ko'k tasmada Sof balans (21.2 ranglari), "Eng katta xarajat — …" qatori, "Hisobotni ochish".
Davr nomi: "shu hafta", "Oktabr", "2026-yil", "bugun", "kecha", aks holda "dd.mm.yyyy – dd.mm.yyyy".

### 25.5. Android "orqaga" tugmasi
Chat ochilganda bitta tarix yozuvi qo'shiladi; telefonning "orqaga" tugmasi (`popstate`) chatni yopadi, ilovadan chiqarmaydi. Ekrandagi "Orqaga"/Escape/karta tugmasi ham shu yozuvni olib tashlaydi.

### 25.6. Qabul qilingan taxminlar
- `qarzlar` kartasida tomon tanlash savoldagi so'zlar bo'yicha (AI so'rovida yo'nalish yo'q).
- Qidiruvdagi qo'shimchalar ro'yxati qisqa va cheklangan; ro'yxatda yo'q qo'shimcha ("nonchi") aralash/topilmaydi hisoblanadi.
- Bir yozuvda ikkita son bo'lsa aralash; 1000 va undan katta son izohda son emas, aralash deb olinadi.

## 26. AI yordamchi: erkin savollar va suhbat xotirasi (0.34.0)

Maqsad: yordamchi "har qanday savolga mantiqli javob" bersin, lekin o'zgarmas qoida saqlansin: **javobdagi HAR raqam ilova hisoblagan natijadan (yoki foydalanuvchining o'z savolidan) bo'ladi; AI raqam hisoblamaydi va to'qimaydi.** Sinxronlash mantig'i va server sxemasi (jadvallar) o'zgarmagan. Server funksiyasi (`index.ts`) o'zgardi: Dashboard'ga qayta joylash kerak (`supabase/README.md` 5-bo'lim). Bu band 23.3–23.6, 23.5 (limit) va 24.4 ning protokolini almashtiradi.

### 26.1. Haqiqiy sinovda topilgan kamchiliklar
Davom savollari ("taksigachi?") tushunilmasdi (oldingi xabar AI ga berilmasdi); "Xarajatlarim qaysi yildan boshlangan?", "Sentabrda eng ko'p pul qaysi hisobimda aylangan?" kabi 7 amalga sig'maydigan savollarga "tushunmadim"; "2 va 3-haftasida" tushunilmasdi; "Kimsan" ga ham "tushunmadim". Tuzatish: suhbat xotirasi, yangi amallar, bir rejada 5 tagacha so'rov, `suhbat`/`tashqari` turlari, aniq davr qoidalari.

### 26.2. Server protokoli
- **reja** (kirish): `{ rejim: "reja", savol, bugun, kategoriyalar, hisoblar, tarix? }`. `tarix` — oxirgi 3 almashinuv `[{ savol, reja, matn }]`; server uni jami 1500 belgigacha qirqadi (eng yangisi saqlanadi, matn qisqartiriladi, sig'masa eski elementlar tashlanadi); yaroqsiz elementlar jimgina tashlanadi. AI ga server oldindan hisoblagan **sana tayanchlari** ham beriladi (bugun, hafta kuni, shu/o'tgan hafta, oy, yil), shunda AI sanani o'zi hisoblab adashmaydi.
- **reja** (chiqish): `{ ok, reja }`, `reja` = `{ tur: "sorovlar", sorovlar: [1..5 so'rov] }` | `{ tur: "suhbat", matn }` | `{ tur: "tashqari" }`. `suhbat` — salomlashish, "kimsan", "nima qila olasan" (3–4 ta misol savol bilan), umumiy moliyaviy maslahat: AI o'zi yozadi; matnda SAVOLDA bo'lmagan raqam bo'lsa server `AI_RAQAM` beradi (ilova tayyor umumiy javob chiqaradi). `tashqari` — moliyaga aloqasiz savol. Eski `tushunarsiz` faqat savol umuman ma'nosiz bo'lsa. Yaroqsiz AI chiqishi (sxemaga mos kelmasa) — `tushunarsiz`; 5 tadan ko'p so'rov qirqiladi, yaroqsizlari tashlanadi; eski bitta-so'rov shakli ham qabul qilinadi.
- **javob** (kirish): `{ rejim: "javob", savol, tarix?, sorovlar: [1..5], natijalar: [shuncha] }`. Natijada taqiqlangan kalitlar (`izoh`, `shaxs`, `ism`, `yozuvlar`, `qarzdor`, `tolovlar`, `matn`, `savol` …), uzun matn (60 belgidan), 4 dan chuqur ichma-ichlik yo'q; bitta natija ≤ 4000, hammasi ≤ 10 000 belgi.
- **javob** (chiqish): `{ ok, matn, davom }`: 1–4 gapli o'zbekcha matn va 2–3 ta davom savoli (har biri ≤ 40 belgi, raqamsiz, ilova javob bera oladigan savol). Davom savollari sxemadan o'tmasa tashlanadi, javob o'zi qoladi. AI oddiy matn qaytarsa (JSON emas) ham javob qabul qilinadi (davomsiz).
- **Raqam tekshiruvi:** matndagi har raqam natijalarda (nomlardagi raqamlar, ISO sana qismlari ham), so'rov sanalarida yoki SAVOLDA bo'lishi shart; tarixdagi raqamlar ruxsat emas. "taxmin" amali bo'lsa javobda "taxmin" so'zi SHART (yo'q bo'lsa `AI_SXEMA`: ilova zaxira javob beradi).
- **Limit:** kuniga 200 so'rov (100 edi); `reja` va `javob` alohida so'rov.

### 26.3. So'rov amallari (13 + tushunarsiz)
Eski 7 amal (23.3) o'zgarmagan. Yangilari (kalitlar qat'iy; yetishmagan ixtiyoriy kalitlar sukut bilan to'ldiriladi; kategoriya/hisob ro'yxatdan; `davr` — `{dan, gacha}`):
- `jadval`: `{ guruh: kategoriya|hisob|kun|hafta|oy|yil|hafta_kuni|yoq, olchov: jami|soni|ortacha|eng_katta|eng_kichik, tur: xarajat|daromad|aylanma, davr, kategoriya|null, hisob|null, tartib: kamayish|osish, limit: 1..20 }`. `aylanma` — hisobga kirgan va chiqqan hamma pul (o'tkazma — ikki hisob uchun ikki harakat; qarz va qaytarishlar bilan), faqat `guruh` = `hisob` yoki `yoq` bilan, kategoriyasiz. `jami` — summa yig'indisi, `soni` — yozuvlar soni, `ortacha` — bitta yozuvning o'rtacha summasi, `eng_katta`/`eng_kichik` — bitta yozuv. Hafta dushanbadan (`Calc.davrChegarasi`).
- `chegara`: `{ tur|null, kategoriya|null, hisob|null }` — birinchi va oxirgi yozuv sanasi, jami yozuvlar soni (davrsiz, hamma vaqt; oddiy yozuvlar, `tur` bo'sh bo'lsa o'tkazma ham).
- `eng_katta_yozuvlar`: `{ tur: xarajat|daromad, davr, kategoriya|null, limit: 1..10 }` — alohida yozuvlar (oddiy yozuvlar; qarz amallari yozuv emas).
- `byudjet`: `{ kategoriya|null }` — joriy oy (`Calc.byudjetHisobi`: qarz va o'tkazma byudjetga kirmaydi).
- `taxmin`: `{}` — faqat joriy oy.
- `jamgarma`: `{ davr }`.

### 26.4. Davr qoidalari (AI ko'rsatmasida)
Bugungi sana va tayanchlar beriladi, AI ularni nusxalaydi. Hafta DUSHANBADAN. "Oyning N-haftasi" = oyning (N-1)*7+1 .. N*7 kunlari (oy oxiridan oshsa oy oxirigacha): sentabrning 2-haftasi = 8..14-sentabr. Ketma-ket davrlar BITTA oraliq ("2 va 3-hafta" = 8..21); ketma-ket bo'lmaganlar ("yanvar va mart") alohida so'rovlar. "Oxirgi N kun" = bugun-N+1 .. bugun. "Yoz" = iyun–avgust (eng so'nggi o'tgan yoki davom etayotgan). "O'tgan yil" = o'tgan kalendar yil. "Boshidan beri" = 2000-01-01 .. bugun. Davr aytilmasa — shu oy. **Davom savoli** ("taksigachi?", "o'tgan oychi?", "va daromad?"): yetishmagan qism (amal, davr, tur, hisob) tarixdagi oldingi rejadan olinadi, faqat aytilgan qism almashtiriladi.

### 26.5. Ilovada hisoblash (`js/yordamchi-sof.js`)
`YordamchiSof.tahlillar(sorovlar, malumot, bugun, savol)` bir rejadagi 5 tagacha so'rovni ketma-ket hisoblaydi (har biri `{ sorov, natija, karta, gap }`; tushunarsizlari va hisoblab bo'lmaganlari tashlanadi; natijalar jami ≤ 10 000 belgi). Barcha sonlar manfiy emas, yo'nalish so'z bilan (server raqam tekshiruvi minusni tanimaydi). Natija shakllari (yangilari; eskilari 24.5 va 25.3):
- `jadval`: `{ tur, guruh, olchov, umumiy, qatorlar_soni, qatorlar: [{ nom, qiymat, foiz? }], kategoriya?, hisob? }`. `umumiy` — hamma yozuvlar bo'yicha o'sha o'lchov (limitdan oldin); `foiz` = round(qiymat*100/umumiy), faqat `jami` va `soni` da; `nom` — kategoriya/hisob nomi, ISO sana (`kun`), hafta dushanbasi (`hafta`), `YYYY-MM` (`oy`), `YYYY` (`yil`), hafta kuni nomi, `Hammasi` (`yoq`). Daromad/xarajat uchun qarz amallari hisobotdagidek ("Olingan qarz"/"Berilgan qarz") kiradi (20.4).
- `chegara`: `{ birinchi_sana, oxirgi_sana, yozuvlar_soni, tur?, kategoriya?, hisob? }` (yozuv yo'q bo'lsa sanalar `null`).
- `eng_katta_yozuvlar`: `{ tur, topilgan_soni, royxat: [{ sana, kategoriya, summa }], kategoriya? }` (izoh natijada YO'Q; kalit `royxat`, chunki `yozuvlar` taqiqlangan).
- `byudjet`: `{ oy, belgilangan, umumiy: { limit, sarflangan, qolgan, oshgan, foiz } | null, kategoriyalar: [{ nom, limit, sarflangan, qolgan, oshgan, foiz }] }`.
- `taxmin`: `{ oy, shu_kungacha, otgan_kunlar, kunlik_ortacha, qolgan_kunlar, kutilayotgan_jami }`; `kutilayotgan_jami` = round(shu_kungacha + shu_kungacha/otgan_kunlar * qolgan_kunlar) (kunlik o'rtacha yaxlitlanmagan holda hisoblanadi). Xarajat hisobotdagidek (qarz amallari bilan).
- `jamgarma`: `{ daromad, xarajat, farq (≥ 0), farq_yonalish: ortiqcha|kamomad|nol, foiz? }`; `foiz` = round(farq*100/daromad), daromad 0 bo'lsa YO'Q. Manfiy farq: "xarajat daromaddan X so'm ko'p".

### 26.6. Ko'rinish (yangi dizayn yo'q, 25-band karta uslubi)
- Mavjud amal — o'zining kartasi (25.4). Bir nechta so'rov bo'lsa kartalar ketma-ket, AI gapi eng tepada oddiy matn.
- `jadval` — "Hisoblar" kartasi shaklida: tepada 12 px izoh ("Oktabr · hisoblar bo'yicha aylanma"), `jami` bo'lsa katta raqam (xarajat qizil, daromad yashil, aylanma oddiy), qatorlar (nom chapda, qiymat o'ngda, ulush foizi), 5 tadan ko'p bo'lsa "Yana N ta".
- `chegara` — uch qatorli karta (Birinchi yozuv, Oxirgi yozuv, Jami yozuvlar).
- `eng_katta_yozuvlar` — qidiruv kartasidagi yozuvlar ro'yxati shaklida (sana, kategoriya, izoh — faqat ekranda, summa); qatorni bosish yozuvni ochadi.
- `byudjet` — har qator nom, "sarflangan / chegara", 6 px chiziq (oshgan bo'lsa qizil), "Qolgan/Oshgan: X · N%"; byudjet belgilanmagan bo'lsa "Byudjet belgilanmagan"; "Byudjetni ochish" tugmasi.
- `taxmin`, `jamgarma` — kartasiz, AI gapi (zaxirada ilovaning o'z gapi: "Taxmin: oy oxirigacha jami taxminan … xarajat bo'ladi (…)" va "Oktabr: daromad …, xarajat … — … tejaldi (daromadning N%)").
- `suhbat` — oddiy matn javobi. `tashqari` — tayyor javob "Men faqat Chuntak AI dagi pullaringiz haqida gaplasha olaman." va 3 ta bosiladigan tayyor savol. `tushunarsiz` — "Savolni tushunmadim." va 4 ta bosiladigan tayyor savol. Ikkala holatda serverga ikkinchi so'rov yuborilmaydi.
- **Davom savollari:** javob ostida (faqat eng oxirgi javob ostida) bosiladigan tugmalar (chatdagi tayyor savollar uslubida); bosilsa savol yuboriladi. Sxemadan o'tmasa tugmalar yo'q.
- **Zaxira javob (25.2) saqlanadi:** `javob` `AI_RAQAM`/`AI_SXEMA` bilan tugasa kartalar gapsiz ko'rsatiladi (karta yo'q amalda ilovaning o'z gapi); `reja` bosqichida `suhbat` matni raqam tekshiruvidan o'tmasa (`AI_RAQAM`) tayyor umumiy javob chiqadi. Tarmoq, limit, ruxsat va `AI_PROVAYDER` xato bo'lib qoladi.

### 26.7. Suhbat xotirasi
Oxirgi 3 almashinuv (savol, reja, javob matni) faqat xotirada (o'zgaruvchi): bazaga, serverga (tarixdan tashqari), eksportga va `localStorage` ga yozilmaydi. "Suhbatni tozalash" va chatni yopish (Orqaga, karta tugmasi, Escape, telefon "orqaga" tugmasi) suhbatni ham, xotirani ham o'chiradi (qaror: ko'rinib turgan suhbat bilan AI xotirasi bir xil bo'lsin; 25-banddagi "yopilsa ham ilova ochiq turguncha saqlanadi" o'zgardi). Faqat muvaffaqiyatli javoblar xotiraga yoziladi. **[33-band bilan almashtirilgan: suhbatlar endi shu qurilmada saqlanadi, "Suhbatni tozalash" tugmasi "Yangi chat" va suhbatni o'chirish bilan almashtirilgan, sarlavha va bo'sh chat yangi maketga o'tgan.]**

### 26.8. Sinov savollari (misol)
"Xarajatlarim qaysi yildan boshlangan?" (`chegara`), "Sentabrda eng ko'p pul qaysi hisobimda aylangan?" (`jadval`, aylanma, hisob), "Sentabrning 2 va 3-haftasida eng ko'p xarajat nimaga bo'lgan?" (`jadval`/`kategoriyalar`, davr 8..21), "Qaysi kunlari ko'p pul sarflayman?" (`jadval`, hafta kuni), "Shu oy eng katta 5 ta xarajatim" (`eng_katta_yozuvlar`), "Byudjetimdan qancha qoldi?" (`byudjet`), "Shu tezlikda oy oxirigacha qancha sarflayman?" (`taxmin`), "Shu oy qancha tejadim?" (`jamgarma`), "Kimsan?" (`suhbat`), keyin "taksigachi?" (davom savoli: tarixdagi oldingi reja). Haqiqiy AI bilan sinash foydalanuvchi uchun (kalit repoda yo'q).

### 26.9. Qabul qilingan taxminlar va cheklovlar
- AI davrni to'g'ri berishi uning o'ziga bog'liq (server faqat tayanch sanalarni beradi va sxemani tekshiradi). Noto'g'ri davr — noto'g'ri, lekin to'qima emas, raqam.
- `taxmin` va `jamgarma` qarz amallarini ham hisobga oladi (Asosiy sahifadagi "Naqd pul oqimi" bilan bir xil raqam chiqishi uchun); `byudjet` va `eng_katta_yozuvlar` qarzni kiritmaydi.
- `jadval` natijasida `kun` guruhi uchun sana ISO ko'rinishida (server raqam tekshiruvi sana qismlarini ("3-sentabr") taniydi); kartada "dd.mm.yyyy" ko'rinadi.
- Yangi server ilova bilan birga qayta joylanishi shart: eski funksiya yangi ilovaning so'rovini tushunmaydi (xato chiqadi).
- Bir savol 1–2 so'rov hisoblanadi (`suhbat`, `tashqari`, `tushunarsiz` — 1 ta).

## 27. Tarix jamlarida qarz amallari (0.35.0)

**Muammo.** Sentabr uchun Asosiy sahifada (Kategoriyalar, Naqd pul oqimi) daromad 25,5 mln, Tarixdagi "Oy balansi" kartasida esa 20 994 026 so'm chiqardi. Sabab: 20.4-bandga ko'ra qarz amallari hisobotda doim sanaladi, Tarix esa ularni qo'shmasdi (19-banddagi eski qaror). Qaror: **Tarix jamlari Asosiy sahifa bilan aynan bir xil bo'lsin.** 19-banddagi va 20.4-bandning "Tarix o'zgarmaydi" qismi shu band bilan almashtirilgan.

**Qoida (Asosiy sahifa bilan bir xil, bitta joyda).** Hisobga pul KIRGAN qarz amali daromad tomoniga, hisobdan pul CHIQQAN qarz amali xarajat tomoniga tushadi: olingan qarzning asosiy summasi — daromad; berilgan qarzning asosiy summasi — xarajat; berilgan qarz qaytarilganda har bir qaytarish — daromad; olingan qarz qaytarilganda har bir qaytarish — xarajat. Amal o'z sanasi tushgan oyga/kunga kiradi. Mantiqiy o'chirilgan qarz va qaytarishlar sanalmaydi. Qoida `Calc.qarzKirdimi(yonalish, turi)` da (Asosiy ham, Tarix ham shuni ishlatadi).

**Nima o'zgardi.**
1. "Oy balansi" kartasi (sof balans, Xarajat, Daromad): `Calc.oyJami(hisobotYozuvlari(), oy)`: Asosiy "Naqd pul oqimi" ishlatadigan chaqiruv bilan bir xil.
2. Kun sarlavhasidagi qizil/yashil belgilar (`−2 750 000`, `+6 114 594`): `Calc.tarixGuruhlari` o'sha kundagi (filtrdan o'tgan) qarz amallarini ham qo'shadi. Faqat qarz amali bor kunda ham belgi chiqadi.
3. O'zgarmaydi: "N ta yozuv" soni va ro'yxat (qarz amallari avvalgidek alohida qatorlar), byudjet (qarz byudjetga kirmaydi), hisob qoldig'i, umumiy balans, Excel eksport, sinxronlash, "Barcha yozuvlar" ro'yxati.

**Filtr va qidiruv bilan (kun jamlari).** Qarz amali faqat ro'yxatda ko'ringan bo'lsagina kun jamiga qo'shiladi (`Calc.qarzSatrlariniSuz`): kategoriya filtri yoki tur filtri yoqilsa qarz amallari ko'rinmaydi va sanalmaydi (qarzda kategoriya yo'q); hisob filtri — faqat shu hisobdagi qarz amallari (asosiy summa va qaytarish o'z hisobi bo'yicha); sana oralig'i — shu oraliqdagi amallar; qidiruv — izoh yoki shaxs ismi bo'yicha. "Oy balansi" kartasi filtrga bog'liq emas (avvalgidek butun oy).

**Tekshiruv (testlar).** Bir oy uchun Tarixdagi kun jamlari yig'indisi va "Oy balansi" Asosiy "Naqd pul oqimi" raqamlariga (xarajat, daromad, sof balans) aynan teng (qarzli va qarzsiz uydirma ma'lumotda, olingan qarz va qaytarishlar bilan, o'chirilganlar sanalmasligi); AI yordamchining `oylik_hisobot` natijasi ham shu raqamlarga teng. Brauzerda sentabr sinovi: Asosiy "3 880 000 / 25 894 026 / +22 014 026", Tarix kartasi va kun belgilari yig'indisi shuncha.

## 28. AI yordamchi: yozuv rejimi, server qismi

Bu PR da ilova ko'rinishiga va ilova fayllariga (`index.html`, `js/`, `style.css`, `sw.js`) TEGILMAYDI, shuning uchun ilova versiyasi o'zgarmadi. Qilinmaydi: ilova ekrani, tasdiqlash kartasi, ovoz, chat rejimini (savollar) o'z modelga o'tkazish, yozuvni bazaga saqlash. Ilova qismi: 29-band.

### 28.1. Qaror
Foydalanuvchi gap yozadi ("bugun bozorda 2 ta non va sut oldim 18 ming"); server uni tuzilgan yozuv(lar)ga aylantiradi; ilova (keyingi PR) tasdiqlash kartasini ko'rsatadi. Mavjud `yordamchi` Edge Function ga uchinchi rejim `yozuv` qo'shildi (`reja` va `javob` o'zgarmadi). Gapni avval foydalanuvchining O'Z modeli (uyidagi kompyuterda Ollama, `chuntak-v5`) ishlaydi; u javob bermasa OpenAI zaxira. **22.1 qoida o'zgarmagan: AI raqam hisoblamaydi.** Model faqat matnni ajratadi (`summa_matn`: "yigirma besh ming"); sonni `sonOgir()` (index.ts ichida) chiqaradi, sana, nom moslash va shaxs tozalash ham serverda, deterministik.

### 28.2. Protokol
- **Kirish:** `{ rejim:"yozuv", gap (≤ 300 belgi), bugun:"YYYY-MM-DD", kategoriyalar:[nom…≤100], hisoblar:[{nom, turi:"karta"|"naqd"}…≤100], eski?:[{izoh, kategoriya}…≤20] }`. `eski` — avvalgi izohlar va ularning kategoriyasi (model "non" ni qaysi kategoriyaga qo'yganingizni bilishi uchun); ro'yxatda yo'q kategoriyali element tashlanadi, izoh 60 belgigacha qirqiladi. JWT, `AI_RUXSAT_EMAIL`, uzunlik, CORS va kunlik limit boshqa rejimlar bilan bir xil; yozuv = limitda 1 ta so'rov.
- **Chiqish:** `{ ok:true, manba:"model"|"openai"|null, yozuvlar:[Yozuv…], sabab?:"yozuv_yoq"|"tushunarsiz" }`.
- **Yozuv:** `{ tur, summa:int|null, soni:int|null, narx:int|null, kategoriya:nom|null, hisob:nom|null, hisob_turi:"karta"|"naqd"|null, hisob2:nom|null, shaxs:string|null, sana:"YYYY-MM-DD"|null, izoh:string, ogohlantirish:[string…] }`. `tur`: xarajat, daromad, qarz_berdim, qarz_oldim, qarz_qaytardim, qarz_qaytarildi, otkazma.
- **O'z modelga so'rov:** Ollama `POST {MODEL_URL}/api/chat`, sarlavha `X-Model-Kalit`; tana `{ model, stream:false, keep_alive:"30m", messages:[ BITTA user xabar ], options:{ temperature:0, num_predict:600, num_ctx:2048 } }`. Xabar = `YOZ` matni + bo'sh qator + `KIRISH`. Model shunday o'qitilgan, shuning uchun system xabar YO'Q va `YOZ` matni bir harfigacha o'zgartirilmaydi (sinov asl nusxa bilan solishtiradi). `KIRISH`: `Kategoriyalar: …` / `Hisoblar: Cash UZS (naqd), Uzum (karta)` / `Eski yozuvlar: non -> Uy-ro'zg'or; …` (faqat `eski` bo'sh bo'lmasa) / `Gap: …`.
- **Model chiqishi:** JSON ro'yxat (```json o'rami, matn ichidagi ro'yxat, `{"yozuvlar":[…]}` ham o'qiladi). Kalitlari: tur, summa_matn, soni, narx_matn, kategoriya, hisob, hisob_turi, hisob2, shaxs, sana, izoh (ba'zilari null yoki yo'q bo'lishi mumkin).

### 28.3. Zaxira zanjiri
`YOZUV_PROVAYDER`: `oz_openai` (sukut va noma'lum qiymat) — avval o'z model, xato/vaqt tugashi/JSON emas bo'lsa OpenAI; `oz` — faqat o'z model; `openai` — faqat OpenAI. `MODEL_URL` yoki `MODEL_KALIT` yo'q bo'lsa o'z model bosqichi jimgina o'tkaziladi (`oz` bo'lsa xato). OpenAI uchun mavjud sozlama (`AI_PROVAYDER`, `AI_MODEL`, kalitlar); xabar ham bitta user xabar, JSON-obyekt rejimisiz (ro'yxat kerak).

| Holat | Natija |
|---|---|
| O'z model javob berdi | `manba:"model"` |
| O'z model xato / vaqt tugadi (`MODEL_VAQT`, sukut 25 s) / JSON emas | OpenAI, `manba:"openai"` |
| Ikkalasidan ham JSON o'qilmadi (tarmoq, HTTP xato, JSON emas) | 200, `yozuvlar:[]`, `sabab:"tushunarsiz"` |
| `YOZUV_PROVAYDER=oz`, o'z model javob bermadi | 502 `AI_PROVAYDER` (JSON emas bo'lsa `tushunarsiz`) |
| Sozlash xatosi (OpenAI kaliti/modeli yo'q, `oz` da `MODEL_URL` yo'q) | 502 `AI_PROVAYDER` (`tushunarsiz` bilan yashirilmaydi) |
| Model to'g'ri `[]` qaytardi yoki hamma element yaroqsiz | 200, `sabab:"yozuv_yoq"` |

Yangi xato kodi yo'q.

### 28.4. Tozalash (har element uchun, AI emas)
- `tur` ro'yxatda bo'lmasa element tashlanadi. Natija ≤ 6 yozuv.
- `kategoriya`, `hisob`, `hisob2`: yuborilgan ro'yxatdagi nomga moslanadi (harf, bo'shliq, apostrof turlariga e'tiborsiz; ro'yxatdagi aniq yozuv qaytadi). Model nom bergan-u topilmasa: `null` + ogohlantirish ("kategoriya topilmadi", "hisob topilmadi", "ikkinchi hisob topilmadi"); model `null` bergan bo'lsa ogohlantirish yo'q. `hisob_turi`: hisob topilsa uning turi, bo'lmasa modelning "karta"/"naqd" qiymati.
- `summa`: `soni` va `narx_matn` ikkalasi bor bo'lsa, narx DONA narxi deb faqat gapda dona narxini bildiruvchi belgi bo'lsagina olinadi (`donaNarxiBelgisiBormi`): "har biri", "har bir", "donasi/donasiga", "bittasi", "bittadan", "tadan", "25 mingdan" (summa + `-dan`) va miqdordan KEYIN kelgan "dona" ("narxi 25 ming dona"). Belgi bo'lsa summa = soni × son(narx_matn) (`narx` ham qaytadi). Belgi YO'Q bo'lsa narx jami deb olinadi: summa = son(narx_matn), `narx = null` (`soni` qoladi, izohga ta'sir qilmaydi) va ogohlantirishga "Summa jami deb olindi" qo'shiladi. Sabab: model "2 ta non va sut oldim 18 ming" da jami summani dona narxi deb adashgan (soni 2, narx 18 000, summa 36 000; to'g'risi 18 000). "2 dona non 18 ming" dagi "dona" — sanoq so'zi ("ta" kabi), belgi emas. Narx o'qilmasa son(summa_matn). Son olinmasa `null` + "summa aniqlanmadi". Summa ≤ 0 yoki > 1 000 000 000 000 bo'lsa `null`.
- `shaxs`: faqat qarz turlarida oxiridagi `ga`/`dan`/`ning` olinadi, qolgan qism ≥ 3 harf bo'lsa ("Aliga" → "Ali", "Olga" o'zgarmaydi). Boshqa turlarda model bergan ism saqlanadi.
- `sana`: "bugun", "kecha", "N kun oldin" (N raqam yoki so'z), haqiqiy `YYYY-MM-DD` (kelajak bo'lmasa). "ertaga" yoki kelajakdagi sana: element tashlanmaydi, `sana:null` + ogohlantirish. Qolgani `null` (ilova bugunni qo'yadi).
- `izoh`: bo'sh bo'lsa gapning o'zi (≤ 120 belgi), umuman ≤ 200 belgi.
- `otkazma`da `hisob` = `hisob2` bo'lsa `hisob2:null` + "ikkala hisob bir xil". `otkazma` bo'lmagan turlarda `hisob2` doim `null`.

### 28.5. So'z → son (`sonOgir`)
`nol … to'qqiz`, `o'n … to'qson`, `yuz`, `ming`, `million/mln`, `milliard/mlrd`, `yarim`, `k`; raqam va so'z aralash ("5 yuz ming"); apostrof turlari va katta-kichik harfga e'tiborsiz; qo'shimchalar (`ga, da, dan, ni, ning, lik, ta, cha`: "15 mingga"); so'm/sum/uzs oxirda ruxsat. Kasr ("1,5 million") faqat ming/million/mlrd/k oldida; "5,000" = 5000 (so'm kasrli bo'lmaydi). **Noaniq bo'lsa null:** "12,5", "2,500 ming", "ikki yarim" (miqyossiz), "yigirma besh yuz", "5 ming 3000". Qaror: **"mingi" → null** (egalik qo'shimchasi `-i` ruxsat etilgan ro'yxatda yo'q), "ming" → 1000.

### 28.6. Kompyuterdagi himoya: `model-server/kopri.py`
Ollama'ning o'zida parol yo'q, shuning uchun uning oldida kichik (faqat standart kutubxona) darvoza: `127.0.0.1:8787` da tinglaydi, faqat `POST /api/chat`, kalit `MODEL_KALIT` (≥ 16 belgi) `X-Model-Kalit` sarlavhasi bilan `hmac.compare_digest` orqali solishtiriladi (401), tana ≤ 20 KB (413), `model` faqat `MODEL_RUXSAT` (sukut `chuntak-v5`) ro'yxatida (403), `stream` majburan `false`, kalit Ollama'ga uzatilmaydi. Log: faqat vaqt va holat kodi. Internetga uni Tailscale Funnel yoki Cloudflare quick tunnel chiqaradi (`supabase/README.md` 6-bo'lim). Sinov: `python3 model-server/test_kopri.py` (12 tekshiruv, Ollama taqlid qilinadi).

### 28.7. Maxfiylik va ochiq xavflar
- Model chaqiruvi uy kompyuteriga ketadi; `eski` (oldingi izohlar) FAQAT o'z modelga yuboriladi, OpenAI so'rovida YO'Q (23.8 qoidasi saqlanadi; sinov tekshiradi).
- **Ochiq xavf:** OpenAI zaxirasi gapni va unda aytilgan ismlarni (masalan qarz olgan odamning ismi) ko'radi. Kompyuter o'chiq bo'lsa yoki model javob bermasa, gap shu yo'l bilan tashqariga chiqadi. Buni istamasangiz `YOZUV_PROVAYDER=oz` qo'ying (kompyuter o'chiq bo'lsa yozuv rejimi ishlamaydi).
- Funksiya gapni va javobni logga yozmaydi (`console.*` yo'q; sinov tekshiradi) va bazaga saqlamaydi. `MODEL_URL`, `MODEL_KALIT` faqat Supabase Secrets da; repoda faqat `<...>` belgilar.
- Kalit sizib chiqsa, kim bo'lsa ham modelingizga so'rov yubora oladi (faqat `chuntak-v5`, 20 KB gacha): kalitni almashtiring (6.6-bo'lim).

### 28.8. Qabul qilingan taxminlar
- Kompyuter o'chiq (yoki uxlab qolgan) bo'lsa o'z model javob bermaydi va OpenAI zaxira ishlaydi (taxminan `MODEL_VAQT` sekund kutgandan keyin).
- Model sovuq ishga tushganda (`keep_alive` 30 daqiqa o'tgach yoki kompyuter yangi yoqilganda) birinchi javob sekin bo'ladi; 25 sekunddan oshsa OpenAI ga o'tiladi. Kerak bo'lsa `MODEL_VAQT` ni oshiring.
- Server `summa_matn` ning gapda borligini TEKSHIRMAYDI (model gapda yo'q summani to'qishi mumkin); bunga ishonch yo'q, shuning uchun yozuv ilovada foydalanuvchi tasdiqlagandan keyingina saqlanishi shart (keyingi PR).
- Haqiqiy model, haqiqiy Ollama, Tailscale/Cloudflare va haqiqiy Supabase bilan SINALMAGAN: sinovlar taqlid bilan (58 ta Edge Function tekshiruvi, 12 ta ko'prik tekshiruvi).

## 29. Gap bilan qo'shish (ilova qismi, 0.36.0)

28-bandda tayyorlangan `yozuv` rejimining ilova tomoni. Ma'lumot tuzilishi (IndexedDB sxemasi, server jadvallari), sinxronlash mantig'i va bazaning nomi/kalitlari O'ZGARMAGAN. Server funksiyasida (`index.ts`) faqat 29.7 dagi "narx jami" qoidasi o'zgardi: **funksiyani Dashboard'ga qayta joylash kerak** (`supabase/README.md` 5-bo'lim).

### 29.1. Qaror
Foydalanuvchi gap yozadi ("bugun bozorda 2 ta non va sut oldim 18 ming") -> ilova serverning `yozuv` rejimini chaqiradi -> natija TAHRIRLANADIGAN tasdiqlash kartasida ko'rsatiladi -> foydalanuvchi "Saqlash" bosgandan KEYINGINA yozuv bazaga yoziladi. **AI hech narsani o'zi saqlamaydi.** Model xato qilishi mumkin (28.8): xato kartada tuzatiladi.

### 29.2. Fayllar
`js/gap-sof.js` (sof mantiq: `GapSof`, DOM/tarmoq/xotira yo'q), `js/gap.js` (tugma, ekran, karta: `Gap`). `index.html`, `tests.html` va `sw.js` `royxat()` ga qo'shildi. `js/yordamchi.js` da: `Yordamchi.chaqir(tana, ms)` (mavjud ruxsatnoma va xato xaritasi, ixtiyoriy kutish chegarasi: `VAQT`), `Yordamchi.korinishi()` va `yangila()` oxirida `Gap.yangila()`. `js/ui.js` da: yozuv saqlash umumiy funksiyaga ajratildi (`yozuvniSaqlash`; yozuv qo'shish shakli ham shuni ishlatadi), `yangiQarzObyekti` va `tolovQoshilganQarz` (qarz va to'lov shakllari ishlatadi), `gapSaqlash`. `js/ikonlar.js` ga Tabler `message-plus`. Stillar `style.css` oxirida ("0.36.0"); `.toast` suzuvchi tugmalar ustida (z-index 30), xabar "Gap bilan" tugmasi ostida qolmasin.

### 29.3. Kirish nuqtasi va ekran
- **Tugma** "Gap bilan" (ikon `message-plus` + matn, 48 px balandlik, `aria-label="Gap bilan qo'shish"`): Asosiy sahifada "Ko'zlar" tugmasining chap yonida, bir chiziqda (suzuvchi tugma; qabul qilingan taxmin: "+" tugmasi pastki menyuda markazda, unga yonma-yon ikkinchi tugma sig'maydi). **Ko'rinish qoidasi `Yordamchi` tugmasi bilan AYNAN bir xil** (`Yordamchi.korinishi()`: Asosiy sahifa, Google bilan kirgan, "yopiq" belgisi yo'q, chat ochiq emas; PIN qulfida yashirin) va gap ekrani ochiq turganda yashirin.
- **Ekran** (chat kabi to'liq ekran, 24-band uslubi): sarlavha "Gap bilan qo'shish", "Orqaga" (44 px yumaloq), izoh "Nima qilganingizni oddiy gap bilan yozing.", ko'p qatorli maydon (≤ 300 belgi, hisoblagich "N / 300" 250 belgidan keyin ko'rinadi), 3 ta misol (chip: "taksiga 15 ming", "oylik tushdi 5 mln", "Aliga 500 ming qarz berdim"; bosilsa maydonga qo'yiladi), tugma "Yozuvga aylantirish". Mikrofon YO'Q (keyingi PR).
- **Orqaga:** ekrandagi "Orqaga", Escape va telefonning "orqaga" tugmasi (ekran ochilganda bitta tarix yozuvi qo'shiladi, chat kabi) ekranni yopadi, ilovadan chiqarmaydi. Saqlanmagan karta bo'lsa avval "Saqlanmagan yozuvlar bor. Chiqasizmi?" deb so'raydi; "yo'q" desa ekran qoladi (telefon "orqaga"sida tarix yozuvi qaytariladi).
- **Bosilganda:** bo'sh gap — maydon ostida "Gap yozing" (tugma `disabled` EMAS). Aks holda holat "Tahlil qilinmoqda…" (aylanuvchi belgi, `aria-busy`); tugma qayta bosilsa hech narsa bo'lmaydi (bayroq bilan ikki marta yuborishdan himoya, `disabled` ishlatilmaydi). Internet yo'q bo'lsa so'rov ketmaydi. Mijoz kutish chegarasi 60 s (`VAQT`).

### 29.4. So'rov va javob
- **So'rov** (`Yordamchi.chaqir`, ruxsatnoma: `Kirish.tokenOl`, 401 da bir marta yangilanadi): `{ rejim:"yozuv", gap, bugun, kategoriyalar, hisoblar, eski }`. `gap` — bo'shliqlari birlashtirilgan, ≤ 300. `bugun` — QURILMANING mahalliy sanasi `YYYY-MM-DD` (Asia/Tashkent emas). `kategoriyalar` — faol kategoriya nomlari (arxivlanmagan, takrorsiz: harf/bo'shliq/apostrofga e'tiborsiz; nom ≤ 60; ≤ 100 ta). `hisoblar` — faol hisoblar `{nom, turi}`; ilovadagi tur `naqd` bo'lsa `"naqd"`, qolgani (karta, bank, boshqa) `"karta"` (≤ 100). `eski` — 29.6.
- **Javob:** `{ ok, manba, yozuvlar:[…≤6], sabab? }` (28.2). `yozuvlar` bo'sh bo'lsa `sabab` bo'yicha xabar (29.5); yaroqsiz elementlar (noma'lum `tur`) tashlanadi.
- **Moslash** (`GapSof.kartaYasash`): `xarajat`/`daromad` -> shu tur; `qarz_berdim|oldim|qaytardim|qaytarildi` -> tur "Qarz" + qarz amali; `otkazma`. Kategoriya, hisob, hisob2 nom bo'yicha faol ro'yxatdan topiladi (topilmasa bo'sh); kategoriya faqat kartadagi turga mos bo'lsa olinadi. `sana` bo'sh yoki kelajakdagi bo'lsa — bugun. Summa butun son, mingliklar ajratilgan matn. Izoh ≤ 200 belgi.

### 29.5. Xatolar (o'zbekcha, mavjud uslubda: gap + "(kod: …)", gap matni maydonda qoladi)
| Holat | Matn |
|---|---|
| `sabab:"yozuv_yoq"` | Gapda yozuv topilmadi. Masalan: «taksiga 15 ming». |
| `sabab:"tushunarsiz"` (yoki sababsiz bo'sh) | Tushunmadim. Boshqacha yozib ko'ring. |
| Internet yo'q (so'rov ketmaydi) | Internet kerak. Ulanib, qayta urinib ko'ring. |
| `AI_LIMIT` | Bugungi limit tugadi. Ertaga qayta urinib ko'ring. |
| `AI_UZUN` | Gap juda uzun (300 belgigacha yozing). |
| `AI_PROVAYDER` | Yordamchi hozir javob bera olmayapti. Birozdan keyin qayta urinib ko'ring. |
| `NETWORK` | Serverga ulanib bo'lmadi. Internetni tekshirib, qayta urinib ko'ring. |
| `VAQT` (60 s) | Javob juda kech keldi. Qayta urinib ko'ring. |
| `AUTH_EXPIRED` | Kirish muddati tugagan. Menyu → Profil dan chiqib, qayta kiring. |
| `AI_RUXSAT` (403) | "Yordamchi hozircha siz uchun yopiq": ekran yopiladi, tugmalar yashirinadi (chat bilan bir xil "yopiq" belgisi). |
Boshqa kodlar (`AI_KIRISH`, `HTTP_…`, `JS_…`) umumiy matn bilan.

### 29.6. Maxfiylik
- **Gap matni va `eski` hech qayerda saqlanmaydi:** log, konsol, `localStorage`, baza, zaxira, tarix, hammasida YO'Q. Faqat so'rov tanasi (serverga) va ekran holati (xotirada, ekran yopilsa o'chadi) ichida. Sinov kod matnini shunga tekshiradi (`localStorage`, `console.`, `Data.` yo'q).
- **`eski`:** foydalanuvchining so'nggi oddiy yozuvlaridan (xarajat/daromad, kategoriyasi bor, o'chirilmagan, kategoriyasi faol va yuborilgan ro'yxatda) takrorlanmaydigan (izoh, kategoriya) juftlar, eng yangisidan boshlab 20 tagacha. Yangilik: sana, soat, so'ng yaratilgan vaqt bo'yicha. Izoh ≤ 40 belgi, kichik harfda, bo'shlari tashlanadi. Qarz amallari va o'tkazma kirmaydi (qarzdagi ismlar so'rovda YO'Q). Yozuvlar tarixi AI ga yuborilmaydi: faqat shu juftlar.
- Server tomonda (28.7): `eski` faqat o'z modelga; OpenAI zaxirasi gapni ko'radi (ochiq xavf o'sha bandda).

### 29.7. Tahrirlanadigan tasdiqlash kartasi
- **Kartalar:** server ≤ 6 yozuv qaytaradi; har biri alohida karta, ketma-ket ("1 / 3" ko'rsatkichi faqat 2 va undan ko'p kartada). Karta saqlansa yoki "Bekor qilish" bosilsa keyingisiga o'tadi. Hammasi tugagach Asosiyga qaytadi (yangilanadi) va xabar: "N ta yozuv saqlandi" (N — saqlanganlar soni; hech narsa saqlanmasa xabar yo'q).
- **Ogohlantirish bloki** (sariq; yorug'/qorong'i tokenlar `--gp-ogoh-*`): tepasida DOIM "AI adashishi mumkin: summani tekshiring.", undan keyin serverning `ogohlantirish` qatorlari (≤ 5 ta, har biri ≤ 160 belgi).
- **Maydonlar (hammasi tahrirlanadi):** Tur [Xarajat | Daromad | Qarz | O'tkazma]; Qarzda ikkinchi qator [Berdim | Oldim | Qaytardim | Qaytarildi]; Summa (katta, mingliklar ajratgich bilan); Kategoriya (faqat xarajat/daromad; shu tur bo'yicha filtrlangan faol kategoriyalar); Hisob (faol hisoblar; qarzda "Pul qaysi hisobdan chiqdi" (Berdim, Qaytardim) yoki "Pul qaysi hisobga tushdi" (Oldim, Qaytarildi)); O'tkazmada "Qaysi hisobdan" va "Qaysi hisobga"; Qarzda "Kim" (Berdim: "Kimga", Oldim: "Kimdan"; mavjud qarz shaxslari `datalist` tavsiyasi sifatida: qarz shakli shaxs maydoniga tavsiya bermagani uchun bu yangi, lekin Qaytardim/Qaytarildi'da mavjud qarzga mos kelishi uchun zarur); Sana (sana tanlagich, kelajak tanlanmaydi); Izoh (≤ 200).
- **Tur almashsa:** summa, izoh, sana, hisob saqlanadi (`GapSof.turAlmashtir`); kategoriya faqat yangi tur uchun mos bo'lsa saqlanadi (amalda: tur o'zgarmasa), aks holda bo'shatiladi. Qarzga o'tilsa amal "Berdim". Qarz amali almashsa hamma maydon qoladi.
- **Majburiy maydonlar:** summa, tur uchun kerakli kategoriya/hisob, qarzda kim va hisob, o'tkazmada ikkala hisob. To'ldirilmagani qizil "Tanlang"/"Kiriting" bilan belgilanadi. "Saqlash" tugmasi hech qachon `disabled` emas: bosilganda hamma to'ldirilmagan maydon xatosini ko'rsatadi va SAQLAMAYDI. Keyin mavjud tekshiruvlar (summa noldan katta, yozuv vaqti hozirdan keyin bo'lmasin, qaytarish summasi qolgan qarzdan oshmasin va h.k.) ham o'sha maydon ostida chiqadi.
- **Saqlash (yangi yozish yo'li YO'Q).** Tekshiruv mavjud `Calc` funksiyalari bilan: oddiy yozuv va o'tkazma — `Calc.yozuvniTayyorlash` + `yozuvniSaqlash` (yozuv qo'shish shakli bilan bir xil); Berdim/Oldim — `Calc.qarzniTekshir` + `yangiQarzObyekti` + `qarzniSaqlash` (qarz shakli bilan bir xil); Qaytardim/Qaytarildi — `Calc.tolovniTekshir` + `tolovQoshilganQarz` + `qarzniSaqlash` (to'lov shakli bilan bir xil). Shuning uchun sinxronlash (outbox), hisob qoldig'i va hisobotga ta'siri qo'lda qo'shilgan yozuv bilan bir xil (qarz amallari hisobotda 20.4 qoidasi bo'yicha). Ikki marta bosishdan himoya (karta bayrog'i). Saqlab bo'lmasa xato kartada ko'rinadi, karta qoladi.
- **Vaqt:** sana bugun bo'lsa soat — saqlash paytidagi hozirgi soat; boshqa sanada `00:00` (soat so'ralmaydi; kartada faqat sana).
- **Qaytardim / Qaytarildi:** yangi qarz emas, MAVJUD ochiq qarzga to'lov. "Kim" mavjud ochiq qarz egasiga mos kelishi shart (Qaytardim — "Oldim" qarzlari, Qaytarildi — "Berdim" qarzlari; harf kattaligi, bo'shliq va apostrofga e'tiborsiz); bir shaxsda bir nechta ochiq qarz bo'lsa eng ESKISIGA yoziladi. Mos qarz bo'lmasa "Bu shaxsda ochiq qarz topilmadi" ("Kim" ostida).

### 29.8. "Narx jami" qoidasi (server, 28.4)
Haqiqiy sinovda: "2 ta non va sut oldim 18 ming" -> model soni 2, narx 18 000 berib, summa 36 000 chiqargan (to'g'risi 18 000). Endi server (deterministik, AI emas) `soni` va `narx_matn` bor bo'lsa narxni faqat gapda dona narxini bildiruvchi belgi bo'lsa dona narxi deb oladi; aks holda `summa` = gapdagi summa, `narx = null`, ogohlantirish "Summa jami deb olindi". Misollar (sinov: `test.mjs`): "2 ta non va sut oldim 18 ming" -> 18 000; "kecha 2 ta tarvuz oldim, har biri 25 ming" -> 50 000 (narx 25 000); "3 ta kitob oldim 90 ming" -> 90 000; "2 tadan 25 mingdan oldim" -> 50 000 (dona narxi). Belgi ro'yxati kichik va cheklangan: ro'yxatda yo'q ifoda ("narxi 25 ming") jami deb olinadi va kartada foydalanuvchi tuzatadi.

### 29.9. Sinov
- Server: `node --test supabase/functions/yordamchi/test.mjs` — 58 tekshiruv (yangisi: "narx jami"; "dona narxi" kutgan eski tekshiruvlar belgili gap bilan yangilandi).
- `tests.html`: 14 ta yangi (so'rov tanasi va limitlar, `eski`, moslash: xarajat, daromad, qarz 4 turi, o'tkazma, majburiy maydonlar, tur almashganda kategoriya, saqlashga tayyorlash, summa formati, xato matnlari, kutish chegarasi, ekran: bo'sh gap, kutish va ikki marta bosish, bitta va ko'p kartali ketma-ketlik, xato holatlari, chiqishda tasdiq, maxfiylik va fayllar). Soxta server, tarmoqsiz.
- `tools/gap-brauzer-sinovi.js`: HAQIQIY ilova va IndexedDB, soxta server javobi; 360 px yorug' va qorong'i rejimda (gorizontal aylanish yo'q, tugmalar ≥ 44 px, saqlash bazaga yozilishi, qarz, o'tkazma, qaytarish, ko'p karta, xatolar, internetsiz, telefon "orqaga"si), ekran rasmlari bilan. Uydirma ma'lumot (README, "Kompyuterda ishga tushirish").

### 29.10. Qabul qilingan taxminlar va ochiq masalalar
- **Haqiqiy server, haqiqiy model (Ollama), OpenAI zaxirasi va haqiqiy telefonda SINALMAGAN.** Sinovlar soxta server javobi bilan. Model xatolari (kategoriya, hisob, sana, summa, qarz turi) kartada tuzatiladi; server `summa_matn` ning gapda borligini tekshirmaydi (28.8), shuning uchun saqlash faqat tasdiqdan keyin.
- Mikrofon/ovoz keyingi PR da. Chatga yozuv qo'shish, v6 model, avtomatik saqlash, yozuvlar tarixini AI ga yuborish — qilinmaydi.
- "Gap bilan" tugmasi suzuvchi tugma ("+" yonida emas, "Ko'zlar" yonida): 29.3.
- Karta maydonlarida kategoriya va hisob oddiy tanlov ro'yxati (`select`), ikonlarsiz: qo'lda qo'shishdagi katak tanlovi sig'maydi (karta ichida ko'p maydon bor).
- Ko'p yozuvli gapda har karta alohida saqlanadi: 2-karta saqlab bo'lmasa, 1-karta allaqachon saqlangan qoladi (qaytarib olinmaydi; Tarixdan o'chiriladi).
- Qaytarish eng eski ochiq qarzga yoziladi; summa shu qarzning qolganidan oshsa xato chiqadi (bir nechta qarzga bo'lib yozilmaydi).
- Gapdagi sana (kecha, 3 kun oldin) serverda hisoblanadi, ilova faqat qurilma sanasini yuboradi; sana tanlagich brauzer lokalida ko'rinadi.


## 30. Gap kartasi: Soat maydoni va oxirgi ishlatilgan hisob (0.36.1)

Faqat ilova qismi (`js/gap-sof.js`, `js/gap.js`, `js/ui.js`, `style.css`). Server (Edge Function), IndexedDB sxemasi, server jadvallari, sinxronlash va zaxira formati O'ZGARMAGAN; qo'lda qo'shish ekrani ham o'zgarmagan.

### 30.1. Soat maydoni
- Yozuvlar soatni allaqachon saqlaydi: `sana` ("YYYY-MM-DD") va `vaqt` ("HH:MM") alohida maydonlar (qarz va to'lovda ham). Shuning uchun YANGI maydon, migratsiya va sinxronlash o'zgarishi YO'Q; eski yozuvlar buzilmaydi.
- Kartada "Sana" yonida (bir qatorda, 360 px da ikki teng ustun) "Soat" maydoni (`type="time"`, HH:MM). Standart qiymat — gap tahlil qilingan paytdagi qurilmaning hozirgi soati. Foydalanuvchi o'zgartira oladi. Model soat chiqarmaydi, serverga tegilmagan.
- **Saqlashda:** soat kiritilgan bo'lsa (yaroqli `HH:MM`) o'sha soat yoziladi (boshqa sanada ham). Soat bo'sh qoldirilsa ESKICHA: sana bugun bo'lsa saqlash paytidagi hozirgi soat, aks holda `00:00`. Yaroqsiz qiymat ("Soatni to'g'ri kiriting") rad etiladi.
- **Kelajak:** sana + soat hozirdan keyin bo'lsa mavjud `Calc` tekshiruvi rad etadi (xato matni sana maydoni ostida chiqadi); qarz va to'lovga ham tegishli (qaytarish muddati bundan mustasno).
- Tur almashsa soat saqlanadi.

### 30.2. Oxirgi ishlatilgan hisob
- Gapda hisob aytilmagan (hisob bo'sh) bo'lsa, kartada "Tanlang" o'rniga shu YOZUV TURI bo'yicha oxirgi ishlatilgan hisob oldindan tanlanadi. Turlar alohida eslab qolinadi: xarajat, daromad, qarz (Berdim/Oldim/Qaytardim/Qaytarildi umumiy), o'tkazma (ikkala hisob: "qaysi hisobdan" va "qaysi hisobga").
- **Model topgan hisob ustun:** hisob bo'sh bo'lsagina oxirgisi qo'yiladi. O'tkazmada ikkinchi hisob birinchisiga teng bo'lsa qo'yilmaydi.
- Eslab qolingan hisob endi faol bo'lmasa (o'chirilgan yoki arxivlangan) yoki noma'lum bo'lsa — "Tanlang" qoladi. Buzuq saqlangan qiymat xato bermaydi.
- Tur almashtirilganda hisob bo'sh bo'lsa, yangi tur uchun oxirgi hisob qo'yiladi (to'ldirilgan hisob saqlanadi).
- Foydalanuvchi baribir o'zgartira oladi. **Avto-saqlash YO'Q:** "Saqlash" avvalgidek qo'lda bosiladi.
- Oxirgi hisob faqat karta MUVAFFAQIYATLI saqlanganda yangilanadi (to'ldirilgan hisob turi bo'yicha yoziladi).

### 30.3. Qayerda saqlanadi
Faqat shu qurilmada, `localStorage` kaliti `moliya-oxirgi-hisob` (qiymat: `{ tur: { hisob, hisob2 } }`, faqat hisob identifikatorlari). Hamma `localStorage` chaqiruvi `try/catch` ichida (maxfiy rejimda ishlamasa, "Tanlang" qoladi). IndexedDB, zaxira, Excel, sinxronlash (outbox) va serverga TUSHMAYDI. Saqlash ui.js da (gap.js va gap-sof.js xotiraga tegmaydi: 29.6 maxfiylik sinovi shuni tekshiradi); `moliya-` prefiksi tufayli PIN tiklashda boshqa qurilma kalitlari qatori tozalanadi. Gap matni hali ham hech qayerda saqlanmaydi.

### 30.4. Sinov
`tests.html`: 2 ta yangi (`GapSof` soat maydoni; oxirgi ishlatilgan hisob). Brauzer sinovi `tools/gap-brauzer-sinovi.js` yangi maydonlarga moslanmagan; haqiqiy telefonda sinalmagan.

## 31. Gap ekranida mikrofon: ovozdan matn (0.37.0)

Ma'lumot tuzilishi (IndexedDB, server jadvallari), sinxronlash va zaxira formati O'ZGARMAGAN. O'zgargan: `js/gap.js`, `js/gap-sof.js`, `js/yordamchi.js` (`ovoz_yoq` xatosi), `style.css`, `supabase/functions/yordamchi/index.ts` (yangi `ovoz` rejimi) va `supabase/README.md` (7-bo'lim). **Funksiyani Dashboard'ga qayta joylash va 2 ta yangi Secret kiritish kerak.**

### 31.1. Oqim (ilova)
- Gap yozish maydonining o'ng yonida yumaloq mikrofon tugmasi (48 px, `aria-label="Ovoz bilan yozish"`, mavjud `yo-doira` uslubi va ranglari; yorug'/qorong'i rejimga mos). **Maket:** topshiriqda eslatilgan maket repozitoriyda ham, suhbatda ham yo'q edi, shuning uchun mavjud dizayn tokenlari bilan eng sodda variant tanlandi (taxmin; foydalanuvchi maketini bersa moslanadi).
- **Bosilsa** yozish boshlanadi: tugma qizil (`--xarajat`) va "to'xtatish" belgisiga o'zgaradi (`aria-pressed`, `aria-label="Yozishni to'xtatish"`), maydon ostida qizil nuqta va sekundomer "0:07 / 0:30". **Qayta bosilsa** to'xtaydi. **30 soniyadan** keyin o'zi to'xtaydi.
- To'xtagach holat "Tinglanyapti…" (aylanuvchi belgi, `aria-busy`); audio serverga ketadi; javob matni gap maydonidagi mavjud matnga **qo'shiladi** (ustiga yozilmaydi, 300 belgigacha) va maydonga fokus beriladi. **Avtomatik yozuvga aylantirilmaydi:** foydalanuvchi matnni tahrirlaydi va o'zi "Yozuvga aylantirish" ni bosadi (29-band oqimi o'zgarmagan).
- Yozish yoki tinglash paytida "Yozuvga aylantirish" bosilsa xabar: "Avval yozishni to'xtating." / "Ovoz matnga aylanmoqda, biroz kuting." Ekran yopilsa (Orqaga, Escape, telefon "orqaga"si) yoki karta bosqichiga o'tilsa yozuv BEKOR qilinadi va mikrofon qo'yib yuboriladi (brauzer mikrofon indikatori o'chadi); serverga hech narsa ketmaydi.
- **Format** qurilmaga qarab (`GapSof.ovozFormatiTanla`, `MediaRecorder.isTypeSupported`): `audio/webm;codecs=opus` -> `audio/webm` -> `audio/mp4` (iPhone/Safari) -> `audio/ogg;codecs=opus`; hech biri bo'lmasa qurilma o'zi tanlaydi va haqiqiy `mimeType` yuboriladi.
- Ruxsat so'rovi faqat tugma bosilganda (brauzer o'zi so'raydi). Mikrofon HTTPS yoki `localhost` da ishlaydi (ilova allaqachon shunday).

### 31.2. Xatolar (qisqa, o'zbekcha; gap maydoni o'zgarmaydi, qayta urinsa bo'ladi)
| Holat | Matn |
|---|---|
| Mikrofon ruxsati rad etildi | Mikrofon ruxsati rad etildi. Brauzer sozlamasidan ruxsat bering. |
| Mikrofon yo'q | Mikrofon topilmadi. |
| Qurilma/brauzer qo'llamaydi | Bu qurilmada ovoz yozib bo'lmaydi. Gapni yozib kiriting. |
| Mikrofon band/ochilmadi | Mikrofonni boshqa ilova ishlatyapti yoki ochib bo'lmadi. Qayta urinib ko'ring. |
| Ovoz eshitilmadi (qisqa yozuv < ~1 KB yoki server `ovoz_yoq`) | Ovoz eshitilmadi. Yana urinib ko'ring. |
| Ovoz juda katta (ilovada > 1.9 MB yoki server `AI_HAJM`) | Ovoz juda uzun. Qisqaroq ayting. |
| Internet yo'q | Internet kerak. Ulanib, qayta urinib ko'ring. (so'rov ketmaydi) |
| Tarmoq, limit, vaqt, ruxsat | 29.5 dagi matnlar (`NETWORK`, `AI_LIMIT`, `VAQT`, `AUTH_EXPIRED`, `AI_RUXSAT`) |
Mijoz kutish chegarasi 60 s (`VAQT`).

### 31.3. Server: `rejim: "ovoz"`
- **Kirish:** `{ rejim:"ovoz", audio: <base64>, mime: "audio/webm"|"audio/mp4"|"audio/ogg"|"audio/aac"|"audio/mpeg"|"audio/wav"|"audio/x-m4a" }` (`;codecs=...` qismi olib tashlanadi). **Hajm:** audio asl hajmi 2 MB (2 097 152 bayt) dan oshsa `AI_HAJM` (HTTP 413); so'rov tanasi ~2.8 MB dan oshsa ham (dekodlashdan oldin, `Content-Length` va haqiqiy uzunlik bo'yicha). Noto'g'ri mime/base64/bo'sh audio: `AI_KIRISH` (400).
- **Himoya o'zgarmagan va OVOZDA ham bir xil:** JWT (Authorization), `AI_RUXSAT_EMAIL` ruxsat ro'yxati, kunlik limit (`ai_limit_oshir`, 200). **Ovoz so'rovi limitda 1 ta so'rov** (matn so'rovi bilan teng); hajm/ruxsat/kirish xatolarida limit sanalmaydi (limit tekshiruvidan oldin rad etiladi).
- **Gemini:** `POST https://generativelanguage.googleapis.com/v1beta/models/<GEMINI_MODEL>:generateContent`; kalit `x-goog-api-key` sarlavhasida (URL ga, javobga, logga tushmaydi). Tana: `contents[0].parts = [{ text: PROMPT }, { inline_data: { mime_type, data } }]`, `temperature: 0`, `maxOutputTokens: 400`. `PROMPT`: "Bu o'zbekcha ovozli xabar. Aytilganini so'zma-so'z lotin yozuvida yoz. Faqat matnni qaytar, izoh qo'shma. Raqamlarni aytilganidek qoldir." Kutish chegarasi 25 s.
- **Secrets:** `GEMINI_API_KEY` (shart), `GEMINI_MODEL` (ixtiyoriy, standart `gemini-2.5-flash`). Nom `[A-Za-z0-9._-]` bilan cheklangan (URL ga begona qism qo'shib bo'lmasin). Qadamlar: `supabase/README.md` 7-bo'lim.
- **Chiqish:** `{ ok:true, matn }` (matn tozalanadi, bo'shliqlar birlashtiriladi, ≤ 600 belgi). Gap eshitilmasa (bo'sh javob, bloklangan, nomzod yo'q): `200 { ok:false, sabab:"ovoz_yoq" }`. Boshqa xatolar mavjud shaklda `{ xato:{ kod, sabab } }`: `AI_PROVAYDER` (kalit/model yo'q, Gemini HTTP xatosi; 502), `NETWORK` (503), `AI_HAJM` (413), `AI_LIMIT` (429), `AI_RUXSAT`, `AI_KIRISH`. Ilovada `Yordamchi.chaqir` `ok:false/ovoz_yoq` ni `OVOZ_YOQ` xatosiga aylantiradi.
- **Ovoz matni sonlarga aylantirilmaydi:** server uni faqat qaytaradi; summani keyingi bosqichdagi `yozuv` rejimi (28-band, `sonOgir`) chiqaradi, shuning uchun 22.1 qoida ("AI raqam hisoblamaydi") o'zgarmagan.

### 31.4. Maxfiylik
- **Audio telefonda ham, serverda ham SAQLANMAYDI:** telefonda faqat xotirada (`MediaRecorder` bo'laklari -> base64), yuborilgach yoki bekor qilinsa tashlanadi (`localStorage`, `IndexedDB`, fayl, `URL.createObjectURL` ishlatilmaydi; sinov kod matnini shunga tekshiradi). Serverda faqat so'rov davomida o'zgaruvchida turadi; log, jadval va kesh yo'q (`index.ts` da `console.*` yo'q). Matn ham loglanmaydi.
- **Audio Google Gemini'ga yuboriladi** (uchinchi tomon). Google shartlari va bepul/to'lovli daraja farqi (ma'lumotdan model yaxshilash uchun foydalanish) foydalanuvchi mas'uliyati: `supabase/README.md` 7.1. Bu 28.7 dagi "gap OpenAI zaxirasiga ketishi mumkin" xavfiga o'xshash ochiq xavf.
- Kalit faqat Supabase Secrets'da; ilovaga, repoga, javobga va logga tushmaydi (server sinovi tekshiradi).

### 31.5. Sinov
- Server: `node --test supabase/functions/yordamchi/test.mjs` — 65 tekshiruv (7 ta yangi: Gemini chaqiruvi soxta javob bilan, model sozlamasi, hajm, kirish, ruxsat/limit, xatolar, maxfiylik).
- `tests.html`: 5 ta yangi (format, sekundomer, xato matnlari, matn qo'shish; yozish-to'xtatish-matn tushishi; 30 s chegarasi va ekran yopilganda bekor; xatolar; kod maxfiyligi), jami 568 / 568. Soxta yozgich bilan.
- `tools/gap-ovoz-brauzer-sinovi.js`: HAQIQIY `MediaRecorder` (Chromium soxta mikrofon qurilmasi) va haqiqiy ilova, soxta server javobi; 360 px yorug'/qorong'i (tugma ≥ 44 px, qizil holat, sekundomer, serverga ketgan tana, matn tushishi, xatolar, "Tinglanyapti…", ruxsat rad etilishi), ekran rasmlari bilan: 32 tekshiruv.

### 31.6. Qabul qilingan taxminlar va ochiq masalalar
- **Haqiqiy Gemini, haqiqiy telefon (ayniqsa iPhone Safari `audio/mp4`) va haqiqiy o'zbekcha nutq bilan SINALMAGAN.** Gemini rasmiy hujjatlari ushbu muhitdan ochilmadi: standart model `gemini-2.5-flash` ning hozirgi barqarorligi va `audio/webm` / `audio/mp4` qabul qilinishi tekshirilmagan; hujjatlarda ro'yxat WAV, MP3, AIFF, AAC, OGG, FLAC edi (webm/mp4 ro'yxatda aniq ko'rinmadi). Gemini mime'ni rad etsa foydalanuvchi "Yordamchi hozir javob bera olmayapti" ko'radi; shunda formatni (mijozda) yoki modelni (`GEMINI_MODEL`) almashtirish kerak.
- Gemini o'zbekcha gapni xato yozishi mumkin: matn maydonga tushadi va yozuvga aylantirishdan oldin tahrirlanadi.
- Ovoz so'rovi uchun alohida kunlik limit yo'q: umumiy 200 limitga 1 ta bo'lib sanaladi.
- Mikrofon faqat gap ekranida (chat va qo'lda qo'shish o'zgarmagan). Gap ekrani yopilsa yozuv saqlanmaydi.
- Yozish paytida ilova boshqa bo'limga o'tkazilmaydi (ekran to'liq ekran), telefon bloklansa/fonga o'tsa brauzer yozishni to'xtatishi mumkin: bunda mavjud bo'lagi yuboriladi yoki "Ovoz eshitilmadi" chiqadi.

### 31.7. Gemini xatosining sababi va WAV (0.37.1)
- **Sabab ko'rinmasligi tuzatildi.** Server (`ovoz` rejimi) Gemini xato qaytarsa (HTTP != 200, JSON emas, bo'sh javob, tarmoq) Supabase logiga bitta `console.error` yozadi: `ovoz: gemini_400_mime http=400 mime=audio/webm xabar=<Gemini error.message, ≤ 300 belgi>`. Kalit (hatto xabar ichida bo'lsa ham `***` bilan almashtiriladi), audio base64 va tanilgan matn HECH QACHON loglanmaydi; bo'sh javobda faqat Gemini kodlari (`finish=…`, `block=…`). Bu `index.ts` dagi yagona `console.*` (sinov shuni tekshiradi).
- **Javobda `debug` maydoni:** `{ xato: { kod, sabab, debug } }`, `debug` faqat `[a-z0-9_]` (≤ 40): `gemini_<HTTP>` (400 va xabarda mime/format/unsupported bo'lsa `gemini_400_mime`), `gemini_json`, `gemini_tarmoq`, `gemini_kalit_yoq`, `gemini_model_nom`. Erkin matn (kalit, audio, tanilgan matn) bu maydonga tushmaydi. Boshqa rejimlar javobi o'zgarmagan. Ilova xatoni "… (kod: AI_PROVAYDER, sabab: gemini_400_mime)" shaklida ko'rsatadi.
- **WAV:** Gemini hujjatlaridagi audio formatlar ro'yxatida WAV, MP3, AIFF, AAC, OGG, FLAC bor, `webm` va `mp4` yo'q (hujjat ushbu muhitdan ochilmadi; qidiruv natijasiga ko'ra, 31.6). Shuning uchun ilova yozilgan audioni brauzer ichida (`OfflineAudioContext.decodeAudioData`, tarmoqsiz) **16 kHz, mono, 16 bit WAV** ga aylantirib yuboradi (`GapSof.wavYasa`; 30 s ≈ 960 KB < 1.9 MB), `mime: "audio/wav"`. Aylantirib bo'lmasa (brauzer decode qilmasa) asl format (webm/mp4) yuboriladi. Server `audio/wav` ni avvaldan qabul qiladi.
- **Sabab hali TASDIQLANMAGAN:** haqiqiy Gemini javobini ko'rmadim, shuning uchun WAV — hujjat ro'yxatiga asoslangan ehtimoliy tuzatish. Muammo davom etsa Supabase → Edge Functions → `yordamchi` → Logs dagi `ovoz: …` qatori va ilovadagi `sabab:` aniq javob beradi.
- **Funksiyani qayta joylash shart** (log va `debug` serverda).

## 32. Gap kartasida manba belgisi (0.38.0)

Faqat ilova qismi (`js/gap-sof.js`, `js/gap.js`, `style.css`). **Server (`index.ts`) O'ZGARMAGAN: qayta Deploy kerak emas.** Ma'lumot tuzilishi, sinxronlash, yangi so'rov yoki saqlash yo'q. AI yordamchi chat ekrani va qo'lda qo'shish ekraniga tegilmagan.

### 32.1. Qoida
- Server `yozuv` javobidagi `manba` (28.2: `"model"` = foydalanuvchining o'z modeli, `"openai"` = zaxira, `null`) ilovada avval tashlab yuborilgan edi; endi `yuborish()` uni `GapSof.kartaYasash(…, { manba })` orqali **shu javobdan yasalgan hamma kartalarga** uzatadi. `GapSof.manbaNomi`: faqat `model` va `openai` qabul qilinadi, qolgani (`null`, maydon yo'q, noma'lum qiymat) = `''`.
- **Manba noma'lum bo'lsa belgi umuman ko'rinmaydi** (izoh ham yo'q).
- Tur almashganda manba kartada qoladi (javobning manbasi o'zgarmaydi).

### 32.2. Ko'rinish (tasdiqlangan maket, B variant)
- Karta tepasida sarlavha "Tekshiring va saqlang" (`h2`, bu sarlavha avval kartada yo'q edi, maketga ko'ra qo'shildi; manba bo'lmasa ham ko'rinadi) va uning o'ng yonida kichik yumaloq belgi: ko'rinadigan o'lcham 26 px, 1 px chegara, ichida kichik yulduzcha (SVG). Tugmaning bosish maydoni 44 px (qoida: tugma ≥ 44 px), belgi uning ichida.
- **Rang:** `model` — yashil (`--gp-man-fon/-chegara/-matn`, yorug' va qorong'i rejimda alohida); `openai` — sariq (mavjud ogohlantirish tokenlari `--gp-ogoh-*`).
- **Bosilganda** karta ichida (sarlavha ostida) izoh qutisi ochiladi (neutral och fon, 12 px matn, `role="note"`), qayta bosilsa yopiladi. Tugma: `aria-label="Javob manbasi"`, `aria-expanded`, `aria-controls`; oddiy `button`, shuning uchun Enter/Space bilan ishlaydi, fokus halqasi bor. Boshida yopiq.

### 32.3. Matnlar
| Manba | Izoh qutisi |
|---|---|
| `model` | Gapni sizning modelingiz o'qidi. |
| `openai` | Sizning modelingiz javob bermadi, gapni OpenAI o'qidi (zaxira). |
| gap shu ekranda mikrofondan tushgan bo'lsa | yuqoridagiga qo'shimcha qator: Ovozdan matnni Gemini yozgan. |

### 32.4. Mikrofon bayrog'i
`holat.ovozdan` (faqat xotirada, `gap.js`): mikrofon matni gap maydoniga tushganda `true` bo'ladi. Tozalanadi: gap maydoni bo'shatilsa, misol chip'i bosilsa (gap butunlay almashadi), ekran yopilsa (holat o'chadi) va yangi ekran ochilganda (`false` dan boshlanadi). Foydalanuvchi ovozdan tushgan matnni tahrirlasa bayroq QOLADI (matnning asosi baribir ovoz). "Yozuvga aylantirish" bosilganda bayroq kartalarga ko'chiriladi. Bayroq hech qayerda saqlanmaydi va serverga yuborilmaydi.

### 32.5. Sinov
`tests.html`: 2 ta yangi (manbaga qarab matn va rang sinfi, noma'lum manba, ovozdan qatori, kartaga uzatish; karta ekrani: belgi, ochish/yopish, `aria-expanded`, mikrofon bayrog'ini tozalash), jami 571 / 571. `tools/gap-brauzer-sinovi.js` 360 px yorug'/qorong'i: belgi 26 px, tugma 44 px, sarlavhaning o'ng tomonida, klaviatura (Enter/Space), izoh 12 px, gorizontal aylanish yo'q (92 tekshiruv).

## 33. AI yordamchi: ChatGPT uslubidagi chat va suhbatlar tarixi (0.39.0)

Faqat ilova qismi (`js/chat-sof.js` yangi, `js/yordamchi.js`, `js/kirish.js` (faqat ism maydoni), `style.css`). **Server (`index.ts`) O'ZGARMAGAN: qayta Deploy kerak emas.** Boshqa ekranlarga tegilmagan. Server so'rovlari (reja, javob) va ularning tuzilishi avvalgidek.

### 33.1. Qaror o'zgardi (nega)
9-oktabrdagi qaror ("chat tarixi saqlanmasin", 24.x va 26.7) **almashtirildi**: foydalanuvchi suhbatlarni keyinroq qayta ochib davom ettirishni xohladi (ChatGPT kabi). Eski qatorlarga 24–26-bandlarda "33-band bilan almashtirilgan" belgisi qo'yilgan. Maxfiylik uchun shartlar quyida (33.3).

### 33.2. Maket (tasdiqlangan, A variant)
- **Tepa:** chapda ☰ menyu tugmasi (44 px), o'rtada chat nomi, o'ngda "Yangi chat" tugmasi (44 px). Bo'sh chatda nom o'rniga "Yangi chat".
- **Bo'sh chat:** o'rtada "Salom, <Ism>!" (18 px, qalin), ostida "Nima haqida bilmoqchisiz?" va mavjud 5 ta tayyor savol. Pastda yumaloq yozish maydoni (300 belgi limiti o'zgarmagan) va yumaloq yuborish tugmasi. Eski izoh "Faqat sizning yozuvlaringizdan javob beradi" olib tashlandi.
- **Yon panel** (☰ bosilganda chapdan, eni 78% (eng ko'pi 360 px), o'ng tomoni xira fon; fon bosilsa yoki Escape bilan yopiladi): "Yangi chat", "Suhbatlardan qidirish" (nom bo'yicha), guruhlar "Bugun", "Kecha", "Oxirgi 7 kun" (2–7 kun oldin), "Oldinroq". Qatorda nom (uzun bo'lsa qirqiladi) va o'ngda vaqt: bugun/kecha — `SS:DD`, boshqalari — "12-okt"; uch nuqta tugmasi (44 px) → menyu: "Nomini o'zgartirish", "O'chirish" (oldin tasdiq: "Suhbat o'chirilsinmi?", "Bekor qilish" / "O'chirish"). Yangisi tepada.
- **Chatdan chiqish:** maketda "Orqaga" tugmasi yo'q, shuning uchun panelning pastida "Ilovaga qaytish" tugmasi qo'shildi (iPhone'da Escape va "orqaga" yo'q). Android "orqaga" tugmasi va Escape avvalgidek chatni yopadi. **Qabul qilingan taxmin** (maketda aytilmagan).
- **Chat ichida:** savol o'ngda ko'k pufakda (mavjud rang), tagida `SS:DD` (11 px, kulrang). Javob mavjud kartochkalar bilan, tagida vaqt. Nom bosilsa (qalam belgisi bor) yozish maydoniga aylanadi: "Saqlash" va Enter saqlaydi, Escape bekor qiladi (chatni yopmaydi); 40 belgigacha, bo'sh nom qabul qilinmaydi ("Nom bo'sh bo'lmasligi kerak"). Panelda "Nomini o'zgartirish" shu qatorning o'zida shunday ishlaydi.
- Qorong'i rejim, 360 px, iPhone safe-area va klaviatura moslashuvi (visualViewport) saqlangan. Barcha tugma ≥ 44 px, `aria-label` berilgan. "Suhbatni tozalash" tugmasi olib tashlangan.

### 33.3. Mantiq va maxfiylik
- **Ism:** faqat Google hisobidagi `full_name` (bo'lmasa `name`), faqat birinchi so'z (`ChatSof.ismAjrat`). Email bo'lagi ishlatilmaydi; topilmasa "Salom!". Ism **faqat ekranda**: serverga, OpenAI'ga, logga va saqlangan suhbatga yozilmaydi (sinov shuni tekshiradi). `Kirish.holat().meta` = `{ full_name, name }` (avval `kirish.js` bu maydonni bermagan; boshqa o'zgarish yo'q).
- **Saqlash joyi:** `localStorage`, kalit `moliya-chat-suhbatlar` ("moliya-" bilan boshlanadi, shuning uchun "PINni unutdim" to'liq tozalashi uni ham o'chiradi). IndexedDB tanlanmadi: sxema o'zgarmasin (CLAUDE.md 3-band), chat xotirasi baribir ma'lumot bazasidan alohida. Hamma o'qish/yozish `try/catch` ichida; xotira ishlamasa chat shu seans davomida xotirada ishlayveradi. Joy yetmasa eng eski suhbatlar (ochiqdan tashqari) tashlanib qayta uriniladi.
- **Faqat qurilmada:** serverga yozilmaydi, sinxronlanmaydi, Excel eksport va zaxira faylga KIRMAYDI (`Data`, `xlsx.js` bu kalitni bilmaydi; sinov tekshiradi).
- **Karta = tuzilgan ma'lumot:** javob kartalari HTML emas, karta turi + natija (`kartalar`: `{ amal, … }`) sifatida saqlanadi va ochilganda mavjud `YordamchiKarta.yasa` bilan qayta chiziladi. Saqlanadigan xabar turlari: savol, javob, xato (kutish saqlanmaydi); har xabarda vaqt `t` (ms).
- **Yaratilish:** suhbat birinchi xabar yuborilgandagina yaratiladi (bo'sh suhbat saqlanmaydi). Nomi birinchi savoldan (bo'shliqlar bittaga, 40 belgigacha).
- **Ochilganda:** oxirgi suhbat ochilmaydi, bo'sh yangi chat ochiladi (chat yopilib qayta ochilsa ham). Tarixdan tanlab davom ettirish mumkin; davom ettirilgan suhbatda AI xotirasi (oxirgi 3 savol-javob) **shu suhbatdan** olinadi (`ChatSof.xotiraYasash`), avvalgidek serverga `tarix` sifatida beriladi (26.7 dagi "xotira faqat o'zgaruvchida" qoidasi o'zgardi).
- **Cheklovlar:** ko'pi bilan 50 ta suhbat (yangi yaratilganda eng eskisi — oxirgi o'zgargan vaqti bo'yicha — o'chadi); bitta suhbatda ko'pi bilan 100 ta xabar (oshsa eng eskilari tashlanadi, ro'yxat doim savoldan boshlanadi — javob savolsiz qolmasin: **qabul qilingan taxmin**).
- **Akkaunt:** yozuv akkaunt id bilan bog'langan (`{ v: 1, akkaunt, suhbatlar }`). Boshqa akkaunt bilan kirilsa yoki yozuv buzuq/eski shaklda bo'lsa o'qishda tozalanadi; akkauntdan chiqilganda (kirgan → kirmagan) saqlangan suhbatlar darrov o'chadi (umumiy qurilma xavfsizligi). Akkauntsiz (id yo'q) holatda suhbat saqlanmaydi.
- **Kutayotgan javob:** boshqa suhbatga o'tilsa yoki yangi chat ochilsa, ketgan so'rovning javobi o'z suhbatiga yoziladi (ekranga chiqmaydi). Suhbat o'chirilgan yoki akkaunt almashgan bo'lsa tashlanadi. Server 403 (`AI_RUXSAT`) bo'lsa: shu savol olib tashlanadi (suhbat bo'sh qolsa o'chadi), chat yopiladi, tugma yashiriladi (24.x qoidasi).
- **Yopiq belgisi** (`moliya-yordamchi-yopiq`) o'zgarmagan.

### 33.4. Fayllar va sinov
- `js/chat-sof.js` — toza mantiq (DOM va xotirasiz): ism ajratish, nom olish/tekshirish, sana guruhlash, vaqt matni, cheklovlar, saqlash/o'qish shakli, akkaunt tozalash, AI xotirasi. `index.html` (`yordamchi-sof.js` dan oldin) va `sw.js` `royxat()` ga qo'shilgan.
- `tests.html`: 579 / 579 (yangi 8 ta; eski 3 ta test yangi maketga moslandi: salom, "Yangi chat" tugmasi, "setItem suhbat" taqiqi o'rniga kalit tekshiruvi).
- `tools/chat-brauzer-sinovi.js`: HAQIQIY ilova, soxta server va uydirma ism ("Sinov Foydalanuvchi"), 360 px yorug'/qorong'i, 100 tekshiruv: salom, tugmalar ≥ 44 px, panel eni, guruhlar va vaqtlar, qidiruv, menyu, nomni o'zgartirish, o'chirish tasdig'i, fon/Escape, davom ettirish (xotira shu suhbatdan), chiqilganda tozalash, gorizontal aylanish yo'qligi. Rasmlar ko'zdan kechirilgan.
- Tekshirilmagan: haqiqiy telefon (iPhone klaviaturasi, safe-area) va haqiqiy Google ismi bilan salom.

## 34. Statistika (1-qism, 0.40.0)

Faqat ilova qismi: **"Ko'proq" → "Statistika"** (to'liq ekran, "Orqaga" bilan). **Server o'zgarmagan, ma'lumot tuzilishi (sxema) o'zgarmagan, qayta Deploy kerak emas.** Yangi so'rov, baza yozuvi, sinxronlash yo'q. Boshqa ekranlarga tegilmagan (faqat "Ko'proq" ro'yxatiga bir qator qo'shildi).

### 34.1. Fayllar
- `js/stat-sof.js` — toza hisoblash mantiqi (DOM, xotira, soat yo'q: bugun tashqaridan beriladi). Hamma raqam mavjud `Calc` funksiyalaridan (`hisobot`, `diagrammaVaqt`, `taqqoslash`, `oyJami`, `foizlar`, `davrChegarasi`, ...).
- `js/stat.js` — ekran (SVG o'zimiz chizamiz, kutubxonasiz). `ui.js` ga faqat `statistikaEkrani()` va menyu qatori qo'shilgan; yozuvlar `hisobotYozuvlari()` dan (yozuvlar + qarz amallari).
- `js/ikonlar.js` ga Tabler ikonlari qo'shildi: `chart-bar`, `chart-area`, `chart-pie`, `arrow-up`, `arrow-down`, `chevron-left`, `chevron-right`, `chevron-down` (`chart-line` bor edi). Emoji yo'q.
- `index.html` (`?v=0.40.0`) va `sw.js` `royxat()` ga ikkala fayl qo'shilgan.

### 34.2. Umumiy qoidalar
- **Qarzlar hisobotdagi qoida bilan** (19-band, 27-band): Olingan qarz — kirim, Berilgan qarz — chiqim (olingan qarzni qaytarish ham chiqim, berilgan qarz qaytsa kirim). O'tkazma va daromad xarajat statistikasiga kirmaydi. "Berilgan qarz" kategoriyasi ro'yxatda alohida qator bo'lib ko'rinadi.
- **Jami = Asosiy "Naqd pul oqimi" xarajati** (`Calc.oyJami`); grafikning "Oy" jami ham shu qiymat. Sinov: `StatSof.oyXarajati` = `Calc.oyJami`, brauzer sinovida ekrandagi "Jami" Asosiy sahifadagi son bilan solishtirilgan.
- **Tanlangan oy** (tepadagi oy chiplari, Tarixdagi chiplar uslubida, eng eskisidan bugungisigacha, kamida 12 oy) hamma kartalarni boshqaradi. Grafik davri ham shu oyga bog'langan: chip bosilsa grafik sanasi joriy oyda — bugun, boshqa oyda — oyning oxirgi kuni; grafikdagi ‹ › bilan davr surilsa chip ham ko'chadi. Kelajakka chiqib bo'lmaydi; orqaga — birinchi yozuv davrigacha.
- **"Hozirgi kun" (marka):** tanlangan oy joriy bo'lsa — bugun, o'tgan oy bo'lsa — uning oxirgi kuni. Kartalar 3 va 4 shu kungacha hisoblanadi.
- Summalar yashirilgan (••••, Asosiy "ko'zcha") bo'lsa statistikadagi summalar ham yashiriladi.

### 34.3. Kartalar
**1) Xarajat grafigi.** Tepada "Xarajat grafigi" va ochiladigan bitta tugma (Ustun / Chiziq / Maydon / Doira, har birida ikonka; Escape va tashqariga bosish yopadi). Ostida davr tugmalari Kun / Hafta / Oy / Yil, ‹ davr nomi ›, "Jami: N so'm".
- **Kun:** 6 ta 4 soatlik oraliq (0–4, 4–8, …, 20–24), yozuvning `vaqt` maydonidan. Vaqti yo'q (yoki noto'g'ri) yozuvlar ustunlarga kirmaydi; ostida izoh "Vaqti yozilmagan yozuvlar kunlik grafikka kirmaydi." (Kun davrida doim ko'rinadi). **Qabul qilingan taxmin:** "Jami" kun uchun HAMMA xarajatni (vaqtsizlarni ham) sanaydi, shunda Jami hamma davrda bir xil qoidada. Eslatma: eski yozuvlarda vaqt `00:00` bo'lib ko'chgan bo'lsa, ular 0–4 oraliqqa tushadi (vaqti "bor" hisoblanadi).
- **Hafta:** dushanbadan yakshanbagacha 7 ustun. **Oy:** oyning kunlari, yorliqlar har 3-sida (1, 4, 7, …). **Yil:** 12 oy. Y o'qi — `Calc.chiroyliTiklar`, qisqa yozuv ("100 ming", "1,2 mln"). Ustun bosilsa (yoki Enter) qiymati tagida chiqadi.
- **Doira:** faqat xarajat ulushi (kategoriyalar bo'yicha), HAR DOIM tanlangan oy bo'yicha: doira tanlanganda davr tugmalari xira (o'chiq) bo'ladi va ‹ › oyma-oy suradi. Legenda ko'pi bilan 6 ta: 6 tadan ko'p kategoriya bo'lsa eng kattalari 5 ta + qolganlari "Boshqa"ga qo'shiladi (aniq 6 ta bo'lsa birlashmaydi). Foizlar `Calc.foizlar` bilan, yig'indisi 100.
- **Saqlash:** tur va davr `localStorage` da, kalit `moliya-stat-grafik` (`{"tur","davr"}`), hamma o'qish/yozish `try/catch` ichida; yaroqsiz yozuv bo'lsa boshlang'ich (Ustun, Oy). Ekran har ochilganda sana — bugun. "PINni unutdim" to'liq tozalashi bu kalitni ham o'chiradi ("moliya-" prefiksi).
- Yozuv bo'lmasa "Bu davrda yozuv yo'q."

**2) Kunlik o'rtacha xarajat.** Sizning o'rtachangiz = tanlangan oyning 1-kunidan marka kunigacha xarajat / o'sha kunlar soni (joriy oyda bugun ham sanaladi). Katta raqam o'ngda. 4 ta teng katak, har birida foiz + strelka, summa, nomi:
| Katak | Taqqoslanadigan qiymat |
|---|---|
| Shu hafta | marka kuni tushgan haftaning (dushanbadan) marka kunigacha kunlik o'rtachasi (o'tgan kunlar soniga bo'lib) |
| O'tgan oy shu kuni | o'tgan oyning AYNAN shu sanasidagi bitta kun xarajati (o'tgan oy qisqa bo'lsa — uning oxirgi kuni) |
| O'tgan oy | o'tgan oyning kunlik o'rtachasi (oy xarajati / oy kunlari) |
| Hamma vaqt | birinchi yozuv (daromad yoki xarajat) kunidan marka kunigacha xarajat / kunlar soni |
- **Foiz** = sizning o'rtachangiz taqqoslanayotganiga nisbatan: `Calc.taqqoslash(sizniki, taqqoslanadigan)` (yaxlitlangan butun foiz). Baland — qizil, strelka tepaga (`arrow-up`); past — yashil, strelka pastga (`arrow-down`); 0% — kulrang, strelkasiz. Taqqoslanadigan qiymat 0 bo'lsa foiz o'rniga "—" (strelkasiz). Summalar butun so'mga yaxlitlanadi.
- **Taxmin kartasi qo'shilmagan** (talab shunday).

**3) Eng qimmat kun.** Sarlavha o'ngida eng qimmat kun nomi (qizil: "Shanba" yoki "15-kun"). Ikki bo'lakli almashtirgich "Hafta kuni" | "Oy kuni" (har ochilganda "Hafta kuni").
- Hafta kuni: 7 ustun (Du…Ya), eng qimmati qizil. Izoh: "Shanba kuni o'rtacha N so'm sarflaysiz (oxirgi 3 oy)."
- Oy kuni: 1–31 ustun (yorliqlar siyrak), eng qimmati qizil. Izoh: "Oyning N-kuni eng qimmat: o'rtacha X so'm (oxirgi 3 oy)."
- **O'rtacha oxirgi 3 oy:** tanlangan oy va undan oldingi 2 oyning 1-kunidan marka kunigacha (birinchi yozuvdan oldingi kunlar sanalmaydi, aks holda yangi foydalanuvchida o'rtacha sun'iy past chiqardi). Har hafta kuni uchun: o'sha hafta kunidagi jami xarajat / shunday kunlar soni; oy kuni uchun: shu raqamli kunlardagi jami / shunday kunlar soni (31-kun faqat 31 kunlik oylarda sanaladi). Teng bo'lsa birinchisi (dushanba, 1-kun) tanlanadi. Oyna ichida xarajat bo'lmasa "Hali yetarli ma'lumot yo'q."

**4) Kategoriyalar o'tgan oyga nisbatan.** Shu oyning top 5 xarajat kategoriyasi (summasi bo'yicha; qarz kategoriyasi ham qatnashadi). Qatorda: ikon, nom, shu oy summasi; o'ngda strelka + foiz, ostida farq so'mda ("+190 000" / "−52 000"). Ko'proq — qizil, strelka tepaga; kamroq — yashil, strelka pastga; o'zgarmagan — "0%". O'tgan oyda 0 bo'lsa foiz o'rniga "yangi" (qizil, tepaga). Taqqoslash: butun shu oy (joriy oyda hozirgacha) butun o'tgan oyga.

### 34.4. Sinov
- `tests.html`: 588 / 588 (yangi 9 ta, uydirma raqamlar: davr bo'laklari, kunlik o'rtacha, o'tgan oy shu kuni, foiz va 0 holat, eng qimmat kun, kategoriya farqi, jami = Asosiy, surish va oy chiplari, tanlovni o'qish, ekran (DOM) va kod/fayl/CSS tekshiruvlari).
- `tools/stat-brauzer-sinovi.js`: HAQIQIY ilova, uydirma yozuvlar, 360 px yorug'/qorong'i, 100 tekshiruv (Jami Asosiy bilan teng, tugmalar ≥ 44 px, gorizontal aylanish yo'q, hamma tur va davr, doira legendasi 100%, ‹ ›, saqlangan tanlov, eng qimmati qizil). Rasmlar ko'zdan kechirilgan.
- Tekshirilmagan: haqiqiy telefon va haqiqiy ma'lumot bilan katta tarix (ko'p yillik) tezligi.

### 34.5. Grafikka daromad qo'shildi (0.41.0)

Faqat ilova qismi (`js/stat-sof.js`, `js/stat.js`, `style.css`). **Server o'zgarmagan, ma'lumot tuzilishi o'zgarmagan, qayta Deploy kerak emas.** 34.3 dagi "Xarajat grafigi" kartasi almashtirildi; boshqa kartalar (kunlik o'rtacha, eng qimmat kun, kategoriyalar farqi) o'zgarmagan.

- **Nomi:** "Daromad va xarajat grafigi". Tur (Ustun, Chiziq, Maydon, Doira), davr (Kun, Hafta, Oy, Yil) va ‹ › avvalgidek.
- **Seriya katakchalari** (davr tugmalari va ‹ › ostida, ikkita yonma-yon): chapda "Daromad" (`#1D9E75`), o'ngda "Xarajat" (`#D85A30`); har birida rangli kvadrat, nomi va shu DAVR uchun jami summa (summa yashirilgan bo'lsa ••••). Katakning bosish maydoni ≥ 44 px. Ranglar ikkala rejimda bir xil (tasdiqlangan maket).
- **Yashirish:** katak bosilsa seriya grafikdan yashiriladi (katak xira, `aria-pressed="false"`), qayta bosilsa qaytadi. **Kamida bittasi ko'rinib turadi:** oxirgi ko'rinib turgani bosilsa hech narsa o'zgarmaydi (`aria-disabled`). Yashirilgan seriyaning jami katakda baribir ko'rinadi.
- **Saqlash:** `moliya-stat-grafik` kalitiga qo'shildi: `{"tur","davr","daromad":true|false,"xarajat":true|false,"ulush":"xarajat"|"daromad"}` (hamma o'qish/yozish `try/catch` ichida). Eski saqlangan yozuv (faqat tur va davr) buzilmaydi: ikkala seriya ko'rinadi, ulush — xarajat. Ikkalasi yashirin bo'lgan yaroqsiz yozuv ikkalasi ko'rinadigan holatga qaytariladi. (`ulush` — doira tanlovi, qo'shimcha: ham eslab qolinadi.)
- **Chizish** (SVG): Ustun — har oraliqda juft ustun (daromad chapda, xarajat o'ngda; bitta seriya ko'rinsa bitta kengroq ustun); Chiziq — ikki chiziq, nuqtalar bilan; Maydon — ikki yarim shaffof maydon + chiziq (nuqtalar faqat ≤ 12 oraliqda). **Yuqori chegara (y o'qi) faqat ko'rinib turgan seriyalar bo'yicha** hisoblanadi, ikkalasiga umumiy shkala. Ustun/oraliq bosilsa (yoki Enter) ko'rinib turgan seriyalarning qiymati tagida chiqadi.
- **Doira:** katakchalar o'rniga ikki bo'lakli almashtirgich "Xarajat ulushi" | "Daromad ulushi" (boshlang'ich: Xarajat ulushi), tagida "Jami: …". Daromad ulushi — daromad kategoriyalari/manbalari bo'yicha (`Calc.hisobot().daromadTaqsimoti`; "Olingan qarz" ham manba sifatida qatnashadi). Legenda ≤ 6 ta, qolgani "Boshqa", foizlar yig'indisi 100 (34.3 dagi qoida). Doira HAR DOIM tanlangan oy bo'yicha; davr tugmalari xira.
- **Hisoblash:** daromad va xarajat hisobotdagi qoida bilan (19-, 27-band): Olingan qarz — kirim, Berilgan qarz — chiqim (olingan qarzni qaytarish — chiqim, berilgan qarz qaytsa — kirim); o'tkazma kirmaydi. **Jami daromad va jami xarajat Asosiy "Naqd pul oqimi" bilan bir xil** (`Calc.oyJami`; sinov: `StatSof.oyDaromadi` / `oyXarajati`, brauzer sinovida ekrandagi ikkala jami Asosiy sahifadagi bilan solishtirilgan).
- **Kun grafigi:** vaqti yo'q yozuvlar (daromad ham, xarajat ham) ustunlarga kirmaydi, izoh saqlangan; "Jami" ularni sanaydi (34.3 dagi qaror). Daromadning kundagi oralig'i ham yozuvning `vaqt` maydonidan.
- **Bo'sh holat:** ko'rinib turgan seriyalarda davrda hech narsa bo'lmasa "Bu davrda yozuv yo'q." (masalan, xarajat yashirilgan va bu haftada daromad yo'q).
- **Sinov:** `tests.html` 590 / 590 (yangi: daromad bo'laklari kun/hafta/oy/yil, vaqtsiz daromad, umumiy shkala, yashirish qoidasi, saqlash va eski yozuv, jami = Asosiy daromad/xarajat, qarz qoidalari, daromad ulushi doirasi, ekran (DOM)); `tools/stat-brauzer-sinovi.js` 136 tekshiruv (360 px yorug'/qorong'i). Tekshirilmagan: haqiqiy telefon.

## 35. Statistika (2-qism, 0.42.0)

Faqat ilova qismi (`js/stat-sof.js`, `js/stat.js`, `style.css`; `ui.js` ga faqat `qarzlar` ulandi). **Server o'zgarmagan, ma'lumot tuzilishi o'zgarmagan, qayta Deploy kerak emas.** Yangi fayl yo'q (`sw.js` ro'yxati o'zgarmadi, versiya `?v=0.42.0`). Statistika ekranining oxiriga (34-banddagi kartalardan keyin) 3 ta ixcham karta qo'shildi; hammasi tanlangan oy chipiga bog'liq (qarz qoldig'i bundan mustasno, pastga qarang) va mavjud `Calc` funksiyalaridan olinadi. Summalar yashirilgan (••••) bo'lsa bu kartalarda ham yashiriladi (foizlar summa emas, ko'rinadi).

### 35.1. Tejash ulushi
- Bitta ixcham qator: chapda "Tejash ulushi", o'ngda katta foiz va (bo'lsa) strelka + "N ball". Ostida yupqa chiziq: chapda to'q sariq-qizil "Sarflandi N%" (`#D85A30`), o'ngda yashil "Qoldi N%" (`#1D9E75`); eng pastda kichik yorliq "Kirim … · Chiqim …".
- **Formula:** qoldi% = (kirim − chiqim) / kirim × 100, butun songa yaxlitlanadi; sarflandi% = 100 − qoldi% (chiziq uchun 0..100 ga qisiladi, shunda ikkala bo'lak yig'indisi 100). **Kirim/chiqim — grafikdagi qoida bilan** (`Calc.oyJami`: qarzlar hisobotdagidek — Olingan qarz kirim, Berilgan qarz chiqim; o'tkazma yo'q).
- **Kirim 0 bo'lsa** foiz "—", chiziq va ball yo'q, "Bu oyda kirim yo'q.". **Chiqim kirimdan ko'p bo'lsa** foiz manfiy ("−25%", qizil), chiziq to'liq to'q sariq-qizil ("Sarflandi 100%"), "Qoldi −25%" qizil.
- **Ball** = shu oy qoldi% − o'tgan oy qoldi% (ikkalasi yaxlitlangan butun foiz; farq butun ball). Ko'proq tejagan — yashil, strelka tepaga; kamroq — qizil, strelka pastga; teng — strelkasiz. O'tgan oyda kirim 0 bo'lsa ball ko'rsatilmaydi.

### 35.2. "Eng katta 5 xarajat" / "Eng kam 5 kun" (bitta karta, ikki bo'lakli almashtirgich; ekran ochilganda "Eng katta 5 xarajat")
- **Eng katta 5 xarajat:** tanlangan oydagi eng katta 5 ta alohida xarajat YOZUVI. Qator: tartib raqami, izoh (izoh bo'lmasa kategoriya nomi), kichik yorliq "Kategoriya · sana" (masalan "Taksi · 14 Okt"), o'ngda summa. **Qarz amallari kirmaydi** (virtual yozuvlar: Berilgan qarz va qarz to'lovlari; "Berilgan qarz" kategoriyasi haqiqiy xarajat emas). Summa teng bo'lsa yangisi birinchi.
- **Eng kam 5 kun:** kunlik jami xarajati eng kam 5 kun, o'sish tartibida. **Xarajati 0 bo'lgan kunlar kirmaydi.** Qator: raqam, "5 Okt, Du" (sana va hafta kuni qisqa), kichik "N yozuv", o'ngda summa. Kunlik jami grafikdagi qoida bilan (**Qabul qilingan taxmin:** bu yerda qarz amallari kunlik jamiga KIRADI, chunki talab faqat birinchi ro'yxatdan qarzni chiqarishni aytgan; kunlik jami grafik va "kunlik o'rtacha" bilan mos).
- Ostida izoh "Xarajatsiz kunlar (N ta) kirmaydi." — N = o'tib bo'lgan kunlardan xarajati yo'qlari soni: joriy oyda 1-kundan bugungacha, o'tgan oyda butun oy (kelajak kunlar sanalmaydi).
- Yozuv yetarli bo'lmasa bor qadar ko'rsatiladi; umuman yo'q bo'lsa "Bu davrda yozuv yo'q.".

### 35.3. Qarz hisoboti
- Tepada chapda "Qarz hisoboti", o'ngda "Sof holat" va summa: sof = menga qarzdor − men qarzdorman (musbat yashil "+", manfiy qizil "−").
- Ikki katak yonma-yon: "Men qarzdorman" (qizil) va "Menga qarzdor" (yashil). **Bu HOZIRGI qoldiq** (`Calc.qarzlarJami`: qarzlarning to'lanmagan qismi), tanlangan oyga bog'liq emas; kartada shu haqda izoh bor. Yopilgan qarz qoldiqqa kirmaydi, mantiqiy o'chirilgan to'lov (`deleted`) hisobga olinmaydi.
- Ostida "Tanlangan oy harakati" — 4 teng katak: "Olindi" (+, yashil), "Berildi" (−, qizil), "Men qaytardim" (−, qizil), "Menga qaytdi" (+, yashil). Manba: `Calc.qarzYozuvlari` (Asosiy hisobot bilan bir xil qoida; yozuv sanasi shu oyga tushsa): qarzning o'zi — Olindi/Berildi (yo'nalishiga qarab), to'lov — Menga qaytdi (berilgan qarz qaytsa) yoki Men qaytardim (olingan qarzni qaytarsam). Summalar tor katakka sig'ishi uchun qisqa ("500 k", "1,3 M", "2 B"); to'liq summa katakning `title` va `aria-label` ida (yashirin bo'lsa ikkalasida ham ••••).
- Eng pastda eng katta 3 qoldiq (`Calc.qarzlarShaxsBoyicha`: shaxs va yo'nalish bo'yicha jamlangan): raqam, shaxs nomi, kichik "menga qarzdor" / "men qarzdorman", o'ngda summa (mos rang).
- Qarz yozuvlari umuman yo'q bo'lsa karta o'rniga "Qarz yozuvlari yo'q.". Yangi qarz mantiqi o'ylab topilmagan: hamma raqam mavjud Calc qarz funksiyalaridan.

### 35.4. Nima qilinmadi
- **Byudjet kartasi QASDDAN qo'shilmadi** (talab shunday). Byudjet o'z bo'limida (Ko'proq → Byudjet) qoladi.
- Bu kartalarda saqlanadigan yangi tanlov yo'q (`moliya-stat-grafik` o'zgarmagan; "Eng katta/kam" tanlovi ekran ochilganda boshlang'ichga qaytadi).

### 35.5. Sinov
- `tests.html`: 595 / 595 (yangi: tejash formulasi — kirim 0, manfiy, ball, yaxlitlash, qarz kirimi; eng katta 5 — qarz berish kirmasligi, oy chegarasi; eng kam 5 kun — 0 kunlar kirmasligi, xarajatsiz kunlar soni; qarz jami, sof, oy harakati, eng katta 3 qoldiq, o'chirilgan to'lov; qisqa summa; ekran (DOM): ranglar, strelkalar, yashirin summalar, bo'sh holatlar, oy chipiga bog'liqlik). Uydirma raqamlar va ismlar.
- `tools/stat-brauzer-sinovi.js`: 178 tekshiruv, 360 px yorug'/qorong'i (tejash foizi Asosiy kirim/chiqimidan hisoblangan qiymatga teng, ro'yxatlar tartibi, 4 katak bir qatorda, gorizontal aylanish yo'q, tugmalar ≥ 44 px). Rasmlar ko'zdan kechirilgan. Tekshirilmagan: haqiqiy telefon.

## 36. Chek skaneri — rasmdan yozuv (0.43.0)

Ma'lumot tuzilishi (IndexedDB, server jadvallari), sinxronlash va zaxira formati O'ZGARMAGAN. O'zgargan: `js/gap.js`, `js/gap-sof.js`, `js/yordamchi.js` (`chaqir` ga ixtiyoriy `AbortController`), `js/ui.js` (faqat `Gap.boshlash` ga `tahrirla`), `js/ikonlar.js` (`camera`, `photo`), `style.css`, `supabase/functions/yordamchi/index.ts` (yangi `rasm` rejimi), `supabase/README.md` (8-bo'lim). Yangi fayl yo'q. **Funksiyani Dashboard'ga qayta joylash shart; yangi Secret kerak emas** (7-bo'limdagi `GEMINI_API_KEY`/`GEMINI_MODEL` ishlatiladi).

### 36.1. Nima qilindi
Gap ekranida mikrofon tugmasining CHAP tomonida kamera tugmasi. Chek rasmi olinadi (yoki galereyadan tanlanadi), telefonda kichraytiriladi, serverga ketadi; server chekdagi matnni o'qiydi va BITTA xarajat yozuvi qaytaradi; ilova uni ovoz/gap bilan bir xil tasdiqlash kartasida ko'rsatadi. Yangi forma, yangi natija kartasi yoki yangi saqlash yo'li YO'Q: karta `GapSof.kartaYasash`/`kartaChiz`, saqlash `ui.saqla` (mavjud `yozuvniSaqlash`). **"Saqlash" bosilmaguncha bazaga hech narsa yozilmaydi.**

### 36.2. Oqim (ilova)
- **Tugma:** `#gap-kamera`, 44 px, yumaloq-kvadrat, och ko'k fon va ko'k ikon (`--gp-kok-*`, yorug'/qorong'i alohida), ikon Tabler `camera`, `aria-label="Chek skaneri"`. Mikrofon tugmasi ham shu uslub va 44 px ga keltirildi (avval 48 px, neytral fon edi: ikkala tugma bir xil bo'lsin deb; yozish holatidagi qizil o'zgarmadi). Tugma Gap ekranida, ya'ni mikrofon bilan bir xil qoida bo'yicha ko'rinadi (kirgan, AI ruxsati bor, yopiq emas); 403 `AI_RUXSAT` bo'lsa ekran yopiladi va "Yordamchi hozircha siz uchun yopiq" chiqadi (ovoz bilan bir xil).
- **Menyu:** tugma bosilsa ostida kichik ro'yxat: "Suratga olish" (ikon `camera`; `<input type=file accept="image/*" capture="environment">`) va "Galereyadan tanlash" (ikon `photo`; `capture`siz). Tashqariga bosilsa yoki Escape bosilsa yopiladi (Escape avval menyuni yopadi, ekranni emas). Menyu tugmalari ≥ 44 px, `role="menu"`, `aria-expanded`.
- **Internet yo'q:** tugma bosilganda "Internet kerak. Ulanib, qayta urinib ko'ring." (so'rov ketmaydi). Mikrofon yozayotgan paytda: "Avval yozishni to'xtating."
- **"Chek o'qilmoqda…" kartasi** (tanlangandan javob kelguncha): chek ikoni (`receipt`), "Chek o'qilmoqda…", ostida "Rasm saqlanmaydi", pastda ingichka progress chizig'i (`prefers-reduced-motion` da to'xtaydi), o'ngda "Bekor" (≥ 44 px): `AbortController.abort()` so'rovni to'xtatadi, eskirgan javob e'tiborga olinmaydi. O'qilayotganda mikrofon, kamera va "Yozuvga aylantirish" ishlamaydi ("Chek o'qilmoqda, biroz kuting.").
- **Natija kartasi:** ovozdagi/gap kartasining o'zi. Tepasida kichik ko'k belgi `Chekdan o'qildi · tekshiring` (ikon `receipt`). Ogohlantirishlar o'sha sariq qatorda (`#gap-ogoh`; birinchi qator doim "AI adashishi mumkin: summani tekshiring."). Tugmalar: **Saqlash**, **Tahrirlash**, Bekor qilish. Manba belgisi izohiga qo'shimcha qator: "Chek rasmidagi matnni Gemini o'qigan."
- **Tahrirlash:** Gap ekrani yopiladi va oddiy yozuv formasi (ui.js ning 5 qadamli "Yozuv qo'shish" shakli) karta qiymatlari (tur, summa, kategoriya, hisob, sana, vaqt, izoh — kartada tahrirlangani ham) bilan to'ldirilgan holda ochiladi; undagi "Saqlash" saqlaydi. Bazaga hech narsa yozilmaydi. Qarz turiga o'tkazilgan kartada tugma ko'rinmaydi (oddiy shakl qarzni bilmaydi).
- Karta soati: chekdan; bugungi sanada hozirdan keyingi soat bo'lsa hozirgi soat; sana o'qilmagan bo'lsa bugun va hozirgi soat.

### 36.3. Rasmni tayyorlash (telefonda, `js/gap.js` "Chek skaneri" bo'limi + `GapSof.rasmOlchami/rasmSiq`)
- `createImageBitmap(fayl, { imageOrientation: 'from-image' })` — EXIF yo'nalishi qo'llanadi (kenglik/balandlik aylantirilgan holda olinadi); qo'llamasa `Image` (FileReader orqali; zamonaviy brauzer EXIF ni o'zi qo'llaydi).
- Canvas: uzun tomon ≤ 1600 px (kichik rasm kattalashtirilmaydi), oq fon (shaffof PNG qorayib qolmasin), JPEG 0.8. Natija 1,5 MB (1 572 864 bayt) dan oshsa avval sifat 0.7 → 0.6 → 0.5, keyin o'lcham 0.8 baravar (4 martagacha); baribir sig'masa `RASM_KATTA`.
- **Rasm saqlanmaydi:** `localStorage`, `IndexedDB`, kesh, fayl, `URL.createObjectURL` ishlatilmaydi (sinov kod matnini shunga tekshiradi); `<input>` qiymati tanlanishi bilan tozalanadi; `ImageBitmap.close()`, `canvas` 0×0 qilinadi; base64 faqat so'rov tanasida. Service worker so'rovlarni keshlamaydi (mavjud qoida).

### 36.4. Server: `rasm` rejimi (`supabase/functions/yordamchi/index.ts`)
- **Kirish:** `{ rejim:"rasm", rasm:<base64>, mime:"image/jpeg"|"image/png"|"image/webp", bugun, kategoriyalar, hisoblar, eski? }` (oxirgi to'rttasi `yozuv` rejimi bilan bir xil tekshiriladi). **Hajm:** asl hajm 2 MB (2 097 152 bayt) dan oshsa `RASM_KATTA` (413); so'rov tanasi umumiy chegaradan (~2.8 MB, `ovoz` bilan bir xil) oshsa `AI_HAJM` (ilova uni ham "rasm katta" deb ko'rsatadi). Mime ro'yxatda yo'q yoki fayl boshi mimega mos kelmasa `RASM_FORMAT` (400). Base64 buzuq: `AI_KIRISH`.
- **Himoya `ovoz` bilan AYNAN bir xil:** JWT, `AI_RUXSAT_EMAIL` ro'yxati, kunlik limit (`ai_limit_oshir`, 200); rasm so'rovi limitda **1 ta** so'rov (ikki AI chaqiruviga qaramay); hajm/format/ruxsat xatolarida limit sanalmaydi.
- **1-qadam (Gemini):** `GEMINI_API_KEY`, `GEMINI_MODEL` (standart `gemini-2.5-flash`), kalit `x-goog-api-key` sarlavhasida. Ko'rsatma (`CHEK_PROMPT`): chekdagi matnni qatorma-qator AYNAN qaytar, hech narsa qo'shma, raqam to'qima; chek bo'lmasa `CHEK_EMAS`. `temperature: 0`, 2000 token, kutish 30 s. (Gemini chaqiruvi `ovoz` bilan bitta umumiy funksiyada, `geminiXom`.)
- **2-qadam (yozuv tizimi):** o'qilgan matn (≤ 900 belgi) `yozuv` rejimidagi YOZ ko'rsatmasi bilan (o'z model → OpenAI zaxira, `YOZUV_PROVAYDER` bir xil) "Gap: bu chek matni: …" izohi bilan beriladi. Undan FAQAT kategoriya va hisob olinadi. `YOZ` matni o'zgarmagan.
- **Chek qoidalari (serverda, deterministik; AI raqam hisoblamaydi/to'qimaydi — 22.1):**
  - **Bitta xarajat yozuvi** (ko'p mahsulot ham bitta). `tur` har doim `xarajat`.
  - **Summa = chekdagi JAMI**: "to'lash uchun / к оплате / jami to'lov" qatori ustun, bo'lmasa oxirgi "JAMI / ИТОГО / ITOGO / ВСЕГО / TOTAL" qatori; QQS/НДС, chegirma, bonus, soni/miqdor qatorlari hisobga olinmaydi; summa shu qatorning oxirgi soni yoki keyingi qatordagi yolg'iz son. Mahsulotlar QO'SHIB CHIQARILMAYDI. Format: "45 000", "45.000", "45,000.50" (tiyin yaxlitlanadi). **JAMI topilmasa summa `null` + ogohlantirish "JAMI summa chekdan topilmadi — summani kiriting".**
  - **Sana/vaqt chekdan:** `dd.mm.yyyy`, `dd/mm/yy`, `yyyy-mm-dd` (haqiqiy sana bo'lishi shart) va `HH:MM`. Javobda `vaqt` maydoni qo'shildi (faqat `rasm` javobida). Sana o'qilmasa **yoki kelajakda bo'lsa**: `sana: null, vaqt: null` + ogohlantirish "Sana chekdan o'qilmadi — bugungi sana qo'yildi" (ilova bugun va hozirgi soatni qo'yadi).
  - **Izoh:** "Do'kon: mahsulot narx, mahsulot narx…" — do'kon nomi birinchi 6 qatordan (raqam/kalit so'zli qatorlar tashlanadi), mahsulot = oxiri narx bilan tugaydigan qator (JAMI, QQS, naqd, qaytim va h.k. kirmaydi), ko'pi bilan 12 ta, jami ≤ 200 belgi (`IZOH_MAX`), mahsulot o'rtasida kesilmaydi, kesilsa "…". Mahsulot topilmasa do'kon nomi, u ham bo'lmasa "Chek".
  - Kategoriya va hisob mavjud ro'yxatdan (nom bo'yicha), topilmasa bo'sh + "kategoriya/hisob topilmadi". Yozuv tizimi hech javob bermasa ham chek yozuvi qaytadi (`manba: null`, kategoriya/hisob bo'sh).
- **Chiqish:** `{ ok:true, manba:"model"|"openai"|null, yozuvlar:[Yozuv + vaqt], chek:true }`.
- **Maxfiylik:** kalit faqat Supabase Secrets'da; kodda, javobda va logda kalit, rasm va chek matni yo'q. Logda faqat `rasm: gemini_<HTTP> http=<kod> mime=<mime>` (mavjud `ovozLogla`, matn faqat Gemini `error.message` ≤ 300 belgi; kalit `***`). `index.ts` da `console.*` hamon bitta.

### 36.5. Xato kodlari (ilovada oddiy o'zbekcha + "(kod: …)"; xatoda hech narsa saqlanmaydi, qayta urinsa bo'ladi)
| Kod | Qachon | Matn |
|---|---|---|
| `RASM_KATTA` (413; server `AI_HAJM` ham) | siqilgach 1,5 MB ga sig'madi (ilova) yoki server 2 MB dan katta | Rasm juda katta. Yaqinroqdan yoki kichikroq rasm oling. |
| `RASM_FORMAT` (400) | JPEG/PNG/WebP emas, rasm ochilmadi | Bu rasm turi qabul qilinmaydi. JPEG, PNG yoki WebP rasm tanlang. |
| `CHEK_EMAS` (422) | Gemini "CHEK_EMAS" dedi yoki matnda raqam yo'q | Rasmda chek topilmadi. |
| `RASM_OQILMADI` (422) | Gemini bo'sh/bloklangan javob; yoki yozuv chiqmadi | Rasmdagi matnni o'qib bo'lmadi. Chekni aniqroq suratga oling. |
| `NETWORK`, `NETWORK_OFFLINE`, `VAQT`, `AI_LIMIT`, `AI_RUXSAT`, `AUTH_EXPIRED` | mavjud | 29.5/31.2 dagi matnlar |
| `AI_PROVAYDER` (+ `sabab: gemini_…`), `HTTP_*` | Gemini/OpenAI xatosi, kalit/model yo'q | mavjud matnlar |
Mijoz kutish chegarasi 90 s (ikki bosqich), `VAQT`.

### 36.6. Cheklovlar
- Faqat bitta chek = bitta yozuv. Bir rasmda bir nechta chek yoki qo'lyozma/xira chek ishonchli o'qilmasligi mumkin.
- Chek tuzilishi turlicha: JAMI/mahsulot/do'kon qoidalari evristika (kalit so'zlar o'zbekcha lotin, kirill va ruscha). Noto'g'ri bo'lsa foydalanuvchi kartada tuzatadi (shuning uchun "tekshiring" belgisi). Mahsulot narxi va soni (`2 x 5 000`) alohida qatorda bo'lsa, izohga to'liq tushmasligi mumkin.
- Chek matni (mahsulotlar, do'kon nomi) o'z modelingizga (yoki zaxirada OpenAI'ga), rasm Google Gemini'ga ketadi (31.4 dagi xavfga o'xshash ochiq xavf).
- Bepul Gemini darajasi limitli; limit tugasa `AI_PROVAYDER` + `gemini_429`.
- Ruxsat: tugma mikrofon kabi Gap ekranida. Alohida "AI ruxsati" tekshiruvi faqat serverda (`AI_RUXSAT_EMAIL`).

### 36.7. Foydalanuvchi qiladigan ishlar
1. Funksiyani QAYTA JOYLASH (`supabase/README.md` 8.2): Dashboard -> Edge Functions -> `yordamchi` -> kodni yangi `index.ts` bilan to'liq almashtirib Deploy (yoki `supabase functions deploy yordamchi --project-ref <loyiha-id>`).
2. Yangi Secret kerak emas (`GEMINI_API_KEY` allaqachon bor). `GEMINI_MODEL` rasmni qabul qiladigan model bo'lsin.
3. Telefonda: ilovani yangilang (versiya 0.43.0), haqiqiy chek bilan sinang (8.3 va hisobotdagi ro'yxat).

### 36.8. Sinov
- Server: `node --test supabase/functions/yordamchi/test.mjs` — 79 tekshiruv (12 ta yangi: JAMI tanlash, sana/vaqt, izoh, to'liq oqim, zaxira va yozuv tizimisiz holat, JAMI/sana ogohlantirishlari, `CHEK_EMAS`/`RASM_OQILMADI`, hajm, format, ruxsat/limit/xizmat xatolari, maxfiylik). Faqat O'ZIM UYDIRGAN soxta chek matnlari; haqiqiy chek, ism yoki rasm repoda yo'q.
- `tests.html`: yangi sinovlar (o'lcham/siqish, karta, tugma va menyu, o'qilmoqda/bekor/natija/Saqlash/Tahrirlash, xatolar, haqiqiy canvas, rasm saqlanmasligi), natija hisobotda.
- `tools/gap-chek-brauzer-sinovi.js`: haqiqiy ilova 360 px yorug'/qorong'i rejimda (soxta server javobi).

### 36.9. Qabul qilingan taxminlar va ochiq masalalar
- **Haqiqiy Gemini, haqiqiy telefon kamerasi/galereyasi va haqiqiy o'zbekcha/ruscha chek bilan SINALMAGAN.** Tekshirilgani: soxta Gemini javobi, headless Chromium (haqiqiy canvas bilan).
- Topshiriqdagi "Mikrofon... 44 px, och ko'k" tavsifi kodidagi mikrofondan (48 px, neytral) farq qilgani uchun ikkala tugma bir xil (44 px, och ko'k) qilindi.
- "Tahrirlash" oddiy yozuv formasining 5 qadamli ko'rinishini ochadi (tahrirlash ekrani faqat saqlangan yozuv uchun); barcha maydonlar to'ldirilgan, 1-qadamdan boshlanadi.
- `sw.js` ga tegilmadi (CLAUDE.md: kesh versiyasi `index.html` dagi `?v=` dan olinadi, u 0.43.0 ga oshirildi).
- HEIC: iPhone galereyasida `accept="image/*"` rasmni odatda JPEG ga o'giradi; o'girmasa va brauzer ocholmasa `RASM_FORMAT`.
- Mikrofon va kamera bir vaqtda ishlamaydi (biri band bo'lsa ikkinchisi xabar beradi).

## 37. Chek skaneri: telefondagi xatolarni tuzatish (0.43.1)

Faqat 36-bandagi chek skaneri tuzatildi; yangi funksiya yo'q. Ma'lumot tuzilishi, sinxronlash va zaxira o'zgarmagan. O'zgargan: `js/gap.js`, `js/gap-sof.js`, `style.css`, `supabase/functions/yordamchi/index.ts`, `supabase/README.md`. **Edge Function'ni QAYTA JOYLASH shart** (qayta urinish, vaqt chegarasi va log serverda). Haqiqiy telefonda (Android, Xiaomi/MIUI, Chrome, o'rnatilgan PWA) ikki xato topilgan edi.

### 37.1. Xato: "Suratga olish" bilan olingan rasm `AI_PROVAYDER, gemini_503` berdi
- **Kodda tekshirilgani:** siqish zanjiri (36.3) kamera rasmida ham ishlaydi, lekin ikki zaif joyi bor edi: (a) 12–50 MP rasm bir yo'la canvasga chizilganda xotira yetmasa `drawImage`/`toBlob` xato berar va xato "siqib bo'lmadi" deb to'xtab qolardi (kichraytirib qayta urinilmasdi); (b) siqilgan natija hajmi yuborishdan oldin qayta tekshirilmasdi. `gemini_503` — Gemini'ning o'zi "band" deyishi (HTTP 503), rasm hajmidan emas, lekin server qayta urinmasdi va telefondagi xato matni noaniq edi. Galereya rasmi bilan ishlagani — o'sha paytda Gemini band bo'lmagani bilan mos (aniq sabab telefonda tasdiqlanmagan).
- **Ilova (siqish):**
  - Rasm `createImageBitmap(fayl, { imageOrientation: 'from-image' })` bilan ochiladi (EXIF yo'nalishi). Uzun tomon 3200 px dan oshsa, `createImageBitmap(bitmap, { resizeWidth, resizeHeight })` bilan bosqichma-bosqich yarmiga kichraytiriladi (48 MP: 8000 → 4000 → 2000), har bosqichda eskisi `close()`; shundan keyin canvas 1600 px gacha.
  - To'liq ochib bo'lmasa (xotira): `<img>` yo'li, u ham bo'lmasa `createImageBitmap(fayl, { resizeWidth: 3200 })` (nisbat saqlanadi). Hech biri bo'lmasa `RASM_FORMAT`.
  - Canvas xatosi (`drawImage` istisno, `toBlob` null) endi to'xtatmaydi: o'lcham 0,8 baravar kichraytirilib qayta uriniladi (4 martagacha, sifat 0.8 → 0.5 bilan); baribir bo'lmasa `RASM_KATTA`. Natija 1,5 MB dan oshsa (yuborishdan oldingi yakuniy tekshiruv) rasm **serverga yuborilmaydi**, `RASM_KATTA`.
  - Mijoz kutish chegarasi 90 s → 100 s (server 2 ta Gemini urinishini hisobga oladi, 150 s lik Edge Function chegarasidan kam).
- **Server (`rasm` rejimi):**
  - Gemini `429/500/502/503/504` qaytarsa **bir marta**, 1,8 s kutib qayta uriniladi (`GEMINI_QAYTA.kutishMs`). Ikkinchisi ham band bo'lsa `AI_PROVAYDER` + `debug: gemini_<kod>`. 400 va boshqa kodlar qayta urinilmaydi; tarmoq/vaqt xatosi qayta urinilmaydi. **`ovoz` rejimi o'zgarmagan** (qayta urinish yo'q). Limit baribir 1 ta so'rov.
  - **Vaqt chegarasi:** Gemini bitta urinishi 20 s (`CHEK_TAYM_AUT_MS`, avval 30 s). Eng yomon holat: 2 × 20 s + 1,8 s ≈ 42 s, keyin yozuv tizimi (o'z model ≤ 25 s, zaxira OpenAI ≤ 20 s) ≈ 45 s: jami ≈ 87 s < Edge Function chegarasi (150 s) va < mijoz 100 s.
  - **Log:** har muvaffaqiyatsiz urinishda bitta qator: `rasm: gemini_503 http=503 mime=image/jpeg rasm=212KB 1600x1200 xabar=<Gemini error.message ≤ 300 belgi>`. Hajm asl baytlardan, o'lcham JPEG/PNG/WebP sarlavhasidan (`rasmOlchami`), noma'lum bo'lsa `?`. Rasm, chek matni va kalit HECH QACHON loglanmaydi; `index.ts` da `console.*` hamon bitta.
- **Xato matni:** `AI_PROVAYDER` + sabab `gemini_429|500|502|503|504` bo'lsa: "Rasm o'qish xizmati band. Bir daqiqadan keyin qayta urinib ko'ring." + "(kod: AI_PROVAYDER, sabab: gemini_503)". Boshqa sabablarda avvalgi matn.

### 37.2. Xato: "Galereyadan tanlash" bosilsa oyna ochiladi, rasmlar ko'rinmaydi
- **Ikki alohida input** (36-bandda ham shunday edi, endi sinov bilan mustahkamlandi): `#gap-rasm-kamera` — `accept="image/*"` + `capture="environment"`; `#gap-rasm-galereya` — `capture` ATRIBUTISIZ. Bitta inputni qayta ishlatib `capture` ni yoqib-o'chirish yo'q.
- **Galereya `accept`:** `image/jpeg,image/png,image/webp,image/heic,image/heif`. **Sababi** (Chromium manba kodi va hujjatlariga tayanib; **telefonda tasdiqlanmagan**): Android Chrome faqat `image/…` MIME turlaridan iborat `accept` uchun tizim "Photo Picker"ini (rasmlar katalogi) ochadi; kengaytma (`.jpg`) aralashsa yoki `*/*` bo'lsa umumiy fayl tanlagichga (MIUI'da "Hujjatlar", ko'pincha bo'sh "Yaqinlar" ro'yxati) o'tadi. Aniq ro'yxat `image/*` dan farqli ravishda MIUI tanlagichiga ham rasm turlarini aniq beradi va HEIC/HEIF ni ham tanlatadi. Agar bu telefonda baribir bo'sh chiqsa, keyingi urinish: `accept` ni `image/*` ga qaytarish (bitta o'zgarmas `GapSof.GALEREYA_ACCEPT` qiymati).
- **HEIC/HEIF:** brauzer ochib bo'lmasa (`createImageBitmap` va `<img>` ikkalasi ham rad etsa) "Bu rasm turi qabul qilinmaydi. JPEG, PNG yoki WebP rasm tanlang. (kod: RASM_FORMAT)"; serverga hech narsa ketmaydi.
- **Inputlar DOM'da, `display:none`/`hidden` emas:** avval `hidden` atributi (= `display:none`) edi; endi `.gp-fayl-yashirin` (1×1 px, `opacity:0`, `clip`, `pointer-events:none`, joyida) — ayrim brauzerlar yashirin inputda tanlagichni to'liq ko'rsatmasligi ma'lum. Bu telefonda sinalmagan: ehtimoliy tuzatish, shu sababli ro'yxat va ko'rinish ikkalasi o'zgartirildi.
- **`click()` foydalanuvchi bosishi ichida:** menyu bandi bosilishi ichida to'g'ridan-to'g'ri `input.click()` (kutish, `setTimeout` yoki `Promise` yo'q). Input qiymati (`value = ''`) endi tanlagich ochilishidan OLDIN tozalanadi (avval tanlangandan keyin edi): tanlangan fayl havolasi o'qilguncha buzilmaydi, bir xil rasmni qayta tanlash ham ishlaydi.

### 37.3. Sinov
- Server `node --test supabase/functions/yordamchi/test.mjs`: 83 tekshiruv (4 ta yangi: 503/429/500 da bir marta qayta urinish, ikkinchisi ham band bo'lsa xato va qayta urinilmaydigan holatlar (400, `ovoz`), log formati va maxfiylik, `rasmOlchami`).
- `tests.html` (faqat Gap va chek testlari): yangi — ikki alohida input (accept, capture, DOM'da, ko'rinmas, bosish ichida `click`), canvas xatosida kichraytirib qayta urinish va `RASM_KATTA`, bosqichma-bosqich kichraytirish ro'yxati, 503 xato matni, haqiqiy canvasda 27 MP (6000×4500) rasm 1600 px va ≤ 1,5 MB ga siqilishi, HEIC `RASM_FORMAT`. `tools/gap-chek-brauzer-sinovi.js` 360 px yorug'/qorong'i.
- **Telefonda sinalmagan:** Xiaomi/MIUI tanlagichi, haqiqiy 50 MP kamera rasmi, haqiqiy Gemini 503. Yuqoridagi tuzatishlar kod tahliliga va soxta javob/headless Chromium sinoviga asoslangan.

## 38. Galereya: tizim tanlagichini ochish (0.43.2)

Faqat ilova (`js/gap.js`, `js/gap-sof.js`, `tests.html`, versiya). **Server o'zgarmagan: qayta deploy kerak emas.** 37.2 dagi galereya `accept` qarori almashtirildi.

### 38.1. Muammo
Android (Xiaomi/MIUI, Chrome, o'rnatilgan PWA): "Galereyadan tanlash" Chrome'ning o'z rasm tanlagichini ("Rasmni tanlang", Kamera/Tanlash kataklari) ochdi; rasmlar kulrang katak bo'lib ko'rindi. Ruxsat berilgan edi; "Tanlash" katagi orqali tizim galereyasi ishladi. Sababi: 37.2 da qo'yilgan `accept="image/jpeg,image/png,image/webp,image/heic,image/heif"` faqat rasm MIME turlaridan iborat; Chrome (Android) aynan shunda o'zining ichki rasm tanlagichini (Photo Picker) ochadi. 37.2 dagi taxmin ("Photo Picker rasmlar katalogini ko'rsatadi") MIUI'da noto'g'ri chiqdi.

### 38.2. Qaror
- **Galereya inputi (`#gap-rasm-galereya`):** `accept` atributi umuman YO'Q (va `capture` ham yo'q). `accept`siz input uchun Chrome Android tizimning umumiy fayl tanlagichini (Galereya/Fayllar) ochadi.
- **Nega aynan `accept`ni olib tashlash:** "rasm bo'lmagan tur qo'shish" (masalan `image/*,application/octet-stream` yoki `.jpg` kengaytmalari) varianti Chrome'ning qaysi qoidasi bo'yicha tanlagich tanlashiga bog'liq (kengaytma/MIME aralashmasi qurilma va versiyaga qarab turlicha ishlaydi) — ishonchsizroq. `accept`siz variantda tanlagichni tanlash uchun Chrome'da "faqat rasm" sharti bajarilmaydi, shuning uchun tizim tanlagichi ochiladi. Bu Chrome'ning hujjatlangan xatti-harakatiga va foydalanuvchining telefondagi kuzatuviga (`Tanlash` katagi tizim galereyasini ochadi) tayanadi; **telefonda tasdiqlanmagan**.
- **Kamera inputi o'zgarmagan:** `accept="image/*"` + `capture="environment"`.
- **Kamchiligi:** tanlagichda rasm bo'lmagan fayllar ham ko'rinadi. Shuning uchun tur kodda tekshiriladi.
- Inputlar ikki alohida, DOM'da, ko'rinmas (`.gp-fayl-yashirin`), `click()` foydalanuvchi bosishi ichida (37.2 o'zgarmagan).

### 38.3. Fayl turini tekshirish (`GapSof.rasmFaylimi`, `rasmniOch` boshida)
- Fayl `type` si bor: `image/…` bo'lsa o'tadi; bo'lmasa (PDF, matn va h.k.) rad.
- `type` bo'sh (ba'zi Android fayl tanlagichlari shunday beradi): kengaytma `jpg, jpeg, png, webp, heic, heif` bo'lsa o'tadi, aks holda rad.
- O'tgan fayl rasmga ochilishi shart (`createImageBitmap`/`<img>`); ochilmasa (HEIC'ni brauzer bilmasa, buzuq fayl, `.jpg` nomli matn) ham rad.
- Rad: "Bu rasm turi qabul qilinmaydi. JPEG, PNG yoki WebP rasm tanlang. (kod: RASM_FORMAT)"; **serverga hech narsa ketmaydi**, hech narsa saqlanmaydi, qayta urinsa bo'ladi.

### 38.4. Sinov
`tests.html` (faqat Gap va chek testlari, 41 ta o'tdi): galereya inputida `accept` atributi yo'q (HTML'da ham), kamera `image/*`+`capture`; `rasmFaylimi` jadvali; PDF, matn, turi/kengaytmasi yo'q fayl va `.jpg` nomli buzuq fayl galereyadan tanlansa `RASM_FORMAT` va serverga so'rov ketmaydi. `tools/gap-chek-brauzer-sinovi.js` 44/44 (360 px yorug'/qorong'i). Haqiqiy Xiaomi/MIUI'da sinalmagan.

### 38.5. Ochiq masala
Agar `accept`siz variant ham o'sha tanlagichni ochsa (MIUI Chrome versiyasiga bog'liq), keyingi qadam: PWA'da `showOpenFilePicker` yo'q (Android Chrome'da qo'llanmaydi), shuning uchun faqat kamera yo'li va "Fayllar" orqali tanlash qoladi — foydalanuvchi aytadi.

## 39. Chek o'qish aniqligi (0.43.3)

Server o'zgardi (`supabase/functions/yordamchi/index.ts`, `test.mjs`); ilova faqat versiya (0.43.3). **Edge Function'ni QAYTA JOYLASH shart** (yangi Secret kerak emas). 36.4 dagi "matn o'qish + evristika" yo'li (JAMI/sana/mahsulot qatorlarini regex bilan qidirish) almashtirildi; 36.4 ning qolgan qismi (himoya, limit, hajm, xato kodlari, maxfiylik) o'zgarmagan.

### 39.1. Muammo (haqiqiy telefon, Korzinka cheki)
Natija noto'g'ri edi: summa 0 (chekda "JAMI" emas, "TO'LOV UCHUN: 109 902,00" turibdi), sana/soat bugungi ("04/10/2026 12:28:37" o'qilmadi; pastda "2026-10-04 12:28:28" ham bor), izoh chek tepasidagi REKLAMA matni ("Haribo xarid qiling…"), kategoriya tanlanmadi. Sabab: Gemini matnni "qatorma-qator" qaytargani uchun reklama, bank bloki va mahsulotlar aralashgan, regexlar esa "TO'LOV UCHUN" + `DD/MM/YYYY` + ruscha/o'zbekcha qo'sh qatorlarni ishonchli ajratolmadi.

### 39.2. Yangi oqim (`rasm` rejimi)
1. **Gemini rasmdan TUZILGAN JSON qaytaradi** (`responseMimeType: application/json` + `responseSchema`, `temperature: 0`, 3000 token): `dokon` (do'kon nomi), `sana` (YYYY-MM-DD), `vaqt` (HH:MM), `jami` (butun so'm), `mahsulotlar` `[{nom, summa}]`, `chek_emas` (bool). Ko'rsatma (`CHEK_PROMPT`): faqat chekda yozilgan raqamlar, to'qima; reklama/aksiya matni, kassir ismi, STIR/INN, karta raqami, terminal va bank ma'lumotlari, manzil, telefon OLINMASIN; mahsulot nomi qisqa, o'zbekcha qatordan (ruscha tarjima qatori emas); `jami` = to'lanadigan yakuniy summa ("TO'LOV UCHUN", "JAMI", "ИТОГО", "К ОПЛАТЕ", "Оплата", "To'landi"), QQS emas; sana DD/MM/YYYY yoki DD.MM.YYYY bo'lsa ham YYYY-MM-DD.
2. **Server tekshiruvi (`chekTekshir`, sof funksiya, testlanadi):**
   - JSON yaroqsiz (obyekt emas, kesilgan) → `RASM_OQILMADI`; `chek_emas: true` yoki dokon/jami/mahsulot hech biri yo'q → `CHEK_EMAS`.
   - **jami** butun son (matn "109 902,00" ham o'qiladi, tiyin yaxlitlanadi). Yo'q yoki ≤ 0 → summa BO'SH + ogohlantirish "JAMI summa chekdan topilmadi — summani kiriting".
   - **Yig'indi tekshiruvi:** mahsulotlar summalari yig'indisi `jami` ga ±1 so'm ichida teng → ishonchli (ogohlantirishsiz). Teng emas → `jami` O'ZGARMAYDI, sariq ogohlantirish "Mahsulotlar yig'indisi jami bilan mos emas, summani tekshiring". Mahsulotlar yo'q bo'lsa yig'indi tekshirilmaydi. Yaroqsiz mahsulotlar (nomi yo'q, summa ≤ 0 yoki son emas) tashlanadi (≤ 100 ta).
   - **Sana:** `DD/MM/YYYY`, `DD.MM.YYYY`, `YYYY-MM-DD` (haqiqiy sana). O'qilmasa yoki kelajakda bo'lsa `sana: null, vaqt: null` + "Sana chekdan o'qilmadi — bugungi sana qo'yildi" (ilova bugun va hozirgi soatni qo'yadi). Vaqt `HH:MM[:SS]` → `HH:MM`, faqat sana yaroqli bo'lsa.
3. **Kategoriya va hisob:** mavjud yozuv tizimiga (o'z model → OpenAI zaxira, `YOZUV_PROVAYDER`) FAQAT qisqa matn beriladi: "bu chek matni: MAYDA BOZOR do'konidan xarid: Tovuq tuxumi, Guruch 1KG, …" (do'kon + eng qimmat ≤ 6 mahsulot nomi, ≤ 200 belgi; summa, sana va soat berilmaydi). Undan faqat `kategoriya`, `hisob`, `hisob_turi` olinadi. **Summa, sana, vaqt va izoh AI'dan emas, tekshirilgan JSON maydonlaridan** (22.1 qoida: AI raqam hisoblamaydi). Tizim hech javob bermasa ham yozuv qaytadi (kategoriya/hisob bo'sh).
4. **Izoh (`chekIzohi`):** "Do'kon: nom summa, nom summa, …" — ENG QIMMAT mahsulotdan boshlab, summa mingliklar bilan ("Yopgan non 7 800"), jami ≤ 200 belgi (`IZOH_MAX`); hammasi sig'masa oxirida ", va yana N ta". Mahsulot yo'q: do'kon nomi, u ham yo'q: "Chek". Reklama va bank bloki izohga kira olmaydi (Gemini ularni olmaydi; olsa ham faqat `mahsulotlar` maydoni izohga o'tadi).
5. Qolgani 36–37 dagidek: JWT, ruxsat, limit (1 ta so'rov), hajm/format, Gemini 503 da bir marta qayta urinish, log (faqat kod, KB, px), `{ ok:true, manba, yozuvlar:[bitta xarajat], chek:true }`.

### 39.3. Sinov
`node --test supabase/functions/yordamchi/test.mjs`: 86 tekshiruv. Yangi: summa/sana formatlari, to'g'ri chek (yig'indi = jami, ±1 so'm), yig'indi mos kelmasa ogohlantirish, jami yo'q/≤0, sana kelajakda/o'qilmagan, izoh (eng qimmatdan, ≤ 200, "va yana N ta"), `CHEK_EMAS`/`RASM_OQILMADI`, va **soxta Korzinka-uslubidagi chek** (o'zim yaratdim: tepada reklama, "TO'LOV UCHUN", `04/10/2026`, 7 mahsulot, pastda bank bloki; haqiqiy do'kon, ism, STIR, karta, manzil YO'Q): kutilgani — reklama izohda yo'q, summa = to'lov summasi, sana chekdan, yig'indi tekshiruvi o'tadi. `tests.html` dan faqat Gap/chek testlari.

### 39.4. Cheklovlar va ochiq masalalar
- **Haqiqiy Gemini bilan sinalmagan:** `responseSchema` qo'llab-quvvatlanishi `GEMINI_MODEL` ga bog'liq (standart `gemini-2.5-flash` qo'llaydi, tekshirilmagan). Model sxemani rad etsa `AI_PROVAYDER` + `gemini_400` chiqadi (Logs da `rasm: gemini_400 …`).
- Gemini noto'g'ri `jami` (masalan QQS) yoki yaroqli-ko'rinishli, lekin xato mahsulot qaytarsa, faqat yig'indi tekshiruvi ogohlantirishi bor; ogohlantirish bo'lmasa ham foydalanuvchi "tekshiring" belgisi ostida summani ko'rishi kerak.
- Chekdagi chegirma/qaytim qatorlari mahsulot sifatida kelsa yig'indi mos kelmay ogohlantirish chiqadi (jami to'g'ri qoladi).


## 40. O'tkazma komissiyasi (0.44.0)

Kartadan o'tkazmada bank komissiya oladi (100 000 o'tkazsangiz hisobdan 101 000 chiqadi). Foydalanuvchi o'tkazma bilan birga komissiyani kiritadi; ilova o'tkazmani (100 000) va unga BOG'LANGAN alohida xarajat yozuvini ("Komissiya" kategoriyasi, 1 000) saqlaydi. Hisobdan jami 101 000 chiqadi, xarajat statistikasida faqat 1 000. **Qarz komissiyasi bu bandda YO'Q (keyingi PR).** AI (gap, ovoz, chek) komissiyani o'zi aniqlamaydi.

### 40.1. Qarorlar
| Qaror | Tanlov | Sababi |
|---|---|---|
| Komissiya qanday saqlanadi | Oddiy `xarajat` yozuvi + yangi ixtiyoriy maydon `bog_id` (o'tkazmaning id si) | Hisobot, statistika, byudjet, Excel va sinxron mavjud mantiq bilan ishlaydi; yangi jadval yo'q |
| Hisob qoldig'i | O'zgarmagan formula: o'tkazma (−100 000) + komissiya xarajati (−1 000) = −101 000 | Ikki marta hisoblanmaydi: komissiya summasi o'tkazmaning ichida emas |
| Komissiya summasi | `round(summa × foiz / 100)`, butun so'm, 0,5 va undan yuqori yuqoriga yaxlitlanadi | Butun son qoidasi (TZ.md). Kasr xatosi bo'lmasin uchun foiz matni butun songa o'tkazilib hisoblanadi (katta summada BigInt) |
| Foiz oralig'i | 0,01–20 (ikkala chegara mumkin), vergul yoki nuqta, kasrdan keyin ko'pi bilan 4 raqam, oxirida `%` bo'lsa ham bo'ladi | Boshqa foiz kiritib bo'lmaydi |
| Komissiya 1 so'mdan kam chiqsa | Xato: "Komissiya 1 so'mdan kam chiqdi. Foizni oshiring yoki «Yo'q» ni tanlang" | 0 so'mlik xarajat yozuvi bo'lmaydi (summa > 0 qoidasi) |
| Komissiya summasi (qo'lda) | Musbat butun son, o'tkazma summasiga bog'liq emas | Bank ba'zan qat'iy summa oladi |
| "Komissiya" kategoriyasi | Xarajat turida, belgi `percentage`, rang `#5C6BC0`. Yo'q bo'lsa, birinchi kerak bo'lganda saqlash tranzaksiyasi ichida avtomatik yaratiladi. Mavjudi nom bo'yicha topiladi (kichik harf, bo'shliq va apostrof turlariga e'tiborsiz, 22.3 dagi nomlash qoidasi bilan bir xil); arxivlangan bo'lsa ham o'sha ishlatiladi va arxivdan CHIQARILMAYDI; mantiqiy o'chirilgani va daromad turidagi "Komissiya" hisobga olinmaydi | Takror yaratilmaydi; foydalanuvchi o'zgartirgan ikon/rang saqlanadi |
| Komissiya yozuvi | Shu sana va vaqt, hisob = o'tkazmaning "Qayerdan" hisobi, izoh "O'tkazma komissiyasi (1%)" (foiz kiritilgan bo'lsa; summa kiritilgan bo'lsa "O'tkazma komissiyasi"), kategoriya "Komissiya", `bog_id` = o'tkazma id si | Tarixdagi "Komissiya · 1%" yorlig'i izohdan o'qiladi (foiz izohning oxiridagi `(…%)` dan) |
| Atomarlik | O'tkazma, komissiya yozuvi va (kerak bo'lsa) yangi kategoriya BITTA IndexedDB tranzaksiyasida (`Data.otkazmaniSaqlash`); xato bo'lsa hech biri yozilmaydi. Sinxron navbatiga ham shu tranzaksiyada tushadi (avval o'tkazma, so'ng komissiya) | Yarim saqlangan holat bo'lmasin (4-band: TZ.md) |

### 40.2. Forma (tasdiqlangan maket)
- **Joyi:** "Qayerdan → Qayerga" ostida "Komissiya" qismi: kichik ikon katagi (Tabler `percentage`, `#5C6BC0`, 28 px) va "Komissiya" yozuvi; chiplar: **Yo'q**, **0,5%**, **1%**, **Foiz…**, **Summa…** (bir qatorda, har biri kamida 44 px balandlikda; `aria-pressed`, `aria-label`).
- **Foiz…** — o'nli foiz kiritish maydoni (`inputmode=decimal`); **Summa…** — so'mda, mingliklar bilan (mavjud summa maydoni kabi).
- Ostida: "Komissiya: 1 000" va qalin, qizil (xarajat rangi) "Hisobdan jami chiqadi: 101 000". Summa o'zgarsa yangilanadi (tahrir shaklida darhol).
- Pastda kichik matn: "Shu hisob uchun oxirgi tanlov eslab qolinadi".
- **Xato:** noto'g'ri foiz/summa saqlashda qism ichida (yoki wizardda "Izoh" qadamida) ko'rsatiladi, hech narsa saqlanmaydi.
- **Qaysi ekranlarda:** (a) yangi yozuv wizardining oxirgi qadami "Izoh va saqlash" (o'tkazma turida: xulosa kartasidagi Qayerdan/Qayerga ostida) — **gap, ovoz va chek kartasidagi "Tahrirlash"** ham shu wizardni ochadi (36-band), demak ularda ham komissiya qismi bor; (b) mavjud yozuvni tahrirlash shakli (Qayerga maydoni ostida, faqat tur "O'tkazma" bo'lganda). Gap kartasining o'zida komissiya yo'q.
- **Qabul qilingan taxmin:** yangi yozuv wizardi qadamma-qadam bo'lgani uchun komissiya oxirgi qadamda. Tezkor saqlash ("Saqlash" tugmasi 2-qadamdan) komissiya qismiga kirilmasa komissiyasiz saqlaydi (oxirgi tanlov unda ham jimgina qo'llanmaydi: foydalanuvchi ko'rmagan xarajat yozilmasin).

### 40.3. Oxirgi tanlovni eslab qolish
- Faqat shu qurilmada: `localStorage`, kalit `moliya-komissiya-oxirgi`, qiymat `{ "<Qayerdan hisob id>": foiz }` (0 = "Yo'q"). **Sinxronlanmaydi, serverga va zaxiraga tushmaydi.**
- Faqat **foiz yoki "Yo'q"** eslab qolinadi; "Summa…" tanlovi eslab qolinmaydi (oldingi qiymat qoladi).
- Yangi o'tkazma wizardining oxirgi qadami ochilganda shu "Qayerdan" hisob uchun oxirgi tanlov oldindan tanlanadi (0,5 va 1 — tezkor chiplar, boshqa foiz — "Foiz…" maydonida). Foydalanuvchi qo'lda tegmagan bo'lsa va "Qayerdan" hisob o'zgarsa, tanlov yangi hisobniki bo'yicha qayta qo'yiladi.
- Mavjud saqlangan o'tkazmani tahrirlashda eslab qolingan tanlov qo'llanmaydi: shakl o'sha o'tkazmaning haqiqiy komissiyasini ko'rsatadi (yo'q bo'lsa "Yo'q"). Saqlangach shu hisob uchun tanlov yangilanadi.
- Brauzer `localStorage` ni bermasa (yopiq rejim) hech narsa buzilmaydi: eslab qolinmaydi.

### 40.4. Tahrirlash va o'chirish
- O'tkazmani ochganda komissiya qismi to'ldirilgan: mavjud komissiya yozuvidan (izohdagi foiz summaga aniq mos kelsa — foiz (0,5 va 1 — chip), aks holda — "Summa…").
- Summa, foiz, hisob ("Qayerdan"), sana yoki vaqt o'zgarsa, shu komissiya yozuvi (o'sha id) yangilanadi, yangi qator qo'shilmaydi. "Yo'q" tanlansa komissiya yozuvi mantiqiy o'chiriladi (tombstone); keyin yana tanlansa o'sha qator tiriladi. O'tkazma turini o'zgartirsa (masalan xarajatga), komissiyasi mantiqiy o'chadi.
- **O'tkazma o'chirilsa komissiya ham o'chadi** (bitta tranzaksiya). "Bekor qilish" (10 soniya) ikkalasini birga qaytaradi.
- **Komissiya qatorini bosish** o'tkazmaning tahrir shaklini ochadi (Tarixda, qidiruv natijasida, AI kartalarida). Bog'langan o'tkazmasi topilmasa, komissiya oddiy xarajat sifatida tahrirlanadi va `bog_id` saqlanib qoladi.
- Yozuv qo'shishda "★ Oxirgi" kategoriya belgisi komissiya yozuvlarini hisobga olmaydi (`bog_id` si borlar), shunda har o'tkazmadan keyin "Komissiya" "oxirgi kategoriya" bo'lib qolmaydi.

### 40.5. Tarix
Komissiya o'tkazma qatori ostida **ichki qator**: chapdan 28 px surilgan, `corner-down-right` belgisi (28 px katak, kategoriya rangida), "Komissiya · 1%" (yoki foizsiz "Komissiya"), o'ngda qizil "−1 000 so'm"; butun qator bosiladi (kamida 44 px), `role="button"` va `aria-label`. Kun jami va oy balansida komissiya xarajat sifatida hisoblanadi (o'tkazma kirmaydi: 27-band). Yozuvlar soni "N ta yozuv" da komissiya ham sanaladi. Bog'langan o'tkazmasi shu ro'yxatda topilmasa (o'chirilgan, filtr yoki qidiruv yashirgan, boshqa kunda) komissiya oddiy xarajat qatori ("Komissiya" kategoriya nomi bilan) ko'rinadi.

### 40.6. Hisobot, statistika, byudjet, Excel
- Komissiya oddiy xarajat ("Komissiya" kategoriyasi): hisobot, diagramma, statistika, AI savollari va byudjet uni shunday sanaydi. O'tkazma o'zi xarajat/daromadga kirmaydi (o'zgarmagan).
- **Excel eksport:** komissiya oddiy "Xarajat" qatori (kategoriya "Komissiya", hisob = "Qayerdan"); izohida bog'lanish ko'rinadi: "O'tkazma komissiyasi (1%) · Y-000123 o'tkazmasiga bog'langan" (Y-000123 — o'sha o'tkazmaning eksportdagi ID si). Excel **import** mavjud mantiqqa tegmaydi (`bog_id` tiklanmaydi: import qilingan komissiya oddiy xarajat bo'lib qoladi).

### 40.7. Ma'lumot tuzilishi (sxema o'zgarishi)
- **Mahalliy sxema versiyasi 7 → 8.** `yozuvlar` da yangi ixtiyoriy maydon `bog_id` (matn/UUID yoki yo'q). **Migratsiya 7 → 8 hech narsa yozmaydi va o'chirmaydi:** eski yozuvlarda `bog_id` yo'q; faqat versiya belgisi yangilanadi (mavjud tartib: bitta tranzaksiya, ichki zaxira nusxasi, ikki marta ishlasa ham buzilmaydi). Zaxira: `bog_id` zaxiraga kiradi va tiklanadi; eski (sxema ≤ 7) zaxira tiklanadi (bog_id yo'q); yangi (sxema 8) zaxira eski ilovada rad etiladi ("Avval ilovani yangilang" — mavjud qoida, shuning uchun eski ilova bog'ni jimgina yo'qotmaydi). Tiklashda `bog_id` string bo'lishi va o'ziga ishora qilmasligi tekshiriladi; o'tkazmasi zaxirada yo'q komissiya RAD ETILMAYDI (oddiy xarajat bo'lib tiklanadi).
- **Server (`supabase/009_yozuv_bogi.sql`, test `010_yozuv_bogi_testi.sql`):**
  - `yozuvlar.bog_id uuid` (NULL bo'lishi mumkin), indeks `(user_id, bog_id)`.
  - **Tashqi kalit `(user_id, bog_id) → yozuvlar (user_id, id)`, `deferrable initially deferred`** (boshqa tashqi kalitlar kabi, 001) va `CHECK (bog_id is null or bog_id <> id)`. **Sababi (trigger emas, FK):** FK bog'lanish faqat O'Z egasining qatoriga ishora qilishini ta'minlaydi (ikki ustunli juftlik), uning tekshiruvi tranzaksiya OXIRIDA bajariladi, shuning uchun bir so'rov (bo'lak) ichida o'tkazma va komissiya istalgan tartibda kela oladi. Trigger har qatorda DARHOL ishlab, tartibni buzardi (komissiya o'tkazmadan oldin kelsa rad etardi). RLS va `chuntak_belgilash` triggeri o'zgarmaydi.
  - **`tombstone_tozalash()` yangilandi** (009 ichida, 005 dagisi o'rniga): avval bog'langan (bola) qatorlar, keyin ota qatorlar; unga ishora qiluvchi qator hali bor o'tkazma o'chirilmaydi. Aks holda 90 kunlik tozalash tashqi kalit xatosi bilan butunlay to'xtardi.
  - `hisobni_ochirish()` (003) o'zgarmaydi: hamma qatorlar bitta tranzaksiyada o'chadi, kechiktirilgan FK buzilmaydi (010 da tekshirilgan).

### 40.8. Sinxron
- Yadro qoidalari o'zgarmaydi (oxirgi yuborgan yutadi, tombstone, 150 talik bo'laklar, qayta yuborish). `bog_id` oddiy maydon sifatida yuboriladi va tortiladi.
- **Tartib (bir jadval ichida):** `bog_id` si bor yozuv (komissiya) o'tkazmadan KEYIN yuboriladi: yuborish navbati ro'yxati ham, birinchi yuklash ham `SinxronSof.otaOldin` bilan "ota oldin, bola keyin" tartiblanadi (qolgan tartib saqlanadi). Bo'laklar orasida (har bo'lak — alohida so'rov = alohida tranzaksiya) tartib shuning uchun muhim; bitta bo'lak ichida tashqi kalit kechiktirilgani uchun muhim emas.
- **Bog'liqlik xatosi (PG_23503):** `FK_OTA.yozuvlar` ga `bog_id → yozuvlar` qo'shildi: komissiya o'tkazmadan oldin yetib borsa (masalan o'tkazma boshqa bo'lakda yoki rad etilgan), mavjud mexanizm (ota qator mahalliyda bo'lsa avval yuboriladi, so'ng farzand qayta yuboriladi, 5 martagacha avtomatik) ishlaydi.
- **`bog_id` faqat qiymati bor qatorda yuboriladi** (qolgan yozuvlarda ustun umuman yo'q). Shuning uchun: (1) komissiyasi yo'q ma'lumot 009 ishga tushmagan serverda ham eskidek sinxronlanadi; (2) PostgREST `upsert` faqat yuborilgan ustunlarni yangilaydi (`columns` = qatorlar kalitlarining birlashmasi), demak ustunni bilmaydigan eski ilova versiyasi yozuvni qayta yuborganda serverdagi `bog_id` NULL ga aylanmaydi (010 da "Ustunsiz upsert bog_id ni o'chirmaydi" tekshirilgan).
- **Eski ilova versiyasidagi (0.43.x va undan oldingi) qurilma bilan ishlash:** 
  1. `bog_id` ni serverdan olmaydi va yubormaydi, shuning uchun uni o'chira olmaydi (yuqorida). Telefon yangilanmaguncha uning Tarixida komissiya oddiy xarajat ("Komissiya" kategoriyasi) bo'lib ko'rinadi, o'tkazma va qoldiqlar to'g'ri.
  2. Eski qurilmada o'tkazma o'chirilsa yoki tahrirlansa, komissiya avtomatik o'zgarmaydi (u bog'ni bilmaydi): o'chirilgan o'tkazmaning komissiyasi oddiy xarajat bo'lib qoladi (yetim komissiya, 40.5), summa o'zgarsa komissiya eskicha qoladi. **Shuning uchun barcha qurilmalarni 0.44.0 ga yangilash tavsiya etiladi.** Bu "oxirgi yuborgan yutadi" qoidasining (15-band) tabiiy natijasi, alohida himoya qo'shilmadi.
  3. Eski qurilma 8-sxemali zaxirani tiklay olmaydi (rad etadi), 7-sxemali zaxirani tiklasa bog' yo'q bo'ladi: ular serverdagi `bog_id` ga tegmaydi (1).
- **Deploy tartibi:** avval SQL (009, 010), keyin ilovani yangilash. Ilova serverda 009 yo'qligida komissiya yozsa, o'sha qator `PG_PGRST204` bilan rad etiladi va Profildagi xato ro'yxatida ko'rinadi, qolgan yozuvlar yuboriladi; 009 dan keyin o'sha qatorni qayta saqlash (tahrirlash) uni yuboradi.
- Ikki qurilmada bir vaqtda (oflayn) birinchi komissiya bo'lsa, ikkala qurilma ham "Komissiya" kategoriyasini yaratadi va bir xil nomli ikkita kategoriya paydo bo'lishi mumkin (15-bandning ma'lum cheklovi; birinchi sinxronda "Birlashtirish" ularni bitta qiladi, keyin kategoriyani qo'lda birlashtirish mumkin).

### 40.9. Sinov va tekshirilgani
- **Birlik (`tests.html?faqat=komissiya`, 24 ta; to'liq tests.html 631 / 631):** foiz tekshiruvi (chegaralar, vergul/nuqta/%), yaxlitlash (0,5 chegarasi, katta summa), tekshiruv natijasi, izoh va yorliq, forma holati, eslab qolish, kategoriyani topish (apostrof, arxiv, daromad turi), ichki qatorga bog'lash, qoldiq aniq 101 000 kamayishi va hisobotga faqat 1 000 kirishi, Excel izohi, zaxira (`bog_id`), migratsiya 7 → 8 (sof va haqiqiy IndexedDB, ikki marta ishlash), sinxron qatori va tartibi, yuklashdan oldingi tekshiruv, bazaga saqlash (kategoriya takror yaratilmaydi, tahrirda o'sha id yangilanadi, "Yo'q" va qayta tirilish, o'chirish va qaytarish, yarim saqlash bo'lmasligi, navbat).
- **Server (mahalliy PostgreSQL 16 da, Supabase taqlidi):** 009 ikki marta, 010 — 24/24, 001–008 hamda 006 (009 dan keyin) o'tdi. **Haqiqiy Supabase'da foydalanuvchi ishga tushiradi** (supabase/README.md 1-d).
- **Brauzer (`tools/komissiya-brauzer-sinovi.js`, haqiqiy ilova, Chromium 360 px, yorug' va qorong'i): 138/138** — wizard oxirgi qadami, chiplar, hisob satrlari, xato, saqlash, Tarix ichki qatori va kun jami, oxirgi tanlov va "Yo'q", tahrir (komissiya yangilanadi/Yo'q/summa rejimi), o'chirish va "Bekor qilish", yetim komissiya, gorizontal aylanish yo'qligi, 44 px.
- **Tekshirilmagan:** haqiqiy telefon (Android/iOS), haqiqiy Supabase, haqiqiy Excel faylida ko'rinish, gap/chek kartasidagi "Tahrirlash" tugmasi brauzerda bosilib (u wizardni ochadi — kod bo'yicha; wizardning o'zi sinalgan).

### 40.10. Ochiq masalalar va qabul qilingan taxminlar
- Komissiya "Qayerdan" hisobdan, o'tkazma bilan bir sana va vaqtda yoziladi (foydalanuvchi alohida sana/hisob kiritmaydi).
- Komissiya foizi qo'lda kiritilganda 1 so'mdan kam chiqsa — xato (yozuv yaratilmaydi).
- Qarz komissiyasi, komissiya shablonlari yoki hisob bo'yicha doimiy foiz (sozlama) bu bandda yo'q.


## 41. Kategoriyalarni birlashtirish va komissiya kategoriyasini topish (0.44.1)

**Server sxemasi o'zgarmaydi, SQL kerak emas, Edge Function qayta joylanmaydi.** Faqat ilova. Sinxronlash yadrosi qoidalari (tombstone, ota-bola tartibi) o'zgarmaydi.

### 41.1. Kategoriyalarni birlashtirish
- **Joyi:** kategoriyani tahrirlash oynasi (22-band) pastida, "Arxivlash" ostida "Boshqa kategoriyaga birlashtirish" tugmasi (o'zimiz chizgan `arrow-merge` belgisi, kamida 44 px).
- **1-qadam (tanlash):** pastdan oyna: faqat SHU TURDAGI (xarajat yoki daromad), arxivlanmagan, o'zidan boshqa kategoriyalar (ikon katagi + nom). Boshqa kategoriya bo'lmasa: "Birlashtirish uchun shu turda boshqa kategoriya yo'q" xabari, oyna ochilmaydi.
- **2-qadam (tasdiq):** "N ta yozuv "X" ga o'tadi, "Y" kategoriyasi o'chiriladi." (N — ko'rinadigan yozuvlar soni, X — tanlangan kategoriya, Y — shu kategoriya) va qizil qalin **"Bu amalni qaytarib bo'lmaydi."** "Natija kategoriya nomi" maydoni tanlangan kategoriya nomi bilan to'ldirilgan, o'zgartirsa bo'ladi; qoida mavjud takror-nom qoidasi (`kategoriyaNomTekshir`): bo'sh bo'lmasin, boshqa arxivlanmagan kategoriya nomi bilan (harf kattaligi, bo'shliq, apostrof turlariga e'tiborsiz) takrorlanmasin; tanlangan va birlashtirilayotgan kategoriyaning o'z nomlari mumkin. Ikon va rang tanlangan kategoriyanikida qoladi.
- **Bajarilishi (`Data.kategoriyalarniBirlashtirish`, BITTA tranzaksiya, xato bo'lsa hech narsa o'zgarmaydi):**
  1. Eski kategoriyadagi HAMMA yozuv (mantiqiy o'chirilganlari ham; o'chirilganlik belgisi o'zgarmaydi) yangisiga ko'chadi.
  2. **Byudjet:** ikkalasida chegara bor bo'lsa, qolgan (tanlangan) kategoriyaniki saqlanadi, eskisiniki mantiqiy o'chiriladi; faqat eskisida bo'lsa — tanlanganga ko'chadi (yangi `id` bilan yangi qator, eskisi mantiqiy o'chiriladi: byudjet qatori kalit sifatida kategoriyaga bog'langan); hech birida yo'q bo'lsa byudjet paydo bo'lmaydi. "Umumiy" chegara tegilmaydi.
  3. Tanlangan kategoriya nomi o'zgargan bo'lsa yangilanadi (bo'sh nom berilsa — eski nom qoladi).
  4. Eski kategoriya mantiqiy o'chiriladi (`deleted = true`, arxivlash emas).
  5. Tur mos kelmasa, kategoriya topilmasa yoki ikkalasi bir xil bo'lsa — tranzaksiya bekor qilinadi.
- **Sinxron:** hamma o'zgarish (ikkala kategoriya, ko'chgan yozuvlar, byudjet) shu tranzaksiyada navbatga yoziladi. Yuborish tartibi mavjud: avval kategoriyalar, keyin yozuvlar va byudjetlar (kategoriya oldin, yozuv keyin). Navbat yozuvi bir tranzaksiyada ko'p qator yozilganda yig'ilib BIR marta yoziladi (`navbatgaYoz` tuzatildi: bir vaqtda boshlangan o'qish-yozish tsikllari bir-birini yo'qotardi; bu o'tkazma+komissiyaga ham foyda).
- **Qaytarib bo'lmaydi:** "Bekor qilish" (undo) bu amal uchun YO'Q (tasdiq oynasida aytilgan). Tiklash faqat zaxira orqali. Ikkinchi qurilmada eski kategoriya o'chirilgan deb ko'rinadi, yozuvlari yangisida.
- **O'zgarmaydi:** gap, chek, import va boshqa joylarda kategoriya nomi bo'yicha ishlovchi mantiq. Eski kategoriya id si bilan keluvchi eski ma'lumot (masalan boshqa qurilmadagi eski versiya yozuvi) mavjud qoidalar bo'yicha ishlaydi: o'chirilgan kategoriyadagi yozuv "Kategoriyasiz" ko'rinadi. Birlashtirishdan oldin hamma qurilmalarni yangilash tavsiya etiladi.

### 41.2. Komissiya kategoriyasini topish (0.44.0 dagi xatoni tuzatish)
Xato: foydalanuvchida "Komissiyalar" kategoriyasi bor edi, ilova yangi "Komissiya" yaratdi (faqat aniq "Komissiya" nomi qidirilgan edi).
- **Normallashtirish:** kichik harf; apostrof turlari (ʻ ʼ ‘ ’ ` ´) bitta `'`; kirill harflari lotinga o'tkaziladi (`Комиссия` → `komissiya`; ў, қ, ғ, ҳ ham).
- **Moslik qoidasi:** normallashtirilgan nomning BIRINCHI so'zi (lotin harflari va apostroflardan iborat boshidagi qism; probel, tire va boshqa belgigacha) **ildiz + ruxsat etilgan qo'shimcha** ga aynan teng bo'lsa. Ildizlar: `komissiya`, `kommissiya`, `komisiya`, `komissii` (rus `комиссии`). Qo'shimchalar: bo'sh, `lar`, `lari`, `si`, `ni`, `ning`, `ga`, `dan`, `da`.
  - **Mos:** Komissiya, Komissiyalar, KOMISSIYA, Kommissiya, Komisiya, Комиссия, Комиссии, "Komissiya to'lovlari", "Komissiya-to'lovlar", "Комиссия банка", Komissiyasi, Komissiyalari.
  - **Mos EMAS (chegara):** Komissiyasiz, Komissiyachi, Komissiyalarsiz, Komissiyaa (ro'yxatdagi qo'shimchalardan boshqa har qanday davomi); so'z o'rtasidagi "komissiya" ("Bank komissiyasi" birinchi so'zi "bank"); chala "Komissi"; raqam bilan boshlanuvchi nom.
- **Faqat xarajat turida**; mantiqiy o'chirilganlari hisobga olinmaydi.
- **Bir nechta mos bo'lsa:** 1) arxivlanmaganlar, 2) eng ko'p (o'chirilmagan) yozuvlisi, 3) eng eskisi (`yaratilgan`). Arxivlangan faqat o'zi bo'lsa ishlatiladi va arxivdan CHIQARILMAYDI.
- Hech biri mos kelmasa — avvalgidek "Komissiya" (`percentage`, `#5C6BC0`) yaratiladi (40.1).
- **Bir martalik avtomatik ko'chirish YO'Q:** 0.44.0 da allaqachon yaratilgan "Komissiya" kategoriyasini foydalanuvchi o'zi 41.1 bilan "Komissiyalar" ga birlashtiradi.

### 41.3. Chek menyusi qatorlari
"Suratga olish" va "Galereyadan tanlash" qatorlari CSS bo'yicha avvaldan kamida 44 px (`.gp-menyu-band`). Gap brauzer sinovidagi 2 xato sinovning o'zidan edi (yopiq menyuning yashirin qatorlarini 0 px deb sanardi). Sinov tuzatildi: faqat ko'rinadigan tugmalar sanaladi va menyu ochilib, ikkala qator ≥ 44 px ekani alohida tekshiriladi.

### 41.4. Sinov
- **Birlik (`tests.html?faqat=kategoriya birlashtirish`, 7 ta; `?faqat=komissiya`, 27 ta; to'liq tests.html 641 / 641):** birlashtirish (yozuvlar o'chirilganlari bilan ko'chadi, eski kategoriya tombstone, nom yangilanadi/bo'sh nom, byudjetning uch holati, tur mos emas/topilmadi/bir xil — tranzaksiya bekor va ma'lumot bir xil, hisob qoldig'i va hisobot jamlari o'zgarmaydi, navbat va yuborish tartibi, takror nom qoidasi, ui.js matnlari va undo yo'qligi); nom moslash (Komissiyalar, KOMISSIYA, Kommissiya, Комиссия mos; Komissiyasiz mos emas; tartiblash); bazada "Komissiyalar" bor bo'lsa yangi kategoriya yaratilmaydi.
- **Brauzer:** `tools/kategoriya-birlashtirish-brauzer-sinovi.js` (360 px yorug'/qorong'i): tugma, ro'yxat, tasdiq matni, nom maydoni, bo'sh va takror nom rad etilishi, natija, byudjet, qoldiq o'zgarmasligi, undo yo'qligi. `tools/gap-brauzer-sinovi.js` to'liq o'tadi.
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase (ikkinchi qurilmada sinxron natijasi).


## 42. Qarz komissiyasi (mikroqarz) (0.45.0)

Mikroqarz olganda komissiya olinadi: 100 000 olsangiz hisobga 100 000 tushadi, lekin 102 900 qaytarasiz. **Mavjud qarz modeli o'zgarmaydi** (qarz = asosiy summa + to'lovlar): qarz summasi = QAYTARILADIGAN summa (102 900), hisobga tushgani (100 000) = qarz − komissiya, farqi (2 900) alohida komissiya xarajati. Komissiya faqat "Men oldim" (`yonalish = 'oldim'`) da; "Men berdim"da yo'q. To'lovlar (qaytarish) mantig'iga tegilmagan.

### 42.1. Forma
- **Faqat "Men oldim"da** ko'rinadi ("Men berdim" tanlansa qism yashiriladi va "Summa" maydoni avvalgidek).
- **"Yo'q" (standart):** forma avvalgidek: bitta "Summa (so'm)" maydoni, oddiy qarz.
- **"Foiz…" yoki "Summa…" tanlansa:** summa maydoni "Hisobga tushdi" bo'ladi (o'sha maydon, `q-summa`) va yonida "Qaytarasiz"; "Komissiya" qismi (Tabler `percentage`, `#5C6BC0`, 28 px katak) chiplari: **Yo'q**, **Foiz…**, **Summa…** (≥ 44 px); tanlangan chip ostida "Foiz (%)" va "Komissiya (so'm)" maydonlari yonma-yon. Ostida "Hisobga tushadi: 100 000 · Komissiya: 2 900 (2,9%)" va qalin qizil "Qaytariladigan jami: 102 900".
- **Uch qiymat (va foiz) o'zaro bog'liq** (`Calc.qarzKomissiyasiHisobla`): komissiya = qaytarasiz − hisobga tushdi; foiz = komissiya / hisobga tushdi × 100. Oxirgi kiritilgan maydon ASOS (`baza`), qolganlari butun so'mga yaxlitlab hisoblanadi:
  - **foiz** yozilsa: komissiya = round(tushdi × foiz / 100) (40.1 dagi kasr xatosiz hisob, 0,5 va undan yuqori yuqoriga), qaytarasiz = tushdi + komissiya;
  - **komissiya summasi** yozilsa: qaytarasiz = tushdi + komissiya, foiz hisoblanadi;
  - **qaytarasiz** yozilsa: komissiya = qaytarasiz − tushdi, foiz hisoblanadi;
  - **hisobga tushdi** o'zgarsa: oxirgi asos (foiz, summa yoki qaytarasiz) saqlanadi, qolganlari qayta hisoblanadi.
  - Ko'rsatiladigan foiz **bir o'nli kasr** ("2,9"; 2,95 → "3"; juda kichik bo'lsa ikki xona; ",0" tashlanadi); foiz o'zi yozilgan bo'lsa (masalan "2,25") izohda va maydonda kiritilgani saqlanadi. Vergul va nuqta qabul qilinadi.
- **Chegaralar:** foiz 0,01–50 (haqiqiy komissiya/tushdi nisbati bo'yicha, har uch kiritish yo'lida bir xil); komissiya kamida 1 so'm ("Komissiya 1 so'mdan kam chiqdi…"); "Qaytarasiz" hisobga tushganidan kam bo'lsa xato; summa 999 999 999 999 999 dan oshmasin. Xatolar komissiya qismida ko'rsatiladi, hech narsa saqlanmaydi.
- **Komissiyasiz oddiy qarz (avvalgidek):** "Yo'q" tanlansa; yoki "Qaytarasiz" teng (komissiya 0) yoki hali kiritilmagan va komissiya maydonlari ham bo'sh bo'lsa — qarz summasi = "Hisobga tushdi" (komissiya yozuvi yaratilmaydi). Hisobga tushdi kiritilgan, lekin chip tanlangan va foiz/summa bo'sh bo'lsa: "Komissiyani kiriting yoki «Yo'q» ni tanlang".
- **Tahrirlash:** qarzni ochganda komissiya qismi to'ldirilgan ("Summa…" tanlangan: hisobga tushdi = qarz − komissiya, qaytarasiz = qarz summasi). Summa, hisob, sana o'zgarsa komissiya yozuvi (o'sha id) yangilanadi; "Yo'q" tanlansa mantiqiy o'chiriladi va qarz summasi "Summa" maydonidagi qiymat bo'ladi (komissiyasiz oddiy qarz); keyin yana tanlansa o'sha qator tiriladi. "Men berdim"ga o'zgartirilsa ham komissiya o'chadi. Qarz to'lovlari saqlanadi.
- **Qabul qilingan taxmin:** komissiya "Yo'q" tanlanganda "Hisobga tushdi/Qaytarasiz" juftligi ko'rinmaydi (oddiy qarz shakli buzilmasin: mavjud tezkor oqim va `q-summa` maydoni o'sha); juftlik komissiya chipi tanlangach chiqadi.

### 42.2. Ma'lumot
- **Qarz** yozuvida `summa` = qaytariladigan summa (102 900). **Komissiya** — oddiy `xarajat` yozuvi: qarzning sana va vaqti, hisobi = qarz hisobi, kategoriya = mavjud komissiya kategoriyasi (41.2 qoidasi bilan topiladi: "Komissiyalar", "Kommissiya" va h.k.; topilmasa "Komissiya" avtomatik yaratiladi, `percentage`, `#5C6BC0`), izoh "Qarz komissiyasi (2,9%)" (foiz bo'lmasa "Qarz komissiyasi").
- **Bog'lash tanlovi.** 40-banddagi `bog_id` YOZUVGA ishora qiladi (`yozuvlar` ichida, o'z-o'ziga FK). Qarz esa `qarzlar` jadvalida, shuning uchun:
  - **(a) Tanlandi: `yozuvlar.qarz_bog_id` (uuid, NULL)** — `(user_id, qarz_bog_id) → qarzlar (user_id, id)`, `deferrable initially deferred`, indeks. Sababi: tashqi kalit faqat O'Z egasining qarziga ishora qilishini ta'minlaydi; kechiktirilgani uchun bir tranzaksiyada tartib muhim emas; sinxron yadrosi o'zgarmaydi (komissiya oddiy yozuv qatori); qarzning o'z jadvali o'zgarmaydi (qarz + to'lovlar modeli); `qarzlar` ga komissiya maydonlari (summa, foiz, kategoriya) qo'shilmaydi.
  - **(b) Rad etildi: `bog_id` ni qarzga ishora qiluvchi qilish** — u yozuvlarga FK; ikki jadvalga polimorf havola FK bilan ifodalanmaydi, trigger esa tartibni buzadi (40.7). **(c) Rad etildi: `qarzlar` ga `komissiya` ustuni** — komissiya yozuv bo'lmay qolardi: kategoriya, hisobot, byudjet, Excel va statistikada ko'rinmasdi; "komissiya oddiy xarajat" qoidasi buzilardi.
- **Mahalliy sxema 8 → 9:** yozuvlarda ixtiyoriy `qarz_bog_id`. **Migratsiya hech narsa yozmaydi va o'chirmaydi** (eski yozuvlarda yo'q; faqat versiya belgisi). Zaxira `qarz_bog_id` ni saqlaydi/tiklaydi (matn bo'lishi tekshiriladi; qarzi zaxirada yo'q komissiya rad etilmaydi — oddiy xarajat bo'lib tiklanadi); eski zaxira tiklanadi; sxema 9 zaxira eski ilovada rad etiladi (mavjud qoida).
- **Atomarlik:** qarz, komissiya yozuvi va (kerak bo'lsa) yangi kategoriya BITTA IndexedDB tranzaksiyasida (`Data.qarzniKomissiyaBilanSaqlash`), navbatga avval qarz, keyin komissiya. Qarz o'chirilsa komissiya ham mantiqiy o'chadi (`Data.qarzniKomissiyasiBilanOchirish`, bitta tranzaksiya, sinxron navbatga tushadi); "Bekor qilish" (10 soniya) ikkalasini birga qaytaradi. Komissiya yozuvini bosish qarzning tahrir shaklini ochadi (qarz topilmasa — oddiy xarajat sifatida tahrirlanadi, `qarz_bog_id` saqlanadi). "★ Oxirgi" kategoriya belgisi qarz komissiyasini hisobga olmaydi.
- **Server:** `supabase/011_qarz_bogi.sql` (+ test `012_qarz_bogi_testi.sql`, 19 tekshiruv): ustun, FK, `CHECK (bog_id is null or qarz_bog_id is null)`, indeks, `tombstone_tozalash()` yangilandi (009 dagisi o'rniga): avval bog'langan yozuvlar (`bog_id` yoki `qarz_bog_id` bor), keyin ota qatorlar; unga ishora qiluvchi komissiya bor o'chirilgan qarz o'chirilmaydi. RLS, ruxsatlar, triggerlar va `hisobni_ochirish()` o'zgarmaydi. **011 dan oldin 001, 005 va 009 ishga tushirilgan bo'lishi shart.**

### 42.3. Sinxron
- Yadro qoidalari o'zgarmaydi. `qarz_bog_id` faqat qiymati bor yozuvda yuboriladi (qolganlarda ustun yo'q) va serverdan o'qiladi (40.8 kabi).
- **Tartib: qarz komissiyadan OLDIN.** Yuborish tartibida `yozuvlar` jadvali `qarzlar` dan oldin turadi, shuning uchun `qarz_bog_id` si bor yozuvlar navbat ro'yxatidan ajratilib, hamma jadvallardan KEYIN (`qarzlar` va to'lovlardan so'ng) yuboriladi; birinchi yuklashda ham (`Yuklash`). Ota qator serverda bo'lmasa (rad etilgan va h.k.) mavjud bog'liqlik xatosi mexanizmi (`FK_OTA.yozuvlar` ga `qarz_bog_id → qarzlar` qo'shildi) avval qarzni yuboradi.
- **Eski ilova versiyasi (0.44.x va undan oldingi) bilan:** (1) `qarz_bog_id` ni olmaydi va yubormaydi, shuning uchun serverdagi qiymatni o'chira olmaydi (PostgREST faqat yuborilgan ustunlarni yangilaydi; 012 da "Ustunsiz upsert qarz_bog_id ni o'chirmaydi" tekshirilgan). (2) Eski qurilmada qarz 102 900 (qaytariladigan) va komissiya oddiy xarajat ("Komissiya…" kategoriyasi) bo'lib ko'rinadi; hisob qoldig'i to'g'ri (+100 000). (3) Eski qurilmada qarz o'chirilsa/tahrirlansa komissiya avtomatik o'zgarmaydi (bog'ni bilmaydi): o'chirilgan qarzning komissiyasi oddiy xarajat bo'lib qoladi (yetim komissiya, Tarixda oddiy qator). Shuning uchun barcha qurilmalarni yangilash tavsiya etiladi ("oxirgi yuborgan yutadi", 15-band). (4) Eski qurilma sxema 9 zaxirasini tiklay olmaydi.
- **Deploy tartibi:** avval SQL (011, 012), keyin ilova. 011 ishga tushmagan serverda komissiyali qarz saqlansa, komissiya qatori `PG_PGRST204` bilan rad etiladi va Profildagi xato ro'yxatida ko'rinadi; qarzning o'zi va qolgan yozuvlar sinxronlanadi. 011 dan keyin o'sha qarzni qayta saqlash (tahrirlash) komissiyani yuboradi.

### 42.4. Ko'rinish
- **Qarz tafsiloti** (komissiyali qarzda): "Hisobga tushgan 100 000", "Komissiya (2,9%) 2 900", "Qaytariladigan jami 102 900", "Qaytarilgan", "Qolgan" (= jami − to'langan). Komissiyasiz qarzda "Qarz summasi" avvalgidek.
- **Tarix: qarz qatori summasi qaytariladigan summani (+102 900) ko'rsatadi — mavjud qarz qatori mantig'i** (`Calc.qarzSatrlari`: qarz summasi = `qarz.summa`; 27-band: kun jami va oy balansi ham shu summa bilan). Komissiya qarz qatori ostida **ichki qator** (o'tkazma komissiyasi bilan bir xil: `corner-down-right`, 28 px katak, "Komissiya · 2,9%", o'ngda qizil "−2 900 so'm"; qarz qatorini ko'rsatmagan filtr/qidiruvda yoki qarzi topilmasa — oddiy xarajat qatori). Shunda sof o'zgarish ko'rinadi: kun/oy balansi = 102 900 − 2 900 = **+100 000**. Qarz qatorini "+100 000" qilib ko'rsatish mavjud qarz mantig'ini (qaytariladigan summa, qolgan qarz, to'lovlar) buzardi va qarz qatori bilan qarz tafsiloti raqami farq qilardi, shuning uchun qilinmadi.

### 42.5. Hisobot, statistika va hisob qoldig'i (OCHIQ TA'SIR)
- **Hisob qoldig'i aniq +100 000:** `hisobQoldigi` formulasi o'zgarmagan: olingan qarz summasi (102 900) qo'shiladi, komissiya xarajati (2 900) ayriladi. Ikki marta hisoblanmaydi (sinov: 1 000 000 → 1 100 000).
- **Hisobot (20.4, "Qarzlar har doim hisobotda"):** "Olingan qarz" daromadda **102 900**, komissiya xarajatda **2 900** ("Komissiyalar" kategoriyasi). Ya'ni hisobotdagi daromad va xarajat ikkalasi ham 2 900 ga ko'proq; sof natija (102 900 − 2 900 = 100 000) to'g'ri. Bu qarz modeli (qarz = qaytariladigan summa) va "komissiya oddiy xarajat" qoidasining natijasi; daromadni 100 000 qilib ko'rsatish qarz mantig'ini o'zgartirishni talab qilardi, bu bandda qilinmagan.
- Byudjet, diagramma va AI savollari komissiyani oddiy xarajat deb sanaydi.

### 42.6. Excel
Eksportda komissiya oddiy "Xarajat" qatori (kategoriya "Komissiyalar", hisob = qarz hisobi), izohida bog'lanish: "Qarz komissiyasi (2,9%) · Q-000001 qarziga bog'langan" (Q-000001 — qarzning eksportdagi ID si). Qarz qatori summasi = 102 900. **Import (18.3) mavjud mantiqqa tegmaydi** (`qarz_bog_id` tiklanmaydi: import qilingan komissiya oddiy xarajat).

### 42.7. Sinov va tekshirilgani
- **Birlik (`tests.html?faqat=qarz komissiyasi`, 14 ta; to'liq tests.html 655 / 655):** uch qiymat bog'liqligi (foiz, summa, qaytarasiz, yaxlitlash 2,95 → 3, chegaralar 0,01–50, komissiya < 1 so'm, teng/kam qaytarasiz, to'liq emas), forma holati, qarz komissiyalari, "oxirgi kategoriya", ichki qatorga bog'lash, hisob qoldig'i aniq +100 000 va hisobot ta'siri, to'lov mantig'i o'zgarmaganligi, Excel izohi, sinxron qatori/yuklash tekshiruvi/tartib, zaxira, migratsiya 8 → 9 (sof va haqiqiy baza, ikki marta), bazaga saqlash (kategoriya "Komissiyalar" topiladi, yangi yaratilmaydi), komissiyasiz qarz o'zgarmaganligi, tahrir/Yo'q/qayta tirilish, o'chirish va qaytarish, yarim saqlash bo'lmasligi, navbat.
- **Server (mahalliy PostgreSQL 16, Supabase taqlidi):** 009 va 011 ikki marta, 012 — 19/19, 010 (24/24), 006 (16/16) va 001–008 o'tdi. **Haqiqiy Supabase'da foydalanuvchi ishga tushiradi** (supabase/README.md 1-e).
- **Brauzer (`tools/qarz-komissiya-brauzer-sinovi.js`, haqiqiy ilova, 360 px yorug' va qorong'i): 88/88** — "Berdim"da komissiya yo'qligi, chiplar, yonma-yon maydonlar, uch qiymat bog'liqligi, xato, saqlash, qoldiq +100 000, Tarix ichki qatori va kun jami, tafsilot, tahrir va "Yo'q", komissiya qatori qarz tahririni ochishi, o'chirish va "Bekor qilish", komissiyasiz oddiy qarz, "Qaytarasiz teng".
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase, ikkinchi qurilmada sinxron, Excelda ko'rinish.

## 43. Donut diagramma: barcha kategoriyalar bitta halqada (0.46.0)

**21.3 dagi "eng katta 5 ta + Boshqalar (3% dan kichiklari)" qoidasi BEKOR QILINDI.** "Boshqalar" bo'lagi, ro'yxatdagi "Boshqalar" qatori ("N ta, bosib oching") va "Boshqalar" bo'lagini bosish mantig'i olib tashlandi. 21.3 dagi tilimlar orasidagi 7 px ochiq joy, tekis uchlar va qalinlik 22 (viewBox 180) ham shu band bilan almashtirildi. Server va sxema o'zgarmaydi (SQL kerak emas).

**Qayerda.** Asosiy ekrandagi "Kategoriyalar" kartasi va Hisobot ekranidagi doira diagramma (ikkalasi `Diagramma.dona` komponentidan). Statistika bo'limidagi doira (`js/stat.js`) alohida kod: bu bandga KIRMAYDI.

**Geometriya.** SVG `viewBox 0 0 300 300`, markaz (150, 150), radius R = 128, halqa qalinligi SW = 20 (diametrga ≈ 6,8%), uchlari yumaloq (`stroke-linecap: round`). Eni: eng ko'pi 240 px, kichik ekranga moslashadi. Markazda: yuqorida kichik kulrang sarlavha ("Oktabr oyi uchun xarajatlar", daromad tabida "… daromadlar"; uzun bo'lsa ikki qatorga bo'linadi), ostida qisqa jami ("19,7 mln so'm", 21.1 dagi qisqartirish qoidasi; summalar yashirilganda ••••). Chap tomonda "oldingi oy" (chevron-left), o'ngda "keyingi oy" (chevron-right) faqat joriy oy bo'lmaganda (joriy oyda ko'rinmaydi, joyi saqlanadi): mavjud oy tanlagichi mantig'i.

**Bo'laklar.** Summasi bor HAMMA kategoriya (qarz amallari — "Olingan qarz"/"Berilgan qarz" — 19-band qoidasi bilan avvalgidek) bitta `<circle>` (`pathLength=100`, `stroke-dasharray`, `stroke-dashoffset`, `rotate(-90 150 150)`): tepadan (soat 12) soat strelkasi bo'ylab, kattadan kichikka (ro'yxat bilan bir xil tartib), har biri o'z kategoriyasining rangida (22.2). Summasi 0 yoki o'chirilgan kategoriyalar chiqarilmaydi.

**Bo'lak o'lchami (sof funksiya `Calc.donaBolaklari`).** p_i — kategoriyaning HAQIQIY foizi (jamiga nisbatan). Minimal ulush m = 3,6 (halqaning %). k bisection bilan (60 qadam) shunday topiladi: Σ max(m, p_i·k) = 100; har bo'lak ulushi x_i = max(m, p_i·k). cap = SW / (2π·R) · 100 ≈ 2,49. Ochiq joy g_i = min(3, max(0, (x_i − m)·0,35)): kichik bo'laklar (x_i = m) bir-biriga tegib turadi (g = 0), katta bo'laklar orasida ochiq joy bor, bo'lak kichrayishi bilan u asta yo'qoladi. Chiziq uzunligi d_i = max(0,01, x_i − g_i − cap); boshlanishi = pos + g_i/2 + cap/2; pos += x_i.

**Chekka holatlar.** Bitta kategoriya — butun halqa (uzluksiz, ochiq joysiz). N·m > 100 (N > 27) bo'lsa m = 100 / N, hamma bo'lak teng, g = 0. Jami 0 — kulrang bo'sh halqa (`--chiziq` rangi, yorug' va qorong'i rejimda mos) va markazda "Ma'lumot yo'q".

**OCHIQ AYTILADI: bo'lak o'lchami haqiqiy foizga to'liq mutanosib EMAS** (kichik kategoriyalarga minimal joy beriladi, shuning uchun bo'lak kattaligidan foizni aniq o'qib bo'lmaydi). Haqiqiy foiz va summa ro'yxatda.

**Ro'yxat.** Summasi bor hamma kategoriya, summa bo'yicha kattadan kichikka: ikon katagi, nom (ostida haqiqiy foiz, bir o'nli kasr, vergul: "7,6%"), o'ngda summa ("8 550 000 so'm"). Karta sarlavhasida "Kategoriyalar" yonida summasi bor kategoriyalar soni (kichik yumaloq belgi) va "Hammasi" havolasi.

**O'zaro ta'sir.** Bo'lak yoki ro'yxat qatori bosilsa o'sha kategoriyaning yozuvlari ochiladi (avvalgidek). Qarz kategoriyalari bosilsa Qarzlar bo'limi ochiladi (19-band).

**Sinov.** `tests.html?faqat=doira` (sof funksiya: N = 0, 1, 2, 3, 18, 27, 30, yig'indi 100, kichiklarda g = 0 va x = m, kattalarda 0 < g ≤ 3, bisection; DOM: "Boshqalar" yo'qligi, ro'yxat tartibi va foizlari) va `tools/doira-brauzer-sinovi.js` (haqiqiy ilova, 360 px yorug' va qorong'i, 18 kategoriya: 18 bo'lak, tegib turgan kichiklar, bo'lak bosilsa yozuvlar ochiladi).

### 43.x Oraliq va ro'yxat (0.46.1)

**Nima o'zgardi.**
1. Bo'laklar orasidagi ochiq joy kichraydi. 43-banddagi formulada FAQAT g_i o'zgardi: g_i = min(0,6; max(0; (x_i − m)·0,1)) (avval min(3,0; max(0; (x_i − m)·0,35))). Qolgani o'zgarmadi: m = 3,6, bisection, cap, kichik bo'laklar (x_i = m) tegib turadi (g = 0), yumaloq uchlar, tepadan soat strelkasi bo'ylab, kattadan kichikka. *Sabab:* katta ochiq joy halqani "uzilgan" ko'rsatardi.
2. Ro'yxat: 5 ta + "Hammasi". Yopiq holatda ro'yxatda faqat eng katta 5 ta kategoriya (summa bo'yicha). Karta sarlavhasining o'ng tomonida "Hammasi" matni va chevron-down (16 px, accent rangda; bosish maydoni kamida 44 px). Bosilsa ro'yxat to'liq ochiladi (summasi bor hamma kategoriya), matn "Yig'ish" va chevron-up bo'ladi; yana bosilsa 5 tagacha yig'iladi. 5 tadan kam kategoriya bo'lsa tugma ko'rinmaydi. Ro'yxat ostida alohida "Hammasini ko'rish" tugmasi YO'Q. Diagramma har doim summasi bor HAMMA kategoriyani ko'rsatadi. *Sabab:* uzun ro'yxat (18 ta) Asosiy ekranni cho'zib yuborardi.
3. Holat xotirada (ilova ichida; qurilma xotirasiga saqlanmaydi): tab almashganda va oy almashganda saqlanadi, xarajat/daromad tabi almashsa yopiq holatga qaytadi. Hisobot ekranidagi doira ro'yxati o'zgarmaydi (hammasi).
4. Sarlavhadagi eski "Hammasi" (Hisobot ekranini ochardi) endi faqat ikon (chart-pie, aria-label "Hisobotni ochish") bo'lib qoldi, mantig'i o'zgarmadi; yangi "Hammasi" faqat ro'yxatni ochib-yopadi.

## 44. Qarzlar tartibi (0.47.0)

Qarzlar ekranida foydalanuvchi ro'yxat tartibini tanlaydi. **Sozlamalarda qator YO'Q**, faqat Qarzlar ekranida. Server va sxema o'zgarmaydi (SQL kerak emas). 21.5 dagi "Qarzlar" ekrani va 18.3 dagi qarz mantig'i (shaxs bo'yicha guruhlash) o'zgarmaydi.

**Avvalgi tartib (kodda topilgani, `Calc.qarzlarShaxsBoyicha`).** Ochiq qarzlar shaxs va yo'nalish bo'yicha guruhlangan; guruhlar: muddati o'tgan guruhlar birinchi, keyin jami qolgan summasi kattasi; guruh ichida qarzlar sana+vaqt bo'yicha yangisi tepada. Yopilgan qarzlar ro'yxatda emas, alohida "Yopilgan qarzlar" ekranida. Bu funksiya (arxiv ekrani va boshqa joylar uchun) o'zgarmadi.

### 44.1. Tugma
- Ikkita katta karta (Berilgan/Olingan) va ro'yxat orasida, **o'ng tomonda**: Tabler `arrows-sort` ikoni (16 px) va tanlangan tartib nomi ("Muddat bo'yicha", "Sana bo'yicha", "Summa bo'yicha"), rangi accent. Bosish maydoni kamida 44 px balandlik. Ro'yxat bilan birga siljiydi (sticky emas). Matn sig'masa ellipsis bilan qisqaradi.
- Ko'rsatilayotgan ro'yxatda ochiq qarz bo'lmasa tugma ko'rinmaydi (qarzlar umuman bo'lmasa ham, tanlangan tur ro'yxati bo'sh bo'lsa ham).

### 44.2. Tanlov oynasi
Mavjud pastdan chiqadigan oyna uslubi (`pastkiOyna`): "Tartib" sarlavhasi, tutqich chizig'i, "← Orqaga" va yopish belgisi. Uchta qator (`role="radio"`, ≥ 44 px), har birida ikon, nom, kichik izoh, o'ngda radio belgi (tanlangani yashil doira ichida tick, qator foni bo'yalgan):
- "Olingan sana" (`calendar-plus`) — "Yangisi tepada";
- "Qaytarish muddati" (`calendar-due`) — "Yaqini tepada, muddatsizlar oxirida";
- "Summa" (`sort-descending-numbers`) — "Kattadan kichikka".
Tanlansa oyna yopiladi, ro'yxat darhol qayta tizilib, tugma nomi yangilanadi. Tashqariga bosilsa, Esc yoki "Orqaga" bosilsa oyna yopiladi (tanlov o'zgarmaydi). Ikkala ro'yxatga (Berilgan va Olingan) bitta tanlov qo'llanadi.

### 44.3. Tartib qoidalari (sof funksiya `Calc.qarzlarniTartibla(qarzlar, tartib, bugunSana)`)
Ro'yxat shaxs bo'yicha guruhlangan holda qoladi (18.3: nom katta-kichik harf, bo'shliq va apostrof turiga e'tiborsiz, yo'nalish bo'yicha alohida). Guruhlar o'zaro:
- **"Olingan sana":** guruhdagi qarzlarning ENG OXIRGI sana+vaqti bo'yicha, yangisi tepada.
- **"Qaytarish muddati":** guruhdagi hali yopilmagan qarzlarning ENG YAQIN muddati bo'yicha, yaqini tepada (o'tib ketgan muddat eng tepada); muddatsiz guruhlar oxirida.
- **"Summa":** guruhning jami QOLGAN summasi (to'lovlar ayrilgan), kattadan kichikka.
- **Teng bo'lsa:** avval ism bo'yicha alifbo, keyin id (barqaror tartib).
- **Guruh ichidagi qarzlar** ham tanlangan mezon bo'yicha (muddat: yopilmagan, muddatlisi birinchi, yaqini tepada; sana: yangisi tepada; summa: qolgani kattasi tepada); ular teng bo'lsa sana (yangisi tepada), keyin id.
- **Hammasi yopilgan guruhlar** (qolgan summa 0) har doim oxirida, ichlarida ham tanlangan mezon bilan. Ekrandagi ro'yxatda faqat ochiq qarzlar ko'rsatiladi (avvalgidek; yopilganlar arxivda), shuning uchun bu qoida funksiyada bor, ro'yxatda esa ochiq qarzi bor guruhning yopilgan qarzlari chiqmaydi.
- Qator ko'rinishi o'zgarmaydi: "Muddat: …" matni saqlanadi, muddati o'tgan qarzda mavjud qizil "⚠ Muddati o'tgan" belgisi (yangi eslatma/bildirishnoma qo'shilmadi).

### 44.4. Saqlash
Tanlov faqat shu qurilmada, `localStorage` kaliti `moliya-qarz-tartibi` (qiymat: `sana` | `muddat` | `summa`). Boshlang'ich: `muddat`. Yaroqsiz yoki yo'q qiymat bo'lsa (yoki xotira ishlamasa) boshlang'ichga qaytadi (`Calc.qarzTartibi`). IndexedDB sozlamalariga yozilmaydi, serverga ketmaydi, sinxronlanmaydi, zaxira va eksportga kirmaydi.

### 44.5. Sinov
- **Birlik (`tests.html?faqat=qarz tartibi`):** har uch tartib (guruh qiymati: bir shaxsning bir nechta qarzi, to'lov ayrilishi), teng holat (ism, keyin id), muddatsizlar oxirida, yopilganlar oxirida (yopilgan qarzning muddati hisobga olinmaydi), o'tib ketgan muddat tepada, yaroqsiz saqlangan qiymat, kiritilgan massiv o'zgarmasligi, kod tekshiruvi (tugma joyi, oyna, localStorage, sozlamalarda qator yo'qligi).
- **Brauzer (`tools/qarz-tartib-brauzer-sinovi.js`, haqiqiy ilova, 360 px yorug' va qorong'i):** tugma joyi/balandligi/ikoni, oyna ochilishi, radio belgi va foni, tutqich, tashqariga bosish va Esc, uch tartibda ro'yxat DOM tartibi, ikkala ro'yxatga bitta tanlov, qayta yuklashda saqlanishi, yaroqsiz qiymat, bo'sh ro'yxatda tugma yo'qligi. Faqat uydirma ismlar.
- **Tekshirilmagan:** haqiqiy telefon.

## 45. Qarzlar ekrani: odam qatorlari, jami, filtr, qidiruv (0.48.0)

Qarzlar ekranidagi ro'yxat shaxs guruhlarini aniq ajratadi: **bitta qator = bitta odam**; qatorni bossa shu odamning ekrani ochiladi. Tepada jami ko'rinish, filtr chiplari va qidiruv. Server va sxema o'zgarmaydi (SQL kerak emas). 21.5 dagi ikki katta karta, 18.3 dagi qarz mantig'i, 42 (komissiya) va 44 (tartib) o'zgarmaydi. Bildirishnoma va eslatma BU bandda yo'q.

**Avvalgi ko'rinish.** Ro'yxatda har OCHIQ QARZ alohida qator edi (ism, "Muddat: …", qolgan summa); shaxs guruhlari faqat tartibda ko'rinardi. Endi har odam bitta qator.

### 45.1. Ekran tuzilmasi (tepadan pastga)
1. Ikki katta karta "Berilgan qarzlar" / "Olingan qarzlar" (21.5) — o'zgarmaydi; ostida mavjud "+ Qarz qo'shish" tugmasi (o'z joyida).
2. **Jami kartasi** (bitta karta, ikki ustun, o'rtada nozik chiziq): chapda "Qaytarilishi kerak" (Olingan tabida "To'lashingiz kerak") va tanlangan turdagi ochiq qarzlarning jami QOLGAN summasi (20 px, qalin; sig'masa 21.1 qoidasi bilan kichrayadi); o'ngda "Muddati o'tgan" va muddati o'tgan qarzlar qolgan summasi jami (qizil; yo'q bo'lsa kulrang "0"). Jami har doim butun turning (filtr va qidiruvsiz) ko'rsatkichi.
3. **Chiplar qatori:** "Hammasi" (boshlang'ich, yashil to'ldirilgan), "Muddati o'tgan N", "Shu hafta N" (N — mos qarzlar SONI; o'tganlar soni 0 dan katta bo'lsa qizil); oxirida yumaloq qidiruv tugmasi (Tabler `search`). Chiplar kamida 44 px bosish maydoni (ko'rinishi 36 px).
4. Ostida o'ngda 44-banddagi tartib tugmasi (o'zgarmaydi).
5. Ro'yxat: odam qatorlari, bitta yumaloq kartada, nozik chiziqlar bilan.

### 45.2. Aniqlamalar (sof funksiyalar `Calc.qarzMuddatHolati`, `qarzlarKorinishi`, `odamKorinishi`, `odamBelgisi`; "bugun" — qurilmaning mahalliy sanasi)
- Faqat OCHIQ qarzlar (qolgan summa > 0, o'chirilmagan) qatnashadi; yopilganlar chip sonlariga ham, jamiga ham kirmaydi.
- **Muddati o'tgan:** muddati bor va muddat < bugun. **Shu hafta:** muddati bor va bugun ≤ muddat ≤ bugun + 6 kun (bugun kiradi, o'tganlar kirmaydi).
- **Chip filtri QARZ darajasida:** tanlangan chipga mos qarzi bor odamlar ko'rinadi; qatordagi summa shu filtrga mos qarzlarning qolgan summasi, "N ta qarz" — mos qarzlar soni.
- **Qidiruv:** tugma bosilsa shu qatorda kirish maydoni ochiladi (chiplar o'rniga; avtofokus, "Ism bo'yicha qidirish", yopish/tozalash tugmasi). Ism bo'yicha "ichida bor", katta-kichik harf, apostrof turlari va bo'shliqqa befarq (`nomKaliti`). Chip filtri bilan birga qo'llanadi. Topilmasa: kichik ikon bilan "Hech narsa topilmadi" va "Filtrni tozalash" (chip va qidiruvni tiklaydi). Chip filtri bo'yicha mos qarz bo'lmasa: "Bu filtr bo'yicha qarz yo'q".
- **Holat** (chip, qidiruv, tab) faqat xotirada (ilova ochiq tursa saqlanadi), localStorage'ga yozilmaydi. Tab (Berilgan/Olingan) almashganda chip "Hammasi"ga, qidiruv bo'shga qaytadi (`Calc.qarzHolatiniAlmashtir`); odam ekranidan orqaga qaytganda holat saqlanadi.
- Tartib: 44-bandagi tanlangan tartib (filtrlangan qarzlar guruhlari bo'yicha).

### 45.3. Odam qatori
Chapda 42 px yumaloq avatar (ism bosh harfi; rangi ismdan barqaror aniqlanadi — `#0F8F6F #2F5DDB #B400D0 #E08A00 #E5483D #00A3A3`, oq harf), o'rtada ism (15 px, qalin) va belgilar qatori, o'ngda jami qolgan summa (15 px, qalin) va chevron-right. Belgi (ustuvorlik bo'yicha BITTASI): muddati o'tgan qarz bor → qizil pill "N ta muddati o'tgan"; bo'lmasa shu haftadagi → sariq pill "29-oktabr · 3 kun" (eng yaqini; bugun bo'lsa "bugun"); bo'lmasa muddatli → oddiy matn "Muddat: 15-noyabr" (eng yaqini); bo'lmasa "Muddatsiz". Yonida kulrang "· 3 ta qarz" (bitta bo'lsa "1 ta qarz"; sig'masa keyingi qatorga tushadi). Belgi va son filtrga mos qarzlar bo'yicha.
**Qarzi BITTA bo'lgan odam** qatori bosilsa odam ekrani EMAS, to'g'ridan-to'g'ri mavjud qarz tafsiloti ochiladi.

### 45.4. Odam ekrani (odamning 2+ ochiq qarzi bo'lsa; mavjud `ochish`/`orqaga` mexanizmi)
- Tepa: "← Orqaga", avatar, ism (17 px, qalin), kichik "Berilgan qarzlar · 3 ta" (yoki "Olingan qarzlar").
- Karta: ikki ustun "Jami qolgan" va "Muddati o'tgan" (shu odam uchun); ingichka progress chizig'i va "Jami berilgan 1 600 000 · qaytarilgan 300 000 (19%)" (Olingan tabida "Jami olingan"). Asosiy summa = qarz summasi (42-band: komissiyali qarzda qaytariladigan jami), qaytarilgan = to'lovlar yig'indisi; foiz `Calc.tolashFoizi`.
- "Yangi qarz" (to'liq kenglik, yashil, ≥ 44 px): mavjud qarz formasini shu odam ismi tayyor holda, tabdagi yo'nalish bilan ochadi.
- "Qarzlar (<tartib nomi>)" ostida odamning HAMMA ochiq qarzlari 44-banddagi tartibda: chapda olingan sana (14 px), ostida muddat belgisi (qizil pill "2 kun o'tgan · 24-oktabr" / sariq "3 kun qoldi · 29-oktabr" (bugun bo'lsa "Bugun · …") / oddiy "Muddat: 15-noyabr" / "Muddatsiz"), qisman qaytarilgan bo'lsa ingichka progress va "300 000 qaytarilgan"; o'ngda qolgan summa va "qolgan", chevron-right. Qator qarz tafsilotini ochadi (to'lov qo'shish, tahrirlash avvalgidek).
- Yopilgan qarzlar bu ekranda yo'q ("Yopilgan qarzlar" ekrani o'zgarmadi). Odam ekranida ochiq qarz qolmasa (oxirgi qarz yopilsa/o'chirilsa) ekran avtomatik ro'yxatga qaytadi.

### 45.5. Umumiy va qabul qilingan taxminlar
- Yorug' va qorong'i rejim, 360 px, tugmalar ≥ 44 px, uzun matn ellipsis (ism, muddat matni); pill sig'masa qisqaradi.
- Bo'sh holatlar: qarz umuman yo'q — mavjud "Hozircha qarzlar yo'q…" o'zgarmadi; tanlangan turda ochiq qarz yo'q — mavjud "Berilgan/Olingan ochiq qarzlar yo'q." (jami, chiplar va tartib tugmasi ko'rinmaydi); filtrga mos yo'q — "Bu filtr bo'yicha qarz yo'q".
- **Taxminlar:** (1) chip sonlari butun tur bo'yicha, qidiruvga bog'liq emas (yozganda raqamlar o'zgarib turmasin); (2) qidiruv ochiq bo'lsa chiplar yashiriladi, lekin tanlangan chip filtri qo'llanaveradi (yopganda chiplar qaytadi, qidiruv tozalanadi); (3) qator to'g'ridan-to'g'ri tafsilotga o'tishi odamning JAMI ochiq qarzi bittaligiga qarab aniqlanadi (filtr 2 qarzdan bittasini ko'rsatsa ham odam ekrani ochiladi); (4) odam ekrani filtr va qidiruvdan qat'i nazar odamning hamma ochiq qarzini ko'rsatadi; (5) mavjud "+ Qarz qo'shish" tugmasi ikki karta ostida o'z joyida qoldi (jami kartasi undan keyin); (6) odam ekranida foiz `tolashFoizi` bilan yaxlitlanadi (300 000 / 1 600 000 = 19%); (7) odam nomi sifatida guruhning birinchi qarzidagi yozuv ko'rsatiladi (ilova nomni saqlashda ortiqcha bo'shliqni olib tashlaydi).
- Qarz komissiyasi ichki qatori (42-band) faqat Tarixda; Qarzlar ekraniga tegilmaydi.

### 45.6. Sinov
- **Birlik (`tests.html?faqat=qarz ekrani`, 10 ta):** muddat chegaralari (kecha, bugun, +6, +7, oy chegarasi), jami va chip sonlari, filtr qarz darajasida, qidiruv (apostrof turlari, harf kattaligi, bo'shliq, chip bilan birga, topilmadi), belgi ustuvorligi, to'g'ridan-to'g'ri tafsilot, uch tartib, odam jami/progress/null, tab almashganda tiklanish, avatar, kod tekshiruvi. Mavjud 44-band va qarz testlari o'tadi.
- **Brauzer (`tools/qarz-odam-brauzer-sinovi.js`, 360 px yorug' va qorong'i):** jami kartasi, chiplar (44/36 px), qidiruv (avtofokus, yozganda fokus saqlanishi, topilmadi, tozalash), odam qatori, to'g'ridan-to'g'ri tafsilot, odam ekrani, "Yangi qarz" (ism tayyor), orqaga (holat saqlanadi), oxirgi qarz o'chsa ro'yxatga qaytish. `tools/qarz-tartib-brauzer-sinovi.js` odam qatorlariga moslandi. Faqat uydirma ismlar.
- **Tekshirilmagan:** haqiqiy telefon.

## 46. Bildirishnoma asosi (Web Push) (0.49.0)

Foydalanuvchi **Menyu → Eslatmalar** ekranida kunlik va qarz muddati eslatmalarini sozlaydi; ilova shu qurilmani serverga Web Push obunasi sifatida yozadi; "Sinab ko'rish" tugmasi qurilmaga test bildirishnoma yuboradi. **Eslatmalarni VAQTIDA yuborish (kunlik, qarz muddati) bu bandda YO'Q** — keyingi (3-) bosqich. 3-bandning "Bildirishnoma ... qilinmaydi" qoidasi shu bosqichdan boshlab yangilandi: bildirishnoma faqat shu band doirasida (sozlash, ulash, sinov), fon sinxronlash hamon yo'q. Ilovaning IndexedDB sxemasi, sinxron tizimi, zaxira va Excel o'zgarmadi.

### 46.1. Ekran (Menyu → Asosiy sozlamalar, Xavfsizlik ostidagi yangi qator "Eslatmalar", Tabler `bell`, izoh "yoqiq"/"o'chiq")
Tepadan pastga (hammasi yorug' va qorong'i rejimda, 360 px, tugmalar ≥ 44 px, toggle'larda `role="switch"` va `aria-label`):
1. **Holat kartasi** (faqat kerak bo'lsa, ekran tepasida, matnli; qolgan hamma boshqaruv o'chirilgan ko'rinishda): (a) Google bilan kirmagan: "Eslatmalar uchun Google bilan kiring" + "Profilga o'tish" tugmasi; (b) brauzerda `Notification`, `PushManager` yoki `serviceWorker` yo'q: "Bu qurilmada bildirishnoma qo'llab-quvvatlanmaydi"; (c) iPhone/iPad'da ilova bosh ekranga o'rnatilmagan (`matchMedia('(display-mode: standalone)')` yoki `navigator.standalone`): "Bildirishnoma uchun ilovani bosh ekranga o'rnating (Safari → Ulashish → Bosh ekranga). iOS 16.4 yoki yangisi kerak"; (d) ruxsat `denied`: "Bildirishnomalar bloklangan. Brauzer sozlamalaridan saytga ruxsat bering". Tartib (`EslatmaSof.ekranHolati`): a → c → b → d. (c) (b) dan OLDIN, chunki iPhone'da ilova o'rnatilmaguncha `Notification`/`PushManager` umuman yo'q. (e) Ruxsat hali berilmagan: karta yo'q; toggle yoqilganda so'raladi (faqat bosganda, sahifa ochilganda emas).
2. **Kunlik eslatma:** ikon katagi `#1E8FFF` (`bell-ringing`), "Kunlik eslatma", izoh "Yozuv kiritishni eslatadi", o'ngda toggle; ostida "Vaqt" va `<input type="time">` (boshlang'ich 21:00).
3. **Qarz muddati:** ikon katagi `#FF5252` (`calendar-due`), izoh "Qaytarish kuni yaqinlashganda", toggle; ostida ko'p tanlanadigan chiplar "Muddat kuni" (boshlang'ich ✓), "1 kun oldin" (✓), "3 kun oldin"; "Vaqt" (boshlang'ich 09:00).
4. **Ism va summani ko'rsatish:** toggle, boshlang'ich YOQIQ; izoh "O'chiq bo'lsa: "Qarz muddati bugun" (ismsiz)".
5. **"Sinab ko'rish"** (outline tugma, `bell`, ≥ 44 px), ostida xato (`(kod: …)` bilan) va muvaffaqiyat matni.
Kunlik va qarz toggle'lari boshlang'ich O'CHIQ (ruxsat va obuna ularni yoqganda yaratiladi).

### 46.2. Oqim (`js/eslatma.js`; sof funksiyalar `js/eslatma-sof.js`)
- **Yoqish:** toggle bosiladi → `Notification.requestPermission()` (bosish ichida SINXRON: iPhone talabi) → ochiq VAPID kaliti (Edge Function `kalit`; ekran ochilganda oldindan olinadi) → `serviceWorker.ready` → `pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })` → obuna serverga yoziladi. Biror qadam xato bersa toggle YOQILMAYDI, tushunarli matn va `(kod: …)` chiqadi; serverga yozilmagan yangi obuna qaytarib olinadi. Obuna kaliti boshqa bo'lsa (kalit almashtirilgan) eski obuna bekor qilinib yangisi yaratiladi.
- **Server qatori** ilovadan to'g'ridan-to'g'ri PostgREST orqali (mavjud `Yuklash.mijoz()` va `Kirish.tokenOl()`): `upsert`, `on_conflict=user_id,endpoint`. `user_id` YUBORILMAYDI (sinxron qatorlari kabi: trigger `auth.uid()` ni qo'yadi). Edge Function faqat `kalit` va `sinov` uchun.
- **O'zgartirish** (vaqt, chip, "ism va summa", bitta toggle'ni o'chirish): qurilmada darhol saqlanadi, serverdagi qator 600 ms kutib (debounce) BIR marta yangilanadi. **Ikkala asosiy toggle (kunlik va qarz) o'chsa** — serverdagi qator o'chiriladi va brauzer obunasi bekor qilinadi (`unsubscribe`). "Ism va summa" obunaga ta'sir qilmaydi.
- **Xato kodlari** (ekranda "matn (kod: …)"): `PUSH_RUXSAT` (ruxsat berilmadi), `PUSH_OBUNA` (brauzer obunani yaratolmadi), `PUSH_SERVER` (serverga yozilmadi), `NETWORK` (internet), `NOT_SIGNED_IN` (kirmagan/token yaroqsiz). Sinovda serverning o'z kodlari ham ko'rinadi: `PUSH_TEZ`, `PUSH_ESKIRGAN`, `PUSH_YOQ`, `PUSH_XIZMAT` (qo'shimcha qisqa sabab bilan, masalan `push_500`), `SOZLANMAGAN`.
- **"Sinab ko'rish":** avval kutilayotgan o'zgarish serverga yoziladi, so'ng `sinov` chaqiriladi (shu qurilma endpointi bilan). Yoqilmagan bo'lsa: "Avval kunlik yoki qarz eslatmasini yoqing." (server chaqirilmaydi). `PUSH_ESKIRGAN` (410) bo'lsa server qatorni o'chiradi, ilova ham qurilmada toggle'larni o'chirib, brauzer obunasini bekor qiladi: foydalanuvchi qayta yoqadi.

### 46.3. Qurilmada saqlash, chiqish, akkaunt almashish
- Sozlama qurilmada `localStorage` ("moliya-eslatma": toggle'lar, vaqtlar, chiplar, "ism va summa", egasi (akkaunt id), serverga yozilganmi). "moliya-" boshlanishi tufayli "PINni unutdim" to'liq tozalashi uni ham o'chiradi. IndexedDB, sxema, zaxira, Excel va sinxron navbatiga KIRMAYDI (qurilmaga xos). Yozilmay qolgan o'zgarish ekran qayta ochilganda qayta uriniladi.
- **Chiqish** (Profil → Chiqish): token hali bor paytda shu qurilmaning serverdagi qatori o'chiriladi (ko'pi bilan 4 soniya kutadi, HECH QACHON chiqishni to'xtatmaydi). O'chirib bo'lmasa (internet yo'q) endpoint "moliya-eslatma-qolgan" ro'yxatiga yoziladi va keyingi kirishda tozalanadi. Chiqqach (yoki sessiya/hisob yo'qolsa) qurilmada toggle'lar o'chadi va brauzer obunasi har holda bekor qilinadi (shunda eski qator push xizmatidan 404/410 olib, baribir o'ladi).
- **Boshqa akkaunt bilan kirilsa** eski sozlama va obuna yangi akkauntga o'tkazilmaydi: sozlama egasi boshqa bo'lsa ekran ochilganda tozalanadi (toggle'lar o'chiq, obuna bekor). Server tomonda ham: bir endpoint = bitta brauzer obunasi = bitta egasi; boshqa akkaunt shu endpoint bilan yozsa (upsert), ESKI egasining qatori trigger bilan o'chiriladi ("yangi egaga qayta yoziladi").
- **Hisobni o'chirish** (Profil): serverdagi qatorlar `on delete cascade` bilan o'chadi (46.4); qurilmada kirish yo'qolgach sozlama va obuna tozalanadi.

### 46.4. Server: jadval `bildirishnoma_qurilmalari` (`supabase/013_bildirishnoma.sql`, test `014_bildirishnoma_testi.sql`)
- Ustunlar: `id` uuid pk; `user_id` (auth.users ga bog'langan, `on delete cascade`); `endpoint`, `p256dh`, `auth_kaliti`; `tz` (IANA, masalan Asia/Tashkent); `kunlik_yoqiq`, `kunlik_vaqt` (time, 21:00); `qarz_yoqiq`, `qarz_kunlar` int[] (0/1/3, boshlang'ich {0,1}), `qarz_vaqt` (09:00); `korsatish`; `oxirgi_sinov`; `created_at`, `updated_at`. `unique (user_id, endpoint)`. Hammasi NOT NULL (`oxirgi_sinov` bundan mustasno) va boshlang'ich qiymatli.
- **Cheklovlar:** endpoint `https://` bilan boshlanadi, ≤ 2048 belgi; `p256dh` ≤ 200, `auth_kaliti` ≤ 100; vaqtlar 00:00–23:59, soniyasiz (24:00 va "09:30:15" rad etiladi); `qarz_kunlar` faqat 0/1/3 (trigger takrorni olib tashlab o'sish tartibiga keltiradi; NULL element va boshqa son rad etiladi); `tz` haqiqiy IANA nomi (`pg_timezone_names`; CHECK ichida so'rov yozib bo'lmagani uchun trigger tekshiradi).
- **Ruxsat (Supabase 30-oktabrdan yangi jadvallarga Data API ruxsatini o'zi BERMAYDI, shuning uchun SQL'da ANIQ yozilgan):** `revoke all ... from public, anon, authenticated` so'ng `grant select, insert, update, delete ... to authenticated`; `anon` ga HECH NARSA. RLS yoqiq va majburiy; 4 ta egasi siyosati (`user_id = auth.uid()`; insert/update'da `with check` ham). `user_id` serverda `auth.uid()` ga majburlanadi (001 dagi trigger uslubi); `id`, `user_id`, `created_at` o'zgarmaydi. Ikkala trigger funksiyasi `authenticated`/`anon` tomonidan chaqirilmaydi.
- **Sinxron tizimida EMAS:** `deleted` (tombstone) ustuni yo'q; outbox, tortib olish, eksport, zaxira va `sinxron_holati()` (§20) unga tegmaydi; qator haqiqatan o'chiriladi (qurilmaga xos). `tombstone_tozalash()` ga TEGILMADI: unda `deleted` yo'q, shuning uchun tozalash kerak emas va testda jadval funksiyadan keyin ham saqlanishi tekshiriladi.
- **Hisobni o'chirish (§16, `003`):** `hisobni_ochirish()` oxirida `auth.users` qatorini o'chiradi; `on delete cascade` bu jadvalning qatorlarini ham o'chiradi (RI amali RLS'ni chetlab o'tadi). Shuning uchun 003 O'ZGARTIRILMADI; `014` testi funksiyani chaqirib A ning qatorlari ketishini, boshqa foydalanuvchiniki qolishini tekshiradi.
- **Endpoint yangi egaga o'tadi:** `bildirishnoma_yangi_ega` (SECURITY DEFINER, `row_security = off`, qat'iy `search_path`) trigger'i yozishda shu endpointli BOSHQA akkaunt qatorini o'chiradi. Foydalanuvchi boshqa odam qatoriga tega olmaydi, lekin obuna eski egadan yangisiga o'tadi.

### 46.5. Edge Function `bildirishnoma` (`supabase/functions/bildirishnoma/index.ts`, Verify JWT YOQIQ)
- **Amallar** (POST, JSON): `{amal:"kalit"}` → `{ok:true, kalit}` (ochiq VAPID kaliti, secret `VAPID_PUBLIC_KEY`); `{amal:"sinov", endpoint}` → shu foydalanuvchining shu qurilma obunasiga test push: sarlavha "Eslatmalar ishlayapti", matn "Bu sinov bildirishnomasi.", `data.url` = ilova manzili (`https://jahon-gir.github.io/moliya-bulut/`).
- **JWT:** `Authorization` bo'lmasa yoki foydalanuvchi emas bo'lsa (anon kalit ham, muddati o'tgan token ham) → 401 `NOT_SIGNED_IN` (funksiya `/auth/v1/user` bilan o'zi ham tekshiradi). Jadvalga FAQAT foydalanuvchining o'z JWT'si bilan (RLS orqali, faqat o'z qatori) murojaat qilinadi: `service_role` KERAK EMAS va kodda yo'q.
- **Tezlik chegarasi:** `oxirgi_sinov` dan 30 soniya o'tmagan bo'lsa → 429 `PUSH_TEZ`. Tekshiruv va yozuv BITTA atomik `PATCH` (`oxirgi_sinov is null or < chegara`): ikki marta tez bosish ikki xabar yubormaydi; push xizmati xato bersa ham vaqt yozilgan bo'ladi.
- **Push xizmati 404/410** → qator o'chiriladi, 410 `PUSH_ESKIRGAN`, matn "Obuna eskirgan, qayta yoqing.". Boshqa xato → 502 `PUSH_XIZMAT` (+ `push_<holat>` yoki `push_tarmoq`); qator, qurilma yozilmagan → 404 `PUSH_YOQ`; secretlar yo'q/noto'g'ri yoki jadval yo'q → 503 `SOZLANMAGAN`.
- **Kutubxona tanlovi (sababi):** `npm:web-push` ham, jsr muqobillari ham Supabase Edge'da bu sandboxda SINALMAYDI (u yerda Deno ham, Supabase Edge ham yo'q). `web-push` Node'ning `https`/`crypto`/`http_ece` modullariga tayanadi: Deno'ning Node-moslik qatlami versiyaga bog'liq va xatosi faqat deploy'dan keyin ma'lum bo'ladi; Dashboard muharririga bitta faylni nusxalash qoidasi (23.2) tashqi paketga yaxshi mos kelmaydi. Shuning uchun Web Push (RFC 8030), VAPID (RFC 8292, ES256) va xabarni shifrlash (RFC 8291, aes128gcm) funksiya ichida **standart WebCrypto** bilan (~80 qator, bitta fayl, paketsiz) yozildi: WebCrypto Deno'da ham, Node'da ham bir xil, shuning uchun aynan shu kod shu yerda sinaldi — shifrlash natijasi **RFC 8291 3-ilovasidagi aniq misol** (kalitlar, tuz, shifrlangan baytlar) bilan harfma-harf mos keladi va mustaqil yozilgan qabul qiluvchi (deshifrlash) kodi bilan ochiladi; VAPID imzosi ochiq kalit bilan tekshiriladi.
- **Xavfsizlik:** (1) maxfiylar faqat Secrets'da: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (`mailto:…` yoki `https://…`); (2) LOGGA kalit, endpoint, `p256dh`, `auth_kaliti`, token YOZILMAYDI — faqat `bildirishnoma: <qisqa_kod> [holat]` (testda tekshirilgan); (3) **SSRF himoyasi:** push so'rovi faqat `https` va ma'lum push xizmatlariga (`fcm.googleapis.com`, `push.services.mozilla.com`, `push.apple.com`, `notify.windows.com` va ularning subdomenlari; port va login/parolsiz) yuboriladi, aks holda 400 `PUSH_OBUNA` va so'rov ketmaydi (aks holda foydalanuvchi bazaga ixtiyoriy https manzil yozib, server orqali so'rov yubora olardi); (4) CORS faqat ilova manzillariga.

### 46.6. Service worker
`sw-push.js` — alohida fayl, `push` va `notificationclick` hodisalari: `push` xabaridan (`title`, `body`, `tag`, `data.url`) bildirishnoma ko'rsatadi (ikon — mavjud `icons/icon-192.png`; `tag` berilmasa umumiy "chuntak-eslatma", shunda takroriy eslatmalar to'planib qolmaydi). Xabar buzuq yoki bo'sh bo'lsa ham bildirishnoma ko'rsatiladi (brauzer "ko'rinadigan bildirishnoma" majburiyatini talab qiladi). Bosilganda ilovaning ochiq oynasi fokuslanadi, bo'lmasa `data.url` ochiladi (faqat ilovaning o'z manzili; boshqa sayt ochilmaydi). Fayl IndexedDB'ga tegmaydi va tarmoqqa chiqmaydi.
**CLAUDE.md qoidasi bilan:** u `sw.js` ga versiya uchun tegishni taqiqlaydi, yangi fayl esa `royxat()` ga qo'shilishini talab qiladi. Shuning uchun `sw.js` ga faqat bitta qator qo'shildi — `try { importScripts('sw-push.js?v=' + VERSIYA); } catch (x) {}` (versiya shu manzildagi `?v=` dan, qo'lda o'zgartirish kerak emas; yuklanmasa keshlash ishlayveradi) — hamda `royxat()` ga `js/eslatma-sof.js`, `js/eslatma.js`, `sw-push.js`. Kesh versiyasi qoidasi o'zgarmadi: `?v=0.49.0`. Imzo tekshiruvi (`sw.js` baytlari o'zgargani) yangi worker o'rnatilishiga sabab bo'ladi.

### 46.7. VAPID kalit juftligini yasash vositasi (`tools/vapid-kalit-yasash.html`)
Faqat brauzerning WebCrypto'si bilan P-256 juftlik yasaydi; sahifada `Content-Security-Policy: default-src 'none'` — tarmoqqa chiqish butunlay yopiq (sinaldi: so'rov yo'q, `fetch` bloklanadi). Ikki qiymat: ochiq kalit (siqilmagan nuqta, 65 bayt, base64url) va maxfiy kalit (`d`, 32 bayt, base64url), har biri yonida "Nusxalash"; ogohlantirish: "Maxfiy kalitni faqat Supabase Secrets'ga qo'ying, hech kimga va hech qayerga yubormang". Hech narsa saqlanmaydi; repoga hech qanday haqiqiy kalit tushmaydi (sinov kalitlari har safar sinovning o'zida yasaladi).

### 46.8. Sinov va tekshirilgani
- **Birlik (`tests.html?faqat=eslatma`, 26 ta):** vaqt, qarz kunlari, sozlamani normallashtirish, obuna kerakmi, server qatori, base64url, iOS/standalone, ekran holati matritsasi, xato kodlari; oqim soxta brauzer va soxta server bilan (ruxsat sinxron so'raladi, `subscribe` argumentlari, upsert, debounce bitta so'rov, ikkala toggle o'chsa obuna o'chadi, Sinab ko'rish, 429/410, chiqish va qoldiqni tozalash, akkaunt almashish); `sw-push.js` soxta `self` bilan; kod tekshiruvlari.
- **Edge Function (`node --test supabase/functions/bildirishnoma/test.mjs`, 23 ta):** soxta push xizmati va soxta Supabase bilan: kalit, JWT'siz va anon bilan rad, sinov muvaffaqiyati (VAPID imzosi va xabar deshifrlanadi), 429, 410/404 da qator o'chadi, 500/tarmoq → 502, qator yo'q → 404, boshqa foydalanuvchi qatori ko'rinmaydi, SSRF, loglarda sir yo'q, RFC 8291 misoli. `yordamchi` testlari (86 ta) o'tadi.
- **SQL (`supabase/014_bildirishnoma_testi.sql`, 43 ta; mahalliy PostgreSQL 16 da `supabase/mahalliy_sinov.sh`):** tuzilma, RLS, GRANT (authenticated ga 4 amal, anon ga hech narsa, PUBLIC ga yo'q), egasi siyosatlari (B A ning qatorini ko'rmaydi/o'zgartirmaydi/o'chirmaydi), anon rad, unique va upsert, cheklovlar, endpoint yangi egaga o'tishi, `tombstone_tozalash()` tegmasligi, `hisobni_ochirish()` va `auth.users` o'chirilganda cascade. 013 ikki marta ishga tushirildi (xavfsiz).
- **Brauzer (`tools/eslatma-brauzer-sinovi.js`, 360 px yorug' va qorong'i, 120 tekshiruv):** haqiqiy ilova; `Notification`/`PushManager`/`serviceWorker.ready` soxta, Supabase va Edge Function so'rovlari tutib olingan. Menyu qatori; kirmagan, qo'llab-quvvatlanmaydi, iPhone o'rnatilmagan va o'rnatilgan, `denied`; yoqish oqimi (ruxsat faqat bosilganda, `userVisibleOnly`, upsert so'rovi shakli), debounce, chiplar, vaqt, Sinab ko'rish, xatolar (rad etilgan ruxsat, server 500, VAPID sozlanmagan, 429, 410), ikkala toggle o'chganda `DELETE` va `unsubscribe`, chiqishda `DELETE` (va u muvaffaqiyatsiz bo'lsa ham chiqish to'xtamaydi).
- **TEKSHIRILMAGAN (sandbox'da mumkin emas):** HAQIQIY push yuborish va qabul qilish (haqiqiy FCM/Mozilla/Apple xizmati, haqiqiy VAPID kalitlari bilan); Supabase Edge'da (Deno) funksiyaning deploy'dan keyingi ishlashi; haqiqiy PostgREST'ning `upsert` + trigger bilan ishlashi (SQL'da `insert … on conflict` shu ko'rinishda sinaldi, lekin PostgREST orqali emas); haqiqiy telefon (Android Chrome, iPhone Safari bosh ekranga o'rnatilgan holda); bildirishnomaning haqiqiy ko'rinishi va bosilganda ilova ochilishi; `<input type="time">` ning telefondagi ko'rinishi (qurilma tili: 12 yoki 24 soatlik).

### 46.9. Foydalanuvchi qiladigan ishlar
Tartib bilan: (1) `tools/vapid-kalit-yasash.html` ni ochib kalitlarni yasash; (2) Supabase → Edge Functions → Secrets'ga `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (`mailto:…`); (3) SQL Editor'da `013_bildirishnoma.sql`, so'ng `014_bildirishnoma_testi.sql`; (4) Edge Functions → Deploy a new function → Via Editor → nomi `bildirishnoma` → `index.ts` matnini joylash → Verify JWT YOQIQ → Deploy; (5) telefonda sinash ro'yxati. Qadamma-qadam: `supabase/README.md`, 9-bo'lim.

### 46.10. Qabul qilingan taxminlar va ochiq masalalar
1. Qarz toggle yoqiq bo'lib, hech bir chip tanlanmagan bo'lsa ham saqlanadi (`qarz_kunlar = {}`): TZ bunday holatni taqiqlamaydi; 3-bosqichda bunday qatorga qarz eslatmasi yuborilmaydi.
2. `<input type="time">` qurilma tiliga qarab 12 yoki 24 soatlik ko'rinadi (qiymat har doim "HH:MM").
3. `tz` — brauzerning `Intl` vaqt zonasi; aniqlanmasa `Asia/Tashkent`.
4. "Eslatmalar" menyu qatorida (faqat shu qatorda) kichik `bell` ikoni bor (talab shunday); boshqa qatorlar o'zgarmadi.
5. Push xizmatlari ro'yxati (SSRF himoyasi) qat'iy: kelajakda yangi brauzer xizmati chiqsa, funksiyadagi `PUSH_HOSTLAR` ro'yxatiga qo'shish kerak.
6. Bir endpoint faqat bitta akkauntda turadi (46.4). Bitta qurilmada ikki akkaunt navbatma-navbat kirsa, oxirgi yozgani egasi bo'ladi.
7. VAPID kalitlari almashtirilsa, mavjud obunalar eskiradi (ilova kalit boshqa ekanini aniqlasa o'zi qayta obuna qiladi; boshqa holatda sinov 410 beradi va qayta yoqiladi).
8. Eslatmalarni vaqtida yuborish — 47-band (0.50.0). 46-band davrida `korsatish`, `tz`, vaqt va kunlar faqat saqlanardi.

## 47. Eslatmalarni vaqtida yuborish (0.50.0)

46-bandda sozlangan eslatmalarni server O'ZI vaqtida yuboradi: (1) kunlik eslatma, (2) qarz muddati eslatmasi. Cron har 5 daqiqada Edge Function `eslatma-yuborish` ni chaqiradi; u `bildirishnoma_qurilmalari` qatorlarini qatorning O'Z vaqt mintaqasida (`tz`) tekshiradi. Ilova tomonda faqat bildirishnomani bosganda yo'naltirish qo'shildi; Eslatmalar ekrani matnlari va "Sinab ko'rish" o'zgarmadi.

### 47.1. Qaror (foydalanuvchi talabi)
**Kunlik eslatma HAR KUNI yuboriladi**, bugun yozuv, qarz yoki to'lov kiritilgan-kiritilmaganidan qat'i nazar ("esdan chiqishi mumkin"). Shuning uchun kunlik eslatma uchun `yozuvlar`, `qarzlar` va boshqa ma'lumot jadvallariga MURAJAAT QILINMAYDI (funksiyada kunlik tarmoq faqat `bildirishnoma_qurilmalari` va `eslatma_jurnali` bilan ishlaydi; testda shu tekshirilgan). Foydalanuvchi kunlik eslatmani o'chirmaguncha u har kuni keladi.

### 47.2. Qachon yuboriladi (SOF funksiyalar, `index.ts` ichida; hozirgi vaqt tashqaridan beriladi)
- **Mahalliy vaqt:** `Intl.DateTimeFormat` bilan qatorning `tz` mintaqasida (mahalliy sana va kun boshidan daqiqa). Noto'g'ri `tz` — shu qurilma o'tkaziladi (xato deb sanaladi), boshqalarga to'sqinlik qilmaydi.
- **Oyna:** mahalliy vaqt `[eslatma_vaqti, eslatma_vaqti + 2 soat)` oralig'ida bo'lsa (o'tkazib yuborilgan tik keyingi tikda qoplanadi; 2 soatdan keyin esa yuborilmaydi). Oyna yarim tundan o'tsa (masalan 23:30 + 2 soat) tundan keyingi daqiqalar OLDINGI kunning oynasiga tegishli: ularning "kuni" — oldingi mahalliy sana (shunda tundan keyin ikkinchi marta yuborilmaydi).
- **Kunlik:** `kunlik_yoqiq` va oynada bo'lsa; jurnal kaliti `kunlik`, sana — oynaning mahalliy kuni; sarlavha "Bugungi yozuvlarni kiriting", matn "Bugun xarajat va daromadlaringizni yozib qo'ydingizmi?", `data.url` = `./?yangi=1`, `tag` = `kunlik-<sana>`.
- **Qarz muddati:** `qarz_yoqiq` va `qarz_vaqt` oynasida bo'lsa, shu foydalanuvchining OCHIQ qarzlari (`deleted = false` va qolgan summa = summa − o'chirilmagan to'lovlar yig'indisi > 0) orasidan muddati == oyna kuni + k (k — `qarz_kunlar`: 0, 1, 3). Har (qarz, k) uchun jurnal kaliti `qarz:<qarz_id>:<k>`, jurnal sanasi — QARZ MUDDATI sanasi (muddat keyin boshqa kunga ko'chirilsa yangi eslatma ruxsat etiladi). Bir qurilmaga bir vaqtda bir nechta qarz mos kelsa BITTA bildirishnoma. `data.url` = `./?qarzlar=1`, `tag` = `qarz-<sana>`.
- **Matn (`korsatish = true`):** sarlavha k=0 "Qarz muddati bugun", k=1 "Ertaga qarz muddati", k=3 "3 kundan keyin qarz muddati" (birlashganda eng YAQIN muddatniki, ya'ni eng kichik k). Matn "Ali: 500 000 so'm"; yo'nalish `oldim` bo'lsa "Vali: 1 000 000 so'm, qaytarishingiz kerak" (`berdim` — "qaytarilishi kerak" qo'shimchasi yo'q, ism va summa o'zi yetarli); 3 tagacha vergul bilan, ortig'i "va yana N ta"; summa oddiy bo'shliq bilan ("1 000 000"); ism 40 belgigacha, bo'sh ism "Noma'lum"; matn 280 belgidan oshmaydi. **`korsatish = false`:** sarlavha o'sha, matn "Qarzlar ro'yxatini ilovada ko'ring" (ism va summa YO'Q).
- Kunlik va qarz bir tikda birga kelsa — ikkita alohida bildirishnoma (har birining o'z `tag`i).

### 47.3. Edge Function `eslatma-yuborish` (`supabase/functions/eslatma-yuborish/index.ts`)
- **Verify JWT O'CHIQ** (cron foydalanuvchi emas). **Xavfsizlik:** `x-kron-sirri` sarlavhasi Secrets'dagi `CRON_SIRRI` bilan MOS kelmasa (yoki `CRON_SIRRI` sozlanmagan/16 belgidan qisqa bo'lsa) 401 va HECH NARSA qilinmaydi (bazaga ham, push xizmatiga ham murojaat yo'q). Solishtirish constant-time: ikkala qiymat SHA-256 ga aylantirilib baytlar XOR bilan to'liq solishtiriladi (uzunlik va mos belgilar soni sizib chiqmaydi). Verify JWT o'chiq bo'lsa ham funksiya sirsiz hech kimga ishlamaydi, sir esa faqat Secrets'da va cron topshirig'ida turadi.
- **service_role:** kaliti Edge muhitidagi tayyor `SUPABASE_SERVICE_ROLE_KEY` dan olinadi (repoga, loglarga, javobga tushmaydi; kodda yo'q — testda tekshirilgan). Funksiya faqat o'qiydi/o'chiradi: `bildirishnoma_qurilmalari` (o'qish, 404/410 da o'chirish), `qarzlar`, `qarz_tolovlari` (o'qish), `eslatma_jurnali` (yozish/o'chirish). Bular uchun `service_role` ga ANIQ grant berilgan (015).
- **Takror yuborilmasligi (jurnal):** yuborishdan OLDIN `insert ... on conflict do nothing` (PostgREST `resolution=ignore-duplicates`, `return=representation`): faqat haqiqatan qo'shilgan qatorlar uchun yuboriladi. Ikki parallel chaqiruv ikki marta yubormaydi (testda tekshirilgan). Jurnalga yozib bo'lmasa push YUBORILMAYDI (takror xavfi bo'lmasin).
- **Vaqtincha xato** (tarmoq, 429, 5xx): jurnal qatori o'chiriladi va keyingi tikda qayta uriniladi (2 soatlik oyna ichida). Doimiy 4xx (masalan 400, 403): jurnal QOLADI (cheksiz takror bo'lmasin). **404/410:** qurilma qatori o'chiriladi (jurnal cascade bilan ketadi), shu qurilmaga boshqa eslatma yuborilmaydi.
- **Chegaralar:** bir chaqiruvda ko'pi bilan 500 qurilma (`id` tartibida), bir vaqtda 10 qurilma, bitta push so'rovi uchun 8 soniya timeout. Xato bitta qurilma bilan cheklanadi. 14 kundan eski jurnal qatorlari har chaqiruvda o'chiriladi.
- **Log:** FAQAT sonlar va holat kodlari ("qurilma=N yuborildi=N otkazildi=N xato=N ochirildi=N holatlar=410:1,500:2"); endpoint, kalit, ism, summa, sir YOZILMAYDI (testda tekshirilgan).
- **Umumiy Web Push kodi (46.5 dagi WebCrypto, `PUSH_HOSTLAR` ruxsat ro'yxati) takrorlanmadi:** manba `supabase/functions/_shared/push.ts`. Yo'l tanlovi: Supabase Edge'da funksiyalar orasida umumiy kod `_shared` papkasi orqali CLI bilan joylanadi, lekin siz Dashboard orqali joylaysiz va Dashboard muharriri funksiya papkasidan TASHQARIDAGI fayllarni ko'rmaydi. Shuning uchun `push.ts` har funksiya papkasiga MEXANIK nusxa qilinadi (`bash tools/push-nusxa.sh`) va funksiya uni `./push.ts` dan import qiladi; testlar nusxalar manba bilan bir xilligini tekshiradi (qo'lda tahrirlash testni buzadi). `bildirishnoma` ham shu modulga o'tkazildi (xatti-harakati o'zgarmadi, 46-band testlari o'tadi; uni qayta joylash MAJBURIY EMAS: joylangan eski bitta fayl o'z holicha ishlayveradi). Dashboard ikkinchi fayl qo'shishni qabul qilmasa: `node tools/edge-bitta-fayl.mjs eslatma-yuborish` ikkala faylni bitta `bitta-fayl.ts` ga birlashtiradi (bu birlashtirilgan fayl ham 29 ta testdan to'liq o'tkazib sinalgan; repoga qo'shilmaydi).

### 47.4. SQL (`015_eslatma_jurnali.sql`, `015_eslatma_jurnali_testi.sql`, `016_eslatma_kroni.sql`)
- **015:** `eslatma_jurnali` (`qurilma_id` → `bildirishnoma_qurilmalari` `on delete cascade`, `kalit`, `sana`, `created_at`; PK/unique `(qurilma_id, kalit, sana)`; kalit cheklovi `kunlik` yoki `qarz:<uuid>:0|1|3`; `created_at` indeksi). RLS yoqiq va majburiy, siyosat YO'Q. **Grant (Supabase 30-oktabrdan avtomatik bermaydi, hammasi aniq):** `revoke all ... from public, anon, authenticated`; `grant select, insert, update, delete ... to service_role`; funksiya o'qiydigan mavjud jadvallarga `service_role` ga aniq: `bildirishnoma_qurilmalari` (select, delete), `qarzlar` (select), `qarz_tolovlari` (select) (anon/authenticated ruxsatlari o'zgarmaydi — testda tekshirilgan). Jadval sinxron tizimida EMAS (46.4 kabi: `deleted`, outbox, eksport, zaxira, `sinxron_holati()` yo'q). `tombstone_tozalash()` tegmaydi. Hisobni o'chirish: auth.users → qurilmalar → jurnal cascade zanjiri bilan (003 o'zgarmadi; testda `hisobni_ochirish()` chaqirilgan).
- **016:** `pg_cron` va `pg_net` ni yoqadi, har 5 daqiqada (`*/5 * * * *`) `net.http_post` bilan funksiyani chaqiradigan topshiriq "eslatma-yuborish" yaratadi (sarlavhada `x-kron-sirri`). Fayl boshida katta izoh: ishga tushirishdan oldin `<<LOYIHA_MANZILI>>` va `<<CRON_SIRRI>>` o'rinbosarlarini almashtiring, almashtirilgan faylni SAQLAMANG. O'rinbosarlar almashtirilmagan bo'lsa fayl xato bilan to'xtaydi va hech narsa yaratmaydi. Idempotent: avval `cron.unschedule`, keyin `cron.schedule`. Sir cron.job buyrug'ida (faqat bazaning o'zida) saqlanadi.
- **016 uchun SQL testi nega cheklangan:** mahalliy PostgreSQL'da `pg_cron` va `pg_net` yo'q. Shuning uchun `016_eslatma_kroni_testi.sql` (faqat mahalliy) `create extension` qatorlarini olib tashlab, `cron.job`, `cron.schedule`, `cron.unschedule`, `net.http_post` TAQLIDLARI bilan sinaydi: ikki marta ishga tushirilsa bitta topshiriq qolishi, jadval, manzil va sarlavha buyruqda ekani, o'rinbosarlar almashtirilmasa fayl rad etilishi. Haqiqiy cron ishlashi va haqiqiy HTTP chaqiruvi bu yerda SINALMAGAN (faqat Supabase'da ko'riladi: `supabase/README.md`, 10-bo'lim).

### 47.5. Ilova (kichik o'zgarish)
- **Bildirishnomani bosganda** ilova URL parametrlarini o'qiydi: `?yangi=1` — "Yangi yozuv yaratish" oynasini ochadi (Asosiy sahifadagi "+" tugmasi bilan bir xil `yangiYozuvOynasi`); `?qarzlar=1` — Qarzlar bo'limini ochadi. Parametr ishlagach `history.replaceState` bilan manzildan olib tashlanadi (boshqa parametrlar va `#qism` saqlanadi), qayta yuklashda takrorlanmaydi. PIN yoqiq bo'lsa yo'naltirish PIN ochilgach bajariladi (mavjud `Pin.boshlash` zanjirida; PIN ekranidagi paytda parametr manzilda turadi). Sof funksiyalar: `EslatmaSof.manzilYonalishi`, `yonalishsizManzil`.
- **`sw-push.js` `notificationclick`:** ilovaning ochiq oynasi bo'lsa unga fokus beriladi va (bildirishnomada manzil bo'lsa) oyna shu manzilga yo'naltiriladi (`client.navigate`; bajarilmasa fokus qoladi); oyna yo'q bo'lsa yangi oyna ochiladi (`openWindow`). Manzil faqat ilovaning o'z manzili. `tag` takrorlanishni oldini oladi (46.6). Yo'naltirishda oyna qayta yuklanadi (PIN yoqiq bo'lsa qayta so'raladi).

### 47.6. Sinov va tekshirilgani
- **Edge Function (`node --test supabase/functions/eslatma-yuborish/test.mjs`, 29 ta):** sof funksiyalar (Asia/Tashkent, New_York, Kolkata, Kiritimati; yarim tunda sana o'tishi; 2 soatlik oyna chegaralari va yarim tundan o'tadigan oyna; kunlik har kuni; k=0/1/3 va oy chegarasi; yopilgan, o'chirilgan qarz va o'chirilgan to'lov; birlashtirish, `korsatish=false`, "va yana N ta", matn uzunligi, summa formati; sir solishtirish) va soxta Supabase/push bilan: sirsiz/noto'g'ri sir → 401 (hech qanday murojaatsiz), muvaffaqiyat (xabar deshifrlanadi), takror yo'q, 410/404 da qator va jurnal o'chadi, bitta qurilma xatosi boshqalarga to'sqinlik qilmaydi, parallel ikki chaqiruv bir marta yuboradi, vaqtincha xatoda qayta urinish, jurnal tozalash, jurnal xatosida yubormaslik, logda sir yo'q. Boshqa funksiya testlari (`bildirishnoma` 23, `yordamchi` 86) o'tadi.
- **SQL (mahalliy PostgreSQL 16, `bash supabase/mahalliy_sinov.sh`):** `015` testi 32 ta (grantlar, anon/authenticated rad, unique/`on conflict`, cheklovlar, cascade, hisobni o'chirish, tombstone tegmasligi); `016` taqlid bilan (47.4).
- **Ilova:** `tests.html?faqat=eslatma` (28 ta: yo'naltirish sof funksiyalari, `sw-push.js` navigate/openWindow); brauzer `tools/eslatma-brauzer-sinovi.js` 360 px yorug'/qorong'i: `?yangi=1` va `?qarzlar=1` oqimlari, parametr olib tashlanishi va qayta yuklashda takrorlanmasligi, PIN bilan (PIN ekrani paytida parametr manzilda, ochilgach yo'naltirish).
- **TEKSHIRILMAGAN (sandbox'da mumkin emas):** HAQIQIY cron (pg_cron/pg_net) ishlashi; haqiqiy push yuborish va qabul qilish; funksiyaning Supabase Edge (Deno) da deploy'dan keyingi ishlashi va Dashboard'ning ikki faylni qabul qilishi; haqiqiy PostgREST bilan `ignore-duplicates` yozuvi (so'rov shakli soxta serverda tekshirilgan); haqiqiy telefon (bildirishnomaning ko'rinishi, bosilganda ilova ochilishi, iPhone/Android farqlari).

### 47.7. Foydalanuvchi qiladigan ishlar
Tartib bilan, qadamma-qadam `supabase/README.md`, 10-bo'lim: (1) Secrets'ga `CRON_SIRRI`; (2) SQL `015` va `015_eslatma_jurnali_testi`; (3) funksiyani deploy (Verify JWT O'CHIQ); (4) `016` dagi o'rinbosarlarni almashtirib ishga tushirish; (5) tez sinash; (6) cron holatini ko'rish.

### 47.8. Qabul qilingan taxminlar va cheklovlar
1. Eslatma sozlangan vaqtdan KEYIN, eng ko'pi bilan ~5 daqiqada keladi (cron tiki); noto'g'ri `tz` yoki vaqti kelmagan qurilma o'tkaziladi.
2. Bir chaqiruvda 500 qurilma: undan ko'p qurilma bo'lsa `id` bo'yicha birinchi 500 tasi xizmat qilinadi (hozirgi foydalanuvchi soni uchun yetarli; kerak bo'lsa keyin sahifalash qo'shiladi).
3. Qarz "ochiq" deb qolgan summa > 0 (to'lovlar bilan) hisoblanadi; `yopilgan` bayrog'i ishlatilmaydi (u to'lovlardan kelib chiqadi). Qarz muddati kuni yuborilmay qolgan bo'lsa (oyna o'tgan), keyingi kun "o'tib ketgan" eslatma yuborilmaydi.
4. Qurilma qatori o'chsa (404/410) jurnali ham ketadi; foydalanuvchi qayta yoqsa yangi qator bo'ladi va shu kunning eslatmasi (oyna ichida bo'lsa) yana yuborilishi mumkin.
5. `CRON_SIRRI` cron topshirig'i buyrug'ida (`cron.job`) bazaning o'zida saqlanadi; uni kim bazaga `postgres` roli bilan kirsa ko'radi (dasturchi texnik jihatdan ko'ra oladi, 46/maxfiylik qoidasi kabi). Sir sizib chiqsa: Secrets'da yangisini qo'yib, 016 ni qayta ishga tushiring.
6. Yo'naltirishda ochiq oyna qayta yuklanadi (`client.navigate`), shuning uchun kiritilayotgan yozuv shaklidagi tugallanmagan ma'lumot yo'qolishi mumkin; shu sababli bildirishnoma bosilganda faqat yangi yozuv oynasi/Qarzlar ochiladi.
7. Avvalgi PR'da (46) README'dagi email namunasi `yordamchi` hujjat testini buzgan edi (namunaviy email manzili): 0.50.0 da `<emailingiz>` o'rinbosari bilan tuzatildi.


## 48. Ko'p qatorli izoh (0.51.0)

**Muammo.** Izoh maydoni bir qatorli `<input>` edi: Enter yangi qatorga o'tmasdi, ro'yxat ("osh=10000", "non-choy=25000", "kola=8000") yozib bo'lmasdi. **Server va sxema o'zgarmaydi, SQL kerak emas:** `yozuvlar.izoh` va `qarzlar.izoh` — cheklovsiz `text not null default ''` (001_sxema.sql), "\n" shundayligicha saqlanadi va sinxronlanadi.

### 48.1. Izoh maydoni (hammasida bir xil)
Qayerda: yozuv qo'shish wizardining "Izoh va saqlash" qadami (`#w-izoh`), yozuvni tahrirlash formasi (`#f-izoh`; Gap/chek kartasidagi "Tahrirlash" ham shuni ochadi), qarz formasi (`#q-izoh`), Gap kartasidagi "Izoh" (`#gk-izoh`). O'tkazma izohi wizard va tahrir formasidagi shu maydon. Hammasi bitta yordamchidan: `Sigdir.izohMaydoni` (js/sigdir.js).
- `<textarea rows="1">` (`.izoh-maydon`): qisqa izohda avvalgi maydondek (48 px, chekka 12 px, shrift, chegara, fokus). Balandligi `input` hodisasida `scrollHeight` bo'yicha o'sadi, **ko'pi bilan 5 qator**, keyin maydon ichida aylanadi.
- **Enter yangi qator ochadi.** Enter forma va oyna ishlovchilariga yetmaydi (`stopPropagation`): formani saqlamaydi, keyingi qadamga o'tkazmaydi. Ctrl+Enter yo'q. Telefon klaviaturasi: `enterkeyhint="enter"`. Wizardda saqlash faqat "Saqlash" tugmasi bilan.
- Maydon ostida: chapda "Enter: yangi qator", o'ngda kulrang hisoblagich "38 / 500". Chegaraga 50 belgi qolganda (450 dan) sariq, 500 da qizil. `maxlength` = 500.
- Mavjud 500 dan uzun izoh (import qilingan) tahrirlanganda **kesilmaydi**: maydon chegarasi shu izoh uzunligiga teng bo'ladi (data xavfsizligi).
- Fokus olganda maydon `scrollIntoView({ block: 'center' })` bilan ko'rinib turadi (klaviatura ochilgach).

### 48.2. Saqlash va qidiruv (js/calc.js)
- `Calc.izohTozala(matn, max = 500)`: `\r\n` va `\r` → `\n`; qator oxiridagi bo'shliq olinadi; boshi/oxiri trim; ketma-ket 3 va undan ko'p bo'sh qator 2 tagacha; `max` dan uzun bo'lsa kesiladi. Yozuv (`yozuvniTayyorlash`), qarz (`qarzniTekshir`) va Gap kartasi saqlashda ishlatiladi; forma o'zi `maxlength` bilan cheklaydi, shuning uchun yozuv/qarz saqlashda `Infinity` beriladi.
- **Qidiruv:** `Calc.izohQidiruvMatni` — yangi qator va ketma-ket bo'shliqlar bitta bo'shliq, kichik harf. Tarix qidiruvi (yozuvlar va qarz amallari) shuni ishlatadi: "osh=10000 non-choy" ikki qatorli izohni topadi. AI yordamchi izoh qidiruvi (25-band, "2ta non") **o'zgarmadi** (matn bo'laklarga bo'linadi, yangi qator bo'lak ajratgich); ko'p qatorli matn uni buzmasligi sinovda tekshirilgan.

### 48.3. Ko'rsatish
- **Tarix ro'yxati (22.4):** izoh BIRINCHI QATOR bilan; bir nechta qatordan iborat bo'lsa oxirida " …" (`Calc.izohQisqasi`). Izoh qismi bosilsa to'liq ochiladi (qatorlar saqlanadi: `white-space: pre-line`), yana bossa yig'iladi; butun qatorni bosish tahrirga olib boradi (avvalgidek). Mavjud `izohAlmashtir` mexanizmi ishlatiladi: ko'p qatorli izoh `data-toli-izoh` / `data-qisqa-izoh` bilan keladi. Bir qatorga sig'maydigan bir qatorli izoh avvalgidek CSS ellipsis bilan qisqaradi. Matn `textContent` orqali qo'yiladi (HTML emas, XSS xavfsiz).
- **Qarz tafsiloti:** "Izoh" qatori qatorlarni saqlab ko'rsatadi (`.qator-izoh`, `pre-line`). Tarixdagi qarz amali qatorida izoh birinchi qator + " …".
- Gap/chek natija kartasida izoh tahrirlanadigan maydon (48.1); alohida ko'rsatish joyi yo'q.

### 48.4. Chegaralar (qayerda 200 → 500 bo'ldi)
- Gap kartasidagi "Izoh" maydoni (`#gk-izoh`) oldin 200 edi: endi 500 (`Calc.IZOH_MAX`); foydalanuvchi yozgan izoh saqlashda `Calc.izohTozala` bilan (ko'p qatorli). **O'zgarmagan:** AI/chek hosil qilgan izoh — `GapSof.IZOH_MAX` = 200 (`chekIzohi`, `yozuv` rejimi), 300 belgilik gap maydoni, ovozdan matn.
- Ilovada boshqa 200 belgilik izoh tekshiruvi yo'q (`Calc` izohni faqat satr turi bilan tekshiradi); serverda ham izoh uzunligi cheklanmagan.

### 48.5. Excel, import, zaxira
- **Excel eksport:** ko'p qatorli izoh o'raladi, qator balandligi qatorlar soniga moslanadi (18.2, `js/xlsx.js` — o'zgarmadi, sinovi bor). **Import:** izoh o'zgarmasdan o'tadi (`\r\n` → `\n`, trim — avvalgidek; 500 dan uzun izoh kesilmaydi). **Zaxira (JSON)** va boshqa eksportlar o'zgarmaydi.

### 48.6. Sinovlar
- `tests.html?faqat=izoh` (11 ta yangi): `izohTozala`, `izohQisqasi`, qidiruv, AI qidiruv ("2ta non"), saqlash va bazadan "\n" bilan qaytib o'qish, maydon (textarea, Enter, enterkeyhint, maxlength), hisoblagich rangi chegaralarda, avtomatik balandlik (soxta `scrollHeight`), Tarixda yopiq/ochiq, ilova tuzilishi. Mavjud Gap sinovi `#gk-izoh` chegarasi 500 ga moslandi. To'liq `tests.html`: 709 / 709.
- `tools/izoh-brauzer-sinovi.js`: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (3 qatorli izoh yozish, Enter saqlamasligi, hisoblagich ranglari, saqlash, Tarixda yopiq/ochiq, qidiruv, tahrirlash, bir qatorli izoh avvalgidek, qarz formasi): 86 tekshiruv, 0 xato.

### 48.7. Qabul qilingan taxminlar
1. Hisoblagich "belgilar soni" — `textarea.value.length` ("\n" ham 1 belgi).
2. Sariq rang yorug' rejimda o'qilishi uchun to'qroq (`#9a6700`), qorong'ida `#fab219`.
3. Haqiqiy telefon klaviaturasi (Enter tugmasi yozuvi, `scrollIntoView`) shu muhitda sinalmagan: foydalanuvchi telefonda tekshiradi.

## 49. Sana bo'yicha hisob qoldig'i (0.52.0)

Foydalanuvchi o'tgan sanani tanlab, har bir hisobda va jami shu KUN OXIRIDAGI qoldiqni ko'radi. Joyi: mavjud **Hisoblar ekrani** (alohida yangi ekran yo'q). **Server va sxema o'zgarmaydi (SQL kerak emas):** qoldiq faqat ilovada, yozuvlardan hisoblanadi, saqlanmaydi (5-band, "hisoblanadigan narsa serverga yozilmaydi").

### 49.1. Hisob-kitob (js/calc.js, sof funksiyalar)
- **Bitta mantiq.** `Calc.hisobQoldigi(hisob, yozuvlar, qarzlar, sanagacha?)` — mavjud funksiyaga ixtiyoriy 4-parametr (`"YYYY-MM-DD"`). Berilmasa natija avvalgidek (hozirgi qoldiq). Berilsa, FAQAT sanasi **shu kunga teng yoki undan oldingi** (vaqtidan qat'i nazar: kun oxirigacha) narsalar hisobga olinadi. Ikkinchi hisob-kitob yozilmadi.
- **Nimalar kiradi:** boshlang'ich qoldiq (**har doim**, hisob qachon yaratilganidan qat'i nazar — hisobning `yaratilgan` sanasi hisobga olinmaydi; birinchi yozuvdan oldingi sana = boshlang'ich qoldiq) + daromad − xarajat (komissiya xarajati ham, u oddiy xarajat: 40, 42-band) + o'tkazma (chiqayotgan va qabul qiluvchi tomon) + qarz amallari (18.3/42: "berdim" — hisobdan chiqadi, "oldim" — hisobga tushadi; komissiyali qarzda qarz summasi ("qaytariladigan") va komissiya xarajati alohida yozuv bo'lgani uchun hisobga aynan tushgan summa chiqadi; to'lovlar o'z sanasi bilan). **O'chirilgan** (`deleted`) yozuv, qarz va to'lov kirmaydi.
- `Calc.hisobQoldigiSanada(hisob, yozuvlar, qarzlar, sana, bugunSana)`: sana bo'sh, bugun yoki undan keyin bo'lsa — hozirgi qoldiq bilan **AYNAN bir xil** (sinovda invariant, mavjud fixturalar bilan ham).
- `Calc.hisoblarSanada(hisoblar, yozuvlar, qarzlar, sana, bugunSana)` → `{ royxat: [{ id, qoldiq, hozir, farq }], jami, hozirJami, farq }`. **Jami** = berilgan (ekranda ko'rsatilgan, tur filtri bilan) hisoblar qoldiqlari yig'indisi. **Farq** = tanlangan sana qoldig'i − hozirgi qoldiq (kamaygan: manfiy, oshgan: musbat).
- Yordamchilar: `Calc.amalKunlari(yozuvlar, qarzlar, "YYYY-MM")` — oyda kamida bitta (o'chirilmagan) yozuv/qarz/to'lov bor kunlar (kalendar nuqtalari); `Calc.eskiAmalSanasi` — eng eski yozuv/qarz/to'lov sanasi; `Calc.tezkorSanalar(bugun)` — bugun, kecha, oy boshi, o'tgan oy oxiri; `Calc.kalendarOyi(yil, oy, bugun)` (hafta Dushanbadan, kabisa yil); `Calc.oyniSurish`; `Calc.sanaTugmaMatni`; `Calc.farqMatni`. Sana qurilmaning MAHALLIY sanasi (`Calc.bugun()`), UTC emas; sana satrlari `YYYY-MM-DD`.

### 49.2. Ekran (Hisoblar)
- **Sana tugmasi** sarlavha qatorida o'ngda (pill: Tabler `calendar` + matn + `chevron-down`). Boshlang'ich "Bugun", neytral (chiziqli). Sana tanlanganda to'ldirilgan yashil (`--sana-yashil: #0F8F6F`), matn "15-oktabr" (yil joriy yilga teng bo'lmasa "15-oktabr 2025"). Bosish maydoni 44 px, ko'rinishi 36 px.
- **Sana tanlangan paytda:** tepada accent fonli tasma (`history`): "15-oktabr kun oxiridagi holat" va o'ngda qalin "Bugunga qaytish". Ostida "Jami qoldiq" kartasi: yirik jami (24 px, `sig`), farq pill ("−1 280 000 hozirdan", qizil/yashil), kichik "Hozir 9 730 000". Keyin tur filtri va hisob kartalari mavjud ko'rinishda: chapda ikon, nom, ostida "Hozir 5 100 000"; o'ngda tanlangan sana qoldig'i (17 px, qalin) va ostida farq pill (kamaygan qizil, oshgan yashil; 0 bo'lsa kichik kulrang "o'zgarmagan"). Ko'rsatiladigan hisoblar to'plami oddiy holatdagi bilan bir xil (arxivlanganlar chiqmaydi).
- Eng pastda kichik kulrang izoh: "Hozirgi yozuvlarga ko'ra hisoblangan. O'tgan yozuvni keyin tahrirlasangiz, natija ham o'zgaradi."
- **Mavjud harakatlar o'zgarmaydi:** hisob kartasini bosish (tahrirlash), "+ Hisob qo'shish" va boshqa tugmalar hozirgi ma'lumot bilan ishlaydi. Tahrirdan orqaga qaytilganda sana ko'rinishi saqlanadi va qayta hisoblanadi (masalan, boshlang'ich qoldiq o'zgargan bo'lsa).
- **Sana holati faqat ekran ochiq paytida xotirada** (`hisobSana`), `localStorage`ga yozilmaydi. Ekran Asosiy, Ko'proq yoki boshqa joydan qayta ochilsa — yana "Bugun" (`hisoblarniOchish`). Kun almashganda sana bugunga yetib qolsa ("kelajak" bo'lib qolmasin) "Bugun"ga qaytadi.
- Oddiy ("Bugun") holatda ekran avvalgidek; faqat sarlavhada sana tugmasi qo'shildi.

### 49.3. Sana oynasi
Mavjud pastdan chiqadigan oyna uslubi (`pastkiOyna`, 44-band): tutqich chizig'i, "← Orqaga", yopish, tashqariga bosish va Esc bilan yopiladi. Sarlavha "Sanani tanlang".
- **Tezkor chiplar** (≥ 44 px): Bugun, Kecha, Oy boshi (joriy oyning 1-kuni), O'tgan oy oxiri (yanvarda 31-dekabr). Tanlangan sanaga mos chip yashil to'ldirilgan. **Qaror: chip darhol qo'llanmaydi**, faqat tanlovni o'zgartiradi (kalendar ham shu oyga o'tadi); tasdiq — "Ko'rsatish" tugmasi (yashil, 48 px). Kalendar kuni ham shunday.
- **Kalendar:** oy nomi (Yanvar … Dekabr) va yil, ikki tomonda oldingi/keyingi oy tugmalari (44 px). Hafta Dushanbadan: Du Se Ch Pa Ju Sh Ya. Tanlangan kun yashil to'ldirilgan, bugun ramka bilan, yozuv bor kun ostida kichik yashil nuqta, kelajak kunlar xira va bosilmaydi. Keyingi oy tugmasi joriy oydan keyin o'chirilgan; oldingi oy — eng eski yozuv/qarz/to'lov oyidan oldin o'chirilgan (amal yo'q bo'lsa faqat joriy oy). Kun hujayralari ≥ 40 px.
- "Ko'rsatish": oyna yopiladi, ekran tanlangan sanaga o'tadi. Bugun tanlansa — oddiy holat ("Bugun").

### 49.4. Qabul qilingan qarorlar
1. **Boshlang'ich qoldiq** har doim hisobga kiradi, hisob yaratilgan sana hisobga olinmaydi (hisob 15-oktabrda yaratilgan bo'lsa ham, 1-oktabr uchun boshlang'ich qoldiq + o'sha kungacha yozuvlar ko'rinadi). Sabab: hisob qachon yaratilganini ilova saqlamaydi ishonchli (import, qo'lda sana).
2. Sana ko'rinishi **hozirgi yozuvlarga ko'ra** hisoblanadi: o'tgan yozuv keyin tahrirlansa/o'chirilsa, natija ham o'zgaradi (ekran pastidagi izoh).
3. Bugundan keyingi (kelajak) sanali yozuvlar (eski bazada qolgan) sana tanlanganda ham, tanlanmaganda ham "hozirgi" qoldiqqa kiradi; sana tanlanganda esa sanasi tanlangan kundan keyin bo'lgani uchun kirmaydi.
4. Jami — ko'rsatilgan (tur filtri bilan) hisoblar yig'indisi: filtr almashsa jami ham qayta hisoblanadi.
5. Ikonlar: yangi `calendar` (`js/ikonlar.js`); `history`, `chevron-left/right/down` mavjudlari.

### 49.5. Sinovlar
- `tests.html?faqat=sana bo'yicha` (9 ta): aralash yozuvlar (barcha tur va chegaralar), invariant (bugun/kelajak/bo'sh, mavjud fixturalar bilan), jami va farq, kalendar nuqtalari va eng eski sana, tezkor sanalar (yanvar, kabisa yil), kalendar (Dushanba, 28/29/30/31, kelajak), oyga o'tish chegaralari, tugma matni, ilova kodi. To'liq `tests.html` o'tgan.
- `tools/hisob-sana-brauzer-sinovi.js`: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (oyna ochilishi, chip, kalendar kuni, "Ko'rsatish", tasma, jami karta, farq pill ranglari, "o'zgarmagan", filtr, tahrirdan qaytish, "Bugunga qaytish", qayta ochilsa Bugun, eng eski oy chegarasi).
- **Tekshirilmagan:** haqiqiy telefon.

## 50. Hisobda pul yetmasa: manfiy qoldiq qoidasi (0.53.0)

Foydalanuvchi HAR HISOB uchun tanlaydi: hisobda pul yetmasa amal **ruxsat** etiladimi, **ogohlantirish** bilan saqlanadimi yoki **taqiqlanadi**. **Server va sxema o'zgarmaydi (SQL kerak emas):** sozlama faqat shu qurilmada (localStorage), balans esa avvalgidek yozuvlardan hisoblanadi (5-band).

### 50.1. Qaror: boshlang'ich holat = "Taqiqlash" (foydalanuvchi qarori)
- Sozlama tanlanmagan hisob (**yangi ham, mavjud ham**) — "Taqiqlash". Yaroqsiz yoki yo'q qiymat ham "Taqiqlash".
- **Oqibati:** yangilanishdan keyin mavjud hisoblarda pul yetmaydigan xarajat, o'tkazma, qarz berish va olingan qarzni qaytarish **saqlanmaydi**. **Kredit karta, overdraft yoki ataylab manfiy yuradigan hisob uchun "Ruxsat" ni qo'lda qo'yish kerak** (Hisoblar → hisobni bosing → "Hisobda pul yetmasa" → "Ruxsat" → "Saqlash"; yoki taqiq oynasidagi "Bu hisob uchun sozlamani o'zgartirish" havolasi orqali).
- Hisob qoldig'i hozir manfiy bo'lgan eski hisoblar ham shu qoidaga tushadi (qoldiqni yana kamaytiradigan amal bloklanadi; oshiradigani — yo'q).

### 50.2. Sozlama (faqat shu qurilmada)
- **Saqlash:** `localStorage`, kalit `moliya-hisob-manfiy`, qiymat JSON `{ hisob_id: "ruxsat" | "ogohlantirish" | "taqiqlash" }`. **Serverga, sinxronga, Excel eksportga va zaxiraga TUSHMAYDI** (zaxiradan tiklash yoki boshqa qurilmada sozlama kelmaydi: u yerda yana "Taqiqlash").
- O'chirilgan yoki yo'q hisob kaliti e'tiborsiz (`Calc.manfiyRejimlar`: yaroqsiz matn, yaroqsiz qiymat, yo'q hisob tashlanadi), keyingi yozishda tozalanadi.
- **Hisob shakli** (yangi hisob va tahrir): "Hisobda pul yetmasa" bo'limi, uchta radio qator (har biri kamida 44 px, `role="radio"`, `aria-checked`): **Ruxsat** ("Kredit karta yoki overdraft uchun"), **Ogohlantirish** ("Saqlashdan oldin so'raydi"), **Taqiqlash** ("Pul yetmasa saqlab bo'lmaydi"). Tanlangani — to'ldirilgan yashil doira (`#0F8F6F`, ichida check) va accent fonli qator. Boshlang'ich tanlov: Taqiqlash (mavjud hisobda — saqlangani). Tanlov hisob "Saqlash" bilan saqlanganda yoziladi.

### 50.3. Qaysi amallar tekshiriladi (faqat hisobga NET CHIQIM bo'lganlar)
| Amal | Tekshiriladi | Hisobga net ta'sir (`Calc.amalTasiri`) |
|---|---|---|
| Xarajat | ha | −summa |
| O'tkazma (faqat pul CHIQAYOTGAN hisob) | ha | −(summa + komissiya) — jami 101 000 (40-band) |
| O'tkazma, qabul qiluvchi tomon | yo'q | +summa |
| Qarz berdim | ha | −qarz summasi |
| Qarz to'lovi: olingan qarzni qaytarish (chiqim) | ha | −to'lov |
| Qarz to'lovi: berilgan qarzni qaytarib olish (kirim) | yo'q | +to'lov |
| Qarz oldim (komissiyali ham) | yo'q | +(qarz − komissiya) — net musbat (42-band) |
| Daromad | yo'q | +summa |

- **Hisoblash (sof funksiya `Calc.manfiyTekshir`):** `hozir` — shu hisobning HOZIRGI qoldig'i (`Calc.hisobQoldigi`, bugungi, sanasiz); `delta` — amalning hisobga net ta'siri; `keyin = hozir + delta`. **Shart: `delta < 0` VA `keyin < 0`.** Hozir allaqachon manfiy bo'lsa va amal uni yana kamaytirsa — tekshiriladi; amal qoldiqni oshirsa yoki o'zgartirmasa — tekshirilmaydi. Aniq nolga tushish (`keyin = 0`) — manfiy emas, ruxsat.
- **Natija:** `{ holat: "ok" | "ogohlantirish" | "taqiqlash", hisob, hozir, keyin, kerak }`; `kerak` — faqat chiqim miqdori (`−delta`). Rejim "ruxsat" bo'lsa holat doim "ok".
- **O'tgan sanaga yozilgan amalda ham BUGUNGI qoldiq** hisobga olinadi (amal sanasi tekshiruvga ta'sir qilmaydi; 49-banddagi "sana bo'yicha qoldiq" ishlatilmaydi). Sabab: foydalanuvchi uchun "hozir hisobda pul bor/yo'q" muhim.
- **Tahrirlashda eski versiya ta'siri avval olib tashlanadi** (`Calc.eskiniOlibTashla`): qoldiq eski yozuvsiz hisoblanadi (o'tkazmada uning bog'langan komissiyasi, qarzda uning to'lovlari va komissiyasi, to'lovda eski to'lov ham), keyin yangi versiya qo'llanadi. Shunda qoldig'i 100 000 bo'lgan hisobdagi 100 000 lik xarajatni 80 000 ga kamaytirish bloklanmaydi, 150 000 ga oshirish bloklanadi. **Qabul qilingan aniqlik:** tahrirda haqiqiy qoldiq oshsa yoki o'zgarmasa (yangi ta'sir − eski ta'sir ≥ 0) ham tekshirilmaydi (masalan ruxsat bilan manfiyga tushgan xarajatni kamaytirish yoki faqat izohni o'zgartirish bloklanmasin).

### 50.4. Qayerda tekshiriladi (foydalanuvchi qo'lda SAQLAYDIGAN yo'llar)
Bitta umumiy funksiya (`manfiyTekshiruvi`, js/ui.js), saqlashdan OLDIN, yozishdan oldin; bloklansa hech narsa yozilmaydi (yarim saqlangan holat bo'lmaydi):
1. yozuv qo'shish (wizard: "Saqlash" va tezkor saqlash);
2. yozuvni tahrirlash formasi;
3. qarz qo'shish/tahrirlash formasi;
4. qarz to'lovi qo'shish/tahrirlash;
5. "Gap bilan qo'shish", ovoz va chek natija kartasidagi "Saqlash" (`gapSaqlash`; bloklansa `{ saqlanmadi: true }` qaytadi, karta ochiq qoladi).

**Tekshirilmaydi:** Excel import, sinxron tortish, birlashtirish, zaxiradan tiklash, "Bekor qilish" (undo), o'chirish, daromadni tahrirlab kamaytirish (tarixiy manfiy bloklanmasin).

### 50.5. Oynalar (mavjud pastdan chiqadigan oyna uslubi, 360 px, yorug' va qorong'i)
- **Ogohlantirish:** ikon katagi (36 px, sariq fon, `alert-triangle`), sarlavha "Hisobda mablag' yetmaydi", matn «Naqd pul» hisobida hozir **0 so'm** bor. Bu amaldan keyin **−16 000 so'm** (qalin, qizil) bo'ladi. Tugmalar (48 px): "Hisobni o'zgartirish" (outline) va "Baribir saqlash" (yashil, to'ldirilgan; bosilsa shu amal saqlanadi).
- **Taqiqlash:** ikon katagi (qizil fon, `lock`), sarlavha "Hisobda mablag' yetarli emas", matn «Naqd pul» hisobida **0 so'm** bor, bu amal uchun **16 000 so'm** kerak. Boshqa hisobni tanlang yoki avval shu hisobga kirim yozing. Tugmalar: "Yopish" (outline) va "Hisobni o'zgartirish" (yashil). "Baribir saqlash" YO'Q. "bor" — hozirgi qoldiq (manfiy bo'lsa minus bilan), "kerak" — amalning chiqim miqdori.
- **"Hisobni o'zgartirish":** oynani yopadi va formani hisob tanlash joyiga qaytaradi: wizardda hisob qadamiga ("Qayerdan" — o'tkazmada), tahrir, qarz va to'lov formalarida hisob maydoniga fokus, Gap kartasida "Hisob" maydoniga fokus. Kiritilgan boshqa ma'lumot (summa, sana, izoh) saqlanib turadi; amal saqlanmaydi.
- **Oyna tashqariga bosilsa, Esc yoki "Orqaga" bilan yopilsa:** amal saqlanmaydi, forma ochiq qoladi.
- **"Bu hisob uchun sozlamani o'zgartirish"** (ikkala oynada, accent matn-havola, bosish maydoni ≥ 44 px). **Qabul qilingan yechim:** havola bosilganda ogohlantirish/taqiq oynasi yopiladi (amal saqlanmaydi) va sozlama JOYIDA kichik tanlov oynasi sifatida ochiladi ("Hisobda pul yetmasa", shu hisobning uch qatori). Tanlov darhol saqlanadi ("Sozlama saqlandi: …"), oyna yopiladi va foydalanuvchi o'sha ochiq formada "Saqlash"ni qayta bosadi. Hisob sozlamasi ekraniga o'tilmaydi: bu forma ma'lumotini (wizard, tahrir, qarz, Gap kartasi) yo'qotardi. "Gap bilan qo'shish" ekrani ustida ham ko'rinishi uchun oyna `z-index: 150` oladi.

### 50.6. Ikonlar va fayllar
- Yangi Tabler ikonlari (`js/ikonlar.js`): `alert-triangle`, `lock`. `check` mavjud.
- `js/calc.js`: `MANFIY_REJIMLAR`, `manfiyRejimlar`, `manfiyRejimi`, `amalTasiri`, `eskiniOlibTashla`, `manfiyTekshir` (hammasi sof). `js/ui.js`: sozlama (`manfiyOqi`, `manfiyYoz`), qatorlar (`manfiyTanlov`), oynalar (`manfiyTekshiruvi`, `manfiySozlamaOynasi`), 5 yo'lga ulash; `pastkiOyna` ga ixtiyoriy 4-parametr (yopilganda chaqiriladi). `js/gap.js`: `{ saqlanmadi: true }` natijasi. `style.css`: `.manfiy-*`. Yangi fayl yo'q (`sw.js` ga tegilmadi).

### 50.7. Sinovlar
- `tests.html?faqat=manfiy` (11 ta): sozlama (yo'q/yaroqsiz/o'chirilgan hisob), xarajat (hozir 0, yetarli, aniq nol, yetmaydi), uchala rejim, o'tkazma (+komissiya jami, qabul tomoni), qarz (berdim, oldim, komissiyali, daromad), to'lov (chiqim va kirim), allaqachon manfiy hisob (kamaytirish va oshirish), tahrirda eski ta'sir (kamaytirish bloklanmaydi, oshirish bloklanadi, hisob almashtirish, o'tkazma komissiyasi, qarz, to'lov), o'tgan sanali amal, ilova kodi (5 yo'l, tekshirilmaydigan yo'llarda yo'q, sozlama faqat `ui.js` da). To'liq `tests.html` o'tgan.
- `tools/manfiy-brauzer-sinovi.js`: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (130 tekshiruv): sozlama qatorlari va boshlang'ich tanlov, ikkala oyna matni va tugmalari, "Baribir saqlash" faqat ogohlantirishda, bloklangan amal bazaga hech narsa yozmasligi, forma ma'lumoti saqlanishi, tashqariga bosish/Esc, "Hisobni o'zgartirish" (wizard, tahrir, qarz, to'lov, Gap), "sozlamani o'zgartirish" havolasi, o'chirish va "Bekor qilish" tekshirilmasligi.
- Mavjud `tools/gap-brauzer-sinovi.js` fixturasida hisoblar "Ruxsat" ga qo'yildi (sabab: u saqlash oqimini sinaydi, yangi standart "Taqiqlash" 0 qoldiqli hisobga xarajatni to'sardi).
- **Tekshirilmagan:** haqiqiy telefon.

### 50.8. Bu PR'da YO'Q (keyingi PR'lar)
O'chirilganlar ekrani va qarz to'lovini bekor qilish.

## 51. Qarz to'lovini tahrirlash va bekor qilish (0.54.0)

Foydalanuvchi qarzga "qaytardim" deb xato to'lov yozgan (yoki qarzni to'liq qaytarib "yopgan") bo'lsa, to'lovni tuzatishi yoki bekor qilishi mumkin. **Server va sxema o'zgarmaydi (SQL kerak emas).**

### 51.1. Kodda nima bor edi, nima yo'q edi
| Narsa | Holat (0.53.0 gacha) | Bu PR'da |
|---|---|---|
| To'lovni tahrirlash (summa, sana, vaqt, hisob) | **Bor edi**: to'lov qatorini bosish `tolovShakli` ni to'ldirilgan holda ochardi; qoidalar (18.3) va §50 tekshiruvi (`eski: { tolov }`) shu yerda | **Qayta ishlatildi**, o'zgarmadi; "⋯" oynasidan ham ochiladi |
| To'lovni o'chirish | **Bor edi**: tahrir shaklidagi "To'lovni o'chirish" tugmasi (tasdiqsiz) + 10 soniyalik "Bekor qilish" | Almashtirildi: tasdiq oynasi bilan "To'lovni bekor qilish" (ro'yxatdan va tahrir shaklidan) |
| To'lovlar ro'yxatida "⋯" va amallar oynasi | **Yo'q edi** (qator butunlay tugma edi) | Qo'shildi (51.2) |
| Yopilgan qarzda to'lovlar | Bor edi (yopilgan qarzni bosish tafsilotni ochardi) | Shu tafsilotda ham xuddi shu "⋯" |
| "Qarzni yopish" tugmasi | **Yo'q.** Faqat to'lov shaklidagi "Hammasi (qolgan summa)" tugmasi bor: u faqat summa maydonini to'ldiradi, saqlansa ODDIY to'lov yoziladi | Yangi tugma qo'shilmadi: u yozgan to'lov oddiy to'lov sifatida ro'yxatda ko'rinadi va bekor qilinadi |
| To'lovni mantiqiy o'chirish (`deleted`) | Bor edi (`Calc.tolovlarniBirlashtir`: ro'yxatdan olingan to'lov `deleted = true` + `updated_at` oladi, qator o'chmaydi) va sinxron (`qarz_tolovlari.deleted`, 15-band) | Qayta ishlatildi |
| `yopilgan` belgisi | Bor: `Calc.qarzniYangilash` har saqlashda uni to'lovlardan qayta hisoblaydi | Qayta ishlatildi (51.4) |

### 51.2. Ekran
- **"To'lovlar" bo'limi** (qarz tafsiloti, ochiq va yopilgan qarzda bir xil): faqat o'chirilmagan to'lovlar, sana-vaqt bo'yicha YANGISI TEPADA (`Calc.tolovlarRoyxati`). Qator: chapda sana va vaqt (14 px, qalin), ostida hisob nomi (12 px, kulrang; arxivlangan hisob "(arxiv)", topilmasa "Hisob topilmadi"), o'ngda summa (qalin) va "⋯" tugmasi (Tabler `dots-vertical`, 44 × 44 px, `aria-label` "To'lov amallari: sana, summa"). Uzun hisob nomi ellipsis bilan qisqaradi. Qatorning o'zi bosilmaydi.
- **"⋯" oynasi** (pastdan chiqadigan oyna, tutqich chizig'i; tashqariga bosish, Esc va "Orqaga" bilan yopiladi): to'lov qisqacha (sana · summa · hisob), ikki qator (≥ 56 px): `pencil` + "To'lovni tahrirlash"; `arrow-back-up` (qizil) + "To'lovni bekor qilish" va kulrang izoh. **Izoh pul yo'nalishiga mos (`Calc.tolovBekorMatni`):** olingan qarz ("oldim", to'lov hisobdan chiqqan edi) — "Qarz yana ochiq bo'ladi, pul hisobga qaytadi"; berilgan qarz ("berdim", to'lov hisobga tushgan edi) — "Qarz yana ochiq bo'ladi, pul hisobdan chiqadi".
- **Tasdiq oynasi:** "Bu to'lovni bekor qilasizmi?" (to'lov va izoh matni ostida), tugmalar "Yo'q" (outline) va "Ha, bekor qilish" (qizil), 48 px. "Yo'q", tashqariga bosish va Esc — hech narsa o'zgarmaydi.

### 51.3. Bekor qilish
- To'lov MANTIQIY o'chadi (`Calc.tolovniBekorQil`: to'lov ro'yxatdan olinadi, saqlashda `deleted = true` va yangi `updated_at`; qator bazada va serverda qoladi). Qarzning summasi, komissiyasi (42-band) va boshqa to'lovlari o'zgarmaydi.
- Qolgan summa, qarz holati, hisob qoldig'i, qarzlar ro'yxati va jami, hisobot (19–20) va Tarix hammasi `malumot.qarzlar` dan hisoblanadi, shuning uchun darhol yangilanadi (ekran qayta chiziladi).
- **"Bekor qilish" (undo, 10 soniya):** o'chirgandan keyin pastda "To'lov bekor qilindi" + "Bekor qilish"; bosilsa shu to'lov qaytadi (`Calc.tolovniQaytar`, o'sha id, `deleted = false`). Orada boshqa to'lov yozilib yig'indi qarzdan oshib ketsa — "Qaytarib bo'lmadi: to'lovlar yig'indisi qarzdan oshib ketadi" (hech narsa o'zgarmaydi).
- **§50 (manfiy qoldiq) bekor qilishda TEKSHIRILMAYDI** (to'lov tahriri esa avvalgidek tekshiriladi: eski to'lov ta'siri olib tashlanadi, hisobdan pul chiqadigan to'lov — olingan qarzni qaytarish — tekshiriladi).

### 51.4. Yopilgan qarz qayta ochiladi: "ikki joyda ikki xil holat" bo'lmasligi
`yopilgan` maydoni saqlanadi (sinxron va zaxira uchun), lekin ekranlar uni O'QIMAYDI: ro'yxat guruhlash (`Calc.qarzlarShaxsBoyicha`), "Yopilgan qarzlar", tafsilot, "+ Qaytardim" tugmasi, muddat belgisi — hammasi `Calc.qarzYopilganmi` (to'lovlardan hisoblanadi) orqali. Bekor qilishda `Calc.tolovniBekorQil` ham maydonni `qarzniYangilash` bilan qayta yozadi. Shunday qilib qolgan summa > 0 bo'lgan qarz avtomatik ochiq ro'yxatga (Qarzlar ekrani, shaxs qatori) qaytadi va yopilgan ekranda ko'rinmaydi; boshqa qurilmada tortilgan to'lov o'zgarishi ham `yopilgan` ni qayta hisoblaydi (`SinxronSof.tortilganniQollash`).

### 51.5. Sinxron
To'lov o'zgarishi/bekor qilinishi qarz bilan birga navbatga tushadi (yuborish tartibi 15-band: qarzlar, keyin `qarz_tolovlari`), serverga `deleted = true` bilan yuboriladi; boshqa qurilma uni tortib olganda to'lov o'sha yerda ham ko'rinmaydi va qarz ochiq bo'ladi. Ikki qurilmada bir to'lov turlicha o'zgarsa "oxirgi yuborgan yutadi" qoidasi o'zgarmadi. **Eski versiyali qurilma:** `deleted` to'lov qatori sinxron boshlanganidan beri (S3) sinxronning bir qismi, shuning uchun eski qurilma ham bekor qilingan to'lovni yashiradi (yangi ekran bo'lmagani uchun uni o'zi bekor qila olmaydi, xolos).

### 51.6. Qabul qilingan taxminlar
- Tahrir shaklidagi eski "To'lovni o'chirish" tugmasi nomi "To'lovni bekor qilish" bo'ldi va bir xil tasdiq oynasidan o'tadi.
- Izoh "Qarz yana ochiq bo'ladi…" hamma holatda ko'rsatiladi (qarz hali yopilmagan bo'lsa ham), maket shunday.
- Hisob o'chirilgan to'lovni tahrirlaganda hisob maydonida "Hisob topilmadi: boshqasini tanlang" ko'rinadi, saqlashda "Hisobni tanlang" xatosi chiqadi.
- O'chirilganlar ekrani bu PR'da YO'Q (keyingi PR).

### 51.7. Sinovlar
- `tests.html?faqat=to'lov bekor` (+ `?faqat=bekor`): yopilgan → ochiq, bir nechta to'lovdan birini bekor qilish, qoldiq (oldim/berdim), undo (va yig'indi oshganda rad), ro'yxat tartibi, yo'nalish matni, komissiyali qarz (komissiyaga tegilmaydi), tahrir chegaralari (eski summa chiqarib olinadi, vaqt qoidalari), §50 bilan o'zaro ta'sir, ilova kodi, sinxron (soxta server, ikki qurilma: deleted navbatga tushadi, B da ham o'chgan va qarz ochiq). To'liq `tests.html` o'tgan.
- `tools/tolov-brauzer-sinovi.js`: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (74 tekshiruv): yopilgan qarzdagi ro'yxat va "⋯", oyna, tahrir chegaralari, tasdiq ("Yo'q"/"Ha"), undo, yopilgan → ochiq ro'yxat, hisob qoldig'i, §50 (tahrirda tekshiriladi, bekor qilishda yo'q), berdim matni.
- **Tekshirilmagan:** haqiqiy telefon.

## 52. O'chirilganlar ekrani (0.55.0)

Foydalanuvchi o'chirgan yozuv va qarzlarni 90 kun ichida qaytara oladi. **Server va sxema o'zgarmaydi (SQL kerak emas):** o'chirish avvaldan mantiqiy (`deleted = true`, 15-band), qaytarish shu qatorni `deleted = false` qiladi. Eksport, zaxira va sinxron mantig'iga (navbat, tortish, qulf) tegilmadi.

### 52.1. Kirish va ekran
- **Kirish:** "Ko'proq" ekranida yangi qator "O'chirilganlar" (Tabler `trash`); o'ngda o'chirilganlar soni kichik belgi (0 bo'lsa belgi yo'q; soni bazadan o'qiladi). Mavjud `ochish`/`orqaga` mexanizmi, yangi navigatsiya yo'q.
- **Ekran:** orqaga tugmasi, sarlavha "O'chirilganlar"; chiplar "Hammasi" (boshlang'ich), "Yozuvlar", "Qarzlar" (qarzlar ekranidagi chip uslubi, ≥ 44 px); ro'yxat bitta kartada, nozik chiziqlar bilan, **o'chirilgan paytiga (`updated_at`) ko'ra yangisi tepada**. Dastlab 50 ta, ostida "Yana ko'rsatish" (50 tadan). Holat (chip, nechta ko'rsatilgani) faqat xotirada; ekran qayta ochilsa "Hammasi", 50 ta.
- **Yozuv qatori:** chapda 40 px kategoriya ikon katagi (o'tkazma — `arrows-exchange` kulrang); "Kategoriya nomi · Xarajat/Daromad" (nom 14 px, tur kichik kulrang); ostida 12 px kulrang bir qatorda "<izohning birinchi qatori> · o'chirilgan: 27-oktabr" (izoh ellipsis bilan qisqaradi, sana doim ko'rinadi; yil joriy yilga teng bo'lmasa yil bilan); o'ngda summa (xarajat qizil "−43 000", daromad yashil "+500 000", o'tkazma oddiy rang) va ostida "Qaytarish" matn-tugmasi (≥ 44 px).
- **Qarz qatori:** 40 px yumaloq odam belgisi (`user`, accent fon), "Ism · Olingan qarz" ("Berilgan qarz"), ostida "O'chirilgan: 28-oktabr", o'ngda qarz summasi va "Qaytarish".
- **Bo'sh holat:** ikon va "O'chirilgan narsa yo'q". Pastda izoh: "O'chirilgandan keyin 90 kun ichida qaytarish mumkin, keyin avtomatik tozalanadi."

### 52.2. Qaysilar ko'rinadi (`Calc.ochirilganlarRoyxati`, sof)
- Faqat `deleted = true` yozuvlar (xarajat, daromad, o'tkazma) va qarzlar, `updated_at` oxirgi **90 kun** ichida (90 kunning o'zi kiradi, 91 kun kirmaydi; 89 kun kiradi). Eskilari ko'rsatilmaydi.
- **Alohida ko'rsatilmaydi:** ota yozuvi (`bog_id`) yoki qarzi (`qarz_bog_id`) ham shu ro'yxatda bo'lgan komissiya yozuvlari (ular ota bilan birga qaytadi); qarz to'lovlari (qarz ichida); hisob va kategoriyalar. Ota TIRIK bo'lgan o'chirilgan komissiya (masalan o'tkazma tahririda komissiya "Yo'q" qilingan) o'z qatori bilan ko'rinadi.
- O'chirilgan paytning o'zi alohida maydon emas: `updated_at` ishlatiladi (o'chirishda yangilanadi). Taxmin: o'chirilgandan keyin shu qator boshqa sababdan yangilansa (masalan kategoriya birlashtirishda o'chirilgan yozuvlar ham ko'chiriladi, 41-band) 90 kunlik oyna yangi paytdan sanaladi.
- **Import:** "Oxirgi yuklashni bekor qilish" o'chirgan yozuvlar ham shu ro'yxatda chiqadi (ular alohida ajratilmaydi).

### 52.3. Qaytarish qoidalari (`Calc.qaytarishRejasi` sof; `Data.ochirilganniQaytarish`: BITTA tranzaksiya, sinxron navbatiga oddiy o'zgarish sifatida)
- **Yozuv:** `deleted = false`; unga bog'langan (`bog_id`) o'chirilgan komissiya yozuvi ham, ota birinchi. **Qarz:** `deleted = false`; unga bog'langan (`qarz_bog_id`) o'chirilgan komissiya xarajati ham, qarz birinchi (sinxron tartibi, 40/42-band). Hammasida `updated_at` yangilanadi (`qatorniYoz`/`qarzniYoz`, saqlash bilan bir xil qoida). Reja tranzaksiya ichida yangidan hisoblanadi.
- **To'lovlar (kodda tekshirildi):** qarz o'chirilganda (`Data.qarzniKomissiyasiBilanOchirish`) qarzning to'lovlariga **tegilmaydi**: tirik to'lov `deleted = false` bo'lib qoladi, qarz o'chirilishidan AVVAL alohida bekor qilingan (51-band) to'lov esa o'z `deleted = true` belgisini saqlaydi. Shuning uchun ishonchli ajratish bor: qaytarishda faqat HOZIR TIRIK to'lovlar qarzga beriladi (`tolovlarniBirlashtir` bekor qilinganlarni o'z holicha qoldiradi), ya'ni qarz o'chirilganda tirik bo'lgan to'lovlar qaytadi, avval bekor qilingani QAYTMAYDI. Vaqt bo'yicha taxminga hojat bo'lmadi.
- **Qaytarib bo'lmaydigan holatlar** (`Calc.qaytarishTosigi`): hisobi (o'tkazmada qabul hisobi ham; qarzda ham) o'chirilgan yoki bazada yo'q — "Hisobi o'chirilgan"; yozuv kategoriyasi o'chirilgan yoki yo'q (o'tkazmada kategoriya kerak emas) — "Kategoriyasi o'chirilgan" (ikkalasi bo'lsa hisob birinchi). Bunda "Qaytarish" o'chirilgan ko'rinishda, ostida qizil kichik matn. **Arxivlangan hisob yoki kategoriya to'siq EMAS.** Boshqa to'siq yo'q. Xuddi shu tekshiruv `Data` tranzaksiyasi ichida ham bor (orada hisob o'chirilgan bo'lsa hech narsa yozilmaydi).
- **§50 (manfiy qoldiq) qaytarishda QO'LLANMAYDI:** u "Bekor qilish" (undo) kabi tiklash amali; qaytarish qoldiqni manfiyga tushirsa ham bloklanmaydi va ogohlantirmaydi.
- **Muvaffaqiyat:** `yuklash()` bilan xotira yangilanadi, qator ro'yxatdan chiqadi, qisqa xabar "Qaytarildi", hisoblagich yangilanadi. Hisob qoldig'i, qarzlar jami va ro'yxatlari, hisobot, Tarix, kategoriya diagrammasi va sana bo'yicha qoldiq `malumot` dan hisoblanadi, shuning uchun darhol yangilanadi. **Xato:** "Qaytarib bo'lmadi: <sabab> (kod: TIKLASH_YOZISH)"; o'qishda "(kod: TIKLASH_OQISH)".

### 52.4. Sinov
- `tests.html?faqat=o'chirilgan` (10 ta): 90 kunlik chegara va tartib, komissiya ota bilan, qaytarib bo'lmaydigan holatlar (arxivlangan to'siq emas), reja (to'lovlar qoidasi), sana matni, Data: yozuv + komissiya qaytishi va qoldiq, qarz + komissiya + to'lovlar (bekor qilingani qaytmaydi), hisobi o'chirilgan yozuv rad etiladi (hech narsa yozilmaydi), ilova kodi (§50 yo'q), sinxron (soxta server, ikki qurilma: qarz o'chirilib, qaytarilib `deleted = false` bo'lib navbatga tushadi, serverda tirik, B da ham qaytgan). To'liq `tests.html` o'tgan.
- `tools/ochirilgan-brauzer-sinovi.js`: haqiqiy ilova, uydirma ma'lumot, 360 px yorug'/qorong'i (84 tekshiruv): Ko'proq qatori va belgi, chiplar, qatorlar, qaytarib bo'lmaydiganlar, qaytarish (qarz, yozuv, o'tkazma+komissiya, §50 qo'llanmasligi), qoldiq va Tarix, "Yana ko'rsatish", bo'sh holat.
- **Tekshirilmagan:** haqiqiy telefon.

## 53. Xarajat komissiyasi (0.56.0)

Xarajat yozishda ham komissiya kiritiladi (masalan do'kon egasining kartasiga pul tashlaganda bank komissiya oladi). Xarajat (50 000) o'z kategoriyasida qoladi, unga BOG'LANGAN alohida xarajat yozuvi ("Komissiya" kategoriyasida, 500) yaratiladi; hisobdan jami 50 500 chiqadi. **Yangi mantiq yozilmadi: 40-bandagi o'tkazma komissiyasi mexanizmi AYNAN qayta ishlatildi.** **Server va sxema o'zgarmaydi (SQL kerak emas):** yozuvlardagi mavjud `bog_id` ustuni (40-band) xarajat uchun ham ishlatiladi. Daromadga komissiya bu PR'da YO'Q; qarz (42) va o'tkazma (40) o'zgarmagan.

### 53.1. 40-bandning nimalari qayta ishlatildi
| Qism | Qayta ishlatilgan | Xarajat uchun o'zgarishi |
|---|---|---|
| Komissiya hisobi | `Calc.komissiyaTekshir`, `komissiyaHisobla`, `komissiyaFoiziniTekshir` (foiz 0,01–20, vergul/nuqta, `round(summa × foiz / 100)`, butun so'm, kasr xatosiz; < 1 so'm — xato) | faqat izoh boshi: `komissiyaTekshir(holat, summa, tur)` — `tur = 'xarajat'` bo'lsa "Xarajat komissiyasi (1%)" (yangi uchinchi parametr; berilmasa o'tkazma) |
| Forma qismi | `komissiyaQismi` (28 px `percentage` #5C6BC0 katak, chiplar Yo'q / 0,5% / 1% / Foiz… / Summa…, "Komissiya: 500", qalin qizil "Hisobdan jami chiqadi: 50 500", eslatma) | yangi ixtiyoriy parametr `turOl()` |
| Saqlash | `Data.otkazmaniSaqlash(yozuv, kom)` (kodda allaqachon har qanday yozuv turi uchun ishlaydi: yozuv + komissiya + kerak bo'lsa kategoriya BITTA tranzaksiyada, navbatga avval ota, keyin komissiya) | o'zgarmadi |
| Kategoriya | §41: `komissiyaKategoriyasiniTop` ("Komissiyalar", "Kommissiya"… topiladi; arxivlangani arxivdan chiqarilmaydi; yo'q bo'lsa "Komissiya" yaratiladi) | o'zgarmadi |
| O'chirish va "Bekor qilish" | `Data.yozuvniKomissiyasiBilanOchirish`, `yozuvlarniQaytarish` | UI endi o'tkazma bilan bir qatorda xarajat uchun ham shu yo'lni chaqiradi |
| Tarix ichki qatori | `komissiyaQatori` (`corner-down-right`, 28 px #5C6BC0, "Komissiya · 1%", qizil "−500 so'm") va `Calc.komissiyaniOtkazmagaBogla` | ota sifatida xarajat ham tan olinadi (avval faqat o'tkazma) |
| Sinxron | `SinxronSof.otaOldin` (`bog_id` si borlar keyin yuboriladi) va `bog_id` ustuni | o'zgarmadi |
| O'chirilganlar (52) | `Calc.qaytarishRejasi` (`bog_id` bo'yicha bola) | o'zgarmadi: xarajat uchun ham ishlashi tekshirildi |
| Excel | komissiya oddiy "Xarajat" qatori, izohida bog'lanish | otasi xarajat bo'lsa "· Y-000123 xarajatiga bog'langan" (o'tkazma: "o'tkazmasiga") |

### 53.2. Forma
- **Joyi:** xarajat turida (a) yozuv wizardining oxirgi qadami "Izoh va saqlash" — xulosa kartasi ostida; (b) yozuvni tahrirlash formasida (tur "Xarajat" bo'lganda; tur o'zgarsa qism ko'rinadi/yashiriladi). Gap, ovoz va chek kartasidagi "Tahrirlash" ham shu wizardni ochadi, demak ularda komissiya qismi bor; kartaning o'zida komissiya yo'q (AI komissiyani aniqlamaydi).
- **Tezkor saqlash** (oxirgi qadamga kirmasdan) komissiyasiz saqlaydi. Oxirgi qadamga kirib, orqaga qaytib saqlansa, ko'rilgan tanlov qo'llanadi (40-banddagi kabi).
- **O'zi komissiya bo'lgan yozuvda** (`bog_id` yoki `qarz_bog_id` bor) komissiya qismi ko'rsatilmaydi (komissiyaning komissiyasi bo'lmaydi); uni bosish o'z otasini (xarajat/o'tkazma yoki qarz) tahrirlashga olib boradi.
- Wizardda tur o'zgarsa (xarajat ↔ o'tkazma) komissiya holati qayta qo'yiladi (boshqa turning tanlovi ko'chmaydi).

### 53.3. Oxirgi tanlovni eslab qolish — qaror
- **Alohida kalit:** `moliya-xarajat-komissiya-oxirgi` (o'tkazma: `moliya-komissiya-oxirgi`, o'zgarmagan). Sabab: o'tkazmadagi (kartadan kartaga, odatda 0,5–1%) va do'kon xarajatidagi foiz boshqa; umumiy kalit bir-birining tanlovini buzardi. Qiymat shakli, qoidalari 40.3 bilan bir xil: `{ "<hisob id>": foiz }` (0 = "Yo'q"), faqat "Yo'q" yoki foiz ("Summa…" eslab qolinmaydi), faqat shu qurilmada, serverga, sinxronga va zaxiraga tushmaydi, `localStorage` bo'lmasa hech narsa buzilmaydi.
- Yangi xarajat wizardining oxirgi qadami ochilganda shu HISOB uchun tanlov oldindan tanlanadi; saqlangach yangilanadi.
- **Tahrirda qo'llanmaydi:** saqlangan xarajatni ochganda shakl uning haqiqiy komissiyasini ko'rsatadi (yo'q bo'lsa "Yo'q"). Saqlangach shu hisob uchun xarajat tanlovi yangilanadi.

### 53.4. Ma'lumot
Komissiya — oddiy `xarajat` yozuvi: xarajatning sana, vaqt va hisobi bilan, kategoriya = §41 qoidasi bilan topilgan yoki yaratilgan "Komissiya", izoh "Xarajat komissiyasi (1%)" (summa rejimida foizsiz "Xarajat komissiyasi"), `bog_id` = xarajatning id si. Tahrirda summa, foiz, hisob, sana o'zgarsa o'sha komissiya yozuvi (o'sha id) yangilanadi; "Yo'q" tanlansa mantiqiy o'chadi (qayta tanlansa o'sha qator tiriladi); komissiya yo'q edi va qo'shilsa yangi yozuv; xarajat daromadga aylantirilsa komissiya mantiqiy o'chadi. Xarajatning kategoriyasi o'zgartirilsa komissiya "Komissiya"da qoladi. Xarajat o'chirilsa komissiya ham (bitta tranzaksiya); "Bekor qilish" ikkalasini qaytaradi; O'chirilganlar ekrani (52) ularni bitta qator qilib ko'rsatadi va birga qaytaradi. Eski xarajatlarda `bog_id` yo'q: ular o'zgarmaydi.

### 53.5. Hisob-kitob, §50
- Hisob qoldig'i komissiyani oddiy xarajat sifatida hisoblaydi: 50 000 + 500 = 50 500, ikki marta emas. Tarix kun/oy jami, hisobot, diagramma va byudjet: xarajatning o'zi o'z kategoriyasida (50 000), komissiya "Komissiya"da (500).
- **§50:** tekshiruv xarajat + komissiya JAMI bo'yicha (`Calc.amalTasiri`: `xarajat` amalida `komissiya` maydoni; oynada "kerak" = jami 50 500). Tahrirda eski ta'sir (xarajat + eski komissiya, `bog_id` bo'yicha) avval olib tashlanadi.

### 53.6. Sinov
- `tests.html?faqat=xarajat komissiyasi` (7 ta): hisob (foiz, yaxlitlash, chegaralar, summa), saqlash (bog'lash, yaratish, "Komissiyalar" topilishi, tahrir, "Yo'q" va qayta tirilish), o'chirish, undo, O'chirilganlar, kategoriya jamlari, qoldiq aniq 50 500, §50 jami, Tarix bog'lash, Excel izohi, eslab qolish kaliti, sinxron (xarajat komissiyadan oldin). Sinxron taqlid serveri (`taqlidServer`) ustunlar ro'yxatiga `bog_id`, `qarz_bog_id` qo'shildi (haqiqiy server 009/011 dan keyin shunday). O'tkazma (40) va qarz (42) komissiyasi testlari o'zgarmay o'tdi. To'liq `tests.html` o'tgan.
- `tools/xarajat-komissiya-brauzer-sinovi.js`: haqiqiy ilova, 360 px yorug'/qorong'i (78 tekshiruv): wizard qismi, chiplar, jami, noto'g'ri foiz, saqlash, Tarix ichki qatori va kun jami, eslab qolish va tezkor saqlash, tahrir, "Yo'q", §50 oynasi, o'chirish/"Bekor qilish", O'chirilganlar.
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase, haqiqiy Excel.

### 53.7. Qabul qilingan taxminlar
- O'tkazma tahririda komissiyani "Yo'q" qilib saqlash kabi, xarajat tahririda "Yo'q" qilingan komissiya O'chirilganlar ro'yxatida o'z qatori bilan ko'rinadi (otasi tirik; 52.2).
- Xarajatning kategoriyasi o'zgarishi komissiyaga ta'sir qilmaydi.

## 54. Bo'lib to'lash (0.57.0)

Foydalanuvchi do'stlari uchun ham to'lagan bo'lsa (masalan 5 kishi baliq yedi, 80 000 ni foydalanuvchi o'zi va yana bir do'sti uchun to'ladi), ilova BIR saqlashda: foydalanuvchining ulushini oddiy XARAJAT, qolganlarning ulushini har biri uchun alohida "Men berdim" QARZ qilib yozadi. Hisobdan jami to'langan summa chiqadi. **Server va sxema o'zgarmaydi (SQL kerak emas).** "Bir necha hisobdan to'lash" bu PR'da YO'Q.

### 54.1. Forma (faqat YANGI xarajatning oxirgi qadami "Izoh va saqlash", komissiya qismi ostida)
- Tahrirlash formasida, daromad, o'tkazma va qarz turlarida bu qism YO'Q. Tezkor saqlash (oxirgi qadamga kirmasdan) uni ishlatmaydi: oddiy xarajat saqlanadi (qism faqat oxirgi qadam ochiq paytida kuchda). Gap, ovoz va chek kartasidagi "Tahrirlash" ochgan wizardda qism bor; AI uni o'zi to'ldirmaydi.
- **"Boshqalar uchun ham to'ladim"** toggle (`role="switch"`, ≥ 56 px, izoh "Ularning ulushi qarz bo'lib yoziladi"), boshlang'ich o'chiq; saqlangach wizard tozalanadi, shuning uchun keyingi safar yana o'chiq (eslab qolinmaydi).
- Yoqilganda: "Jami summa" (xarajat summa maydoni = jami TO'LANGAN summa); "Siz bilan nechta kishi" stepper (2–11, boshlang'ich 2; n = siz + boshqalar, boshqalar soni n−1 ≤ 10; "−"/"+" tugmalari 44 px); chiplar "Teng bo'lish" (boshlang'ich) va "Qo'lda"; jadval: "Siz (xarajatingiz)" va har boshqa odam uchun ism maydoni (placeholder "Ismi", majburiy) va summa; oxirgi ishlatilgan qarz ismlari chiplari (mavjud o'chirilmagan qarzlardagi shaxslar, eng ko'p ishlatilgani birinchi, 5 tagacha, `Calc.bolishTavsiyalari`; yangi saqlash joyi yo'q); bosilsa birinchi bo'sh ism maydoni to'ladi; kulrang xulosa "Saqlansa: 1 xarajat <siz ulushi> va <k> ta qarz yoziladi. Hisobdan jami <jami> chiqadi." (jami — komissiya bilan, agar tanlangan bo'lsa).
- **Teng bo'lish:** har boshqa odamga `floor(jami / n)`; foydalanuvchi ulushi = jami − boshqalar yig'indisi, ya'ni **yaxlitlash qoldig'i foydalanuvchiga tushadi** (100 000 / 3: boshqalarga 33 333 dan, sizga 33 334). Summalar faqat ko'rsatiladi.
- **Qo'lda:** sizning ulush va har boshqa odam summasi tahrirlanadi (boshlang'ich — teng qiymatlar); "Qoldi: X" hisoblagichi (jami − yig'indi): 0 bo'lsa yashil "Qoldi: 0 ✓", kam bo'lsa sariq, ortiq bo'lsa qizil. Yig'indi jamiga teng bo'lmaguncha "Saqlash" tugmasi FAOL EMAS (xira) va blok ichida sababi yoziladi.
- **Tekshiruvlar** (`Calc.bolishTekshir`, sof; xato maydon ostida, hech narsa saqlanmaydi): jami > 0; har ism bo'sh emas; ismlar takrorlanmaydi (katta-kichik harf, apostrof turlari va bo'shliqlarga befarq — `Calc.nomKaliti`; "Ismlar har xil bo'lsin"); har boshqa odam summasi ≥ 1 so'm; sizning ulush ≥ 1 so'm (butunlay boshqalar uchun to'langan bo'lsa Qarz bo'limidan foydalaning); qo'lda yig'indi = jami.

### 54.2. Saqlash
`Data.otkazmaniSaqlash(yozuv, kom, qarzlar)` (40/53-banddagi mavjud funksiyaga ixtiyoriy 3-parametr): xarajat, (komissiya, kategoriya) va yangi qarzlar BITTA IndexedDB tranzaksiyasida (`qarzniYoz`, saqlash bilan bir xil qoida); biri yozilmasa hech biri yozilmaydi; sinxron navbatiga oddiy yozuv/qarz sifatida tushadi (yuborish tartibi 15-band o'zgarmagan).
- **Xarajat:** summa = sizning ulush; kategoriya, hisob (to'langan), sana, vaqt; izoh = kiritilgan izoh, bo'sh bo'lsa "Bo'lib to'langan: <n> kishi".
- **Har boshqa odam:** 1 qarz: `yonalish = 'berdim'`, shaxs = ism (ortiqcha bo'shliqlar bitta bo'shliqqa, 18.3), summa = ulushi, hisob = shu to'langan hisob, sana va vaqt = xarajatniki, muddat bo'sh, izoh = "<izoh yoki Bo'lib to'lash> (bo'lib to'lash)". Qarz `Calc.qarzniTekshir` (18.3) bilan tekshiriladi. Qarz summasi hisobdan chiqadi (mavjud "berdim"), shuning uchun hisobdan jami = sizning ulush + qarzlar yig'indisi = jami to'langan summa (ikki marta hisoblanmaydi).
- **Komissiya (53):** asos = JAMI to'langan summa (masalan 80 000 ning 1% = 800); komissiya yozuvi foydalanuvchining XARAJATIGA bog'lanadi (`bog_id`), chunki bank komissiyasini foydalanuvchi to'laydi. "Hisobdan jami chiqadi" = jami + komissiya.
- **§50:** bitta tekshiruv, hisobdan JAMI chiqadigan summa (jami + komissiya) bo'yicha, bitta oyna ("kerak" = jami); bloklansa hech narsa yozilmaydi va forma (ismlar, summalar) saqlanib qoladi.
- **Keyin:** mavjud 20.5 xatti-harakati (Tarixga o'tiladi) va xabar "1 xarajat va <k> ta qarz yozildi" (komissiya bo'lsa oxirida "(komissiya 800)"). Qarzlar ekrani, Tarix, hisob qoldig'i va hisobot `malumot` dan hisoblanadi: darhol yangilanadi.

### 54.3. Cheklov (ochiq)
**Xarajat va qarzlar bir-biriga BOG'LANMAYDI** (yangi ustun yo'q): saqlangach har biri alohida tahrirlanadi va o'chiriladi (xarajat o'chirilsa qarzlar qoladi va aksincha). Qarz izohidagi "(bo'lib to'lash)" matni ularning kelib chiqishini ko'rsatadi. Do'st qarzini qaytarsa — oddiy qarz to'lovi (51-band).

### 54.4. Qabul qilingan taxminlar
- Yaxlitlash qoldig'i foydalanuvchiga tushadi (yuqorida); jami kishilar sonidan kam bo'lsa (masalan 10 so'm / 11 kishi) teng bo'lish rad etiladi.
- Komissiya asosi jami summa; foydalanuvchi ulushidan emas.
- Qo'lda rejimga o'tganda boshlang'ich qiymatlar joriy teng ulushlar; n o'zgarsa qo'lda summalar saqlanib qoladi (yangi qatorlar bo'sh), foydalanuvchi "Qoldi" ni ko'rib tuzatadi.
- Ism tavsiyalari faqat o'chirilmagan qarzlardan olinadi; o'xshash ism (katta-kichik harf) bitta chip, ko'rsatiladigan imlo oxirgi ishlatilgani.

### 54.5. Sinov
- `tests.html?faqat=bo'lib to'lash` (7 ta): teng bo'lish (80 000/2, 100 000/3, 10/3, n = 11, chegaralar), qo'lda va tekshiruvlar, izoh/xulosa/tavsiyalar, saqlash (1 xarajat + 2 qarz bitta tranzaksiyada, 'berdim', hisob, qoldiq aniq jami, qarzlar ro'yxati, atomarlik), komissiya va §50 jami bo'yicha, ilova kodi, sinxron (soxta server: navbat, serverda 2 qarz, B qurilmada ham). To'liq `tests.html` o'tgan.
- `tools/bolish-brauzer-sinovi.js`: haqiqiy ilova, uydirma ism, 360 px yorug'/qorong'i (88 tekshiruv): toggle, stepper, chiplar, jadval, hisoblagich va "Saqlash" faol/nofaol, xatolar, komissiya bilan, saqlash, Qarzlar ekrani, yana o'chiq, boshqa turlarda va tahrirda yo'qligi, tezkor saqlash, §50.
- **Tekshirilmagan:** haqiqiy telefon (klaviatura ochiqligi ko'rinishi), haqiqiy Supabase.

## 55. Soliq cheki PDF'dan o'qish va raqamlangan izoh (0.58.0)

Foydalanuvchi soliq saytidan yuklab olgan chek PDF'ini ilovaga bersa, ilova uni mavjud chek yo'li (36–39-band) bilan o'qib, "chek natija kartasi"ni to'ldiradi: summa, sana, vaqt, kategoriya/hisob va **raqamlangan mahsulotlar ro'yxati** (izoh). PDF faqat YANGI KIRISH TURI: alohida tizim, yangi forma, yangi saqlash yo'li YO'Q. **Ma'lumot tuzilishi (IndexedDB, server jadvallari, SQL), sinxronlash va zaxira formati O'ZGARMAGAN. Server tomoni (Edge Function `yordamchi`) O'ZGARDI: qayta joylash shart.** Yangi Secret kerak emas.

### 55.1. Ilova
- **Menyu (kamera tugmasi):** BIRINCHI qator yangi — Tabler `file-type-pdf` ikoni (`js/ikonlar.js`, `circle-check` ham qo'shildi), sarlavha "PDF yuklash", kichik izoh "Soliq saytidan olingan chek", accent (ko'k) tusli fon va chegara (`.gp-menyu-pdf`, mavjud `--gp-kok-*` tokenlari: yorug'/qorong'i). Qolgan "Suratga olish" va "Galereyadan tanlash" o'zgarmagan.
- **Alohida input:** `#gap-pdf-fayl` (DOM'da, `.gp-fayl-yashirin`: 1×1 px, `opacity:0`; `display:none` EMAS), `accept="application/pdf,.pdf"`, `capture` yo'q. Kamera/galereya inputlariga tegilmagan. `click()` menyu bandi bosilishi ichida to'g'ridan-to'g'ri chaqiriladi (37-band qoidasi), input qiymati avval tozalanadi.
  **`accept` qarori va sababi:** 37–38-band tajribasi: Android Chrome faqat `image/…` MIME'laridan iborat `accept` uchun o'zining rasm tanlagichini (Photo Picker) ochadi; MIME + kengaytma aralash bo'lsa (yoki rasm bo'lmagan tur) tizimning umumiy fayl tanlagichi (Fayllar/Yuklamalar) ochiladi. PDF uchun aynan shu kerak, shuning uchun `application/pdf,.pdf` (MIME — standart brauzerlar uchun, `.pdf` — turini bermaydigan tanlagichlar uchun). **Xiaomi/MIUI'da sinalmagan:** agar tanlagich PDF'ni ko'rsatmasa, keyingi urinish — `accept`ni olib tashlash (38-band bilan bir xil), turi baribir kodda tekshiriladi.
- **Tekshiruv (`GapSof.pdfTekshir`, serverga HECH NARSA ketmasdan):** turi `application/pdf` (tur bo'sh bo'lsa kengaytma `.pdf`); bo'sh (0 bayt) fayl; hajm ≤ 4 MB. Xatolar: `PDF_FORMAT` — "Faqat PDF fayl tanlang" (PDF emas yoki bo'sh), `PDF_KATTA` — "PDF juda katta (4 MB gacha)"; oxirida "(kod: …)". Tekshiruv internet tekshiruvidan keyin, "o'qilmoqda" kartasidan OLDIN.
- **Hajm chegarasi (4 MB) sababi:** base64 ~4/3 baravar kattalashadi (4 MB → ~5,33 MB so'rov tanasi, server chegarasi `CHEK_TANA_MAX` ≈ 5,34 MB). Gemini inline so'rov chegarasi (≈ 20 MB) va OpenAI (≈ 50 MB) bundan ancha katta, shuning uchun ular emas. **Supabase Edge Function so'rov tanasi chegarasi hujjatdan tekshirilmadi** (shu sessiyada hujjat saytlari ochilmadi); 4 MB ehtiyotkor tanlov. Soliq cheki PDF'lari odatda < 200 KB.
- **Yuborish:** fayl o'zgartirilmasdan `FileReader.readAsDataURL` bilan base64 qilinadi va MAVJUD `rasm` rejimi tanasi bilan (`mime: "application/pdf"`) yuboriladi (`GapSof.rasmTanasi`). "Chek o'qilmoqda…" kartasi, "Bekor" (AbortController) va xatolar rasm bilan bir xil. **PDF HECH QAYERGA SAQLANMAYDI** (IndexedDB, kesh, localStorage, `URL.createObjectURL` yo'q — sinov kod matnini shunga tekshiradi); fayl havolasi o'qilgach `null` qilinadi, base64 faqat so'rov tanasida.
- **Mijoz kutish chegarasi** 100 s → 135 s (56-band: zaxira qo'shildi; eng yomon holat ≈ 117 s, Edge Function chegarasi 150 s).
- **Natija kartasi:** mavjud chek kartasi. Tepadagi belgi: PDF bo'lsa "PDF chekdan o'qildi · tekshiring" (Tabler `file-type-pdf`, 16 px), rasm bo'lsa avvalgidek "Chekdan o'qildi · tekshiring". Server `yigindi_mos: true` desa summa maydoni ostida kichik YASHIL qator (`circle-check`, `#gap-mos`): "Mahsulotlar yig'indisi jami bilan mos (chegirmalar hisobga olindi)"; mos bo'lmasa serverning avvalgi SARIQ ogohlantirishi ("Mahsulotlar yig'indisi jami bilan mos emas, summani tekshiring"). **Izoh** karta ichida tahrirlanadigan maydon EMAS, ko'rinish: dastlabki 4 qator (`GapSof.IZOH_KORINISH_QATOR`) + ostida kulrang "… yana N qator" (N — qolgan qatorlar); to'liq izoh "Tahrirlash" ochgan oddiy formada (karta qiymatlari, jumladan to'liq izoh, bilan) tahrirlanadi. "Saqlash"/"Tahrirlash" mavjud mantiq: `GapSof.saqlashNatijasi` to'liq izohni (≤ 1000, ko'p qatorli) saqlaydi. Gap/ovoz kartasi o'zgarmagan (izoh maydoni bor, 200 belgi, bir qatorli).
- **Rasm yo'li ham raqamlangan izoh beradi:** izoh serverda tuziladi (55.2), shuning uchun kamera/galereya rasmi bilan ham aynan shu format (alohida kod yo'q). Chek kartasi izohi endi qatorlarni saqlaydi (`Calc.izohTozala`, ≤ 1000); oddiy gap kartasi izohi `birQator` bilan avvalgidek.

### 55.2. Server: `rasm` rejimi kengaytmasi (`supabase/functions/yordamchi/index.ts`)
- **Kirish:** `mime` = `image/jpeg|png|webp` (≤ 2 MB) yoki `application/pdf` (≤ 4 MB, `PDF_MAX_BAYT`); fayl boshi mimega mos (PDF: `%PDF-`). PDF 4 MB dan katta → `RASM_KATTA` (413); noto'g'ri mime yoki fayl boshi → `RASM_FORMAT` (400); noto'g'ri base64 → `AI_KIRISH`. So'rov tanasi chegarasi `rasm` rejimi uchun `CHEK_TANA_MAX` (≈ 5,34 MB); boshqa rejimlar uchun avvalgi `OVOZ_TANA_MAX` (~2,7 MB) o'zgarmagan (JSON ochilgach tekshiriladi). Ruxsat tekshiruvi, tezlik/kunlik limit (1 ta so'rov), 429/5xx qayta urinish (37-band) o'zgarmagan. Xato matnlari: `RASM_KATTA` "Fayl juda katta (rasm 2 MB, PDF 4 MB gacha).", `RASM_FORMAT` "Fayl turi qabul qilinmaydi (JPEG, PNG, WebP yoki PDF).".
- **Gemini:** PDF `inline_data: { mime_type: "application/pdf", data }` sifatida (rasm bilan bir xil joy). **Gemini modelining PDF'ni qo'llashi hujjatdan ONLAYN TEKSHIRILMADI** (shu sessiyada `ai.google.dev` ochilmadi); `gemini-2.5-flash` PDF'ni (matn va tasvir/skan sahifalar) inline qabul qiladi deb bilaman (Google hujjati: PDF'ni `inline_data` bilan 20 MB gacha). Haqiqiy PDF bilan sandbox'da sinab bo'lmaydi: foydalanuvchi telefonda sinaydi. Qo'llamasa Logs'da `rasm: gemini_400 …` chiqadi.
- **Ko'rsatma va sxema yangilandi** (`CHEK_PROMPT`, `CHEK_SXEMA`): har mahsulot `{ nom, miqdor, narx, chegirma }`. `nom` — QISQA o'zbekcha (shtrix kod, MXIK, QQS, STIR, markirovka, o'lchov birligi tarjimasi va ruscha tarjima qatori olinmaydi); `miqdor` — qisqa matn ("x2", "0.244kg", "3kg"; 1 dona bo'lsa null); `narx` — chekdagi "Narxi" (chegirmadan OLDINGI summa, butun so'm); `chegirma` — "Chegirma/Boshqa" dagi birinchi son (yo'q bo'lsa 0). **AI hech qanday arifmetika QILMAYDI.** `dokon`, `sana`, `vaqt`, `jami` (yakuniy "Jami to'lov"), `chek_emas` avvalgidek. Ko'rsatma "Nomi/Soni/Narxi" jadvalli PDF'ni ham, tasvir (skan) PDF'ni ham o'qishni aytadi. Token chegarasi 3000 → 4000 (mahsulotlar ko'proq maydonli).
- **Server hisobi (`chekTekshir`, sof):**
  - `net = max(0, narx − chegirma)`. Yaroqsiz mahsulotlar (nom yo'q, narx son emas yoki ≤ 0) tashlanadi (≤ 100 ta); yaroqsiz chegirma = 0. net = 0 bo'lgan mahsulot qoladi va izohda "(sovg'a)" bilan chiqadi.
  - **Yig'indi:** Σ net = `jami` (±1 so'm) bo'lsa — ogohlantirishsiz, javobda `yigindi_mos: true` (karta yashil qator ko'rsatadi); mos emas — `jami` o'zgarmaydi, sariq ogohlantirish `CHEK_YIGINDI_OGOH`, `yigindi_mos: false`; mahsulot yoki jami yo'q bo'lsa `yigindi_mos: false`.
  - **Bir xil nomli qatorlarni birlashtirish (`chekBirlashtir`):** nom `nomKalit` bilan solishtiriladi (katta-kichik harf, bo'shliq, apostrof turlariga befarq). Birlashganda: o'rni — BIRINCHI uchragan joy; `narx`, `chegirma`, `net` QO'SHILADI; `miqdor` QO'SHILMAYDI: birlashgan qatorning miqdori "x<qatorlar soni>" ("Non" 3 qator → "x3"), asl miqdorlar tashlanadi. Birlashmagan qator o'zgarmaydi. (Sodda va aniq qoida; "x2" miqdor emas, qator soni ekani ochiq qabul qilingan taxmin.)
  - **Chek tartibi SAQLANADI** — 39.2 dagi "eng qimmatiga saralash" BEKOR (shu band o'zgardi). (Yozuv tizimiga beriladigan qisqa matn `chekModelMatni` hamon eng qimmat ≤ 6 nomni oladi; bu izohga tegmaydi.)
  - Sana: `DD.MM.YYYY`, `DD/MM/YYYY`, `YYYY-MM-DD`; vaqt `HH:MM:SS` → `HH:MM`; o'qilmasa/kelajakda → `sana: null, vaqt: null` + "Sana chekdan o'qilmadi — bugungi sana qo'yildi" (avvalgidek). `jami` yo'q/≤ 0 → summa bo'sh + ogohlantirish (avvalgidek).
- **Izoh formati (`chekIzohi`, sof funksiya):** qatorlar "\n" bilan.
  1. `<Do'kon> <DD.MM.YYYY>` (do'kon yo'q bo'lsa faqat sana; sana o'qilmagan bo'lsa faqat do'kon);
  2. har mahsulot `<n>. <nom> <miqdor>=<net>` (miqdor bo'sh bo'lsa `<n>. <nom>=<net>`; net 0 bo'lsa oxiriga ` (sovg'a)`); raqamlar chek tartibida 1 dan; net mingliksiz oddiy butun son (qisqaligi uchun);
  3. oxirgi qator `Jami=<jami>` (jami o'qilmagan bo'lsa bu qator yo'q).
  Uzunlik ≤ 1000 belgi (`CHEK_IZOH_MAX`): sig'masa OXIRGI mahsulotlar tashlanadi va Jami oldiga `… va yana N ta` qatori qo'yiladi; Jami qatori (bor bo'lsa) HAR DOIM qoladi. Hech narsa bo'lmasa "Chek". Misol:
  ```
  MAYDA BOZOR 04.10.2026
  1. Yopgan non=7800
  2. Tovuq tuxumi x2=30490
  3. Gul=0 (sovg'a)
  Jami=38290
  ```
- **Kategoriya va hisob:** mavjud yozuv tizimiga qisqa matn ("bu chek matni: <Do'kon> do'konidan xarid: <nomlar>", ≤ 200 belgi) beriladi; summa/sana/vaqt/izoh tekshirilgan maydonlardan (39-band qoidasi o'zgarmagan).
- **Chiqish:** `{ ok:true, manba, model, yozuv_manba, yozuvlar:[bitta xarajat], chek:true, yigindi_mos }`. **O'zgarish:** `manba` endi chekni O'QIGAN provayder ("gemini" | "openai", 56-band); kategoriya/hisobni tanlagan yozuv tizimining manbasi (avvalgi `manba`: "model" | "openai" | null) `yozuv_manba` ga ko'chdi. `yozuv` rejimi javobi o'zgarmagan.
- **Log:** faqat holat kodlari, hajm (KB) va sahifa soni: `rasm: gemini_503 -> gemini_503 -> gemini_ok http=200 mime=application/pdf pdf=212KB sahifa=1` (PDF sahifa soni taxminiy, topilmasa "?"; rasmda `rasm=212KB 1600x1200`). Xizmat xabari matni (`xabar=`), PDF mazmuni, do'kon nomi, STIR, kassa raqami, summalar, kalit va endpoint YOZILMAYDI. Muvaffaqiyatli va xatosiz so'rovda log yo'q. `index.ts` da `console.*` hamon bitta.

### 55.3. Izoh chegarasi 500 → 1000
- Ilovadagi izoh maydonlari (yozuv wizardi, tahrir formasi, qarz formasi, Gap kartasi — hammasi `Sigdir.izohMaydoni`) chegarasi `Calc.IZOH_MAX` = 1000; hisoblagich "N / 1000", sariq chegaraga 50 belgi qolganda (950 dan), 1000 da qizil. Mavjud 1000 dan uzun (import qilingan) izoh kesilmaydi (48.1 qoidasi).
- **Tekshirildi:** serverda `yozuvlar.izoh` va `qarzlar.izoh` — cheklovsiz `text` (48-band, `001_sxema.sql`); Excel eksport (`js/xlsx.js`) va import (`import-sof.js`) izoh uzunligini cheklamaydi; zaxira (JSON) va sinxron ham. **SQL talab qilinmadi.** O'zgarmagan: AI/ovoz izohi (`GapSof.IZOH_MAX` = 200, `yozuv` rejimi `IZOH_MAX` = 200), gap maydoni (300).

### 55.4. Sinov
- Server `node --test supabase/functions/yordamchi/test.mjs` (soxta Gemini): net = narx − chegirma, sovg'a (net 0), Σ net = jami → `yigindi_mos`, mos emas → sariq, birlashtirish, chek tartibi, raqamlash, 1000 belgi (kesish, "… va yana N ta", Jami qoladi), PDF MIME qabul qilinishi (inline_data), 4 MB chegarasi, noto'g'ri MIME/fayl boshi, `chek_emas`, 503 qayta urinish PDF'da ham. Mavjud 36–39-band server testlari yangi formatga moslandi (sabablari: mahsulot maydoni `summa` → `narx`/`chegirma`; izoh formati ro'yxatdan raqamlangan ro'yxatga; `manba` → `yozuv_manba`; log qatori zanjir ko'rinishida; tana chegarasi 4 MB rasm uchun `RASM_KATTA`).
- `tests.html` (faqat Gap/chek/izoh): PDF qatori menyuda birinchi, input, noto'g'ri tur va katta hajm (so'rov ketmaydi, fayl o'qilmaydi), karta belgisi va yashil qator, izoh qisqa ko'rinishi va "… yana N qator", izoh 1000 chegarasi va hisoblagich. Eski 500 chegara testlari 1000 ga moslandi.
- `tools/pdf-brauzer-sinovi.js`: haqiqiy ilova, soxta server javobi, uydirma PDF baytlari, 360 px yorug'/qorong'i (54 tekshiruv).
- **Test ma'lumoti faqat uydirma** (do'kon "MAYDA BOZOR", mahsulotlar, kassa raqami yo'q); haqiqiy chek, STIR va manzil repoda yo'q.

### 55.5. Foydalanuvchi qiladigan ishlar
1. Funksiyani QAYTA JOYLASH: Supabase Dashboard → Edge Functions → `yordamchi` → Code → `supabase/functions/yordamchi/index.ts` ning TO'LIQ yangi matnini almashtirib **Deploy** (yoki `supabase functions deploy yordamchi --project-ref <loyiha-id>`). Yangi Secret kerak emas.
2. Ilovani yangilang (versiya 0.58.0) va telefonda sinang (hisobot ro'yxati).

### 55.6. Cheklovlar va ochiq masalalar
- **Haqiqiy Gemini/OpenAI, haqiqiy soliq PDF'i, haqiqiy telefon (Xiaomi fayl tanlagichi) bilan SINALMAGAN.** Sinalgani: soxta server javobi, headless Chromium.
- Skan (tasvir) PDF ishonchliligi modelga bog'liq; xato bo'lsa foydalanuvchi "Tahrirlash"da tuzatadi.
- Chekdagi nom o'zbekcha/ruscha aralash bo'lsa modelning "qisqa o'zbekcha nom" qoidasiga ishoniladi (server nomni faqat 40 belgigacha qirqadi).

## 56. Gemini limiti tugasa OpenAI zaxirasi (0.58.0)

Chek/PDF o'qishda Gemini band (429/5xx) yoki tarmoqda xato bersa va 37-banddagi bir martalik qayta urinish ham o'tmasa, server shu so'rovni o'zi OpenAI'ga o'tkazadi. **Ilovada yangi ekran/tugma yo'q**; faqat natija kartasidagi mavjud "manba" belgisi (32-band) chekni qaysi model o'qiganini ko'rsatadi. **SQL kerak emas, sxema o'zgarmagan. Funksiyani QAYTA JOYLASH shart.**

### 56.1. Provayderlar zanjiri (`chekOqi`, `zaxiragaOtiladimi` — sof, testlanadi)
- Tartib `["gemini", "openai"]` (`RASM_PROVAYDERLAR`). Keyingisiga FAQAT qayta urinishga arziydigan xatolarda o'tiladi: HTTP 429, 500, 502, 503, 504 va tarmoq/vaqt (`gemini_tarmoq`). **O'TILMAYDI:** 400 (ichida noto'g'ri sxema/MIME), 401/403 (kalit), `GEMINI_API_KEY`/model sozlanmagan, noto'g'ri/bo'sh javob, "chek emas" (`CHEK_EMAS`), `RASM_OQILMADI`, ruxsat/limit/hajm xatolari (ular Gemini'dan OLDIN yoki keyin tekshiriladi).
- **Ikkalasi ham muvaffaqiyatsiz:** AVVALGI (Gemini) xato kodi saqlanadi (`AI_PROVAYDER`, yoki tarmoq bo'lsa `NETWORK`); `debug` va xato matniga ikkalasining qisqa sababi qo'shiladi: `gemini_429_openai_429`, matn "Rasm o'qish xizmatlari xato qaytardi (gemini_429, openai_429)." Ilova shunda ham "Rasm o'qish xizmati band…" matnini va "(kod: AI_PROVAYDER, sabab: gemini_429_openai_429)" ko'rsatadi. OpenAI xato matni (xizmat `error.message`) javobga va logga TUSHMAYDI.

### 56.2. OpenAI chaqiruvi (`openaiChek`)
- Endpoint Chat Completions; kalit — MAVJUD `OPENAI_API_KEY` (yangi Secret talab qilinmaydi). Gemini bilan BIR XIL ko'rsatma (`CHEK_PROMPT`) va BIR XIL maydonli sxema (`CHEK_SXEMA_OPENAI`: structured outputs, `strict: true`, hamma maydon `required`, `additionalProperties: false`, ixtiyoriylari `["tur","null"]`). Rasm — `image_url` (data URL, `detail: "high"`); PDF — `type: "file"`, `file_data: "data:application/pdf;base64,…"`, `filename: "chek.pdf"`.
- **PDF'da zaxira BOR:** OpenAI Chat Completions API'si PDF'ni `file` kontent bo'lagi orqali qabul qiladi (rasm qabul qiladigan modellarda; sahifalar matni va rasmi modelga beriladi), shuning uchun PDF'da ham Gemini muvaffaqiyatsiz bo'lsa OpenAI'ga o'tiladi. **Bu OpenAI hujjatidan ONLAYN TEKSHIRILMADI** (shu sessiyada `platform.openai.com` ochilmadi); mening bilimimga tayanadi. OpenAI PDF'ni rad etsa (HTTP 400) zaxira shunchaki muvaffaqiyatsiz bo'ladi va 56.1 dagi birlashgan xato chiqadi (`gemini_503_openai_400`) — taxminiy muvaffaqiyat yo'q.
- **Model:** `OPENAI_RASM_MODEL` Secret (ixtiyoriy). Bo'lmasa: `AI_PROVAYDER=openai` va `AI_MODEL` `gpt-4o…`/`gpt-4.1…` oilasidan bo'lsa (rasm, PDF va `json_schema` qo'llaydigan, fikrlamaydigan modellar; audio/realtime/transcribe/tts/search variantlari chiqarilgan) shu; aks holda sukut `gpt-4.1-mini` (`OPENAI_RASM_SUKUT`). **Sababi:** `AI_MODEL` qiymatini bilmayman va u matn-faqat yoki fikrlovchi (sekin, token budjetini yeydigan) model bo'lishi mumkin; `gpt-4.1-mini` — arzon, tez, rasm/PDF va structured outputs qo'llaydi. **Model nomining hozir mavjudligi va aniq imkoniyatlari tekshirilmadi**; muammo bo'lsa `OPENAI_RASM_MODEL` bilan almashtiring. `gpt-5…`/`o…` nomlarida `temperature` yuborilmaydi.
- Kutish 30 s (`OPENAI_CHEK_TAYM_AUT_MS`). Eng yomon holat: Gemini 2 × 20 s + 1,8 s, OpenAI 30 s, yozuv tizimi ≤ ~45 s ≈ 117 s < ilova 135 s < Edge Function 150 s.
- OpenAI javobi: `message.content` — JSON matni → xuddi shu `chekTekshir`. JSON emas → `openai_json` xatosi (zaxira muvaffaqiyatsiz). Bo'sh javob yoki `refusal` → `RASM_OQILMADI`; `chek_emas: true` → `CHEK_EMAS`.

### 56.3. Natija va ilova belgisi
- Javobga `manba` ("gemini" | "openai") va `model` (model nomi) qo'shildi. **Nom to'qnashuvi:** avval `rasm` javobida `manba` yozuv tizimini ("model" | "openai" | null) bildirardi; u `yozuv_manba` ga ko'chirildi (55.2), ilova uni ishlatmagan.
- Karta tepasidagi mavjud kichik yumaloq belgi (`#gap-manba`, 32.2; yangi vizual element YO'Q) bosilsa karta ichida izoh qutisi: **"Chek Gemini orqali o'qildi"** (yashil, `.gp-manba-gemini` = `model` bilan bir xil tokenlar) yoki **"Chek OpenAI orqali o'qildi (zaxira)"** (sariq, mavjud `.gp-manba-openai`). Chek kartasida avvalgi "Gapni sizning modelingiz o'qidi." va "Chek rasmidagi matnni Gemini o'qigan." qatorlari olib tashlandi (chek uchun belgi faqat o'qigan provayderni aytadi). Manba noma'lum bo'lsa belgi yo'q. Model nomi ilovada ko'rsatilmaydi (faqat javobda).

### 56.4. Himoya
- Zaxira so'rovi ham MAVJUD kunlik/daqiqalik AI limitiga kiradi: bitta foydalanuvchi so'rovi — bitta hisob (`ai_limit_oshir` so'rov boshida BIR marta chaqiriladi), qaysi provayder bajarganidan qat'i nazar. Alohida hisob ochilmagan. Ruxsat tekshiruvi (faqat ruxsat etilgan Google hisob) o'zgarmagan: ruxsatsiz so'rovda Gemini ham, OpenAI ham chaqirilmaydi.
- **Zaxirani o'chirish:** Secrets'da `RASM_ZAXIRA` = `yoq` (katta-kichik harf va chetdagi bo'shliqqa befarq) bo'lsa OpenAI'ga o'tilmaydi. Boshqa yoki yo'q qiymat = yoqilgan (agar `OPENAI_API_KEY` bo'lsa; bo'lmasa o'tilmaydi va Gemini xatosi chiqadi).

### 56.5. Log
Faqat holat kodlari va zanjir, bitta qator: `rasm: gemini_429 -> gemini_429 -> openai_ok http=200 mime=image/jpeg rasm=212KB 1600x1200` (har Gemini urinishi alohida kod; oxirida `openai_ok`/`gemini_ok` yoki OpenAI xato kodi). Kalit, matn, summa, do'kon, endpoint YOZILMASIN (sinovda tekshiriladi). Xatosiz (zaxirasiz, qayta urinishsiz) so'rovda log yo'q.

### 56.6. Sinov
`node --test supabase/functions/yordamchi/test.mjs` (soxta Gemini va soxta OpenAI; mock OpenAI'ning chek chaqiruvini `response_format.json_schema` bo'yicha ajratadi): 429 → OpenAI (`manba: "openai"`, model nomi, ko'rsatma/sxema bir xil, limit bitta); 503 + qayta urinish → OpenAI; tarmoq/500/502/504 → OpenAI; 400, 401/403, 404, `chek_emas`, `RASM_OQILMADI`, ruxsatsiz → O'TILMAYDI; ikkalasi xato → birlashgan sabab, avvalgi kod; OpenAI buzuq JSON/tana → `openai_json`; bo'sh/rad → `RASM_OQILMADI`; `RASM_ZAXIRA=yoq`, kalit yo'q; PDF (file_data, OpenAI 400); log zanjiri va maxfiylik; model tanlash; vaqt byudjeti. Ilova (`tests.html`): belgi matni va rangi ikkala manba uchun; brauzer sinovi (360 px yorug'/qorong'i). Hamma ma'lumot uydirma.

### 56.7. Foydalanuvchi qiladigan ishlar
1. Funksiyani QAYTA JOYLASH (55.5 dagi qadamlar). Yangi Secret shart emas (`OPENAI_API_KEY` mavjud).
2. Ixtiyoriy: `OPENAI_RASM_MODEL` (agar `AI_MODEL` mos kelmasa yoki boshqa model xohlasangiz), `RASM_ZAXIRA=yoq` (zaxirani o'chirish).

### 56.8. Sandbox'da nima sinalmadi
Haqiqiy Gemini va OpenAI (kalitsiz va tarmoqsiz), haqiqiy 429, OpenAI modelining PDF/`json_schema` qo'llashi, haqiqiy telefon.

### 56.9. Zaxirani Gemini limitini kutmasdan sinash
**Diqqat:** `GEMINI_API_KEY` ni noto'g'ri qiymatga almashtirish zaxirani ISHGA TUSHIRMAYDI: Google noto'g'ri kalitga odatda 400 qaytaradi, 400 da (kalit xatosi) zaxiraga o'tilmaydi (56.1). Shuning uchun vaqtincha sinov Secret'i: `RASM_SINOV_GEMINI` = `429` (yoki 500/502/503/504). Qiymat bunday bo'lsa funksiya Gemini'ga UMUMAN so'rov yubormaydi, shu holatni Gemini xatosi deb oladi va zaxira (OpenAI) ishga tushadi; boshqa qiymat e'tiborsiz. Telefonda: Secret'ni qo'ying (funksiyani qayta joylash shart emas) → chek (rasm yoki PDF) yuboring → karta belgisi bosilsa "Chek OpenAI orqali o'qildi (zaxira)" → **Secret'ni o'chiring**. Bu sinov Secret'i so'rovdagi ro'yxatdan tashqari kichik qo'shimcha (faqat Secret qo'yilganda ishlaydi); kerak bo'lmasa olib tashlash mumkin.

## 57. Bo'lib to'lash: kim darhol qaytardi (0.59.0)

Bo'lib to'lashda (54-band) ba'zi do'stlar o'z ulushini darhol (naqd yoki kartaga) qaytaradi. Endi formada har boshqa odam uchun holat tanlanadi va saqlashda shu odamning qarziga darhol BITTA to'lov qo'shiladi: qarz yopiq bo'lib yoziladi, keyin har qarzga alohida kirib to'lov qo'shish shart emas. **Server va sxema o'zgarmaydi (SQL kerak emas, qayta joylash ham kerak emas):** to'lov — mavjud `qarz.tolovlar` qatori (18.3/51), sinxron va zaxira avvalgidek. Yangi ekran yo'q.

> **0.59.1 dan:** uch holatli aylanma (naqd berdi / kartaga o'tkazdi), "Naqd hisob yo'q" izohi va hisobni hisob TURIGA qarab tanlash qoidasi (57.1 dagi aylanma, 57.2) **BEKOR QILINDI**: holat endi ikki xil (qarz / berdi), pul tushgan hisobni foydalanuvchi o'zi tanlaydi — **57.8**. Sabab: foydalanuvchining "Naqd pul" hisobining turi 'naqd' emas edi, shuning uchun "Naqd berdi" chiqmadi. 57.3 dagi xulosa shakli ham 57.8.4 bilan almashdi. 57.4 (saqlash), 57.5 (ko'rinish) va §50 qoidasi o'zgarmagan (faqat to'lov hisobi = tanlangan hisob).

### 57.1. Forma (54.1 jadvali ichida) — *aylanma va legend 57.8 bilan almashgan*
- **Holat tugmasi:** har boshqa odam qatorida summadan o'ngda, ko'rinadigan katak 40 × 40 px (yumaloq-kvadrat, radius 12 px), bosish maydoni 44 × 44 px; faqat ikon (hisob rangi belgisi yo'q). `aria-label`: "Holat: qarz" / "Holat: naqd berdi" / "Holat: kartaga o'tkazdi".
- **Aylanma** (`Calc.bolishKeyingiHolat`): QARZ (boshlang'ich; Tabler `clock`, sariq: `--bg-warning`/`--text-warning`) → NAQD BERDI (`cash`, yashil: `--bg-success`/`--text-success`) → KARTAGA O'TKAZDI (`credit-card`, yashil) → QARZ. Naqd hisob yo'q bo'lsa NAQD o'tkazib yuboriladi: QARZ → KARTAGA → QARZ. Tokenlar `style.css` da yorug' va qorong'i rejim uchun yangi (`--bg-warning` va boshqalar loyihada avval yo'q edi; qiymatlar §50 oynasidagi sariq/yashil tuslar bilan bir xil).
- **Izoh qatori (legend)** ro'yxat ostida, 12 px kulrang: ikon + "naqd berdi", "kartaga", "qarz". Naqd hisob yo'q bo'lsa ostida "Naqd hisob yo'q".
- **Holat faqat xotirada** (`wiz.bolish.holatlar`, odam qatori tartib raqami bo'yicha): forma yopilsa yoki saqlansa unutiladi. Teng/qo'lda rejim va ism chiplari holatga tegmaydi; "−" bilan qator o'chsa uning holati ham ketadi, "+" bilan qo'shilgan qator QARZ bilan boshlanadi.
- 360 px: ism maydoni torayadi (`min-width: 0`, ellipsis), tugma 44 px saqlanadi. Yangi ikon: `clock` (`js/ikonlar.js`; `cash`, `credit-card` avvaldan bor).

### 57.2. Pul qaysi hisobga tushadi — *BEKOR QILINDI (0.59.1), 57.8 ga qarang*
- **Kartaga o'tkazdi** → xarajat to'langan hisob (shu formadagi hisob).
- **Naqd berdi** → foydalanuvchining NAQD turidagi hisobi (`tur = 'naqd'`), arxivlanmagan, o'chirilmagan. **Bir nechta bo'lsa qoida:** eng ko'p ishlatilgani — o'chirilmagan yozuvlar (`hisob_id`, o'tkazmada `qabul_hisob_id` ham), o'chirilmagan qarzlar va ularning o'chirilmagan to'lovlari (`hisob_id`) soni; teng bo'lsa eng eskisi (`yaratilgan` kichigi), keyin id. Yo'q bo'lsa — 57.1 dagi "Naqd hisob yo'q".
- Xarajat hisobining o'zi naqd bo'lsa ham qoida o'zgarmaydi: ikkala holat bitta hisobga tushishi mumkin (xulosada bitta guruh).

### 57.3. Xulosa matni — *guruhlash va "ga" qo'shimchasi 57.8.4 bilan almashgan*
"Saqlansa: xarajat 57 835, 5 ta qarz. Darhol yopiladi: 3 ta (Naqd pulga +173 499). Ochiq qoladi: 2 ta (115 666)." Darhol yopiladiganlar hisob bo'yicha guruhlanadi (avval naqd holatidagilar, keyin kartaga: "Naqd pulga +57 833, Karta Aga +115 666"); nol bo'lgan qism ("Darhol yopiladi" yoki "Ochiq qoladi") yozilmaydi. Hisob nomiga "ga" qo'shimchasi qo'shiladi (imlo moslashtirilmaydi). **Avvalgi "Hisobdan jami X chiqadi." qismi shu shaklga almashdi**; komissiya bilan jami komissiya qismida ("Hisobdan jami chiqadi: …", 53-band) ko'rinadi.

### 57.4. Saqlash (54.2 yo'li kengaytirildi, takrorlanmadi)
- `Calc.bolishQarzlari` (sof): har boshqa odam uchun avvalgidek "berdim" qarz (`Calc.qarzniTekshir`, 18.3). Holat NAQD yoki KARTA bo'lsa shu qarzga BITTA to'lov: summa = odam ulushi (to'liq), sana va vaqt = xarajatniki, hisob = 57.2. To'lov MAVJUD `Calc.tolovniTekshir` bilan tekshiriladi (to'lov qolgan qarzdan oshmaydi; vaqt hozirdan keyin emas va qarz vaqtidan oldin emas). `yopilgan` — `Calc.qarzniYangilash` (51.4). Xato bo'lsa hech narsa yozilmaydi, xato o'sha odam qatorida.
- **To'lov vaqti = qarz vaqti:** mavjud tekshiruv faqat "oldin" ni rad etadi (`sanaVaqtKaliti(to'lov) < sanaVaqtKaliti(qarz)`), TENG vaqt qabul qilinadi — tekshiruv o'zgartirilmadi (sinovda tasdiqlangan).
- Xarajat, (komissiya, kategoriya), qarzlar va ularning to'lovlari `Data.otkazmaniSaqlash(yozuv, kom, qarzlar)` bilan BITTA IndexedDB tranzaksiyasida (to'lovlar qarz qatorining ichida, `qarzniYoz` → `tolovlarniBirlashtir`); biri yozilmasa hech biri yozilmaydi. `js/data.js` o'zgarmagan.
- **§50:** avvalgidek BITTA tekshiruv, xarajat hisobiga, faqat hisobdan CHIQADIGAN jami (xarajat + qarzlar + komissiya) bo'yicha. Kiruvchi to'lovlar (naqd yoki kartaga qaytish) tekshirilmaydi va chiqimni kamaytirib hisoblanmaydi: avval to'lov to'liq chiqadi, keyin qaytadi. Masalan kartada 300 000 bo'lsa 347 000 lik bo'lib to'lash "Taqiqlash" da bloklanadi, 2 kishi kartaga qaytargan bo'lsa ham. Tekshiruv shunday sodda qoldirildi.
- **Xabar** (`Calc.bolishXabari`): "1 xarajat, 5 ta qarz (3 tasi yopildi) yozildi" (komissiya bo'lsa oxirida "(komissiya …)"); hech biri yopilmasa avvalgi "1 xarajat va 5 ta qarz yozildi".

### 57.5. Ko'rinish (mavjud mantiq)
Yopilgan qarzlar "Yopilgan qarzlar"da, to'lovlari qarz tafsilotidagi to'lovlar ro'yxatida (51.2), ochiqlari Qarzlar ekranining odam qatorlarida. Hisob qoldiqlari yozuvlardan: karta −347 000 (+ kartaga qaytganlar), naqd + naqd qaytganlar. Qaytgan pul daromad emas: hisobot, byudjet va diagrammaga kirmaydi (qarz amali).

### 57.6. Sinov
- `tests.html?faqat=bo'lib to'lash` (14 ta; 7 tasi yangi, `?faqat=bo'lib to'lash holati`): aylanma (naqd hisob bor/yo'q), naqd hisob tanlash qoidasi, xulosa matni aralashmalarda (faqat qarz, faqat yopiq, naqd + karta, bir hisob), xabar; `bolishQarzlari` (to'lov to'liq, vaqt = qarz vaqti qabul, oldin — rad, naqd yo'q xatosi, kelajak vaqti); saqlash — 6 kishi 347 000, 3 naqd + 2 qarz: 1 xarajat 57 835, 5 qarz, 3 to'lov naqdga, 3 yopiq, 2 ochiq, karta −347 000, naqd +173 499, hisobotda faqat 57 835; majburiy xatoda hech narsa (to'lov ham) yozilmaydi; kartaga qaytgan + komissiya (karta −347 000 − 3 470 + 115 666); §50 chiqim jami bo'yicha; ilova kodi. To'liq `tests.html` o'tgan (773 / 773).
- `tools/bolish-holat-brauzer-sinovi.js`: haqiqiy ilova, uydirma ism, 360 px yorug'/qorong'i (70 tekshiruv): tugma o'lchami va joyi, aria-label, ranglar, aylanma, legend, xulosa yangilanishi, qator o'chishi/qo'shilishi, qo'lda rejim, uzun ism ellipsis, saqlash va baza, qoldiqlar, Qarzlar ekrani, kartaga holati, "Naqd hisob yo'q". Mavjud `tools/bolish-brauzer-sinovi.js` (xulosa matnlari yangi shaklga yangilandi, 88) va `tools/manfiy-brauzer-sinovi.js` (130) o'tdi.
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase sinxroni (to'lovlar avvaldan sinxron qilinadi, kod o'zgarmagan).

### 57.7. Qabul qilingan taxminlar
- Legend naqd hisob yo'q bo'lganda ham uchala belgini ko'rsatadi, ostida "Naqd hisob yo'q".
- Hisob nomiga "ga" qo'shimchasi to'g'ridan-to'g'ri qo'shiladi ("Karta Aga").
- To'lovning hisobi saqlash paytida aniqlanadi (forma ochiq turganida naqd hisob o'zgarsa, saqlash paytidagisi olinadi).

### 57.8. Qaytgan pul hisobini tanlash (0.59.1)
Server va sxema o'zgarmaydi (SQL va qayta joylash kerak emas). 57.4 dagi saqlash yo'li o'zgarmadi, faqat to'lov hisobi = shu odam uchun tanlangan "tushdi" hisobi.

#### 57.8.1. Holat tugmasi (ikki holat)
- QARZ (boshlang'ich; Tabler `clock`, sariq `--bg-warning`/`--text-warning`) ↔ BERDI (`circle-check`, yashil `--bg-success`/`--text-success`). `Calc.bolishKeyingiHolat`: `'berdi'` → `'qarz'`, boshqa har qanday qiymat → `'berdi'`. O'lcham avvalgidek: katak 40 × 40 px, bosish maydoni 44 × 44 px; `aria-label` "Holat: qarz" / "Holat: berdi".
- Olib tashlandi: `cash`/`credit-card` holatlari, "Naqd hisob yo'q" izohi, `Calc.bolishTolovHisobi`.
- **Legend:** "berdi" va "qarz" ikonlari, ostida "Hisob nomini bosib o'zgartirasiz" (12 px, kulrang).

#### 57.8.2. "tushdi" qatori va oyna
- BERDI qatori ostida tugma (balandligi ≥ 44 px): kulrang "tushdi:", accent rangli (`--asosiy`) qalin hisob nomi (uzun bo'lsa ellipsis) va `chevron-down`. `aria-label`: "<n>-odam puli tushgan hisob: <nom>. O'zgartirish".
- Bosilsa pastdan chiqadigan oyna (§44 uslubi, `pastkiOyna`: tutqich chizig'i, "← Orqaga", yopish belgisi; tashqariga bosish, Esc yoki "Orqaga" — tanlov o'zgarmaydi): sarlavha **"Pul qaysi hisobga tushdi?"**; arxivlanmagan hamma hisoblar (`faolHisoblar`: 36 px rangli ikon katagi, nom; `role="radio"`), tanlangani accent fonli qator va `check`. Pastda belgilash qatori **"Hammasi shu hisobga (berganlar uchun)"** (`role="checkbox"`, boshlang'ich belgilanmagan; holati forma ochiq turganda eslab turiladi).
- Hisob bosilsa (`Calc.bolishTushdiTanla`): shu odamning hisobi o'zgaradi, belgilash yoqiq bo'lsa hamma BERDI holatidagi odamlarniki (QARZ holatidagilarga tegilmaydi); oyna yopiladi.

#### 57.8.3. Boshlang'ich hisob (`Calc.bolishTushdiBoshlangich`; odam BERDI ga o'tkazilganda)
(a) shu forma ochiq paytida oynada oxirgi tanlangan hisob; bo'lmasa (b) shu qurilmada oxirgi bo'lib to'lashda tanlangan hisob — `localStorage`, kalit `moliya-bolish-tushdi-oxirgi`, qiymat faqat hisob id (serverga, sinxronga, Excel'ga va zaxiraga TUSHMAYDI); bo'lmasa (c) 'naqd' turidagi eng ko'p ishlatilgan hisob (`Calc.bolishNaqdHisobi`, 57.2 dagi hisoblash qoidasi); bo'lmasa (d) xarajat to'langan hisob. (a) va (b) hisobi o'chirilgan, arxivlangan yoki bazada yo'q bo'lsa e'tiborsiz (`Calc.bolishHisobYaroqli`).
- **Saqlangach (b) yangilanadi:** formada oynadan oxirgi tanlangan hisob; oynaga kirilmagan bo'lsa oxirgi BERDI odamning hisobi. Hech kim BERDI bo'lmasa kalit o'zgarmaydi.
- Xarajat hisobi keyin o'zgarsa "tushdi" tanlovlari o'zgarmaydi (hatto (d) bilan boshlangan bo'lsa ham; sodda qoida).
- Holat va hisob faqat xotirada (`wiz.bolish.holatlar`, `wiz.bolish.tushdi`); "−" bilan qator o'chsa ikkalasi ham ketadi, "+" bilan qo'shilgan qator QARZ bilan boshlanadi. Teng/qo'lda rejim ularga tegmaydi.

#### 57.8.4. Xulosa matni (`Calc.bolishXulosa`)
"Saqlansa: xarajat 57 835, 5 ta qarz. Darhol yopiladi: 3 ta (Naqd pul hisobiga +115 666, Karta B hisobiga +57 833). Ochiq qoladi: 2 ta (115 666)." Guruh — har hisob uchun bitta, summa bo'yicha kattadan kichikka (teng bo'lsa birinchi uchragani oldin), vergul bilan. Hisob nomiga qo'shimcha YOPISHTIRILMAYDI: doim "<nom> hisobiga" (0.59.0 dagi "Karta Aga" xatosi tuzatildi). Nol qismlar yozilmaydi. Toast avvalgidek ("1 xarajat, 5 ta qarz (3 tasi yopildi) yozildi").

#### 57.8.5. Saqlash
`Calc.bolishQarzlari`: BERDI odam qarziga BITTA to'lov, hisob = `tushdi[i]` (yo'q bo'lsa xato "<ism>: Pul tushgan hisobni tanlang", hech narsa yozilmaydi); qolgani 57.4 bilan bir xil (mavjud `tolovniTekshir`, to'lov vaqti = qarz vaqti qabul qilinadi, bitta tranzaksiya, §50 faqat chiqim jami bo'yicha).

#### 57.8.6. Sinov
- `tests.html?faqat=bo'lib to'lash` (15 ta): 0.59.0 dagi §57 testlari yangi qoidaga moslab ALMASHTIRILDI (sabab: uch holat va hisob turi qoidasi bekor qilindi): ikki holatli aylanma; boshlang'ich zanjir (a)–(d), arxivlangan/o'chirilgan/yo'q id e'tiborsiz; "Hammasi shu hisobga"; xulosa guruhlash, tartib, "<nom> hisobiga" (qo'shimcha yopishmaydi); `bolishQarzlari` (tanlangan hisob, tushdi yo'q xatosi, vaqt); saqlash — 6 kishi 347 000, aralash: 2 ta "Naqd hamyon" (turi 'karta') ga, 1 ta Karta B ga, 2 qarz — qoldiqlar aniq (Karta A −347 000, Naqd hamyon +115 666, Karta B +57 833), majburiy xatoda hech narsa yozilmaydi; xarajat hisobiga qaytgan + komissiya, §50; ilova kodi (localStorage kaliti, baza/sinxron unga tegmaydi). §54 testlari o'zgarmay o'tdi. To'liq `tests.html` o'tgan (774 / 774).
- `tools/bolish-holat-brauzer-sinovi.js` qayta yozildi: 360 px yorug'/qorong'i (80 tekshiruv): tugma, ranglar, legend, "tushdi" qatori, oyna (ochilish, ro'yxat, arxivlangan yo'q, Esc/tashqariga/"Orqaga", tanlash, "Hammasi shu hisobga"), (a)/(b)/(c)/(d), qator o'chishi, qo'lda rejim, saqlash, qoldiqlar, localStorage, naqd turi bo'lmagan holat, arxivlangan eslab. `tools/bolish-brauzer-sinovi.js` (88) va `tools/manfiy-brauzer-sinovi.js` (130) o'tdi.
- **Tekshirilmagan:** haqiqiy telefon.

#### 57.8.7. Qabul qilingan taxminlar
- (a) faqat oynada QO'LDA tanlangan hisob (avtomatik qo'yilgan boshlang'ich hisob (a) hisoblanmaydi).
- Saqlashda eslab qolinadigan hisob: formada oynadan oxirgi tanlangani, aks holda oxirgi BERDI odamniki.
- "Hammasi shu hisobga" belgisi forma ochiq turganda eslab turiladi, saqlanmaydi.
- "tushdi" nomining rangi — ilova accent rangi (`--asosiy`).

## 58. Qarzlar: muddatgacha jami kartasi (0.60.0)

Qarzlar sahifasining eng tepasida (sarlavhadan keyin, "Berilgan/Olingan" kartalari va ro'yxatdan oldin) binafsha karta: tanlangan sanagacha qancha qarzni qaytarishim kerakligi. Server, sxema va boshqa sahifalar o'zgarmaydi (SQL va qayta joylash kerak emas). Tab (Berilgan/Olingan), chiplar va filtr kartaga ta'sir qilmaydi.

### 58.1. Qaysi qarzlar (sof funksiya `Calc.muddatgachaJami`)
- Faqat men OLGAN qarzlar (`yonalish = 'oldim'`), o'chirilmagan va hali to'liq qaytarilmagan (45-banddagi "ochiq" qarz).
- **Qisman qaytarish:** qarzning to'liq summasi emas, QOLGAN summasi olinadi (summa − o'chirilmagan to'lovlar; 42-banddagi komissiyali qarzda — qaytariladigan jami asosida).
- Olingan ochiq qarz bo'lmasa karta umuman chiqmaydi (berilgan qarzlar bo'lsa ham).

### 58.2. Tugmalar va yig'ma hisob
- Shu qarzlardagi HAR XIL qaytarish muddatlaridan bittadan tugma; eng erta sanadan boshlab tartiblanadi (muddati o'tganlar boshida), oxirida "Hammasi".
- **Yig'ma:** sana tugmasi muddati shu kungacha (shu kun ham kiradi) bo'lgan HAMMA qarzlarning qolgan summasini qo'shadi; muddati o'tib ketganlar ham kiradi. Masalan "5-dek" = muddati ≤ 5-dekabr bo'lgan hamma qarzlar.
- **Muddatsiz qarzlar** faqat "Hammasi" ichida ("Hammasi" = barcha ochiq olingan qarzlar).
- Tanlov (`Calc.muddatgachaTanlov`): sahifa ochilganda (boshqa bo'limdan Qarzlarga o'tilganda) eng yaqin muddat = birinchi tugma tanlanadi; muddatli qarz yo'q bo'lsa "Hammasi". Qarz qo'shilsa/qaytarilsa/o'chirilsa yoki sinxron yangilasa, tanlangan sana hali bor bo'lsa saqlanadi, yo'qolsa birinchi tugmaga qaytadi. Tanlov faqat xotirada (localStorage'ga yozilmaydi).

### 58.3. Ko'rinish
- Karta: fon `#534AB7`, matn oq, burchaklar 16 px; yorug' va qorong'i rejimda bir xil (oq matn kontrasti ≈ 6.9:1).
- Tepada gorizontal suriladigan dumaloq tugmachalar ("5-dek"; boshqa yilda "15-yan 2027"): tanlangani oq fonda binafsha matn, qolganlari yarim shaffof oq fonda (`rgba(255,255,255,.2)`) oq matn. Ko'rinishi 32 px, bosish maydoni ≥ 44 px; `aria-label` to'liq sana ("5-dekabrgacha"), `aria-pressed`. Tugma bosilganda faqat karta ichi yangilanadi (surilgan joy saqlanadi).
- Pastida: "5-dekabrgacha · 6 ta qarz" ("Hammasi" tanlansa "Hammasi · 6 ta qarz"; boshqa yilda "15-yanvar 2027-yilgacha") va katta raqam (28 px, qalin) ilovadagi `Calc.sumFormat` bilan ("2 400 000 so'm"); sig'masa 21.1 qoidasi bilan kichrayadi.

### 58.4. Yangilanish
Qarz qo'shilsa, to'lov qo'shilsa/bekor qilinsa, qarz o'chirilsa yoki sinxron serverdan ma'lumot tortsa — Qarzlar sahifasi mavjud yo'l bilan qayta chiziladi, karta ham darhol yangilanadi (alohida kod kerak bo'lmadi).

### 58.5. Sinov
- `tests.html?faqat=muddatgacha` (5 ta): faqat olingan ochiq qarzlar, qolgan summa, o'chirilgan qarz/to'lov kirmaydi, yig'ma (o'tganlar ham, bir kunda ikki qarz), muddatsizlar faqat "Hammasi" da, null holati, tanlov qoidasi, matnlar (boshqa yil bilan), kod va uslub. `?faqat=qarz ekrani` (10) o'tdi.
- `tools/qarz-muddat-brauzer-sinovi.js`: haqiqiy ilova, uydirma ismlar, 360 px yorug'/qorong'i (32 tekshiruv): joyi, karta yo'q holati, boshlang'ich tanlov, yig'ma summalar, ranglar, 44 px, gorizontal surilish (sahifa surilmaydi), formadan qo'shish, qisman qaytarish, o'chirish, sinxron "tortildi" yo'li, bo'limga qaytganda eng yaqin muddat, oxirgi qarz ketganda karta yo'qolishi.
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase sinxroni (sinov ilovaning sinxron yangilash yo'lini chaqiradi, server emas).

### 58.6. Qabul qilingan taxminlar
- "Eng yaqin muddat" = tartibdagi birinchi tugma (eng erta sana, muddati o'tgan bo'lsa ham).
- Karta tepasida alohida sarlavha yo'q (topshiriqda yo'q edi).
- "Hammasi" tanlanganda pastki yozuv "Hammasi · N ta qarz".
- Raqam balansni yashirish (`••••`) sozlamasiga bog'lanmagan: Qarzlar sahifasidagi boshqa summalar kabi doim ko'rinadi.
- Qarzlar bo'limida turib pastki "Qarzlar" tugmasi qayta bosilsa tanlov saqlanadi (faqat boshqa bo'limdan kirganda tozalanadi).

## 59. Qarzlar: kishi sahifasida muddatgacha jami kartasi (0.61.0)

> **0.62.0 dan:** 59.2 dagi YIG'MA hisob va "Hammasi tugmasi yo'q" qoidasi kishi sahifasida **BEKOR QILINDI** — **59.7** ga qarang (sana tugmalari alohida, oxirida "Jami"). Sabab: foydalanuvchi har sana summasini alohida ko'rishni so'radi. Umumiy Qarzlar sahifasidagi karta (58) yig'maligicha qoldi.

Kishining ichki sahifasida (45.4: 2+ ochiq qarzi bor odam ekrani) 58-banddagi binafsha karta: shu kishiga qancha qarzni qaysi sanagacha qaytarishim kerak. Server, sxema va boshqa sahifalar o'zgarmaydi (SQL va qayta joylash kerak emas). Umumiy Qarzlar sahifasidagi karta (58) o'zgarmadi.

### 59.1. Joylashuv
- "Jami qolgan" / "Muddati o'tgan" kartasi (progress va "Jami olingan …" qatori bilan) OSTIDA, "Yangi qarz" tugmasi va qarzlar ro'yxatidan OLDIN.
- Faqat "Olingan qarzlar" kishisida chiqadi; berilgan qarzlar kishisida karta yo'q.
- Kishining jami ochiq qarzi bitta bo'lsa kishi sahifasi umuman ochilmaydi (45.3: to'g'ridan-to'g'ri qarz tafsiloti) — u yerda karta yo'q.

### 59.2. Hisob (sof funksiya `Calc.odamMuddatgachaJami(qarzlar, kalit)`, ichida 58.1 dagi `muddatgachaJami`)
- Faqat SHU kishidan (kalit = `odamKaliti`: ism katta-kichik harf, apostrof va bo'shliqqa befarq + yo'nalish) OLINGAN, o'chirilmagan, hali to'liq qaytarilmagan qarzlar.
- **Qisman qaytarish:** qolgan summa olinadi (summa − o'chirilmagan to'lovlar).
- **Tugmalar:** har xil qaytarish muddatlaridan bittadan, eng erta sanadan (muddati o'tganlar boshida). "Hammasi" tugmasi YO'Q.
- **Yig'ma:** "15-dek" = muddati 15-dekabrgacha (shu kun ham) bo'lgan hamma qarzlarning qolgan summasi; muddati o'tib ketganlar ham kiradi.
- **Muddatsiz qarzlar** tugmalarga va summaga kirmaydi. Muddatli ochiq qarz bo'lmasa karta umuman chiqmaydi.
- **Tanlov:** kishi sahifasi ochilganda (ro'yxatdagi kishi qatori bosilganda) eng yaqin muddat = birinchi tugma. Qarz qo'shilsa/qaytarilsa/o'chirilsa yoki sinxron yangilasa, tanlangan sana hali bor bo'lsa saqlanadi, yo'qolsa birinchi tugmaga qaytadi (`Calc.muddatgachaTanlov`; "hammasi" faqat "Hammasi" bor kartada qabul qilinadi). Faqat xotirada.

### 59.3. Ko'rinish
58.3 bilan bir xil (umumiy `muddatKartasiniYasash`): fon `#534AB7`, oq matn, 16 px burchak, suriladigan dumaloq tugmalar (tanlangani oq fonda binafsha matn, qolganlari yarim shaffof oq), ≥ 44 px bosish maydoni, "5-dekabrgacha · 6 ta qarz" va `Calc.sumFormat` bilan katta raqam. Yorug' va qorong'i rejimda bir xil. `aria-label`: "Shu kishidan olingan qarzlar: muddatgacha jami".

### 59.4. Yangilanish
Kishi sahifasi mavjud yo'l bilan qayta chiziladi (qarz qo'shish/"Yangi qarz", to'lov, o'chirish, sinxron "tortildi"), karta ham darhol yangilanadi. Muddatli qarz qolmasa karta yo'qoladi, sahifa qoladi (ochiq qarz qolmasa 45.4 bo'yicha ro'yxatga qaytadi).

### 59.5. Sinov
- `tests.html?faqat=muddatgacha` (7 ta; 2 tasi yangi): kishi bo'yicha ajratish (ism kaliti, yo'nalish), qolgan summa, yig'ma, muddatsiz kirmaydi, null holatlari, "hammasi" tanlovi rad etiladi, kod tekshiruvi (joyi, xotirada tanlov). 58-band testlari o'zgarmay o'tdi.
- `tools/qarz-odam-muddat-brauzer-sinovi.js`: haqiqiy ilova, uydirma ismlar, 360 px yorug'/qorong'i (30 tekshiruv): joyi, boshlang'ich tanlov, yig'ma, ranglar, "Yangi qarz", qisman qaytarish, o'chirish, sinxron, qayta ochilganda eng yaqin muddat, muddatsiz/berilgan kishida karta yo'q, umumiy karta o'zgarmagan.
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase sinxroni.

### 59.6. Qabul qilingan taxminlar
- Karta "Yangi qarz" tugmasidan oldin (ko'rsatkichlar kartasining darhol ostida) qo'yildi.
- Berilgan qarzlar kishisida karta ko'rsatilmaydi (topshiriq: "shu kishidan olingan").
- Bitta qarzli kishi uchun alohida sahifa yo'q, shuning uchun karta ham yo'q.

### 59.7. Sana tugmalari alohida va "Jami" tugmasi (0.62.0)
Server va sxema o'zgarmaydi. 59.1 (joylashuv), 59.3 (ko'rinish) va 59.4 (yangilanish) o'zgarmadi; 59.2 dagi hisob quyidagicha almashdi.
- **Sana tugmasi ALOHIDA** (`Calc.odamMuddatgachaJami`): faqat muddati AYNAN shu kun bo'lgan qarzlarning qolgan summasi va soni (yig'ma emas). Muddati o'tgan qarzlar o'z sanasidagi tugmada, boshqa tugmalarga qo'shilmaydi. Masalan 30-noyabr: 34 ta, 8 581 760; 31-dekabr: faqat 31-dekabrdagi 8 ta, 6 688 500.
- **"Jami" tugmasi** (oxirida): shu kishidan olingan hamma MUDDATLI ochiq qarzlar (tugmalardagi summalar yig'indisi). Muddatsiz qarzlar hech qayerga, "Jami" ga ham kirmaydi.
- **Qisman qaytarish:** avvalgidek qolgan summa.
- **Yozuv:** sana tanlansa "30-noyabr · 34 ta qarz" ("gacha" so'zisiz; boshqa yilda "15-yanvar 2027", `Calc.muddatKunSarlavhasi`), "Jami" tanlansa "Jami · 42 ta qarz". `aria-label`: "Shu kishidan olingan qarzlar: muddatlar bo'yicha".
- **Tanlov:** sahifa ochilganda eng yaqin muddat (birinchi tugma); yangilanishda tanlangan sana yoki "Jami" saqlanadi, sana yo'qolsa birinchi tugmaga qaytadi.
- Umumiy karta bilan bitta chizish funksiyasi (`muddatKartasiniYasash`): oxirgi tugma nomi ("Hammasi"/"Jami") va sana yozuvi parametr bilan beriladi.
- **Sinov:** `tests.html?faqat=muddatgacha` (7; kishi testlari yangi qoidaga almashtirildi), to'liq `tests.html` 781 / 781; `tools/qarz-odam-muddat-brauzer-sinovi.js` yangilandi (34 tekshiruv: alohida summa, "Jami", qo'shish/qaytarish/o'chirish/sinxron), `tools/qarz-muddat-brauzer-sinovi.js` (umumiy karta, 32) o'zgarmay o'tdi. **Tekshirilmagan:** haqiqiy telefon.
- **Qabul qilingan taxmin:** "Jami" faqat muddatli qarzlar yig'indisi (kartaning ustidagi "Jami qolgan" esa muddatsizlarni ham o'z ichiga oladi, shuning uchun ular farq qilishi mumkin).

## 60. Qarzlar: umumiy to'lov (eng eski qarzdan yopish) (0.63.0)

Kishining ichki sahifasida bitta summa bilan shu kishidan olingan bir nechta qarzni ketma-ket yopish. **Server va sxema o'zgarmaydi** (yangi jadval yoki maydon yo'q, SQL va qayta joylash kerak emas): har tegilgan qarzga oddiy qaytarishdagi `qarz.tolovlar` qatori qo'shiladi (18.3/51), sinxron va zaxira avvalgidek.

### 60.1. Joyi
- Kishi sahifasida (45.4) binafsha "muddatgacha jami" kartasi (59) ostida, "Yangi qarz" tugmasi va ro'yxatdan oldin: "Umumiy to'lash" tugmasi (≥ 44 px). Binafsha karta yo'q bo'lsa (muddatli qarz yo'q), "Jami qolgan" kartasi ostida.
- Faqat "Olingan qarzlar" kishisida (siz to'laysiz). Kishi sahifasi faqat ochiq qarzlar bilan ochiladi; ochiq qarz qolmasa sahifa ro'yxatga qaytadi, ya'ni tugma ham chiqmaydi.

### 60.2. Ekran ("Umumiy to'lash", mavjud `ochish`/"← Orqaga" mexanizmi)
- Binafsha karta (`#534AB7`, oq matn, 16 px burchak): "<ism>ga umumiy to'lov", katta summa maydoni (raqamli klaviatura, avtofokus, mingliklar ajratiladi) va "Eng birinchi olingan qarzdan boshlab yopiladi" izohi.
- Ikki kichik ko'rsatkich: "Yopiladi: N ta qarz" va "Qarz qoladi: X so'm" (to'lovdan keyin shu kishiga jami qarz).
- "Pul qaysi hisobdan chiqdi" (hisob tanlovi; boshlang'ichi — eng eski qarzning hisobi, arxivlangan bo'lsa birinchi faol hisob).
- Ro'yxat "Qarzlar (eng eskisi tepada)": har qarz — olingan sana va "Qolgan: X so'm". Summa yozilgan zahoti jonli: to'liq yopiladigani yashil fon (`--bg-success`), o'ngda "Yopildi"; qisman yopiladigani sariq fon (`--bg-warning`), o'ngda "X so'm qoldi"; tegilmaydiganlari oddiy.
- Pastda "Tasdiqlash". Yorug' va qorong'i rejim (holat ranglari 57-banddagi tokenlar; binafsha karta ikkala rejimda bir xil), 360 px.

### 60.3. Navbat va hisob (sof funksiya `Calc.umumiyTolovRejasi(qarzlar, kalit, summaMatn)`)
- Faqat shu kishidan (`odamKaliti`) OLINGAN, o'chirilmagan, to'liq qaytarilmagan qarzlar.
- **Navbat:** olingan sana va vaqt bo'yicha (eng eskisi birinchi); teng bo'lsa oldin kiritilgani (`yaratilgan`), keyin id.
- **Qisman yopish:** har qarzning QOLGAN summasi olinadi (oldingi qaytarishlar hisobga olinadi). Summa navbat bilan taqsimlanadi; pul yetmagan qarz qisman yopiladi ("X so'm qoldi"), undan keyingilarga tegilmaydi.
- **Ortiqcha summa:** summa shu kishining jami qolgan qarzidan ko'p bo'lsa "Ortiqcha X so'm — summani kamaytiring" (qizil) va Tasdiqlash o'chiq. Summa bo'sh, 0 yoki noto'g'ri bo'lsa ham Tasdiqlash o'chiq.

### 60.4. Saqlash
- Har TEGILGAN qarzga BITTA to'lov, oddiy qaytarishdagi AYNAN shu yo'l bilan: `Calc.tolovniTekshir` (summa qolgandan oshmaydi, vaqt hozirdan keyin emas va qarz vaqtidan oldin emas) → `tolovQoshilganQarz` → `Calc.qarzniYangilash` (`yopilgan`). Hammasi bir xil sana va vaqt (saqlash payti) va tanlangan hisob.
- Hammasi **bitta IndexedDB tranzaksiyasida** (`Data.qarzlarniSaqlash`: ichida mavjud `qarzniYoz` — to'lovlarni birlashtirish, `updated_at`, sinxron navbati); biri yozilmasa hech biri yozilmaydi. Sinxron: tegilgan qarzlar navbatga tushadi va serverga avvalgidek (`qarz_tolovlari`) yuboriladi.
- **§50:** BITTA tekshiruv, tanlangan hisobga, jami summa bo'yicha (oddiy qaytarishdagi `'tolov'` amali).
- Hisob qoldig'i va hisobotga ta'siri oddiy qaytarishdagidek: hisobdan chiqadi, daromad/xarajat emas (qarz amali).
- Xabar: "N ta qarzga to'lov yozildi (M tasi yopildi)". Keyin kishi sahifasiga qaytiladi: "Jami qolgan", "Muddati o'tgan", binafsha karta va ro'yxat yangi ma'lumot bilan qayta chiziladi; hamma qarz yopilsa ro'yxatga qaytadi (45.4).
- **"Umumiy to'lov" izohi saqlanmaydi:** to'lov qatorida (`qarz.tolovlar`, serverda `qarz_tolovlari`) izoh maydoni yo'q, topshiriq esa yangi maydon qo'shishni taqiqlaydi. Shuning uchun to'lovlar oddiy to'lov kabi ko'rinadi.

### 60.5. Sinov
- `tests.html?faqat=umumiy to'lov` (6; to'liq `tests.html` 787 / 787, `manfiy: ilova kodi` va 59-band kod testi yangi chaqiruv/qatorlarga moslandi): navbat (sana, vaqt, bir kunda oldin kiritilgani), faqat shu kishining olingan ochiq qarzlari, qolgan summa, to'liq/qisman/tegilmaydi, ko'rsatkichlar, ortiqcha, 0/bo'sh/manfiy, saqlash (har qarzga bitta to'lov, yangi maydon yo'q, yopilgan, hisob qoldig'i), xatoda hech narsa yozilmaydi, kod va uslub. To'liq `tests.html` o'tdi.
- `tools/umumiy-tolov-brauzer-sinovi.js`: haqiqiy ilova, uydirma ismlar, 360 px yorug'/qorong'i (40 tekshiruv): tugma joyi, berilgan kishida yo'qligi, binafsha karta, jonli ro'yxat va ranglar, ortiqcha, 0, saqlash va baza, hisob qoldig'i, sinxron navbati, sahifaning darhol yangilanishi, hammasi yopilganda ro'yxatga qaytish, §50 oynasi (yetmasa saqlanmaydi).
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase serveriga yuborish (navbatga tushishi tekshirildi).

### 60.6. Qabul qilingan taxminlar
- Tugma faqat olingan qarzlar kishisida (berilgan qarzlar uchun "umumiy qaytarildi" yo'q).
- "Oyna" alohida ekran sifatida ochiladi (oddiy to'lov shakli kabi), pastdan chiquvchi oyna emas.
- Hisob tanlovi qo'shildi: to'lovga hisob kerak (oddiy qaytarishdagidek).
- To'lov sanasi va vaqti — saqlash payti (alohida tanlov yo'q).

## 61. Qarzlar arxivi: yangi ko'rinish (0.64.0)

Qarzlar sahifasidagi arxiv belgisi ochadigan "Yopilgan qarzlar" ekrani yangi dizaynga o'tkazildi. **Server va sxema o'zgarmaydi** (yangi maydon yo'q): hamma narsa mavjud `qarz.summa`, `sana`, `muddat`, `yonalish`, `shaxs` va `qarz.tolovlar` dan hisoblanadi. Boshqa sahifalar o'zgarmadi.

### 61.1. Ekran
- Sarlavha "Yopilgan qarzlar", chapda dumaloq orqaga tugmasi (`chevron-left`, 44 px, `aria-label` "Orqaga").
- Yashil karta (`#0f8b6d` — "Qarz qo'shish" tugmasining yorug' rejimdagi yashili; ikkala rejimda bir xil, matn oq): "‹ Noyabr 2026 ›" oy tanlagich (bugungi oydan keyingiga o'tib bo'lmaydi: "›" o'chiq), "Qaytarildi X so'm", "N ta qarz yopildi", "M tasi muddatida".
- Karta ostida filtr tugmachalari: Hammasi / Olingan / Berilgan (mavjud `qarz-chip` uslubi; tanlangani yashil fonda).
- Ro'yxat qarz yopilgan kuni bo'yicha guruhlanadi, yangisi tepada. Guruh sarlavhasi "29-noyabr, yakshanba" (boshqa yilda yil bilan), o'ngida o'sha kungi jami summa (yashil).
- Bitta umumiy to'lov (60-band) bilan yopilgan 2+ qarz ichki guruh: och yashil sarlavha "Umumiy to'lov · <kishi> · N ta". 2 tadan ko'p bo'lsa, birinchi 2 tasi ko'rinadi, qolganlari "+ yana N ta qarz" tugmasi ostida yig'ilgan (bosilsa ochiladi).
- Qator: dumaloq harfli avatar (`Calc.odamRangi` — Qarzlar sahifasidagi rang), ism, "Olingan · 2-okt" yoki "Berilgan · 1-noy" (qarz olingan/berilgan sana; 0.65.0 dan matn bir xil, avval "Olingan: " edi), summa (berilgan qarz — yashil, "+" bilan). O'ngda belgi: "muddatida" (yashil), "N kun kechikdi" (qizil), "muddatsiz" (kulrang). Qator bosilsa ostida tarix va "Qayta ochish" ochiladi (62-band; 0.64.0 da qarz tafsiloti ochilardi).
- Bo'sh holat: "Bu oyda yopilgan qarz yo'q." yoki "Bu filtr bo'yicha yopilgan qarz yo'q."
- Tanlangan oy va filtr faqat xotirada: qarz tafsilotidan qaytganda saqlanadi, Qarzlar sahifasidan qayta ochilganda joriy oy va "Hammasi".

### 61.2. Hisob (sof funksiyalar, `calc.js`)
- **Yopilgan sana** (`Calc.qarzniYopganTolov`, `qarzYopilganSana`): o'chirilmagan to'lovlar sana+vaqt (teng bo'lsa id) tartibida yig'ilib, qarz summasiga yetgan to'lovning sanasi. Yopilganlik avvalgidek `Calc.qarzYopilganmi` (to'lovlardan, 51.4).
- **Muddat belgisi** (`Calc.arxivMuddatHolati`): muddat yo'q — muddatsiz; yopilgan sana ≤ muddat — muddatida (muddat kuni ham); aks holda farq kunlarda — "N kun kechikdi".
- **Oy kartasi** (`Calc.yopilganArxiv(qarzlar, oy, filtr).jami`): shu oyda yopilgan, **tanlangan filtrga mos** qarzlar (0.65.0 dan; 0.64.0 da filtrga bog'liq emas edi): summa — qarzlarning to'liq summasi ("Hammasi"da olingan va berilgan birga), soni, muddatida soni.
- **Umumiy to'lov guruhi:** 60.4 ga ko'ra "umumiy to'lov" belgisi saqlanmaydi, shuning uchun aniqlash belgilari: olingan qarz, bir kishi (`odamKaliti`), yopgan to'lovlari bir xil sana, vaqt (daqiqa) va hisobda, kamida 2 ta.
- **Tartib:** kun ichida yopilgan vaqt bo'yicha yangisi tepada, teng bo'lsa qarz sanasi yangisi; guruh birinchi a'zosi turgan joyda chiqadi.

### 61.3. Sinov
- `tests.html?faqat=qarzlar arxivi` (7): yopgan to'lov (o'chirilgan to'lov hisobga olinmaydi, sana tartibi), muddat belgisi, oy tanlagich kelajakka o'tmaydi, oy/kun nomlari, oy jamlari va filtr, kun guruhlari va summasi, umumiy to'lov guruhi (boshqa kishi/boshqa hisob/bitta qarz — guruh emas), kiritilgan massiv o'zgarmaydi, ui.js va uslub. To'liq `tests.html` 794 / 794 (eski kod testlaridagi versiya `0\.63\.0` → `0\.64\.0`).
- `tools/qarz-arxiv-brauzer-sinovi.js`: haqiqiy ilova, uydirma ismlar, 360 px yorug'/qorong'i (40 tekshiruv): sarlavha, karta raqamlari va ranglari, "›" o'chiq, filtrlar, guruh va "+ yana", qatorlar matni va belgilari, tugmalar ≥ 44 px, gorizontal surilish yo'q, qarzga kirib qaytganda oy saqlanishi, qayta ochilganda joriy oy.
- `tools/tolov-brauzer-sinovi.js` yangi ekranga moslandi (qarz yopilgan oyga orqaga o'tadi), 74 tekshiruv o'tdi; `tools/umumiy-tolov-brauzer-sinovi.js` o'zgarmay o'tdi.
- **Tekshirilmagan:** haqiqiy telefon.

### 61.4. Qabul qilingan taxminlar
- Ichki guruh sarlavhasidagi nom ("Tez karta") — kishi (qarz beruvchi) nomi, hisob nomi emas.
- ~~Karta raqamlari filtrga bog'liq emas~~ — 0.65.0 da bekor qilindi: karta tanlangan filtr bo'yicha hisoblanadi ("Hammasi"da olingan va berilgan birga qo'shiladi).
- "Qaytarildi" summasi — yopilgan qarzlarning to'liq summasi (oldingi oylarda qisman qaytarilgan qismi ham).
- "Muddatida" — muddati bor va muddat kunigacha yopilgan qarzlar; muddatsizlar bu songa kirmaydi.
- Orqaga oylar cheklanmagan (bo'sh oyda bo'sh holat matni).
- ~~Qator matnlari: olinganda "Olingan: "~~ — 0.65.0 da bir xil qilindi: "Olingan · " va "Berilgan · ".
- Ekran ochilganda joriy oy tanlanadi (oxirgi yopilgan oy emas).
- Bir daqiqada bir kishiga, bir hisobdan qo'lda alohida yozilgan ikki to'lov ham "umumiy to'lov" bo'lib ko'rinishi mumkin (ma'lumotda farqlash belgisi yo'q).

### 61.5. Tuzatish (0.65.0)
- Arxiv qatoridagi matn bir xil: "Olingan · 2-okt" va "Berilgan · 1-noy".
- Yashil kartadagi raqamlar ("Qaytarildi", "N ta qarz yopildi", "M tasi muddatida") tanlangan filtr (Hammasi / Olingan / Berilgan) bo'yicha hisoblanadi.

## 62. Qarzlar arxivi: tarix va qayta ochish (0.65.0)

"Yopilgan qarzlar" ekranida (61) qator bosilganda uning tarixi va "Qayta ochish" tugmasi chiqadi. **Server va sxema o'zgarmaydi** (yangi maydon yo'q): qayta ochish mavjud "to'lovni bekor qilish" yo'li (51-band) bilan ishlaydi.

### 62.1. Tarix
- Qator bosilsa ostida ochiladi, qayta bosilsa yopiladi (`aria-expanded`). Ochiq qatorlar faqat xotirada (`arxivHolati.ochiq`): filtr yoki oy almashib ekran qayta chizilsa ochiqligicha qoladi, Qarzlar sahifasidan qayta kirilganda hammasi yopiq.
- Chapida och yashil chiziq (`--bg-success`, 3 px) bilan vaqt tartibidagi ro'yxat (`Calc.arxivTarixi`):
  - "2-okt · olindi  1 200 000" (berilgan qarzda "berildi");
  - har o'chirilmagan qaytarish sana+vaqt tartibida: "10-noy · to'landi  −400 000"; umumiy to'lov qismi bo'lsa "10-noy · umumiy to'lov  −400 000";
  - oxirida "Muddat: 26-noy" (muddat bo'lsa).
  - Boshqa yildagi sanaga yil qo'shiladi ("2-okt 2025"). Minus — qarzning kamayishi (olingan va berilgan qarzda bir xil).
- **Umumiy to'lov qismi** (`Calc.umumiyTolovQismimi`): olingan qarz to'lovi, shu kishidan olingan boshqa o'chirilmagan qarzda bir xil sana, vaqt va hisobli o'chirilmagan to'lov bor (61.2 dagi belgilar; umumiy to'lov belgisi saqlanmaydi, 60.4).

### 62.2. "Qayta ochish"
- Tarix ostida "Qayta ochish" tugmasi (≥ 44 px, 2 px to'q sariq chegara: yorug'da `#E08A00`, matn `#8A5A00`; qorong'ida `#FFB347`, matn `#FFC857`).
- Bosilganda ilovaning tasdiq oynasi (`pastkiOyna`, brauzer `confirm` emas): sarlavha "Qarz qayta ochilsinmi?", matn "Oxirgi to'lov bekor qilinadi." va bekor qilinadigan to'lov (sana · summa · hisob); tugmalar "Yo'q" va "Ha, qayta ochish".
- Tasdiqlansa: shu qarzni YOPGAN to'lov (`Calc.qarzniYopganTolov`: vaqt tartibida yig'indi qarz summasiga yetgan to'lov — odatda eng oxirgisi) mavjud `tolovniBekorQilish` bilan bekor qilinadi: `Calc.tolovniBekorQil` → `qarzniSaqlash` → `Data.saqlash` (to'lov qatori mantiqiy o'chadi, `deleted = true`, `yopilgan` qayta hisoblanadi, sinxron navbatiga tushadi, serverda `qarz_tolovlari.deleted`).
- Umumiy to'lovda har qarzning to'lovi o'z qatori bo'lgani uchun faqat SHU qarzning qismi o'chadi; guruhning boshqa qarzlari yopiqligicha qoladi.
- Hisob qoldig'i oddiy to'lovni bekor qilgandagidek tiklanadi (olingan qarz — pul hisobga qaytadi; berilgan qarz — qaytgan pul hisobdan chiqadi). §50 tekshirilmaydi (51-banddagi bekor qilish kabi).
- Xabar "Qarz qayta ochildi" va 10 soniya "Bekor qilish" (mavjud undo: to'lov qaytadi, qarz yana yopiladi). Qarz arxivdan chiqadi va Qarzlar sahifasidagi faol ro'yxatga qaytadi.

### 62.3. Sinov
- `tests.html?faqat=qarzlar arxivi` (12): 61-band testlari (karta testi filtrga moslandi) + tarix (tartib, o'chirilgan to'lov yo'q, umumiy to'lov qismi, boshqa kishi, o'chirilgan qarz, berilgan, muddatsiz), qayta ochish (faqat yopgan to'lov, umumiy to'lovning boshqa qarzlari yopiq, olingan/berilganda hisob qoldig'i, arxivdan chiqib faol ro'yxatga qaytish), karta filtr bo'yicha, ui.js va uslub (ilova oynasi, `confirm` yo'q, mavjud bekor qilish yo'li), **sinxron** (soxta server, ikki qurilma: umumiy to'lovli ikki qarzdan biri qayta ochiladi — serverda faqat uning to'lovi deleted, B qurilmada u ochiq, ikkinchisi yopiq). To'liq `tests.html` 799 / 799.
- `tools/qarz-arxiv-brauzer-sinovi.js` (72 tekshiruv, 360 px yorug'/qorong'i): filtr bo'yicha karta, "Olingan · " matni, tarix ochilishi/yopilishi va matnlari, tugma uslubi, ilova tasdiq oynasi ("Yo'q" hech narsa o'zgartirmaydi), brauzer `confirm` chiqmaydi, bazada to'lov `deleted`, faqat shu qarz sinxron navbatida, Karta A qoldig'i tiklanishi, guruhning boshqa qarzlari tegilmagani, faol ro'yxatga qaytish, qayta chizilganda ochiq tarix saqlanishi.
- `tools/tolov-brauzer-sinovi.js`: yopilgan qarz tafsiloti endi Tarixdagi qarz amali qatoridan ochiladi (arxiv qatori tarixni ochadi); oldingi xabar ekranda turganda kutish aniqlashtirildi. 76 tekshiruv o'tdi. `tools/umumiy-tolov-brauzer-sinovi.js` 40/40.
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase serveri (soxta server bilan tekshirildi).

### 62.4. Qabul qilingan taxminlar
- "Oxirgi to'lov" — qarzni yopgan to'lov (vaqt tartibida yig'indi summaga yetgan). Odatda bu eng oxirgi to'lov.
- Berilgan qarz tarixida ham to'lov "to'landi" va "−" bilan yoziladi (qarz kamayishi).
- Bir vaqtda bir nechta qator ochiq bo'lishi mumkin.
- Yopilgan qarz tafsiloti (to'lovni tahrirlash, qarzni o'chirish) arxivdan endi to'g'ridan-to'g'ri ochilmaydi; Tarixdagi qarz amali qatoridan yoki qayta ochilgandan keyin Qarzlar ro'yxatidan ochiladi.

## 63. Umumiy to'lov: sana tanlash, Tarixda guruh va sanani o'zgartirish (0.66.0)

Umumiy to'lov (60) uch jihatdan yaxshilandi: sana va vaqtni tanlash, Tarixda bitta qator bo'lib ko'rinish va guruh sanasini birdaniga o'zgartirish. **Server va sxema o'zgarmaydi** (yangi maydon, SQL yoki qayta joylash yo'q; `SXEMA_VERSIYASI` 9 qoladi).

### 63.1. Sana tanlash (umumiy to'lov oynasi)
- Binafsha kartada summa maydoni ostida ikki ustun: "Sana" (kalendar belgisi) va "Vaqt" (soat belgisi). Fon yarim shaffof oq (`rgba(255,255,255,.16)`), matn oq, balandligi 56 px.
- Ikkala maydon ham oddiy qaytarishdagi g'ildirakli tanlagichni (`Glidirak`, sana va vaqt) ochadi; kelajak qiymatlar kulrang va tanlanmaydi.
- Oyna ochilganda hozirgi sana va vaqt (`Calc.hozir`).
- Saqlashda BARCHA bo'laklar aynan shu sana va vaqt bilan yoziladi (har bo'lak `Calc.tolovniTekshir` bilan: kelajak emas, qarz vaqtidan oldin emas). Xato bo'lsa (masalan tanlangan vaqt navbatdagi qarz olingan vaqtdan oldin) hech narsa yozilmaydi va xato matni chiqadi.

### 63.2. Guruhni aniqlash — tanlangan yo'l
- **Guruh belgisi maydoni (`guruh_id`) QO'SHILMADI.** Sabab: to'lovlar serverda `qarz_tolovlari` jadvalida aniq ustunlar bilan saqlanadi (`SinxronSof.tolovQatori`). Yangi maydon serverga borishi uchun Supabase'da yangi ustun (SQL migratsiya) kerak; foydalanuvchi uni ishga tushirmaguncha bunday ustunli yuborish xato beradi va sinxron to'xtaydi. Ustunni yubormasdan faqat mahalliy saqlash esa boshqa qurilmaga o'tmaydi (u yerda guruh boshqacha ko'rinadi). Topshiriq sharti ("sinxronni buzmasa") bajarilmagani uchun belgi qo'shilmadi.
- Hamma joyda bitta qoida (`Calc.umumiyGuruhKaliti`): shu kishidan (`odamKaliti`) OLINGAN qarzlarning o'chirilmagan to'lovlari, bir xil sana, vaqt (daqiqa) va hisob, kamida 2 bo'lak (`Calc.umumiyTolovGuruhlari`). Arxiv (61.2), qarz tarixi (62.1), Tarix va sanani o'zgartirish shu kalitni ishlatadi.
- Cheklov: bir kishiga, bir hisobdan, bir daqiqada qo'lda yozilgan alohida to'lovlar ham guruh bo'lib ko'rinadi. Sana o'zgartirilib boshqa guruh bilan bir daqiqaga tushsa, ular birlashib ko'rinadi.

### 63.3. Tarix
- Umumiy to'lov bo'laklari Tarixda BITTA qator (`Calc.qarzSatrlariniGuruhla`, filtr va qidiruvdan keyin): binafsha (`#534AB7`) dumaloq belgi (o'zimiz chizgan `stack` ikonka), "Umumiy to'lov · <kishi>", ostida "N ta qarz · <hisob> · 14:30", o'ngda jami summa ("−", qizil) va ">" belgisi.
- Kun jami: guruh summasi BIR MARTA qo'shiladi (bo'laklar alohida qolmaydi; `tarixGuruhlari` da `umumiy` turi to'lov kabi). Oy balansi (`oyJami`) o'zgarmagan qoida bilan hisoblanadi. "N ta yozuv topildi" va kun sarlavhasidagi son guruhni bitta deb sanaydi.

### 63.4. Guruh oynasi va sanani o'zgartirish
- Qator bosilsa "Umumiy to'lov" oynasi: binafsha karta (kishi nomi, jami summa, "sana · vaqt · hisob"); "Bo'laklar (N ta)": har biri "Olingan 2-okt · yopildi" (shu to'lov qarzni yopgan) yoki "· qisman", o'ngda bo'lak summasi; 3 tadan ko'pi "+ yana N ta" ostida. Pastda "Sana va vaqtni o'zgartirish".
- Tugma g'ildirakli tanlagichni ochadi (kelajak tanlanmaydi). Saqlansa (`Calc.umumiyGuruhSanasiniOzgartir`): BARCHA bo'laklarning sana va vaqti birga o'zgaradi, summa, hisob va to'lov `id` lari o'zgarmaydi; har bo'lak `tolovniTekshir` bilan tekshiriladi (biri o'tmasa hech narsa yozilmaydi). Yozish — bitta tranzaksiyada (`Data.qarzlarniSaqlash`: to'lovlarni birlashtirish, `updated_at`, sinxron navbati); serverda shu `qarz_tolovlari` qatorlari yangilanadi.
- Natijada Tarix (yangi kun), arxivdagi yopilgan kun va "muddatida / N kun kechikdi" belgisi to'lov sanalaridan qayta hisoblanadi. Oyna yangi sana bilan qayta chiziladi, xabar "Sana va vaqt o'zgartirildi (N ta bo'lak)".
- Guruh topilmasa (masalan bo'lagi qayta ochilib bittasi qolsa) oyna oldingi ekranga qaytadi.

### 63.5. Sinov
- `tests.html?faqat=umumiy to'lov` (15; shundan 5 tasi yangi): guruh qoidasi (boshqa hisob/daqiqa/kishi, berilgan, o'chirilgan to'lov va qarz, bitta bo'lak), bo'laklar tartibi va yopildi/qisman; Tarixda bitta satr va kun jamlari bir xil; sanani o'zgartirish (faqat guruh bo'laklari, summa/hisob/id saqlanadi, kelajak va qarzdan oldingi vaqt rad etiladi, arxiv kuni va "kechikdi → muddatida"); ui.js/ikon/uslub, `guruh_id` yo'qligi, sxema 9; **sinxron** (soxta server, ikki qurilma: serverda shu id lar yangi sanada, B qurilmada bitta guruh yangi sanada). `tests.html?faqat=qarzlar arxivi` 12/12. To'liq `tests.html` 804 / 804.
- `tools/umumiy-guruh-brauzer-sinovi.js` (yangi, 40 tekshiruv, 360 px yorug'/qorong'i): Sana/Vaqt maydonlari (joyi, ikki ustun, belgilar, fon, 44+ px, hozirgi vaqt), haqiqiy g'ildirakda ertangi kun kulrang, kun/soat/daqiqa tanlash, 5 bo'lak aynan shu vaqt bilan, Tarixda bitta qator, guruh oynasi va "+ yana 2 ta", sanani o'zgartirish (barcha bo'laklar, summa va hisob o'zgarmaydi, sinxron navbatida 5 qarz), Tarix va arxiv (kun, "muddatida") yangilanishi. Sinov oyning 8-kunidan oldin yurgizilsa sana tanlash qadamlari o'tkazib yuboriladi.
- `tools/umumiy-tolov-brauzer-sinovi.js` 40/40, `tools/qarz-arxiv-brauzer-sinovi.js` 72, `tools/tolov-brauzer-sinovi.js` 76 — o'zgarishsiz o'tdi.
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase serveri (soxta server bilan tekshirildi).

### 63.6. Qabul qilingan taxminlar
- "Sana" va "Vaqt" maydonlarining ikkalasi ham bitta g'ildirakli tanlagichni (sana va vaqt birga) ochadi.
- Bo'lak qatoridagi summa — shu to'lov bo'lagi (qarzning to'liq summasi emas): bo'laklar yig'indisi jami summaga teng.
- Bo'lak qatorlari bosilmaydi (faqat ko'rsatish).
- Tarixdagi guruh qatori hisob filtriga hisob bo'yicha bo'ysunadi (bo'laklar bir hisobda); qidiruv kishi ismi bo'yicha.

## 64. Haqiqiy daromad/xarajat almashtirgichi (0.67.0)

**Maqsad.** Qarz olish va qaytarish "Naqd pul oqimi"da daromad va xarajat bo'lib ko'rinadi (19/27-band qoidasi), shuning uchun oyning haqiqiy natijasi buziladi (masalan, 5 mln qarz olinsa daromad 5 mln ga oshadi). Endi foydalanuvchi uch holatdan birini tanlaydi. **Server va sxema o'zgarmaydi** (yangi maydon yo'q, `SXEMA_VERSIYASI` 9 qoladi).

### 64.1. Joyi va tanlov
- Segmentli tugma "Hammasi | Haqiqiy | Taqqoslash" (har tugma ≥ 44 px, tanlangani `--asosiy` fonda, `aria-pressed`, guruh `aria-label`): Asosiy sahifada "Naqd pul oqimi" kartasida oy tanlagichi ostida; Statistikada oy chiplari ostida.
- **0.68.0 dan:** Asosiy sahifadagi joyi va holatlari o'zgardi — 65 ga qarang. "Naqd pul oqimi" kartasida endi almashtirgich ham, bloklar ham yo'q; "Hammasi" nomi "Umumiy" bo'ldi.
- Tanlov BITTA umumiy: Asosiy va Statistikada bir xil. Faqat shu qurilmada eslab qolinadi (`localStorage`, kalit `moliya-oqim-rejim`); IndexedDB, sinxron, zaxira va eksportga kirmaydi. Xotira ishlamasa yoki qiymat yaroqsiz bo'lsa — "Hammasi".

### 64.2. Uch holat
1. **Hammasi** — avvalgi xatti-harakat, hech narsa o'zgarmaydi (`yozuvlar + Calc.qarzYozuvlari`).
2. **Haqiqiy** (Asosiydagi ko'rinishi uchun 65 ga qarang) — `Calc.qarzYozuvlari` dan keladigan HAMMA qator chiqariladi: qarz olish, qarz berish va ularning qaytarishlari (o'chirilmagan to'lovlar). Oddiy xarajat yozuvi bo'lgan komissiyalar — qarz komissiyasi (`qarz_bog_id`) va o'tkazma komissiyasi (`bog_id`) — xarajat bo'lib QOLADI. O'tkazma avvalgidek hech qachon kirmaydi. Asosiyda Xarajat/Daromad/Sof balans kataklari va "Kategoriyalar" doirasi qarzsiz hisoblanadi; Statistikadagi barcha kartalar (grafik, o'rtacha, eng qimmat kun, kategoriyalar farqi, tejash, eng katta/kam) qarzsiz. Pastda "Qarzlar (hisobga kirmadi)" bloki: tanlangan oyda olingan, qaytarilgan, berilgan, qaytarib olingan qarz summalari.
3. **Taqqoslash** — ikkita kichik aylana yonma-yon ("Hammasi" va "Haqiqiy": daromad yashil `#1D9E75`, xarajat to'q sariq `#D85A30`, markazda sof natija qisqa ko'rinishda), ostida jadval: Daromad / Xarajat / Sof natija × Hammasi / Haqiqiy (so'msiz raqamlar, "Summalar so'mda."). Eng pastda "Farqi — qarzlar": daromaddagi farq (olingan + qaytarib olingan), xarajatdagi farq (berilgan + qaytarilgan) va sof natijadagi farq.

### 64.3. Hisob (sof funksiyalar, `js/stat-sof.js`, DOM yo'q)
- `StatSof.rejimTanlovi(matn)` — yaroqli holat yoki 'hammasi'.
- `StatSof.rejimYozuvlari(yozuvlar, qarzlar, rejim)` — 'haqiqiy' da faqat oddiy yozuvlar, aks holda `+ Calc.qarzYozuvlari`.
- `StatSof.qarzHarakati(qarzlar, dan, gacha)` — AYNAN `Calc.qarzYozuvlari` qatorlaridan (id `q:` — qarzning o'zi, `t:` — to'lov; kirim/chiqim bo'yicha), shuning uchun "Hammasi − Haqiqiy" farqiga teng.
- `StatSof.rejimTaqqoslash(yozuvlar, qarzlar, oy)` — ikki holatning `Calc.oyJami` natijasi, farq va qarz harakati. `StatSof.aylanaUlushi` — aylana foizlari.
- Ko'rinish qismlari (`Stat.rejimTugmalari`, `Stat.qarzlarBloki`, `Stat.taqqoslashBloki`) `js/stat.js` da, Asosiy va Statistika ularni birga ishlatadi. Yashirin summa rejimida hamma raqam "••••".
- **Tegilmadi:** Byudjet, Tarix (oy va kun jamlari), Hisobot ekrani, AI yordamchi, hisob qoldig'i va umumiy balans — avvalgidek.

### 64.4. Sinov
- `tests.html?faqat=haqiqiy` (6 yangi, faqat uydirma raqamlar): tanlov matni (yaroqsizda "Hammasi"); 5 mln qarz olib qaytarilganda Haqiqiy natija qarzsiz holat bilan bir xil, Hammasi esa 5 mln ni daromad va xarajatga qo'shadi; komissiyalar (`qarz_bog_id` va `bog_id`) uch holatda ham xarajatda; o'tkazma hech bir holatda kirmaydi; qarzlar bloki raqamlari, davr chegarasi, o'chirilgan to'lov kirmasligi, farq = Hammasi − Haqiqiy; ko'rinish (tugmalar, blok, 2 aylana, jadval, yashirin summa); kod tekshiruvi (tanlov faqat `localStorage` da, baza/sinxron/zaxira kodi kalitni bilmaydi, Tarix va hisob qoldig'i o'zgarmagan, 44 px). Statistika kod testi `yozuvlar: rejimYozuvlari` ga moslandi. Eski testlardagi versiya `0\.66\.0` → `0\.67\.0`.
- `tools/haqiqiy-brauzer-sinovi.js` (yangi, 68 tekshiruv, 360 px yorug'/qorong'i, haqiqiy ilova, uydirma ism): uch holat raqamlari, qarzlar bloki, Kategoriyalar doirasida qarz yo'qligi, taqqoslash jadvali va yonma-yon aylanalar, qayta ochilganda eslab qolish, Statistikada bir xil tanlov, IndexedDB da tanlov yo'qligi, umumiy balans o'zgarmasligi, xotira ishlamasa "Hammasi", gorizontal surilish yo'q, matn tugmaga sig'adi.
- **Tekshirilmagan:** haqiqiy telefon.

### 64.5. Qabul qilingan taxminlar
- "Aylana grafik" — Asosiydagi "Kategoriyalar" doirasi: "Haqiqiy" da undan "Olingan qarz"/"Berilgan qarz" chiqadi; "Taqqoslash" da u "Hammasi" bo'yicha qoladi.
- Taqqoslashdagi kichik aylanalar daromad va xarajat ulushini ko'rsatadi (kategoriyalar emas).
- Statistikada "Taqqoslash" tanlanganda boshqa kartalar "Hammasi" bo'yicha qoladi; taqqoslash va qarzlar bloki grafik kartasi ostidagi alohida kartada, tanlangan oy uchun.
- Oy ro'yxati (qaysi oylarni tanlash mumkin) uch holatda ham bir xil (barcha yozuvlar, qarzlar bilan).
- "Qarzlar (hisobga kirmadi)" bloki qarz amali bo'lmagan oyda ham chiqadi (nollar va "Bu oyda qarz amali yo'q.").
- Tarix, Hisobot ekrani va AI yordamchi o'zgarmadi (topshiriqda faqat Asosiy va Statistika).

## 65. Almashtirgich Kategoriyalar kartasiga ko'chirildi (0.68.0)

64-banddagi almashtirgich Asosiy sahifada noto'g'ri joyda edi ("Naqd pul oqimi" kartasida). Endi u "Kategoriyalar" kartasida. **Server va sxema o'zgarmaydi** (`SXEMA_VERSIYASI` 9).

### 65.1. "Naqd pul oqimi"
- 0.66.0 dagidek: Xarajat, Daromad, Sof balans (`Calc.oyJami(hisobotYozuvlari())`: qarz amallari bilan, o'tkazmasiz). Almashtirgich, "Qarzlar (hisobga kirmadi)" va taqqoslash bloklari olib tashlandi; tanlov bu kartaga ta'sir qilmaydi.

### 65.2. Joyi va nomlari
- Asosiydagi "Kategoriyalar" kartasida "Xarajat | Daromadlar" tugmalari OSTIDA: "Umumiy | Haqiqiy | Taqqoslash" (64.1 dagi segmentli tugma, ≥ 44 px).
- Karta tepasidagi son belgisi, hisobotni ochish ikoni va "Hammasi ▾" (ro'yxatni ochib-yopish) joyida qoldi; "Hammasi ▾" Taqqoslash ro'yxatiga ham qo'llanadi (5 ta / hammasi).
- Statistikadagi almashtirgich joyida qoldi, faqat "Hammasi" → "Umumiy" (taqqoslash kartasidagi aylana va jadval sarlavhalari ham).
- Tanlov bitta umumiy (Kategoriyalar kartasi va Statistika), qurilmada (`moliya-oqim-rejim`); sinxron va zaxiraga kirmaydi; xotira ishlamasa "Umumiy". Saqlanadigan qiymat o'zgarmadi (`hammasi | haqiqiy | taqqoslash`), shuning uchun 0.67.0 dagi tanlov saqlanib qoladi.

### 65.3. Holatlar (tanlangan Xarajat / Daromadlar turi va oy uchun)
- **Umumiy** — avvalgi aylana va ro'yxat, hech narsa o'zgarmaydi.
- **Haqiqiy** — qarz amallaridan kelgan kategoriyalar aylanadan, ro'yxatdan va markazdagi jamidan chiqariladi: Xarajatda "Berilgan qarz" (qarz berish va olgan qarzni qaytarish), Daromadlarda "Olingan qarz" (qarz olish va bergan qarz qaytishi). Foizlar qolganlarga nisbatan qayta hisoblanadi (100% ga yig'iladi). Komissiya yozuvlari (`qarz_bog_id`, `bog_id`) qoladi. Ro'yxat ostida bir qator izoh: "Berilgan qarz 6 000 000 so'm hisobga kirmadi" (Daromadlarda "Olingan qarz …"). Kategoriyani bosish avvalgidek yozuvlarni ochadi.
- **Taqqoslash** — ikkita kichik kategoriya aylanasi yonma-yon ("Umumiy" va "Haqiqiy", markazda qisqa jami, oy strelkalari yonida), ostida jadval: Kategoriya | Umumiy | Haqiqiy (so'msiz, "Summalar so'mda."). Qarz kategoriyasida Haqiqiy ustunida "—". Bo'sh oyda "Bu oyda yozuv yo'q."
- Hisobot ekranidagi aylana/ustunli diagramma tanlovi (kartadagi ikon orqali ochiladi) o'zgarmadi.

### 65.4. Hisob (sof)
- `StatSof.kategoriyaRejimi(yozuvlar, qarzlar, dan, gacha, tur)`: mavjud `rejimYozuvlari` + `Calc.hisobot` bilan Umumiy va Haqiqiy taqsimot (jami, foizlar), `chiqarildi` (qarz kategoriyalari summasi bilan), `qatorlar` (taqqoslash; qarzda `haqiqiy: null`).
- Kichik aylana: `Diagramma.kichikDona` (bo'laklar `Calc.donaBolaklari` dan, katta aylana bilan bir xil).
- O'chirilgan kod: "Naqd pul oqimi" dagi almashtirgich va bloklar, `Stat.qarzlarBloki` / `Stat.taqqoslashBloki` eksporti (endi faqat Statistika ichida), `.oqim-karta .rejim-tugmalari` uslubi.
- Byudjet, Tarix, hisob qoldig'i, Hisobot ekrani — o'zgarmadi.

### 65.5. Sinov
- `tests.html?faqat=haqiqiy` (9; 4 tasi yangi yoki qayta yozilgan): Xarajatda Haqiqiy — "Berilgan qarz" chiqadi, foizlar 100 ga yig'iladi, komissiya qoladi, Umumiy 0.67 gacha bo'lgan hisob bilan bir xil; Daromadlarda "Olingan qarz" chiqadi, o'tkazma hech bir holatda yo'q, bo'sh oy; "Naqd pul oqimi" 0.66 dagidek (kod va raqamlar) va kichik aylana; ilova kodi (tugma "Xarajat | Daromadlar" ostida, "Hammasi ▾" joyida, bitta tanlov, Byudjet/Tarix/hisob qoldig'i o'zgarmagan); Statistika ko'rinishi "Umumiy" nomi bilan. To'liq `tests.html` 813 / 813 (eski Kategoriyalar kartasi kod testi `royxatSoni` o'zgaruvchisiga moslandi). `tools/stat-brauzer-sinovi.js` 178 va `tools/doira-brauzer-sinovi.js` 64/64 o'zgarishsiz o'tdi.
- `tools/haqiqiy-brauzer-sinovi.js` yangilandi (110 tekshiruv, 360 px yorug'/qorong'i): "Naqd pul oqimi" da tugma yo'q va raqamlar uch holatda bir xil, tugma joyi va nomlari, Haqiqiy Xarajat/Daromadlar (qatorlar, aylana, 100%, izoh), eslab qolish, Taqqoslash (yonma-yon aylanalar, markaz, "—", ustunlar), Statistika nomlari va bitta tanlov, IndexedDB da tanlov yo'qligi, xotira ishlamasa "Umumiy", gorizontal surilish yo'q.
- **Tekshirilmagan:** haqiqiy telefon.

### 65.6. Qabul qilingan taxminlar
- Izoh faqat chiqarilgan qarz summasi bo'lganda chiqadi (qarz amali yo'q oyda izoh yo'q).
- Izohdagi summa — qarz kategoriyasining Umumiy dagi summasi (berish/olish va qaytarishlar birga).
- Taqqoslash jadvali qatorlari bosilmaydi (faqat ko'rsatish); son belgisi Umumiy bo'yicha.
- "Aylana/ustunli diagramma tanlovi" — Hisobot ekranidagi mavjud tanlov (Asosiy kartada bunday tugma yo'q); u o'zgarmadi.

## 66. Vaqt mashinasi (0.69.0)

**Maqsad.** Foydalanuvchi o'tgan sana va soatni tanlaydi — butun ilova o'sha paytdagi holatda ko'rinadi (balans, hisoblar, qarzlar, tarix, hisobotlar). Faqat ko'rish uchun. **Server va sxema o'zgarmaydi** (`SXEMA_VERSIYASI` 9, SQL kerak emas); hech narsa saqlanmaydi va o'chirilmaydi.

### 66.1. Kirish joyi
- "Ko'proq" bo'limida, mavjud ro'yxatdan (Hisobot … Kategoriyalar, O'chirilganlar) keyin **alohida kartada** "Vaqt mashinasi" bandi (`#kp-vaqt-mashinasi`). Ikon: to'q ko'k (`#2E4A70`, `--vm-kok`) kvadrat ichida oq Tabler `history`. Ostida: o'chiq bo'lsa "O'tgan paytdagi holatni ko'rish", yoqilgan bo'lsa "Yoqilgan · 28-noyabr, 08:00" (yil joriy yildan boshqa bo'lsa "28-noyabr 2025, 08:00").
- **Tanlash oynasi** (`pastkiOyna`, 44-band uslubi): sarlavha "Vaqt mashinasi", izoh "Ilova shu paytdagi holatda ko'rinadi. Keyingi yozuvlar vaqtincha yashiriladi.", yonma-yon "Sana" (`input type=date`, `max` = bugun) va "Soat" (`input type=time`), "Bekor qilish" va yashil "Ko'rish". Boshlang'ich qiymat — joriy chegara yoki hozirgi vaqt. Kelajakdagi vaqt tanlansa maydonlar ostida "Kelajakdagi vaqtni tanlab bo'lmaydi" (TZ.md vaqt qoidasi; hozirgi daqiqaning o'zi mumkin) va "Ko'rish" hech narsa qilmaydi.

### 66.2. Faol rejim
- Har bir ko'rish ekranida (Asosiy, Tarix, Qarzlar, Ko'proq va ichki ekranlar: Hisobot, Statistika, Byudjet, Hisoblar, Kategoriyalar, qarz va kishi sahifalari va boshqalar) sarlavha ostida to'q ko'k tasma (`#vm-tasma`): chapda `history`, "Vaqt mashinasi" (kichik) va "28-noyabr, 08:00 holati" (qalin); o'ngda oq fonli "Hozirgi vaqtga qaytish" (≥ 44 px, tor ekranda 2 qator). Asosiy bo'limlarda tasma sticky sarlavha ichida (nom qatoridan keyin), ichki ekranlarda birinchi `h1` dan keyin. Tasma `chizish()` da qo'yiladi, shuning uchun yangi ekranlar ham avtomatik oladi.
- "Hozirgi vaqtga qaytish" rejimni o'chiradi. Tasmaning qolgan qismi bosilsa tanlash oynasi qayta ochiladi.

### 66.3. Filtr qoidasi (sof funksiya)
- `Calc.vaqtMashinasi(malumot, chegara)` (`js/calc.js`, DOM yo'q): `chegara = { sana: "YYYY-MM-DD", vaqt: "HH:MM" }` (qurilmaning mahalliy vaqti). Sana+vaqti chegaradan **keyin** bo'lgan yozuvlar, qarzlar (to'lovlari bilan birga) va qarz to'lovlari chiqariladi. **Aynan chegara daqiqasidagi narsa kiradi.** Hisoblar, kategoriyalar, byudjetlar o'zgarmaydi. Asl obyektlar o'zgartirilmaydi (to'lovi chiqqan qarz — yangi nusxa); ikki marta qo'llansa natija bir xil. Chegara yo'q yoki noto'g'ri bo'lsa — ma'lumot o'zi.
- Yordamchilar: `Calc.chegaradanKeyinmi`, `Calc.vaqtChegarasiTogrimi`, `Calc.vaqtMashinasiTekshir(sana, vaqt, hozir)`, `Calc.vaqtMashinasiMatni(chegara, bugun)`.
- **Bitta joy:** `ui.js` dagi `yuklash()` bazadan o'qilgan yozuv va qarzlarni shu funksiyadan o'tkazib `malumot` ga qo'yadi. Barcha ekranlar (balans, hisob qoldiqlari, Naqd pul oqimi, Kategoriyalar, Tarix, Qarzlar, Statistika, Hisobot, Byudjet, AI yordamchiga beriladigan ma'lumot) avvalgidek `malumot` ni o'qiydi — ikkinchi hisob-kitob yo'q, mavjud Calc funksiyalari ishlaydi. Rejim yoqilganda/o'chganda ma'lumot bazadan qayta o'qiladi; fon sinxronidan keyin ham (`tortildiKuzat` → `yuklash`) filtr qayta qo'llanadi.
- **"Bugun"** = tanlangan sana: ekranlardagi `Calc.bugun()` o'rniga `bugunSana()` (rejimda `chegara.sana`). Shu sabab joriy oy (Asosiy, Tarix oy tanlovi, Statistika, Hisobot, Byudjet), "Bugun/Kecha" belgilari, qarz muddati holati ("o'tgan", "bugun") tanlangan sanaga nisbatan. Rejim yoqilganda/o'chganda Asosiy va Tarix oyi tanlangan (yoki bugungi) oyga, Hisobot davri oyga, Statistika sanasi shu kunga o'tadi; 49-banddagi Hisoblar sanasi "Bugun"ga qaytadi.
- **49-band bilan moslik:** chegara `D 23:59` bo'lsa, har bir hisob qoldig'i `Calc.hisobQoldigiSanada(…, D)` bilan aynan bir xil (sinovda). Rejimda Hisoblar ekranidagi sana tanlovi ham ishlaydi (filtrlangan ma'lumot ustida, "bugun" = chegara sanasi).

### 66.4. Faqat ko'rish
- Rejim yoqilganda xira (`opacity .4`, `aria-disabled="true"`) va bosilsa qisqa xabar "Vaqt mashinasida yozib bo'lmaydi": pastki "+" tugmasi, "Tez qo'shish" kartalari, "Gap bilan" tugmasi, "+ Qarz qo'shish", "Yangi qarz", "Umumiy to'lash", qarz sahifasidagi "+ Qaytardim/Qaytarildi (to'lov)", "Tahrirlash", "O'chirish", "+ Hisob/Kategoriya/Byudjet qo'shish", "+ Umumiy chegara qo'yish", O'chirilganlardagi "Qaytarish", Excel import ("Excel faylini tanlash", "Oxirgi yuklashni bekor qilish").
- Umumiy to'siq (`yozishMumkin()`): har qanday shakl (`ochish(…, forma=true)`: yozuv/qarz/to'lov/hisob/kategoriya/byudjet qo'shish va tahrirlash, ro'yxatdagi qatorni bosish), "qo'shish" bo'limi, yozuv/qarz o'chirish va qaytarish, to'lov amallari va bekor qilish, umumiy to'lov sanasini o'zgartirish, kategoriyalarni birlashtirish, soxta hisoblarni tozalash, import va saqlash funksiyalarining o'zi (`yozuvniSaqlash`, `qarzniSaqlash`, `kategoriyaniQoshish`, `gapSaqlash` — rad etilgan Promise). "Gap bilan" ekrani `Gap.boshlash({ bloklangan })` orqali ochilmaydi.
- Fonda sinxronlash odatdagidek ishlaydi (sinxron kodi rejimni bilmaydi). Mavzu va "balansni yashirish" sozlamalari ham o'zgartiriladi (ular moliyaviy yozuv emas). Excel eksport (o'qish amali) o'chirilmadi: u `malumot` ni oladi, ya'ni rejimda faqat chegaragacha bo'lgan yozuvlar faylga tushadi.

### 66.5. Holat
- Faqat xotirada (`vaqtM` o'zgaruvchisi). Sahifa yangilansa yoki ilova qayta ochilsa — o'chiq. `localStorage`, `sessionStorage`, IndexedDB, zaxira va serverga yozilmaydi; `data.js`, `sinxron.js`, `sw.js` unga tegmaydi.

### 66.6. Sinov
- `tests.html?faqat=vaqt mashinasi` (5 ta, faqat uydirma ma'lumot): chegaradan keyingi yozuv, qarz (to'lovlari bilan) va to'lov chiqishi, aynan chegaradagi yozuv/to'lov kirishi, vaqtsiz yozuv, asl ma'lumot o'zgarmasligi, ikki marta qo'llash; o'tkazma ikkala hisobda, umumiy balans, Naqd pul oqimi; kun oxiridagi qoldiq 49-band (`hisobQoldigiSanada`, `hisoblarSanada` jami) bilan bir xil (yangi va mavjud 49-band fixturalari); tanlash tekshiruvi (kelajak, hozir, bo'sh) va matn; ilova kodi (filtr bitta joyda, `bugunSana`, faqat xotirada, yozish to'siqlari, "Gap bilan", matnlar, 44 px, versiya).
- `tools/vaqt-mashinasi-brauzer-sinovi.js` (haqiqiy ilova, uydirma ism, 360 px yorug' va qorong'i): Ko'proq kartasi va ikon rangi, oyna (yonma-yon maydonlar, kelajak xatosi, Bekor qilish), tasma barcha asosiy va ichki ekranlarda sarlavha ostida, balans/Tarix/Qarzlar/Hisoblar raqamlari, "+", Tez qo'shish, "Gap bilan", yozuv tahriri va qarz tugmalari ishlamasligi va xabar, bazada hech narsa o'zgarmasligi, storage da iz yo'qligi, tasmani bosish, qaytish, sahifa yangilansa o'chishi, gorizontal surilish yo'q.
- **Tekshirilmagan:** haqiqiy telefon (iOS/Android sana va soat tanlagichlari ko'rinishi).

### 66.7. Qabul qilingan taxminlar
1. **Vaqti yo'q yozuvlar** (eski ma'lumot) `00:00` deb olinadi — ilovadagi mavjud `Calc.yozuvVaqti` qoidasi. Ya'ni ular o'z kunining boshida bo'lgan deb hisoblanadi va o'sha kunning istalgan chegarasida kiradi.
2. Hisoblar va kategoriyalar har doim ko'rinadi (yaratilgan sanasi hisobga olinmaydi; boshlang'ich qoldiq har doim kiradi — 49.4-1 bilan bir xil). Arxivlash holati hozirgidek.
3. Ko'rinish **hozirgi yozuvlarga ko'ra**: o'tgan yozuv keyin tahrirlangan yoki o'chirilgan bo'lsa, vaqt mashinasi uni o'zgargan holda ko'rsatadi (o'chirish tarixi tiklanmaydi). O'chirilganlar ekrani bazadagi o'chirilganlarni avvalgidek ko'rsatadi (qaytarish o'chiq).
4. Byudjet chegaralari hozirgi sozlama bo'yicha (byudjet o'zgarish tarixi saqlanmaydi).
5. Chegara kun almashganda o'zgarmaydi (o'tmish o'tmishligicha qoladi).
6. Hisobot va Statistikada davrni chegaradan keyingi kunlarga ham surish mumkin bo'lishi mumkin — u yerda yozuv bo'lmaydi.

## 67. Mayda tuzatishlar (Hisoblar sanasi, qarz sinovi) (0.70.0)

Yangi funksiya yo'q. **Server va sxema o'zgarmaydi** (`SXEMA_VERSIYASI` 9).

### 67.1. Hisoblar ekrani: sana tugmasi Vaqt mashinasida
- Vaqt mashinasi (66-band) yoqilgan va Hisoblar ekranida alohida sana tanlanmagan bo'lsa, sana tugmasida "Bugun" emas, mashina sanasi chiqadi: "28-noyabr" (yil haqiqiy joriy yildan boshqa bo'lsa "28-noyabr 2025"; `Calc.sanaTugmaMatni(vaqtM.sana, Calc.bugun())`). `aria-label`: "Sana: 28-noyabr. Boshqa sanani tanlash". Tugma ko'rinishi neytral qoladi (yashil emas): bu tanlangan qo'shimcha sana emas, mashinaning "bugun"i.
- Rejimda 49-band bo'yicha boshqa sana tanlansa — avvalgidek o'sha sana ("15-noyabr", yashil). Rejim o'chiq bo'lsa hech narsa o'zgarmagan ("Bugun").
- Sana oynasidagi "Bugun" chipi o'zgarmadi (rejimda u mashina sanasini tanlaydi) — topshiriqda faqat tugma.

### 67.2. Qarzlar brauzer sinovi (`tools/qarz-odam-brauzer-sinovi.js`)
- **Muammo:** ilova muddat sanasini boshqa yilda bo'lsa yil bilan yozadi ("5-yanvar 2027") — bu to'g'ri. Sinov esa yilsiz qolipni kutgani uchun dekabrda (bugun + 30 kun keyingi yilga o'tganda) yiqilardi; yanvar boshida "2 kun o'tgan" muddat ham shunday yiqilishi mumkin edi.
- **Tuzatish:** sana bor 4 ta tekshiruvda (shu hafta, "Muddat: …", "2 kun o'tgan · …", "3 kun qoldi · …") kutilgan matn ilovaning o'z formatlash funksiyasi bilan hisoblanadi (`Calc.sanaTugmaMatni`, `ui.js` dagi `kunNomi` bilan bir xil format) va aniq tenglik bilan solishtiriladi.
- **Soxta "bugun":** sinov endi uch sanada yuradi — haqiqiy bugun (yorug' va qorong'i), **20-dekabr 2026** (muddat 2027 ga o'tadi) va **2-yanvar 2027** (o'tgan muddat 2026 da), yorug' rejimda. Soxta sana Playwright `page.clock.setFixedTime` bilan (faqat `Date`; taymerlar odatdagidek). Ro'yxat `SINOV_BUGUNLAR="bugun,2026-12-20,2027-01-02"` bilan almashtiriladi.
- Ilova kodi o'zgarmadi.

### 67.3. Sinov
- `tests.html?faqat=mayda tuzatishlar` (1 yangi): matn (mashina sanasi, boshqa yil, rejim o'chiq — "Bugun"), ilova kodi (tugma matni va `aria-label`), qarz sinovi kodi (soxta bugun, uch sana, yilga sezgir qolip qolmagan). Vaqt mashinasi kod testi: `Calc.bugun()` chegarasi 3 → 4 (yangi qator yil uchun haqiqiy bugunni oladi).
- `tools/vaqt-mashinasi-brauzer-sinovi.js`: rejimda Hisoblar tugmasi matni va `aria-label` mashina sanasi; qaytgandan keyin yana "Bugun".
- `tools/qarz-odam-brauzer-sinovi.js`: 4 ishga tushirish, 232 tekshiruv, 0 xato.
- **Tekshirilmagan:** haqiqiy telefon.

## 68. Vaqt mashinasi: birma-bir yurish (0.71.0)

**Maqsad.** Vaqt mashinasida (66-band) tanlangan paytdan boshlab hozirgacha bo'lgan amallarni birma-bir (yoki avtomatik) ko'rib chiqish: har qadamda butun ilova shu amaldan keyingi holatda. **Server va sxema o'zgarmaydi** (`SXEMA_VERSIYASI` 9); hech narsa saqlanmaydi, rejim faqat ko'rish uchun qoladi (66.4).

### 68.1. Panel
- Vaqt mashinasi yoqilganda to'q ko'k tasma ostida, unga yopishgan (tasmaning pastki burchaklari to'g'ri) och ko'k (`#E8EEF7`, qorong'ida `#1f2a3a`) panel (`#vm-panel`) — hamma ko'rish ekranlarida (asosiy bo'limlarda sticky sarlavha ichida, ichki ekranlarda tasmadan keyin).
- 5 ta dumaloq tugma (44 px): "Oldingi kun" (`chevrons-left`), "Oldingi amal" (`chevron-left`), markazda kattaroq (56 px) to'q ko'k Play/Pauza (`player-play`/`player-pause`, `aria-label` "Play"/"Pauza", `aria-pressed`), "Keyingi amal", "Keyingi kun". Ostida "3 / 27 amal" (`aria-live`).
- 0-qadamda orqaga tugmalari o'chiq (`disabled`). Oxirgi qadamda oldinga tugmalari xira (`aria-disabled`), bosilsa "Hozirgi vaqtga yetdingiz". Amal bo'lmasa Play o'chiq ("0 / 0 amal").
- Ikonlar Tabler (MIT) yo'llari `js/ikonlar.js` ga qo'shildi.

### 68.2. Amallar ro'yxati (sof, `js/calc.js`)
- `Calc.vaqtAmallari(malumot, boshi, hozirgi)`: tanlangan paytdan (boshi) KEYIN va hozirgi vaqtdan keyin BO'LMAGAN, o'chirilmagan yozuvlar, qarzlar va qarz to'lovlari. Tartib: sana+vaqt, teng bo'lsa `yaratilgan`, so'ng tur (yozuv, qarz, to'lov) va id (barqarorlik uchun).
- Bitta qadam: o'tkazma (yoki xarajat) va unga `bog_id` bilan bog'langan komissiya; qarz va uning `qarz_bog_id` komissiyasi. Faqat asosiy amal ham ro'yxatda bo'lsa (aks holda komissiya alohida qadam). Qadam vaqti — asosiy amalniki.
- Vaqtsiz yozuvlar `00:00` (66.7-1). Aynan boshi daqiqasidagi narsa ro'yxatda emas (u 0-qadamda allaqachon ko'rinadi, 66.3).
- 0-qadam — tanlangan payt. Ro'yxat har chizishda xom ma'lumotdan qayta hisoblanadi (fon sinxronidan keyin ham to'g'ri).

### 68.3. Qadam va filtr
- `Calc.vaqtQadami(boshi, amallar, k)`: k = 0 — `{ sana, vaqt }` = boshi; k > 0 — sana/vaqt = k-amalniki, `boshi` va `ichida` (1..k amallarning kalitlari `y:` / `q:` / `t:` + id). `Calc.vaqtMashinasi` shunday chegarada "boshi gacha bo'lganlar + ichidagilar"ni qoldiradi — bir daqiqadagi bir nechta amal ham birma-bir ko'rinadi. Oddiy chegara (66-band) avvalgidek.
- `ui.js`: bazadan o'qilgan yozuv/qarzlar `xom` da turadi, filtr bitta joyda (`vmFiltr` → `Calc.vaqtMashinasi`). Qadamda baza qayta o'qilmaydi, ekran aylantirish joyi saqlanib qayta chiziladi; tasmadagi sana va soat, "bugun", Tarix/Asosiy oyi (oy almashganda), Hisobot va Statistika sanasi (kun almashganda) yangilanadi. Balans, hisob qoldiqlari, Tarix, Qarzlar, Statistika, Hisobot, Byudjet — mavjud hisoblar bilan (ikkinchi hisob-kitob yo'q).
- "Keyingi/Oldingi kun" (`Calc.keyingiKunQadami`, `Calc.oldingiKunQadami`): joriy qadam kunidan keyingi / oldingi (amal bor) kunning birinchi amali. Keyingi kun yo'q bo'lsa — oxirgi qadam; oldingi kun yo'q bo'lsa — 0-qadam.
- Play: darhol bitta qadam, so'ng har 1.3 soniyada bitta. Istalgan boshqa tugma bosilsa (sahifadagi har qanday tugma, Pauza ham), rejim o'chsa yoki yangi payt tanlansa to'xtaydi. Oxirgi qadamga yetganda to'xtaydi va "Hozirgi vaqtga yetdingiz" (rejim o'chmaydi).
- Tasma bosilib yangi payt tanlansa, yurish shu paytdan qaytadan boshlanadi (0-qadam).

### 68.4. Joriy amal kartasi va kun xulosasi
- Panel ostida (k > 0) to'q ko'k 2 px ramkali karta (`#vm-amal`): kategoriya ikoni (o'tkazmada `almashuv`, qarzda "Olingan/Berilgan qarz"), "08:40 · Xarajat" (Daromad, O'tkazma, Qarz berildi, Qarz olindi, Qarz qaytib keldi, Qarz qaytarildi), izoh (qarzda kishi va izoh), komissiya bo'lsa "Komissiya 2 000", o'ngda summa: kirim yashil "+", chiqim qizil "−", o'tkazmada "—". `Calc.amalKorinishi`.
- Ostida qoldig'i o'zgargan hisoblar (`Calc.qadamOzgarishi`: k−1 va k qadam holatlari farqi, komissiya ham): nom, ±farq, "→ yangi qoldiq"; fon och yashil (kirim) yoki och qizil (chiqim). O'tkazmada ikkala hisob.
- Hisoblar ekranida shu qadamda o'zgargan hisob qatori 1.6 s davomida shu rangda yonib o'chadi (faqat qadamdan keyingi chizishda; `prefers-reduced-motion` da deyarli darhol).
- **Kun xulosasi** (`Calc.vaqtKunXulosasi`, `Calc.kunXulosasi`): k-qadam yangi kunning birinchi amali bo'lsa (oldingi qadam kuni undan oldin), karta ustida sariq karta: "Kun yakuni — 26-noyabr: 4 ta amal · xarajat 197 000 · daromad 4 500 000" — oldingi qadam kuni uchun. Yashirin summa rejimida raqamlar "••••".

### 68.5. Holat
- Faqat xotirada (`vmYurish`: boshi, k, taymer). `localStorage`, IndexedDB, zaxira va server bilmaydi. Rejim o'chsa yoki sahifa yangilansa yo'qoladi.

### 68.6. Sinov
- `tests.html?faqat=birma-bir` (4 yangi, uydirma ma'lumot): ro'yxat tartibi, teng vaqt (yaratilgan bo'yicha), o'tkazma va qarz komissiyasi bitta qadam, asosiysi yo'q komissiya alohida, vaqtsiz 00:00, boshidan oldingi/aynan boshidagi/o'chirilgan/hozirdan keyingi chiqmaydi; kun sakrashi (oldinga, orqaga, chegaralar); kun xulosasi raqamlari (boshidan oldingi amallar ham, o'tkazma va qarz summasi kirmaydi, komissiya xarajat); har qadamdagi qoldiq 66-band oddiy chegarasi bilan (keyingi amal boshqa daqiqada bo'lsa) va kun oxirida 49-band bilan mos, teng daqiqada keyingi amal ko'rinmasligi, o'tkazmada ikkala hisob o'zgarishi; ilova kodi (tugmalar, 1.3 s, xabar, to'xtash, faqat xotira, uslub, ikonlar). 66-band kod testi `vmFiltr` ga moslandi.
- `tools/vaqt-yurish-brauzer-sinovi.js` (yangi, 360 px yorug' va qorong'i, 93 tekshiruv): panel joyi va rangi, tugmalar sig'ishi va o'lchami, kartalar matni va ranglari, kun xulosasi, kun tugmalari, Asosiy/Tarix/Qarzlar/Hisoblar/Statistika da panel, Hisoblar qatori yonishi, Play (qadam, 1.3 s, boshqa tugma va Pauza bilan to'xtash), oxirida to'xtash va xabar, baza va storage o'zgarmasligi, qaytishda panel yo'qolishi.
- **Tekshirilmagan:** haqiqiy telefon.

### 68.7. Qabul qilingan taxminlar
1. Kun xulosasi o'sha kunning BARCHA amallarini sanaydi (tanlangan paytdan oldingilari ham) — "kun yakuni" ma'nosida. Komissiya — oddiy xarajat (40/53-band), xarajatga kiradi, lekin soni asosiy amal bilan bitta.
2. Kun xulosasi qadam holatiga bog'liq: orqaga yurganda ham kunning birinchi amalida chiqadi.
3. O'tkazma kartasida summa o'rnida "—" (summa hisob qatorlarida ko'rinadi).
4. 0-qadamda joriy amal kartasi yo'q.
5. "Keyingi kun" oxirgi kunda oxirgi qadamga o'tadi; "Oldingi kun" birinchi kunda tanlangan paytga (0-qadam) qaytadi.
6. Play bosilganda birinchi qadam darhol (kutmasdan) yuradi.
7. Ro'yxat har chizishda qayta hisoblanadi; fon sinxroni yangi amal qo'shsa, hisoblagich shunga moslashadi.

## 69. Pul yo'li: "Pul boshqa kartadan keldi" (0.72.0)

Pul ko'pincha bir necha kartadan o'tib xarajat qilinadi (Humo → Kapitalbank → TBC → do'kon). Ilgari har o'tkazma alohida yozilardi. Endi xarajat bir marta yoziladi, yo'l tanlanadi va o'tkazmalar (komissiyasi bilan) o'zi yoziladi. **Server va sxema o'zgarmaydi** (SQL yo'q, `SXEMA_VERSIYASI` 9): 009 dagi `bog_id` tashqi kaliti yozuv turini cheklamaydi.

### 69.1. Forma (tasdiqlangan maket)
- **Joyi:** yangi xarajat wizardining "Izoh va saqlash" qadami, xulosa kartasi ostida, "Komissiya" dan oldin; xarajatni tahrirlash formasida hisobdan keyin (mavjud yo'l bilan to'ldirilgan). Switch boshida doim o'chiq.
- Yoqilsa "Pul qaysi kartadan keldi?" oynasi: faol hisoblar qoldig'i bilan; to'lov hisobi va yo'ldagilar ko'rinmaydi. Hech narsa tanlanmasa switch o'chadi. "+ Karta qo'shish" yangi hisobni pul yurgan tartibda oxiriga (to'lov hisobidan oldin) qo'shadi.
- Qator: hisob, "→ keyingi hisob", vaqt (boshqa kun bo'lsa sanasi bilan), komissiya. Bosilsa oyna: sana va vaqt (`Glidirak`), komissiya (40-band qismi), "Tayyor", "Yo'ldan olib tashlash". "Tayyor" bosilmasa o'zgarish saqlanmaydi.

### 69.2. Qoidalar
- O'tkazma summasi = to'lov hisobidan chiqadigan asosiy summa; bo'lib to'lashda (54) ulushlar bilan to'liq summa. Xarajatning o'z komissiyasi qo'shilmaydi. Tahrirda summa o'zgarsa, bo'lib to'langan farq saqlanadi.
- Komissiya har o'tkazmaning "Qayerdan" hisobidan (40-band qoidasi va eslab qolish kaliti).
- Vaqt tegilmaguncha xarajat vaqtiga ergashadi. Oldingisidan erta, xarajatdan kech yoki kelajakda bo'lmaydi (teng bo'lishi mumkin). Xatoda qator qizil, hech narsa saqlanmaydi (`Calc.yolTekshir`).
- **§50:** har hisobga JAMI ta'sir (`Calc.yolAmali`, `amalTasiri` turi `yol`), pul yurgan tartibda. To'lov hisobida pul kam bo'lsa ham bloklanmaydi, birinchi hisobda yetmasa bloklanadi.
- Oxirgi yo'l: `localStorage` `moliya-pul-yoli-oxirgi` = `{ to'lovHisobId: [hisobId] }`, vaqtsiz, faqat shu qurilmada.

### 69.3. Ma'lumot
- Yo'l o'tkazmasi: oddiy `otkazma`, `bog_id` = xarajat id si. Uning komissiyasi: `bog_id` = o'tkazma id si. Hisobot, byudjet, statistika o'zgarmagan (faqat xarajat va komissiya kiradi).
- `Data.otkazmaniSaqlash(yozuv, kom, qarzlar, yol)`: hammasi bitta tranzaksiyada. `yol` berilmasa mavjud yo'lga tegilmaydi; berilsa mavjud qatorlar qayta ishlatiladi, ortiqchasi mantiqiy o'chadi. Xarajat boshqa turga o'tsa yo'l ketadi. `yaratilgan` xarajatnikidan bir necha ms oldin: bir daqiqada ham tartib saqlanadi.
- O'chirish va "Bekor qilish" hamma avlodni qamraydi (`Calc.yozuvAvlodlari`). "O'chirilganlar"da bitta qator; qaytarishda xarajat bilan BIRGA o'chirilgan (`updated_at` farqi 1 daqiqagacha) o'tkazmalar qaytadi. Yo'lidagi hisob o'chirilgan bo'lsa faqat xarajat qaytadi. Tirik xarajat yo'lidan olib tashlangan o'tkazma bu ro'yxatda ko'rinmaydi.
- **Sinxron:** `SinxronSof.otaOldin` endi chuqurlik bo'yicha tartiblaydi (xarajat → o'tkazma → komissiya); `yuklash.js` ham shuni ishlatadi.

### 69.4. Ko'rinishlar
- **Tarix:** xarajat ostida yig'ilgan "A → B → C" qatori; bosilsa o'tkazmalar (vaqt, summa) va komissiyalar; ichki qator xarajat tahririni ochadi. Boshqa kundagi o'tkazma o'z kunida ham alohida qator (kun jami to'g'ri bo'lsin). Xarajat filtrdan o'tmasa, mos o'tkazma alohida qator.
- **Vaqt mashinasi (68):** har yo'l o'tkazmasi o'z vaqtida alohida qadam (komissiyasi bilan).
- "Oxirgi ishlatilgan hisob" `bog_id` li yozuvlarni hisobga olmaydi.

### 69.5. Sinov
- `tests.html?faqat=pul yo'li` (8 ta): zanjir, vaqt tartibi, §50, eslab qolish, Tarix/Vaqt mashinasi/eksport, baza (saqlash, tahrir, o'chirish, qaytarish, atomarlik), sinxron (soxta server, ikki qurilma).
- `tools/pul-yoli-brauzer-sinovi.js`: haqiqiy ilova, 360 px, yorug' va qorong'i.
- **Tekshirilmagan:** haqiqiy telefon, haqiqiy Supabase serveri, haqiqiy Excel.

### 69.6. Qabul qilingan taxminlar va cheklovlar
- Qarz va daromad uchun yo'l, Gap kartasida yo'l va nomlangan yo'llar ro'yxati yo'q.
- Kun sarlavhasidagi va "N ta yozuv topildi" soni o'tkazma va komissiyalarni ham sanaydi (komissiyadagi mavjud qoida kabi).
- Yo'ldan o'tkazma olib tashlanib, xarajat bir daqiqa ichida o'chirilsa, qaytarishda o'sha o'tkazma ham qaytishi mumkin.
