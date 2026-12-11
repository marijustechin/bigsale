# QUALITY.md

> **Kokybės vartai.** Biudžetai ir testai, kurių negalima apeiti.
> **Versija:** 3.2 · **Data:** 2026-12-11

---

## 1. Kokybės vartai

Kiekvienas pakeitimas turi praeiti:

1. `pnpm check` – `db:test:prepare` + typecheck + lint + test + build, 0 klaidų. Naudoja atskirą `TEST_DATABASE_URL` (`*_test`) bazę.
2. `pnpm test:e2e` – Playwright kritiniai srautai (kai yra UI).
3. UI atveju – Lighthouse ir axe biudžetuose.
4. Užduoties priėmimo kriterijai – įvykdyti.
5. Įrodymai pateikti (komandos rezultatas, matavimas, ekranas).

Nepraėjus – darbas nebaigtas. Išimtys fiksuojamos užduotyje su priežastimi ir terminu.

## 2. AI kokybė

### 2.1 Klaidų klasės

Vieno bendro „2 % klaidų“ nepakanka. Skiriame:

| Klasė | Pavyzdžiai | Reakcija |
|---|---|---|
| **Kritinė** | Neteisingas modelis, išgalvota specifikacija, pavojinga prekė, neteisinga būklė, kaina už politikos ribų | Blokuoja publikavimą; taisoma nedelsiant |
| **Nekritinė** | Aprašymo stilius, SEO formuluotė, trūkstamas neesminis atributas | Registruojama; taisoma periodiškai |

**Kritinių klaidų tikslas – 0.** Nekritinės – matuojamos atskirai.

### 2.2 Auksinis rinkinys

- **2A kalibracija:** 3–5 realios prekės, ≥ 3 kategorijos, visi trys režimai.
- **2B auksinis rinkinys:** 20–30 realių Eimanto prekių, 4+ kategorijos.
- Rankiniu būdu patvirtinti: modelis, pagrindiniai atributai, būklė, orientacinė kaina.
- Naudojamas modeliams lyginti ir regresijai.
- Laikomas DB / `docs/tasks/BS-001-data/`, be asmens duomenų.

### 2.3 Metrikos

| Metrika | Tikslas |
|---|---|
| Identifikacijos tikslumas (modelis / barkodas) | ≥ 95 % |
| Kritinės klaidos | 0 |
| Nekritinės klaidos | ≤ 10 % |
| Kainos pasiūlymas politikos ribose | 100 % |
| Kainos šaltiniai | 100 % |
| Faktų su šaltiniu dalis | 100 % (arba „nežinoma“) |
| Aprašymo komercinė kokybė | ≥ 4 / 5 |
| Lietuvių kalbos kokybė | ≥ 4 / 5 |
| Žmogaus laikas vienai prekei | matuojama, neįsipareigojama |
| Vidutinis apdorojimo laikas | matuojama, neįsipareigojama |
| AI kaštas vienai prekei | pagal kelią A–D |

### 2.4 Eksperimento protokolas

### 2.5 Būklės testų teiginiai

- „Patikrinta“ / „testuota“ galima rašyti **tik** kai yra fizinio testo įrašas: testas, rezultatas, data, atlikėjas.
- Vizuali apžiūra – atskira kategorija, ne fizinis testas.
- Nėra testo – rodoma „Fiziniai testai neatlikti“.
- Reikšmingi defektai – virš pirkimo veiksmo, ne tik suskleistoje dalyje.
- Demo prototipe testų įrašai aiškiai pažymėti kaip demonstraciniai.

### 2.6 AI tiekėjas ir biudžetas

- Pagrindinis modelis – **OpenAI `gpt-6.2-sol`**; Gemini ne pagrindinis.
- `AI_ENABLED=false` numatytas; realūs kvietimai tik su aiškia vėliava.
- 2A lubos – **$5**; 2B – **$30** atskirai, tik Marijui patvirtinus.
- Kiekvienas kvietimas – `exp_costs` įrašas; prieš kvietimą – biudžeto patikra.
- 80 % biudžeto sunaudota ir run'ai nebaigti → stop.
- Jokių mokamų kvietimų be patvirtinto biudžeto ir OpenAI projekto / EU residency sąlygų.

Žr. `docs/tasks/BS-001-AI-INTAKE-LAB.md`: 20–30 prekių, 2–3 modeliai, 4+ kategorijos, kaštų ir klaidų registravimas.

## 3. Našumas

| Metrika | Tikslas (p75 mobilus) |
|---|---|
| LCP | ≤ 2,0 s |
| INP | ≤ 150 ms |
| CLS | ≤ 0,05 |
| TTFB | ≤ 0,8 s |
| Pirmo įkėlimo JS | ≤ 120 KB gzip |
| CSS | ≤ 40 KB gzip |
| Šriftai | ≤ 90 KB |
| Trečiųjų šalių skriptai | 0 |

- LCP vaizdas – `priority`, ne `lazy`.
- AVIF/WebP, `sizes`, blurhash.
- Šriftai – savo hostinami, `latin-ext`.
- Admin UI kliento bundle’e nėra Zod (D-036); pirmo įkėlimo JS – QUALITY biudžete.
- Lighthouse CI kiekviename UI PR.

## 4. Prieinamumas

- **WCAG 2.2 AA.**
- 2.4.11 fokusas nepadengtas; 2.5.7 tempimas; 2.5.8 24×24 (mes 44); 3.3.7 perteklinis įvedimas; 3.3.8 prieinamas autentifikavimas; 3.2.6 nuosekli pagalba.
- Semantinis HTML, etiketės, klaidos tekstu, `aria-live`.
- Klaviatūra, 200 % zoom, `prefers-reduced-motion`.
- axe: 0 „serious“ / „critical“.
- Rankinis testas kiekviename release: NVDA + VoiceOver + klaviatūra.

## 5. SEO

- Server-rendered turinys; unikalūs `title` / `description`.
- `canonical`, `hreflang` (kai bus EN).
- `sitemap.xml`, `robots.txt`.
- JSON-LD: `Organization`, `WebSite`, `BreadcrumbList`, `Product` + `Offer`.
- `AggregateRating` – tik su tikrais atsiliepimais.
- **Merchant Center feed – P1, iki komercinio paleidimo.** Ne P2.
- **Išparduotų prekių URL politika:**
  - Jei prekė unikali ir nebegrįš – 301 į kategoriją / panašią prekę.
  - Jei modelis pasikartos – palikti puslapį su „laikinai išparduota“ ir panašiais.
  - Nekurti tūkstančių puslapių, kuriuos vėliau reikės šalinti.
- Kategorijų puslapiai – ilgalaikis SEO pagrindas.
- Jokių „soft 404“.

## 6. Testavimas

| Lygis | Įrankis | Apimtis |
|---|---|---|
| Unit | Vitest | Pinigai, PVM, nuolaidos, likučiai, validacija |
| Integracija | Vitest + Postgres | Užklausos, transakcijos, rezervacijos, idempotencija; auth/sesijos/CSRF, slaptažodžio keitimas ir kitų sesijų trynimas, multipart validacija, media būsenos |
| E2E | Playwright | Katalogas → PDP → krepšelis → checkout; admin; grąžinimas; login → capture → įkėlimas → „pridėti kitą“; „Mano paskyra“ / slaptažodžio keitimas |
| Worker | Vitest + sharp | EXIF/GPS šalinimas, orientacija, proporcijos, idempotentinis `media.process` |
| A11y | axe | Visi E2E puslapiai |
| AI | BS-001 protokolas | Tikslumas, klaidos, kaštai, trukmė |

Kritiniai E2E:
1. Admin: `Pridėti prekę` → nuotraukos → įkėlimas → `Pridėti kitą`.
2. Admin: vienu veiksmu paleistas AI; etalonas ir A/B/C – neprivalomi (D-040).
3. Admin: prekės kortelė su šaltiniais, trūkstamais faktais, trukme ir kaštu matoma; rezultatą galima priimti arba palikti pastabą.
4. Svečio pirkimas iki patvirtinimo.
5. Mokėjimo atmetimas ir pakartotinis bandymas.
6. Vėlyvas mokėjimas po rezervacijos.
7. Paskutinis vienetas dviem pirkėjams.
8. AI išimtis neblokuoja kitų prekių.
9. Grąžinimas → nauja būklė → relist.

## 7. Saugumas

- Argon2id, sesijos DB, `__Host-bigsale_session` produkcijoje, CSRF `Origin` allowlist.
- Slaptažodžio keitimas: dabartinio patikra, naujas bent 8 simboliai, kitų sesijų panaikinimas.
- 2FA admin, audit log.
- CSP nonce, HSTS, `Referrer-Policy`, `Permissions-Policy`.
- Webhook parašai, idempotencija.
- Rate limiting.
- Įkėlimai: MIME, dydis, `sharp`, EXIF.
- Prompt injection: interneto turinys – duomenys.
- Backup + restore testas kas mėnesį.

## 8. Definition of Done

1. Atitinka užduoties priėmimo kriterijus.
2. Testai parašyti ir žali.
3. Biudžetai ir a11y OK.
4. Tuščios / klaidos / įkėlimo būsenos apdorotos.
5. Veikia 360 px, klaviatūra, 200 % zoom.
6. LT tekstai peržiūrėti.
7. Analitikos įvykis, jei tai vartotojo veiksmas.
8. Dokumentas atnaujintas tame pačiame PR.
9. Jokių naujų priklausomybių be pagrindo.

## 9. Release checklist

- Migracijos išbandytos staging.
- Backup prieš deploy.
- Smoke testas: namai, PLP, PDP, krepšelis, checkout.
- Webhook'ai pasiekiami.
- Sitemap / robots / canonical.
- El. laiškai.
- Monitoringas.
- Teisiniai puslapiai.
- Rollback planas.

## 10. Priežiūra

- Kasdien: 5xx, webhook'ai, eilės, AI kaštai.
- Kas savaitę: RUM p75, konversija, išimtys.
- Kas mėnesį: priklausomybės, backup restore, AI klaidų auditas.
- Kas ketvirtį: pilnas a11y ir SEO auditas.

## 11. Analitika

- Pirmosios šalies įvykiai: `view_item_list`, `select_item`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info`, `purchase`, `search`.
- Jokių asmens duomenų; IP nesaugomas; `visit_id` – atsitiktinis, susietas su krepšelio sesija.
- 90 d. neapdorotų įvykių retencija; agregatai – ilgiau.
- Jokių GA4 / pikselių MVP. Atsiradus rinkodaros įrankiams – Consent Mode v2 ir lygiavertė „Atmesti“.
- Admin suvestinė: srautas, konversija, paieška be rezultatų, AI kaštai.
