# ROADMAP.md

> **Eiliškumas.** Ką darome ir kokia tvarka. Funkcijų sąrašas – `BACKLOG.md`.
> **Versija:** 2.2 · **Data:** 2026-12-11

---

## 1. Principas

**AI administravimas yra pirmoji technologinė hipotezė, ne antras etapas.**

Krepšelį, katalogą, užsakymus ir mokėjimus vienaip ar kitaip realizuosime. Tačiau dar nežinome, kaip patikimai ir ekonomiškai LLM atpažins realias Eimanto prekes. Tai tikriname **prieš** statydami visą parduotuvę.

Pirmi du darbai gali vykti lygiagrečiai:

```
Fazė 0A: BS-001 2A → 2B          ─┐
Fazė 0B: Modern Pop prototipas    ─┼─→ Fazė 1 → Fazė 2 → Fazė 3 → Fazė 4
Fazė 0C: minimali reali sistema   ─┘
```

## 2. Fazė 0 – AI eksperimentas, prototipas ir minimali sistema

### 0A. BS-001 AI Product Intake Lab

- **2A:** 3–5 realios Eimanto prekės, ≥ 3 kategorijos; 1 modelis (`gpt-6.2-sol`); trys įvesties režimai; biudžetas iki $5.
- **2B:** 20–30 prekių, ≥ 4 kategorijos; 2–3 modeliai / metodai; biudžetas iki $30 atskirai.
- Eksperimentas vykdomas per realią admin sąsają ir DB, ne per JSON failus.
- Identifikavimas, specifikacijos, aprašymai, kainodara, kaštai, trukmė, klaidos.
- Rezultatas: `docs/tasks/BS-001-AI-INTAKE-LAB.md` + `BS-001-RESULTS.md`.

**Išėjimo kriterijai:**
- Kiekvienai prekei – rezultatas su šaltiniais arba „nežinoma“.
- Išmatuotas kaštas, trukmė, žmogaus laikas.
- Atskirtos kritinės ir nekritinės klaidos.
- Rekomendacija dėl modelio, kelių A–D ir vartų.

### 0B. Vizualinis prototipas

- 15–20 realių prekių su tikromis nuotraukomis (iš BS-001) – po 2A; iki tol – aiškiai atskirtas demo asortimentas.
- Namai, PLP, PDP, krepšelis, checkout (statinis).
- Vertiname pagal keturis scenarijus (DESIGN.md).
- Modern Pop kryptis patvirtinta po 0B peržiūros (D-020).

**Rezultatas:** `prototype/` – Modern Pop interpretacija, atnaujinta pagal 2026-12-10 verslo patikslinimus, su 36 demo prekėmis ir realistiškomis nuotraukomis. **Etapas priimtas 2026-12-10.** Prototipas nebeplėtojamas be atskiro sprendimo.

**Išėjimo kriterijai:**
- Prototipas atrodo kaip parduotuvė, ne kaip demo.
- Pirkėjo kelias telefone aiškus.

### 0C. Minimali reali sistema BS-001 2A

**Tikslas:** realus prekės įvedimas ir eksperimento duomenys per admin UI, be produkcinės parduotuvės.

| Užduotis | Apimtis | Priklauso nuo |
|---|---|---|
| **BS-002** | Monorepo, Docker, PostgreSQL/Prisma, Nest API, Next admin shell, worker, `pnpm check` | — |
| **BS-003** | Admin auth, mobilus `Pridėti prekę`, multi-photo upload, storage, pg-boss, statusas | BS-002 |
| **BS-004** | BS-001 laboratorija: mock AI, run'ai, šaltiniai, kaštai (etalonas ir A/B/C – neprivalomi, D-040) | BS-003 |
| **BS-005** | OpenAI SOL adapteris + `web_search` + biudžeto guard + prekės kortelė + priėmimas / pastaba | BS-004 |
| **BS-006** | Katalogas `products`, automatinis AI po įkėlimo, publikavimo vartai, Modern Pop v2 vitrina ir PDP, admin korekcija / slėpimas | BS-005 |
| **BS-007** | Vienas admin „AI atmintis“ tekstas PostgreSQL, automatiškai pridedamas prie kiekvienos prekės AI užklausos | BS-006 |
| **BS-001 2A** | 3–5 realios prekės, paleidimas, rezultatai | BS-005 + Marijaus biudžetas |

**Būsena 2026-12-14:** BS-002 **DONE · HUMAN_APPROVED**; BS-003 **DONE · HUMAN_APPROVED**. BS-004 **realizuota**, bet **privalomas laboratorinis procesas atmestas** (D-040). BS-005 **BAIGTA** (D-042): realus ARNE paleidimas su `openai-intake-v7`, promptas užšaldytas. BS-006 **DONE · HUMAN_APPROVED (Marijus, 2026-12-14)** (D-043 / D-044 / D-045 / D-046): `openai-intake-v9`, admin workflow būsena, `reprocess`, saugos įspėjimai rodomi bet neblokuoja; pilkas džemperis, LEGO ir testinis šalikas automatiškai paskelbti, ARNE – pirma prekė. **BS-007 DONE · HUMAN_APPROVED (Marijus, 2026-12-14)** (D-047): admin „AI atmintis“ PostgreSQL, pridedama prie kiekvienos prekės AI užklausos.

**Kryptis:** [`docs/tasks/BS-006-CATALOG-STOREFRONT.md`](tasks/BS-006-CATALOG-STOREFRONT.md) – nuo nuotraukos iki prekės parduotuvėje. Laboratorijos dokumentas (`BS-004-EXPERIMENT-WORKBENCH.md`) ir BS-005 promptas – istorija ir neprivalomos priemonės, ne privalomas kelias.

**Išėjimo kriterijai:**
- Admin telefone įkelia realią prekę su keliomis nuotraukomis ir iškart pereina prie kitos.
- Sistema be laboratorijos paruošia AI kortelę, sukuria katalogo įrašą ir, praėjus vartams, paskelbia prekę vitrinoje.
- Trūkstami faktai pateikiami kaip konkretūs klausimai; įprasti saugos įspėjimai rodomi, o konkretus `blockingIssue` – juodraštis, ne publikavimas.
- Pirkėjas mato realią prekę, nuotraukas, kainą, aprašymą ir charakteristikas; vidinės AI pastabos nerodomos.
- Administratorius gali koreguoti ir paslėpti prekę.
- `pnpm check` ir `pnpm test:e2e` žali; jokių mokamų kvietimų be biudžeto.
- Krepšelio, mokėjimų, pristatymo ir paskyrų dar nėra.

## 3. Fazė 1 – Pirmasis vertikalus pjūvis

**Tikslas:** nuo prekės iki užsakymo, su realia preke.

- Katalogas, įrašai, vienetai, būklė, **vidinė** kainų istorija, nuotraukų galerija, būklės testų žurnalas.
- Admin: priėmimas, fotografavimas, AI draft, publikavimas, išimtys.
- Krepšelis, checkout, mokėjimai, užsakymai.
- Sandėlio vieta, QR / grupės ID, paėmimas.
- El. laiškai, patvirtinimas.
- SEO pagrindai, Merchant Center feed (P1).

**Išėjimo kriterijai:**
- Viena reali prekė praeina visą kelią: foto → AI → publikavimas → pirkimas → siuntimas.
- Checkout veikia su bent vienu mokėjimo teikėju.
- Likutis ir rezervacija neleidžia dvigubo pardavimo.
- Admin gali rasti prekę sandėlyje.

## 4. Fazė 2 – Pilnas prekybos ciklas

- Visi mokėjimo teikėjai (Stripe, Paysera, PayPal).
- Pristatymo būdai, paštomatai, etiketės.
- Grąžinimai, būklės pervertinimas, relist.
- Paskyros, mėgstamos, komercinės kolekcijos.
- Akcijos: kiekio, krepšelio, nemokamas pristatymas.
- Admin: užsakymai, klientai, nuolaidos, ataskaitos.
- Būklės ir komplektacijos blokas (suskleistas PDP), komercinės kolekcijos, svarbūs defektai virš CTA.

**Išėjimo kriterijai:**
- Eimantas gali realiai prekiauti be programuotojo.
- Darbuotojas gali apdoroti užsakymą ir grąžinimą.
- Merchant Center feed sinchronizuojamas.

## 5. Fazė 3 – Autonominė komercija

- L3 autonomija: auto-publish daugumai kategorijų.
- Kainodaros politikos variklis, amžiaus laiptai, **vidinis** automatinis markdown (nepublikuojamas kaip kainų kritimai).
- Partijų ekonomikos kokpitas.
- Išmanusis krepšelis, kolekcijos, radaras.
- AI komercijos vadybininkas (ataskaita, ne kiekvieno veiksmo prašymas).
- Periodinis auditas, kokybės metrikos.

**Išėjimo kriterijai:**
- ≥ 90 % prekių publikuojama be žmogaus.
- Kritinių klaidų – 0 imtyje.
- Savininkas mato, ką sistema nuveikė.
- AI kaštas – biudžete.

## 6. Fazė 4 – Paleidimas ir augimas

- Komercinis paleidimas.
- SEO: kategorijos, išparduotų URL politika, turinys.
- Merchant Center, Search Console, matavimas.
- Rinkodara, kampanijos, grąžinimai, klientų aptarnavimas.
- B2B partijos, šokolado profilis, EN – vėliau.

**Išėjimo kriterijai:**
- Pirmi realūs užsakymai.
- Konversija ir AOV matuojami.
- Palaikymo našta valdoma.

## 7. Priklausomybės ir rizikos

| Rizika | Poveikis | Mažinimas |
|---|---|---|
| LLM tikslumas mažesnis nei tikėtasi | L3 nepavyksta | BS-001 pirmas; rankinis fallback |
| AI kaštai viršija biudžetą | Nuostolinga | Adaptyvus kelias, lubos, audit |
| Compliance (CE/WEEE/GPSR) | Kategorijos ribojamos | Teisinė analizė prieš paleidimą |
| PVM režimas | Finansinės klaidos | Buhalterijos konsultacija |
| Vienas kūrėjas | Tempas | Maža apimtis, jokių „nice to have“ |
| Sezoninis srautas | Našumas | Apkrovos testas |
| Duomenų praradimas | Verslo sustojimas | Backup + restore testas |

## 8. Ko neperkeliame į vėlesnį etapą

- AI eksperimentas – pirmas.
- Merchant Center – iki komercinio paleidimo.
- **Vidinė** kainų istorija – nuo pirmos dienos (nepublikojama).
- Būklės informacija – nuo pirmos dienos.
- Likutis ir rezervacija – nuo pirmo checkout.
- Backup – nuo pirmos produkcinės dienos.

## 9. Ko nedarome iš anksto

- Lojalumo, atsiliepimų, EN, B2B portalo.
- Universalaus konstruktoriaus, temų variklio.
- Mikroservisų, Kubernetes, Redis.
- AI derybininko (atidėta).
- Natūralios kalbos paieškos (vėliau).
