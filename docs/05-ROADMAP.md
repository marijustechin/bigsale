# 05 · Veiksmų planas

> **Statusas:** v1.0
> **Atnaujinta:** 2026-12-09
> **Trukmė iki paleidimo:** ~12 savaičių (priklauso nuo asortimento ir teisinių tekstų)

---

## 1. Principai

- Kiekvienas etapas baigiasi **veikiančiu, ištestuotu prieaugiu**, ne „beveik baigtu“ moduliu.
- Etapo neperkeliame, kol neįvykdyti išėjimo kriterijai.
- Dokumentai atnaujinami tame pačiame etape, kuriame keičiasi elgsena.
- Savaitinis demo – kiekvieną penktadienį, net jei parodyti tik vieną srautą.

## 2. Etapai

### M0 · Pagrindai (1 sav.)

**Tikslas:** tuščias projektas virsta veikiančia karkasine aplikacija su kokybės vartais.

**Darbai:**
- Git repo, `pnpm`, Node 26, TypeScript strict, ESLint/Prettier.
- Next.js 16.5 scaffold, `src/` struktūra, Tailwind 4.3, dizaino tokenai.
- Docker Compose (web, db, caddy), `Dockerfile`, `.env.example`, env validacija per Zod.
- PostgreSQL 18 + Drizzle schema bazė, migracijų įrankis, `seed.ts` karkasas.
- Vitest, Playwright, axe, Lighthouse CI, CI pipeline.
- `/api/health`, bazinis layout'as (header, footer, bottom nav), 404/500.
- `AGENTS.md` ir `docs/` – patvirtinti.

**Išėjimo kriterijai:**
- `docker compose up` lokaliai paleidžia parduotuvės karkasą.
- CI žalias: typecheck, lint, test, build.
- Dizaino tokenų puslapis `/_design` rodo spalvas, tipografiją, komponentų pavyzdžius.
- ADR-001…016 priimti.

---

### M1 · Katalogas (3 sav.)

**Tikslas:** pirkėjas gali naršyti, filtruoti, ieškoti ir atsidaryti produktą.

**Darbai:**
- DB: kategorijos, prekės ženklai, produktai, variantai, atributai, media, likučiai.
- Admin užuomazga: produktų ir variantų kūrimas (be pilno admin UI – per seed ir minimalią formą).
- PLP: tinklelis, filtrai, rūšiavimas, puslapiavimas, aktyvūs filtrai, tuščia būsena.
- PDP: galerija, variantai, likutis, pristatymo blokas, accordion, panašūs.
- Paieška: Postgres FTS + trigram, paieškos overlay, pasiūlymai.
- Nuotraukų pipeline: `sharp` variantai, AVIF/WebP, blurhash, `next/image`.
- SEO: meta, canonical, JSON-LD (`Product`, `Offer`, `BreadcrumbList`).
- Analitika: `view_item_list`, `select_item`, `view_item`, `search`.
- A11y ir našumo pagrindai.

**Išėjimo kriterijai:**
- 60 demo produktų matomi, filtruojami pagal dydį/spalvą/ kainą/prekės ženklą.
- Paieška randa pagal pavadinimą, prekės ženklą ir SKU; klaidos toleruojamos.
- Lambda/Lighthouse: PLP ir PDP ≥ 90 mobilus; LCP ≤ 2,0 s lokaliai.
- axe: 0 „serious“ PLP, PDP, paieškoje.
- URL keičiasi su filtrais; „atgal“ atkuria būseną.

---

### M2 · Krepšelis ir checkout (3 sav.)

**Tikslas:** pirkėjas gali saugiai nusipirkti. Tai pats rizikingiausias etapas.

**Darbai:**
- Krepšelis: svečio tokenas, kiekiai, šalinimas, nuolaidos kodas, likučių patikra, sujungimas prisijungus.
- Checkout: 3 blokai, adresas, pristatymo būdai, paštomatų pasirinkimas, suvestinė.
- Užsakymai: DB modelis, numeracija, snapshot'ai, būsenos.
- Mokėjimai: `PaymentProvider` adapteris; Stripe hosted Checkout; Paysera; PayPal.
- Webhook'ai: parašai, idempotencija, retry, logai.
- Atsargų rezervacija 15 min.; TTL darbas.
- El. laiškai: patvirtinimas, klaida, išsiuntimas.
- Analitika: `add_to_cart`, `view_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info`, `purchase`.

**Išėjimo kriterijai:**
- Sandbox pirkimas baigiamas su visais trimis teikėjais.
- Dvigubas paspaudimas nesukuria dviejų užsakymų.
- Pakartotinis webhook'as neapdoroja užsakymo antrą kartą.
- PVM ir sumos sutampa su rankiniu skaičiavimu 20 atvejų.
- Nesėkmės scenarijus grąžina pirkėją į checkout'ą su išsaugotu krepšeliu.
- El. laiškas gaunamas (staging SMTP).

---

### M3 · Paskyros, norai, admin (3 sav.)

**Tikslas:** savininkas valdo parduotuvę, pirkėjas grįžta.

**Darbai:**
- Auth: registracija, prisijungimas, reset, sesijos, Argon2id.
- Paskyra: užsakymų istorija, adresai, norai, ištrynimas.
- Norai: svečio saugojimas, sujungimas, puslapis.
- Admin: produktai/variantai/media, likučiai su audit log, užsakymai, klientai, nuolaidos, RBAC + TOTP.
- Admin suvestinė: užsakymai, pajamos, AOV.
- Turinio puslapiai (MDX).

**Išėjimo kriterijai:**
- Admin sukuria produktą su 3 variantais ir 4 nuotraukomis – jis pasirodo PLP per ≤ 1 min.
- Admin apdoroja užsakymą: patvirtina, įveda sekimo numerį, pažymi išsiųstą.
- Klientas mato užsakymo istoriją ir statusą.
- Norai sujungiami prisijungus be praradimų.
- Saugumo checklistė – 100 %.

---

### M4 · SEO, analitika, stabilizavimas (2–3 sav.)

**Tikslas:** parduotuvė paruošta realiam srautui ir teisinei atitikčiai.

**Darbai:**
- `sitemap.xml`, `robots.txt`, `hreflang` paruošimas, 301 taisyklės.
- Google Merchant Center feed (CSV/XML) ir sinchronizavimas.
- Analitikos suvestinė admin panelėje; RUM dashboard.
- Našumo hardening: vaizdų auditas, bundle analizė, INP testai.
- Pilnas a11y auditas (axe + rankinis + screen reader).
- Teisiniai puslapiai: taisyklės, privatumas, slapukai, grąžinimas, pristatymas.
- Backup/restore pratybos; staging aplinka; monitoringas.
- Apkrovos testas (bent 100 vienu metu naršančių; checkout 10/min).

**Išėjimo kriterijai:**
- Release checklistė – 100 %.
- RUM p75: LCP ≤ 2,0 s, INP ≤ 150 ms, CLS ≤ 0,05 staging'e.
- Atkūrimas iš backup'o – sėkmingas per ≤ 30 min.
- Teisiniai tekstai peržiūrėti.
- Merchant feed priimtas be klaidų.

---

### M5 · Paleidimas ir po jo

**Paleidimas:**
- DNS, TLS, produkciniai raktai, webhook'ų registracija.
- Smoke testas produkcijoje, monitoringas 24 h.
- Pirmieji realūs užsakymai stebimi rankiniu būdu.

**Po paleidimo (30/60/90 d.):**
- 30 d.: klaidų taisymas, konversijos funnel'io analizė, paieškos be rezultatų taisymas.
- 60 d.: atsiliepimai ir reitingai (jei savininkas nori), EN kalba, automatinės siuntų etiketės.
- 90 d.: A/B testai (PDP išdėstymas, checkout laukai), lojalumo karkasas, UCP/Merchant Center plėtra.

## 3. Prioritetų žemėlapis

| Savaitė | M0 | M1 | M2 | M3 | M4 |
|---|---|---|---|---|---|
| 1 | Karkasas, CI, tokens | | | | |
| 2 | | Katalogas DB, PLP | | | |
| 3 | | PDP, paieška | | | |
| 4 | | SEO, a11y, stabilizavimas | | | |
| 5 | | | Krepšelis, checkout forma | | |
| 6 | | | Mokėjimai, webhook'ai | | |
| 7 | | | El. laiškai, testai | | |
| 8 | | | | Auth, paskyra | |
| 9 | | | | Norai, admin | |
| 10 | | | | Admin, saugumas | |
| 11 | | | | | SEO, analitika |
| 12 | | | | | A11y, našumas, release |

## 4. Rizikos ir priklausomybės

| Rizika | Tikimybė | Poveikis | Mažinimas |
|---|---|---|---|
| Mokėjimo teikėjo smėlio dėžė neveikia / sutartis vėluoja | Vidutinė | M2 vėlavimas | Stripe pirmas; Paysera/PayPal – lygiagrečiai |
| Asortimento duomenų nėra laiku | Aukšta | M1 demo, bet ne realus | Demo seed + CSV importas |
| Teisiniai tekstai neparengti | Vidutinė | Paleidimas | Konsultacija M3 pabaigoje |
| Vienas kūrėjas | Aukšta | Tempas | AI agentai, griežta apimtis, jokių „nice to have“ |
| Paštomatų API kaita | Vidutinė | Checkout | Naktinis sync + rankinis sąrašas |
| Sezoninis srautas | Vidutinė | Našumas | Apkrovos testas M4 |

## 5. Ką reiškia „padaryta“ šiame projekte

Ne „kodas parašytas“, o: veikia produkciniame kelyje, turi testą, atitinka biudžetus, apdorotos klaidos, dokumentacija atnaujinta. Žr. [04-QUALITY.md §8](04-QUALITY.md#8-definition-of-done).
