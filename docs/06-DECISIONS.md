# 06 · Sprendimų žurnalas (ADR)

> **Statusas:** gyvas dokumentas
> **Atnaujinta:** 2026-12-09
> **Formatai:** kiekvienas įrašas – ID, data, statusas, kontekstas, sprendimas, pasekmės.

Statusai: **Priimta** · **Pasiūlyta** · **Atmesta** · **Pakeista**.

---

## ADR-001 · Niša: kuruojamas madų outlet'as

**Data:** 2026-12-09 · **Statusas:** Priimta (rekomendacija; savininkas gali keisti)

**Kontekstas.** Projektas pradedamas tuščiame aplanke, niša nebuvo pasirinkta. Reikia krypties, kuri parodytų mobile-first UX ir leistų greitai paleisti MVP.

**Sprendimas.** BigSale – kuruojamas madų outlet'as (drabužiai, avalynė, aksesuarai) Lietuvos rinkai, 300–800 SKU startui.

**Pasekmės.** Katalogas – vizualus, su dydžio/spalvos variantais; reikia dydžių lentelių, grąžinimų proceso, sezoninių kolekcijų. Jei niša keičiama, keičiasi turinys ir demo duomenys, ne architektūra.

---

## ADR-002 · Savas commerce branduolys, ne SaaS platforma

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** Rinkoje yra Shopify, WooCommerce, Medusa, Saleor. Savininkas aiškiai atmetė trečiųjų šalių parduotuvės platformas ir WooCommerce kaip neefektyvų.

**Sprendimas.** Katalogas, krepšelis, užsakymai, klientai, nuolaidos, likučiai – mūsų kode ir PostgreSQL. Išoriniai – tik mokėjimai ir siuntų teikėjai per adapterius.

**Pasekmės.** Pilna kontrolė ir jokių platformos mokesčių, bet patys atsakome už order state machine, mokesčius, refundacijas, webhook idempotenciją. Tai pagrindinė projekto rizika, kompensuojama testais ir dokumentacija.

---

## ADR-003 · Next.js 16 monolitas

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** Reikia server-rendered, greito storefront'o ir admin panelės be atskiro API serviso.

**Sprendimas.** Vienas Next.js 16.5 (App Router, RSC, Cache Components) projektas: storefront, checkout, admin, webhook'ai. Server Actions – mutacijoms, route handlers – webhook'ams ir health.

**Pasekmės.** Mažiau judančių dalių, vienas deploy'us. Ribojimai: Next.js kešo semantika, serverless nebuvimas (self-hosted), didesnis bundle – valdomas biudžetais.

---

## ADR-004 · PostgreSQL 18 + Drizzle ORM

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** Reikia transakcijų, patikimo likučių valdymo, paieškos ir eilių be papildomų servisų.

**Sprendimas.** PostgreSQL 18, Drizzle ORM + drizzle-kit migracijos, pg-boss darbams.

**Pasekmės.** Viena būsena, vienas backup'as, SQL artimas kodas. Drizzle ekosistema mažesnė nei Prisma, bet lengviau kontroliuoti SQL ir migracijas.

---

## ADR-005 · Self-hosted VPS + Docker Compose

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** Savininkas pasirinko nepriklausomumą nuo platformų.

**Sprendimas.** VPS ES regione, Docker Compose: Caddy, web, worker, db, migrate. Jokių Vercel/Netlify.

**Pasekmės.** Mažesnė kaina ir pilna kontrolė, bet patys atsakome už TLS, atnaujinimus, backup'us, monitoringą ir downtime. Reikia runbook'o ir restore pratybų.

---

## ADR-006 · Hosted mokėjimo puslapiai, ne embedded

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** Stripe Elements/Embedded duoda geresnę konversiją, bet įtraukia trečiųjų šalių JS ir didina PCI plotą. Paysera ir PayPal bet kuriuo atveju – redirect.

**Sprendimas.** MVP – visi teikėjai per hosted redirect (Stripe Checkout Session, Paysera, PayPal). Express wallet mygtukai – S etape, tik jei išmatuojamas poreikis.

**Pasekmės.** Mažiau JS, vienodas srautas, mažesnis PCI. Didesnis peradresavimų skaičius – kompensuojama aiškiu grįžimu ir būsenos patikra serveryje.

---

## ADR-007 · Paieška PostgreSQL, ne atskiras servisas

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** Katalogas iki kelių tūkstančių SKU; Algolia/Meilisearch – papildomas servisas ir kaštai.

**Sprendimas.** `tsvector` + GIN + `pg_trgm` + `unaccent`, sinonimai `settings` lentelėje. Fasetai – SQL užklausos, kešuojamos 60 s.

**Pasekmės.** Jokių papildomų paslaugų, lietuviškos diakritikos normalizavimas. Sudėtingesnė relevencija nei dedikuotų variklių – priimtina MVP; jei katalogas augs > 10k SKU, peržiūra.

---

## ADR-008 · Pirmosios šalies analitika be trečiųjų šalių

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** GA4/Pixel – privatumo, našumo ir sutikimo našta; savininkas nori nepriklausomybės.

**Sprendimas.** Savi įvykiai į `events` lentelę, RUM per `web-vitals` į `/api/analytics`, admin suvestinė. Jokių trečiųjų šalių sekimo skriptų.

**Pasekmės.** Duomenys mūsų, jokios sutikimo juostos analitikai. Trūksta gatavų ataskaitų ir atribucijos – MVP pakanka; jei reikės marketingo, sprendžiama atskirai su Consent Mode v2.

---

## ADR-009 · Savo hostinami šriftai

**Data:** 2026-12-09 · **Statusas:** Priimta

**Sprendimas.** „Archivo“ ir „Inter“ variable `woff2`, `latin` + `latin-ext`, `next/font/local`. Jokių Google Fonts CDN.

**Pasekmės.** Privatumas, greitis, jokių trečiųjų šalių užklausų. Reikia sekti licencijas ir failų dydį (≤ 90 KB).

---

## ADR-010 · Tik LT MVP, bet i18n architektūra

**Data:** 2026-12-09 · **Statusas:** Priimta

**Sprendimas.** Turinys ir UI – lietuvių k.; `next-intl`, `[locale]` segmentas, `messages/lt.json` ir `en.json` karkasas. EN paleidžiama vėliau be perrašymo.

**Pasekmės.** Mažiau turinio darbų MVP, bet visi tekstai – iš message failų, jokio hardcode.

---

## ADR-011 · Svečio checkout'as – numatytasis

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** Baymard: 18 % pirkėjų apleidžia dėl priverstinės registracijos.

**Sprendimas.** Checkout'as be paskyros; paskyra siūloma patvirtinimo puslapyje. Registracija – ne daugiau kaip 3 laukai, jei pirkėjas pasirenka.

**Pasekmės.** Didesnė konversija, mažiau paskyrų – bet klientų bazė augs lėčiau; kompensuojama el. laiško rinkodara su sutikimu.

---

## ADR-012 · Atsiliepimai – ne MVP

**Data:** 2026-12-09 · **Statusas:** Priimta

**Sprendimas.** MVP nerenka atsiliepimų ir nenaudoja `AggregateRating`. Vietoj to – redakcinis turinys ir dydžių lentelės.

**Pasekmės.** Mažiau moderavimo ir teisinių niuansų. Atsiliepimai – M5, kai bus realių užsakymų.

---

## ADR-013 · Savas paštomatų pasirinkimas

**Data:** 2026-12-09 · **Statusas:** Priimta

**Sprendimas.** Teikėjų paštomatų sąrašai naktį sinchronizuojami į `pickup_points`; UI – savas miesto paieškos sąrašas. Jokių teikėjų žemėlapių skriptų.

**Pasekmės.** Greitis ir privatumas, vienodas UX. Sąrašai gali atsilikti iki 24 h – kompensuojama rankiniu taisymu admin panelėje.

---

## ADR-014 · Nulis trečiųjų šalių frontend skriptų

**Data:** 2026-12-09 · **Statusas:** Priimta

**Sprendimas.** Jokių chat widget'ų, pikselių, CDN šriftų, A/B įrankių, žemėlapių embed'ų. Išimtis – mokėjimo teikėjo puslapis po redirect.

**Pasekmės.** Geriausias įmanomas INP ir privatumas. Rinkodaros komandai reikės savų sprendimų (server-side feed'ai, ne JS).

---

## ADR-015 · Pinigai – sveikieji centai, bruto kainos

**Data:** 2026-12-09 · **Statusas:** Priimta

**Sprendimas.** Visos kainos – `integer` centais, EUR, bruto su 21 % PVM. PVM išskaičiuojamas iš bruto. Užsakymo eilutėse – kainos snapshot.

**Pasekmės.** Jokių slankiojo kablelio klaidų. Ataskaitose reikia atskirti neto/bruto – numatyta `tax_cents`.

---

## ADR-016 · WCAG 2.2 AA, nepaisant mikroomonės išimties

**Data:** 2026-12-09 · **Statusas:** Priimta

**Kontekstas.** EAA (2019/882) taikomas el. parduotuvėms nuo 2025-06-28; Art. 4(5) gali atleisti mikroomones, bet nacionalinis perkėlimas nepatikrintas.

**Sprendimas.** Statome pagal WCAG 2.2 AA nuo pirmo komponento. Išimtimi nesiremiame.

**Pasekmės.** Didesnis pradinis darbas (~5–8 % laiko), mažesnė rizika ir geresnė UX. Auditas – kiekviename release.

---

## ADR-017 · Cache Components / PPR katalogui

**Data:** 2026-12-09 · **Statusas:** Priimta

**Sprendimas.** PLP/PDP – prerenderintas statinis shell'as su `use cache`, kaina/likutis – streaminami per `<Suspense>`; revalidacija pagal žymas.

**Pasekmės.** Greitas TTFB ir LCP, dinaminiai duomenys be pilno SSR. Reikia disciplinos su `cacheTag` ir admin revalidacija.

---

## ADR-018 · El. paštas per SMTP, teikėjas – atviras

**Data:** 2026-12-09 · **Statusas:** Pasiūlyta

**Sprendimas.** Nodemailer + SMTP per env kintamuosius; MVP gali naudoti savo VPS relay arba laikiną išorinį relay. Galutinis sprendimas – iki M2.

**Pasekmės.** Lankstumas, bet reikia spręsti deliverability (SPF, DKIM, DMARC). Kol nenuspręsta – laiškai testuojami staging SMTP.

---

## Atviri sprendimai

| Klausimas | Terminas | Savininkas |
|---|---|---|
| SMTP: savas relay ar išorinis? | M2 | Lead + savininkas |
| Sąskaitų PDF MVP? | M3 | Savininkas |
| Venipak paštomatai – ar reikia? | M2 | Savininkas |
| Montonio vietoj Paysera? | M2 | Savininkas |
| Merchant Center feed – M4 ar po paleidimo? | M4 | Marketingas |
| 2FA privaloma visiems admin? | M3 | Lead |
| Dovanų įpakavimas? | M4 | Savininkas |
| AI crawler'ų politika `robots.txt` | M4 | Savininkas |

## Kaip keisti sprendimą

1. Naujas ADR su numeriu ir data.
2. Jei keičia ankstesnį – senajame įrašoma „Pakeista ADR-XXX“.
3. Atnaujinami susiję dokumentai (`02`, `03`, `04`, `05`) tame pačiame PR.
4. Jei sprendimas keičia apimtį – atnaujinamas `01-PRD.md` ir `00-PROJECT.md`.
