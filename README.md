# OnaTili Academy

Ona tili va adabiyotdan milliy sertifikatga mustaqil tayyorgarlik. Interfeys va materiallar o‘zbek tilida. Dastlabki talqin brauzerda ishlaydi.

[Manbalar](SOURCES.md) · [Qamrov](CURRICULUM.md) · [Audit](CONTENT_AUDIT.md) · [Reja](ROADMAP.md) · [Ish jurnali](PROGRESS.md)

**[Platformaga kirish](https://baba87-yaba.github.io/ona-tili-academy/) · [Diagnostika](https://baba87-yaba.github.io/ona-tili-academy/#practice/diagnostic) · [Batafsil hisobot](REPORT.md)**

## [Dekabr 2026 · Murakkab testlar](https://baba87-yaba.github.io/ona-tili-academy/#practice/december)

[1-variant](https://baba87-yaba.github.io/ona-tili-academy/#exam/21) va [2-variant](https://baba87-yaba.github.io/ona-tili-academy/#exam/22) uchun har birida 44 ta savol va 1 ta essega jami 180 daqiqa beriladi. Davom etayotgan sinov bo‘lsa, avval o‘sha ochiladi. Mashq rejimida sakkiz bo‘limdan istalganini alohida ishlash mumkin. [Kutubxonada](https://baba87-yaba.github.io/ona-tili-academy/#books) 2026-yil 1-apreldan keyingi tavsiyalar bor.

## Foydalanish

1. Sozlamalarda kunlik maqsad va imtihon sanasini tanlang. Ism kiritish ixtiyoriy.
2. O‘quv rejam orqali 13 savolli diagnostikani ishlang. Har bo‘limdan bir savol umumiy yo‘nalish beradi.
3. Darsda misolni bosib izohini ko‘ring. Oltita yakuniy savoldan beshtasiga to‘g‘ri javob bersangiz, dars yakunlanadi. Bu ichki o‘quv mezoni.
4. Xatolar daftariga qayting. Takrorlash kuni kelgan savollar mashqlarda ustunlik oladi. Kartochkalar o‘z bahongizga ko‘ra qaytadi.
5. Esse muharririda qoralamani matn sifatida yuklab olish mumkin. Sinov essesi alohida saqlanadi. Yangi sinovga o‘tishdan avval uni yuklab oling.

Ctrl+K qidiruvni ochadi. Esc qidiruv yoki mobil menyuni yopadi. Tab bilan boshqaruvlar orasida harakatlaning. Hisob ochish shart emas. Brauzerning localStorage xotirasi natijalarni shu qurilmada saqlaydi. Qurilmalar o‘rtasida sinxronlash yo‘q.

## Ishga tushirish

Node.js 24 va npm bilan sinovdan o‘tgan. E2E serveri uchun Python 3 kerak.

```bash
npm ci
npm run dev
```

## Tekshirish va qayta nashr

```bash
npm run audit:content
npm run build
npm test
npx playwright install chromium
npm run e2e
```

Mavjud Chromium uchun CHROME_PATH muhit o‘zgaruvchisini belgilang. Playwright oxirgi build natijasini dist papkasidan sinaydi. GitHub Pages manbasi gh-pages tarmog‘i ildizi. Yangilangan kodni main ga saqlagach, yozish huquqi bo‘lgan loyiha egasi quyidagi buyruq bilan saytni qayta joylaydi.

```bash
bash scripts/publish.sh
```

Skript tekshiruvlardan keyin dist tarkibini gh-pages ga yuboradi. Asosiy kodga va shaxsiy ma’lumotlarga server kerak emas. Savol kalitlari ham brauzerga yuklanadi. Mashq tizimi nazorat ostidagi imtihon uchun mo‘ljallanmagan.

## Ma’lumot tuzilishi

- src/data/plan.json mavzular tartibini belgilaydi. Bo‘lim va mavzu raqamlari dars ID sini beradi. Mavjud yozuvlarni qayta tartiblamang.
- december.json yangi variantlar, matnlar, muqobil kalitlar va izohlarni saqlaydi. guides.json mavzularni mashqlar bilan bog‘laydi. reading.json rasmiy ilovadagi 36 bandni saqlaydi. Avvalgi variantlar va qoralamalar uchun tartib saqlangan.
- lessons.json dars mazmuni, manba, tasniflar va misollarni saqlaydi. items satrida misol, toifa va ixtiyoriy xususiy izoh bor.
- questions.json satrlari dars ID si, savol, javob, izoh, ixtiyoriy band nomlari, variantlar va ularning izohlaridan iborat. Ko‘p qiymatlar tik chiziq bilan ajratiladi. Barqaror ID uchun yangi satrni oxiriga qo‘shing.
- labs.json, books.json, writing.json tahlil, asar va yozuv materiallarini saqlaydi. src/bank.ts va src/exam.ts tekshiruv, takrorlash va sinov tanlovini boshqaradi.
- O‘zgarishlardan keyin auditni qayta ishga tushiring. Rasmiy manba uchun havola, versiya va tekshiruv holatini qo‘shing.

Samarqand tasviri loyiha uchun sun’iy intellekt yordamida yaratildi. Shrift va kutubxonalar litsenziyalari [alohida faylda](public/THIRD-PARTY-NOTICES.txt).
