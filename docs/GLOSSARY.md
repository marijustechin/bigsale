# GLOSSARY.md

> **Terminai ir pavadinimų konvencijos.** Kad dokumentai, kodas ir UI reikštų tą patį.
> **Versija:** 2.6 · **Data:** 2026-12-14

---

## 1. Produkto terminai

| Lietuviškai | Angliškai / kodas | Reikšmė |
|---|---|---|
| Partija | `lot` | Pirkimo vienetas: tiekėjas, data, savikaina, kiekis |
| Įrašas | `listing` | Pardavimo vienetas, kurį mato pirkėjas |
| Vienetas | `listing_unit` | Fizinis daiktas su savo būkle, nuotraukomis, vieta |
| Variantas | `variant` | Dydis / spalva / kitas pasirinkimas |
| Būklė | `condition` | Daikto fizinė būklė (Nauja … Dalys) |
| Priežastis | `discount_reason` | Pardavimo tipas (stock, pakuotė, naudota); ne viešas „kodėl pigiau“ |
| Savikaina | `cost` | Partijos vieneto savikaina |
| Kaina | `price` | Pardavimo kaina, bruto, centais |
| Vidinė kainų istorija | `price_history` | Append-only audito / teisinis žurnalas; **nepublikojama** |
| Rezervacija | `reservation` | Laikinas likučio užblokavimas |
| Išimtis | `exception` | Prekė, kurios AI neapdorojo patikimai |
| AI paleidimas | `ai_run` | Vienas AI apdorojimo etapas |
| Šaltinis | `ai_source` | URL / dokumentas, pagrindžiantis faktą |
| Pasitikėjimas | `confidence` | AI užtikrintumo lygis |
| Autonomijos vartai | `autonomy gates` | Sąlygos, leidžiančios publikavimą be žmogaus |
| Kritinė klaida | `critical error` | Klaida, blokuojanti publikavimą |
| Periodinis auditas | `periodic audit` | Kokybės imtis, ne nuolatinė peržiūra |
| Radaras | `radar` | Pirkėjo poreikio pranešimas, kai atsiranda prekė |
| Išmanusis krepšelis | `smart cart` | Pasiūlymas, kaip pasiekti slenkstį / sutaupyti |
| Kainos kelias | `price path` | **Nebenaudojama** (D-021) |
| Būklės ir komplektacijos blokas | `condition details` | Suskleistas PDP blokas: būklė, defektai, komplektacija, testai |
| Būklės testas | `condition_test` | Faktinis fizinis testas: rezultatas, data, atlikėjas |
| Nuotraukų galerija | `media gallery` | Rikiuotos prekės nuotraukos; pirmoji – pagrindinė |
| Mėgstamos | `wishlist` | Išsaugotų prekių sąrašas (vietoje „Norų“) |
| Komercinės kolekcijos | `commercial collections` | Savaitės akcijos, biudžetas, prekės ženklai, naujausios |
| Admin intake | `admin intake` | Prekės įvedimas per admin UI: nuotraukos, optional laukai, įkėlimas |
| Mano paskyra | `account` | Prisijungusio admin el. paštas ir slaptažodžio keitimas (`/admin/account`) |
| Slaptažodžio keitimas | `change password` | Dabartinio patikra, naujas ≥8 simboliai, kitų sesijų panaikinimas |
| Intake prekė | `intake_item` | Darbuotojo įkelta prekė iki AI; neturi pavadinimo, kategorijos ar pardavimo kainos |
| Intake nuotrauka | `intake_photo` | Prekės originalas ir apdoroti `main` / `thumb` failai |
| Reikia dėmesio | `needs_attention` | Būsena, kai dalis nuotraukų neapdorotos; UI siūlo „Bandyti dar kartą“ |
| Idempotencijos raktas | `Idempotency-Key` | UUID v4, kuris pakartotinį įkėlimą susieja su ta pačia preke |
| Media procesas | `media.process` | pg-boss job'as: orientacija, EXIF/GPS šalinimas, main + thumb |
| Eksperimento run | `exp_run` | Vienas AI bandymas su konkrečiu režimu A/B/C |
| Katalogas | `catalog` | Publikuotų ir juodraščių prekių visuma (`/admin/products`, `/api/store/*`) |
| Produktas | `product` | Vienas katalogo įrašas, 1:1 su `intake_item`; pirkėjo kortelė + vidinės pastabos |
| Vitrina | `storefront` | Pirkėjo puslapiai `/`, `/prekes`, `/prekes/[id]` |
| Publikavimo vartai | `publication gates` | `evaluateProductPublication`: būtini laukai, nuotrauka, būklė, 0 saugos vėliavų |
| Juodraštis | `draft` | Produktas, kurio nepraėjo vartai arba administratorius dar nepaskelbė |
| Paslėpta | `hidden` | Anksčiau paskelbtas produktas, laikinai nerodomas vitrinoje |
| Automatinis intake | `auto_intake` | Po `media.process` automatiškai sukuriamas režimo C AI run (kai `AI_ENABLED=true`) |
| Vidinės AI pastabos | `internal_notes` | Šaltiniai, warnings, missingInformation, `blockingIssue`, kainos pagrindimas; **tik adminui** |
| Saugos įspėjimas | `safetyFlags` | Įprastas pirkėjui rodomas gaminio įspėjimas (smulkios detalės, 10+); neblokuoja publikavimo |
| Draudimo priežastis | `blockingIssue` | Konkretus LLM nustatytas pagrindas neparduoti (nesaugu / draudžiama / neatitinka reikalavimų); blokuoja publikavimą |
| AI atmintis | `app_meta.ai_memory` | Vienas admin tekstas, pridedamas prie kiekvienos prekės AI užklausos; keičiamas `/admin/settings` |
| Laboratorija | `lab` | Atskira BS-001 eksperimentų zona (`/admin/lab`), ne darbuotojo intake |
| Mock AI | `mock adapter` | Deterministinis AI adapteris be tinklo ir mokamų kvietimų |
| Etalonas | `ground_truth` | Nepriklausomas žmogaus atsakymas; **neprivaloma** priemonė (D-040), ne vartai |
| Režimas A/B/C | `input_mode` | Minimalus / informatyvus / praturtintas įvesties rinkinys |
| API | `apps/api` | NestJS + Fastify domeno servisas |
| Worker | `apps/worker` | pg-boss foninių užduočių procesas |

## 2. Techniniai terminai

| Terminas | Reikšmė |
|---|---|
| RSC | React Server Components |
| Server Action | Serverinė mutacija iš formos / kliento |
| PPR | Partial Prerendering – statinis shell + streaminami duomenys |
| ISR | Incremental Static Regeneration |
| RUM | Real User Monitoring |
| CWV | Core Web Vitals (LCP, INP, CLS) |
| L3 | Autonomijos lygis: AI publikuoja be nuolatinės žmogaus peržiūros |
| ADR | Architecture Decision Record |
| DoD | Definition of Done |
| pg-boss | Darbų eilė PostgreSQL pagrindu |

## 3. Pavadinimų konvencijos

**Kodas:**
- Failai / katalogai – `kebab-case` (`product-card.tsx`).
- Kintamieji / funkcijos – `camelCase`; tipai / komponentai – `PascalCase`; konstantos – `SCREAMING_SNAKE_CASE`.
- DB lentelės / stulpeliai – `snake_case`, lentelės – daugiskaita (`listings`, `order_items`).
- Server Actions – veiksmažodis + objektas (`addToCart`, `placeOrder`).
- API – daugiskaita, `kebab-case` (`/api/webhooks/stripe`).

**Turinys:**
- LT URL – be diakritikos (`/moterims` nenaudojame; kategorijos pagal naują taksonomiją).
- UI tekstai – lietuvių k., raktai `messages/lt.json`.
- Valiuta – EUR, centais (`price_cents`).
- Datos – ISO 8601 UTC; atvaizdavimas `Europe/Vilnius`.

**Git:**
- Šakos: `feat/…`, `fix/…`, `docs/…`, `chore/…`.
- Commit: `type(scope): aprašymas`.
- PR: Ką / Kodėl / Kaip patikrinta / Rizika / Dokumentai.
