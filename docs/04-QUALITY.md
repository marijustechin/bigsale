# 04 · Kokybė: našumas, prieinamumas, SEO, analitika, testai

> **Statusas:** v1.0 – vykdoma nuo M0
> **Atnaujinta:** 2026-12-09
> **Susiję:** [02-ARCHITECTURE.md](02-ARCHITECTURE.md) · [03-DESIGN-SYSTEM.md](03-DESIGN-SYSTEM.md)

---

## 1. Kokybės vartai

Kiekvienas pakeitimas, pretenduojantis į `main`, turi praeiti:

1. `pnpm typecheck` – 0 klaidų.
2. `pnpm lint` – 0 klaidų (įspėjimai – tik pagrįsti).
3. `pnpm test` – unit + integraciniai testai žali.
4. `pnpm test:e2e` – kritiniai srautai žali (PR lygiu – bent smoke).
5. `pnpm build` – produkcinis build be įspėjimų apie biudžetus.
6. Lighthouse CI – biudžetai §2 lentelėje.
7. `axe-core` – 0 „serious“/„critical“ pažeidimų pagrindiniuose puslapiuose.
8. Rankinė peržiūra: 360 px, klaviatūra, 200 % zoom.

Nepraėjus bent vienam punktui – PR nėra priimamas. Išimtys fiksuojamos PR aprašyme su priežastimi ir terminu.

## 2. Našumo biudžetai

### 2.1 Core Web Vitals (p75, mobilus)

| Metrika | Tikslas | Raudona linija | Pastaba |
|---|---|---|---|
| LCP | ≤ 2,0 s | 2,5 s | Oficialus „good“ slenkstis – 2,5 s; mūsų tikslas griežtesnis |
| INP | ≤ 150 ms | 200 ms | |
| CLS | ≤ 0,05 | 0,1 | |
| TTFB | ≤ 0,8 s | 1,2 s | |
| FCP | ≤ 1,5 s | 2,0 s | |

### 2.2 Ištekliai (pradinis puslapio įkėlimas)

| Išteklius | Biudžetas |
|---|---|
| Pirmo įkėlimo JS | ≤ 120 KB gzip |
| CSS | ≤ 40 KB gzip |
| Šriftai | ≤ 90 KB (2 failai, `latin` + `latin-ext`) |
| LCP vaizdas | ≤ 180 KB (AVIF) |
| Produkto kortelės vaizdas 640w | ≤ 60 KB |
| Užklausų skaičius iki LCP | ≤ 25 |
| Trečiųjų šalių skriptai | 0 |

### 2.3 Lighthouse (mobilus, `Slow 4G`, 4× CPU)

| Kategorija | Tikslas |
|---|---|
| Performance | ≥ 90 |
| Accessibility | 100 |
| Best Practices | ≥ 95 |
| SEO | 100 |

### 2.4 Kaip matuojame

- **RUM:** `web-vitals` → `navigator.sendBeacon('/api/analytics', …)`; saugoma `events` lentelėje be asmens duomenų; p75 skaičiuojamas pagal įrenginio tipą ir maršrutą. Prieš paleidžiant – stebime staging.
- **Laboratorija:** Lighthouse CI kiekviename PR trims maršrutams: `/`, PLP pavyzdys, PDP pavyzdys; slenksčiai – `lighthouserc.json`.
- **Tikras tinklas:** kartą per mėnesį WebPageTest iš Vilniaus, 4G, „Moto G“ profilis.
- **CrUX:** kai sukaupta pakankamai srauto (≥ 3 mėn.), lyginame su RUM; neatitikimą tiriame.

### 2.5 Technikos, kuriomis pasiekiame biudžetą

- PDP/PLP – prerenderintas shell'as (Cache Components), kaina/likutis – streaminami.
- LCP vaizdas – pirmame HTML, `fetchpriority="high"`, niekada `loading="lazy"`.
- Visi vaizdai – `next/image` su `sizes`, AVIF/WebP, iš anksto sugeneruoti variantai.
- Šriftai – `next/font/local`, tik reikalingi svoriai, `preload` vienam.
- Jokių trečiųjų šalių skriptų; mokėjimai – redirect.
- Kliento komponentai – tik sąveikai; sąrašai ir kainos – RSC.
- Optimistinis krepšelis: UI atsinaujina iškart, serveris patvirtina fone.
- `content-visibility: auto` ilgiems sąrašams; `will-change` nenaudojamas be reikalo.
- Jokio layout shift: vaizdų ir skeletų matmenys rezervuoti iš anksto.

## 3. Prieinamumas

### 3.1 Standartas

**WCAG 2.2 AA** – minimalus reikalavimas. ES Prieinamumo aktas (EAA, Direktyva 2019/882) el. parduotuvėms taikomas nuo 2025-06-28. Mažos įmonės gali turėti išimtį (Art. 4(5)), tačiau ja **nesiremiame**: nacionalinis perkėlimas nepatikrintas, o prieinamumas pigiau įtaisomas iš karto.

### 3.2 WCAG 2.2 AA kontrolinis sąrašas

| Kriterijus | Ką darome |
|---|---|
| 1.3.1 Info ir santykiai | Semantiniai `header/nav/main/footer`, antraščių hierarchija, sąrašai |
| 1.4.3 Kontrastas | Tekstas ≥ 4,5:1; didelis ≥ 3:1 |
| 1.4.11 Ne teksto kontrastas | Formų rėmeliai, ikonos, fokuso žiedas ≥ 3:1 |
| 1.4.4 Teksto dydis | 200 % zoom be turinio praradimo |
| 2.1.1 Klaviatūra | Visos funkcijos pasiekiamos Tab/Enter/Space/ESC |
| 2.4.7 Matomas fokusas | 2 px `--focus`, offset 2 |
| 2.4.11 Fokusas nepadengtas | Lipnios juostos neturi uždengti fokusuoto elemento |
| 2.5.7 Tempimas | Galerija turi rodyklių mygtukus, ne tik swipe |
| 2.5.8 Tikslo dydis | ≥ 44×44 px (viršija 24 px minimumą) |
| 3.2.6 Nuosekli pagalba | „Pagalba“ / kontaktai toje pačioje vietoje visame checkout'e |
| 3.3.1 Klaidų identifikavimas | Klaida tekstu prie lauko + suvestinė viršuje |
| 3.3.7 Perteklinis įvedimas | Checkout'as neprašo duomenų antrą kartą |
| 3.3.8 Prieinamas autentifikavimas | Slaptažodžių tvarkyklės, įklijavimas, jokio „CAPTCHA“ |
| 4.1.2 Vardas, rolė, reikšmė | Native elementai, `aria-*` tik kur reikia |

### 3.3 Testavimas

- **Automatinis:** `@axe-core/playwright` kiekviename E2E scenarijuje; Lighthouse a11y = 100.
- **Rankinis kiekviename release:** klaviatūra per visą checkout'ą; NVDA (Windows) ir VoiceOver (iOS) pagrindiniuose srautuose; 200 % zoom; `prefers-reduced-motion`.
- **Turinys:** alt tekstai, antraštės, formų etiketės, klaidų tekstai – tikrinami kartu su PR.
- **Regresija:** a11y checklistė – `docs/` priede arba Issue šablone.

## 4. SEO

### 4.1 Techninis pagrindas

- Server-rendered turinys; jokio turinio, kurio nematytų crawler'is.
- Unikalūs `title` (≤ 60 simb.) ir `description` (≤ 155 simb.) kiekvienam PLP/PDP.
- `canonical` kiekviename puslapyje; filtrų URL – `noindex, follow`, jei nesukuria unikalios vertės.
- `hreflang` (`lt`, `en`) – kai atsiras EN.
- `sitemap.xml` su `lastmod`; `robots.txt` su sitemap nuoroda.
- 404 ir 500 – savi puslapiai; seni URL – 301.
- Jokio „soft 404“; tuščia paieška – `noindex`.

### 4.2 Structured data

- `Organization` (pavadinimas, logotipas, kontaktai, `sameAs`).
- `WebSite` + `SearchAction`.
- `BreadcrumbList` PLP/PDP.
- `Product` + `Offer`: `price`, `priceCurrency`, `availability`, `itemCondition`, `shippingDetails`, `hasMerchantReturnPolicy`.
- `ItemList` PLP.
- `AggregateRating` – **tik** kai bus tikri atsiliepimai (MVP – ne).

### 4.3 Katalogas ir feed'ai

- Google Merchant Center feed (id, title, description, link, image_link, price, availability, brand, gtin/mpn, condition, shipping, return policy), sinchronizuojamas su katalogu.
- `llms.txt` – neprioritetas: Google oficialiai nurodo, kad jo nenaudoja. Nepažadame jo kaip funkcijos.
- AI crawler'iai: `robots.txt` sprendimas sąmoningas (leisti paieškos botams, blokuoti treniravimo – jei savininkas taip nuspręs).

### 4.4 Turinys

- Unikalūs lietuviški aprašymai; jokio mašininio „vandens“.
- Kategorijų aprašymai – 120–250 žodžių, žemiau produkto tinklelio.
- Vidiniai ryšiai: kategorija ↔ kolekcija ↔ produktas.
- Nuotraukų alt – aprašomieji, ne keyword stuffing.

## 5. Analitika

### 5.1 Principai

- **Pirmoji šalis.** Jokių GA4, Meta Pixel, TikTok Pixel MVP.
- **Be asmens duomenų.** `session_id` – atsitiktinis; IP nesaugomas; `user_id` – tik prisijungus, vidinis.
- **Minimalūs identifikatoriai.** Jokių trečiųjų šalių analitikos slapukų. Naudojamas pirmosios šalies atsitiktinis `visit_id`, susietas su krepšelio sesija; jokio kryžminio svetainių sekimo.
- **Retencija:** 90 dienų neapdorotų įvykių, agregatai – neribotai.

### 5.2 Įvykių schema

| Įvykis | Kada | Savybės |
|---|---|---|
| `view_item_list` | PLP / paieška | `list_id`, `list_name`, `items[]` (id, name, price, position) |
| `select_item` | Paspaustas produktas | `list_id`, `item_id`, `position` |
| `view_item` | PDP | `item_id`, `variant_id`, `price` |
| `add_to_cart` | Įdėta į krepšelį | `item_id`, `variant_id`, `quantity`, `value` |
| `remove_from_cart` | Pašalinta | `item_id`, `variant_id`, `quantity` |
| `view_cart` | Krepšelio puslapis | `value`, `items_count` |
| `begin_checkout` | Checkout atidarytas | `value`, `items_count` |
| `add_shipping_info` | Pasirinktas pristatymas | `shipping_method`, `value` |
| `add_payment_info` | Pasirinktas mokėjimas | `payment_method`, `value` |
| `purchase` | Apmokėta | `order_id`, `value`, `tax`, `shipping`, `items[]` |
| `search` | Paieška | `query`, `results_count` |
| `wishlist_add` | Širdis | `item_id` |

### 5.3 Privatumas

- Jokių el. pašto, vardo, adreso įvykiuose.
- IP – nesaugomas; jei reikia sesijų skirtumo, naudojamas dienos druska `hash(ip + salt)`.
- MVP planuojame be sutikimo juostos: nenaudojame rinkodaros slapukų, o `visit_id` būtinas krepšelio veikimui. Prieš paleidimą – teisinė peržiūra. Atsiradus marketingo pikselių – Consent Mode v2 ir juosta su lygiaverčiu „Atmesti“.
- Privatumo politika ir slapukų politika – privalomos, lietuvių k.

## 6. Testavimo strategija

### 6.1 Piramidė

| Lygis | Įrankis | Apimtis |
|---|---|---|
| Unit | Vitest | Pinigai, PVM, nuolaidos, krepšelio sumos, likučiai, slug, validacija |
| Integracija | Vitest + Testcontainers (Postgres) | Užklausos, transakcijos, rezervacijos, webhook idempotencija |
| E2E | Playwright | Katalogas → PDP → krepšelis → checkout → patvirtinimas; paskyra; norai; admin |
| A11y | axe-core | Visi E2E puslapiai |
| Vizualiniai | Playwright screenshot (neprivaloma) | Kortelė, PDP, checkout |

### 6.2 Kritiniai E2E scenarijai

1. Svečias: PLP → filtras → PDP → dydis → krepšelis → checkout → Stripe test kortelė → patvirtinimas.
2. Mokėjimo atmetimas → grįžimas į checkout → pakartotinis bandymas.
3. Prisijungimas → užsakymų istorija → adreso pridėjimas.
4. Norų sąrašas: pridėti svečiu, prisijungti, sujungti.
5. Admin: sukurti produktą su variantais → jis matomas PLP.
6. Webhook: pakartotinis `payment_intent.succeeded` neapdoroja užsakymo du kartus.
7. Likutis: paskutinis vienetas → rezervacija → antram pirkėjui nebeleidžia.

### 6.3 Duomenys

- `scripts/seed.ts` – deterministinis demo katalogas (≥ 60 produktų, 8 kategorijos, 5 prekės ženklai).
- Testai naudoja atskirą DB schemą ir transakcijas, kurios atsukamos.
- Jokio produkcijos duomenų kopijavimo į testus.

### 6.4 CI eiga

`install → typecheck → lint → unit → build → e2e (smoke) → lighthouse → axe`. Pilnas E2E – naktinis arba prieš release.

## 7. Saugumo kontrolinis sąrašas

- [ ] Slaptažodžiai – Argon2id; sesijos – DB, rotacija po prisijungimo.
- [ ] Admin – 2FA (TOTP), sesijos timeout 8 h, audit log.
- [ ] CSP su nonce; HSTS; `X-Content-Type-Options`; `Referrer-Policy`; `Permissions-Policy`.
- [ ] Server Actions – origin patikra; webhook'ai – parašas.
- [ ] Rate limiting: login, registracija, reset, paieška, checkout.
- [ ] Įkėlimai: MIME, dydis, `sharp` perkodavimas, EXIF šalinimas.
- [ ] SQL – tik parametrizuota; jokio `sql.raw` su vartotojo įvestimi.
- [ ] XSS – React escaping; `dangerouslySetInnerHTML` tik MDX su sanitizacija.
- [ ] Atviros peradresacijos – `returnUrl` tik iš allowlist.
- [ ] Priklausomybių audit – `pnpm audit` kas mėnesį; kritiniai – per 48 h.
- [ ] Backup'ai – užšifruoti, atkūrimo testas kas mėnesį.
- [ ] Jokie raktai kode ar `NEXT_PUBLIC_*`, išskyrus viešus identifikatorius.

## 8. Definition of Done

Užduotis „padaryta“, kai:

1. Veikia pagal PRD ir atitinka priėmimo kriterijus.
2. Parašyti testai (unit ir/ar E2E) naujai logikai.
3. `typecheck`, `lint`, `test`, `build` – žali.
4. Lighthouse ir axe – biudžetuose.
5. Apdorotos tuščios, klaidų ir įkėlimo būsenos.
6. Veikia 360 px, klaviatūra, 200 % zoom.
7. LT tekstai peržiūrėti; jokių „TODO“ vartotojo sąsajoje.
8. Jei tai vartotojo veiksmas – pridėtas analitikos įvykis.
9. Atnaujinta dokumentacija (PRD/architektūra/ADR), jei keitėsi elgsena.
10. Nėra naujų priklausomybių be ADR (išskyrus dev įrankius).

## 9. Release checklist

- [ ] Migracijos išbandytos staging kopijoje; atsarginė kopija prieš deploy.
- [ ] Smoke testas: namai, PLP, PDP, krepšelis, checkout su testine kortele.
- [ ] Webhook'ai pasiekiami ir parašai tikrinami.
- [ ] `sitemap.xml`, `robots.txt`, `canonical` – teisingi.
- [ ] El. laiškai siunčiami (bent vienas realus adresas).
- [ ] Monitoring alertai įjungti; `/api/health` žalias.
- [ ] Teisiniai puslapiai (taisyklės, privatumas, slapukai, grąžinimas) – publikavimo data.
- [ ] Rollback planas: ankstesnis image + DB migracijos suderinamumas.
- [ ] Pranešta savininkui: kas pasikeitė, ką stebėti.

## 10. Stebėsena ir priežiūra

- **Kasdien:** 5xx, webhook'ai, nepavykę darbai, lėčiausios užklausos.
- **Kas savaitę:** RUM p75, konversijos srautas, paieškos be rezultatų.
- **Kas mėnesį:** priklausomybių atnaujinimai, backup atkūrimo testas, išlaidų peržiūra.
- **Kas ketvirtį:** pilnas a11y auditas, WebPageTest, SEO peržiūra.
- **Kasmet:** slaptažodžių/raktų rotacija, disaster recovery pratybos.

## 11. Incidentų procedūra

1. **Nustatyti poveikį:** ar neveikia checkout'as, ar tik dalis katalogo.
2. **Sustabdyti blogėjimą:** rollback arba feature flag išjungimas.
3. **Pranešti:** savininkui per 15 min., jei paveiktas checkout'as.
4. **Išsaugoti įrodymus:** logai, webhook payload'ai, DB būsena.
5. **Ištaisyti ir patikrinti:** smoke testas, monitoringas 1 h.
6. **Po incidento:** trumpas įrašas `docs/06-DECISIONS.md` arba atskiras incidento dokumentas su priežastimi ir prevencija.

## 12. Naršyklių ir įrenginių matrica

Prioritetas A: iOS Safari 17+, Chrome Android 120+, Chrome/Safari macOS, Chrome/Edge Windows.
Prioritetas B: Firefox, Samsung Internet, iPad Safari.
Testuojami pločiai: 320, 360, 390, 430, 768, 1024, 1440, 1920.
