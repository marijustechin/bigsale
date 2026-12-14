# BS-006 · Nuo nuotraukos iki prekės parduotuvėje

> **Užduotis:** įkeltos nuotraukos + trumpa pastaba → AI kortelė → prekė kataloge → reali prekė BigSale vitrinoje. Jei trūksta būtinos informacijos arba LLM nurodo konkretų `blockingIssue` – prekė lieka juodraštyje. Įprasti saugos įspėjimai rodomi pirkėjui ir neblokuoja.
> **Statusas:** **HUMAN_APPROVED (Marijus, 2026-12-14).** Pirmas realus bandymas (pilkas džemperis) atskleidė `condition = null` problemą – ji išspręsta promptu `openai-intake-v8` ir `reprocess` keliu. Antras realus bandymas (LEGO) atskleidė, kad bet koks `safetyFlags` sąrašas neteisėtai blokavo publikavimą – tai išspręsta `openai-intake-v9`: įprasti saugos įspėjimai rodomi pirkėjui, o blokuoja tik konkretus LLM `blockingIssue`. Džemperis ir LEGO paskelbti automatiškai, be rankinio publikavimo. `pnpm check` ir `pnpm test:e2e` žali. **Užduotis baigta.**
> **Priklauso nuo:** BS-003 intake, BS-005 OpenAI adapteris (v7 istorinis; galioja v9), patvirtintas Modern Pop v2 prototipas.
> **Nekuriame:** krepšelio, mokėjimų, pristatymo, klientų paskyrų, akcijų, kolekcijų, paieškos indekso, antros laboratorijos, naujų AI eksperimentų.

---

## 0. Taisymas po pirmo realaus bandymo (2026-12-12)

Marijus įkėlė pilką džemperį (`5c84e1c6…`, viena nuotrauka, pastaba „Dydis S“). Nuotrauka apdorota, admin sąraše rodė „Paruošta“, bet parduotuvėje prekės nebuvo.

**Priežastis:** AI run'as pavyko (`6d41b6df…`), tačiau `output.condition = null`, o žmogus būklės nebuvo nurodęs. Publikavimo vartai pagrįstai nesukūrė `published` produkto – atsirado `draft` su `publication_issues = ["Trūksta būklės."]`. Admin UI to nerodė, todėl „Paruošta“ klaidino.

**Sprendimas:**
1. Promptas `openai-intake-v8`: kai prekė matoma, `condition` visada užpildomas vizualiu vertinimu, o ne `null`; paslėpti defektai – atskiras `missingInformation` klausimas. JSON schema `condition` nebepriima `null`.
2. Admin būsena atskirta nuo nuotraukų būsenos: `processing` / `published` / `unpublished` + konkretus pranešimas.
3. Admin sąraše – pagrindinės nuotraukos miniatiūra, AI/pirkėjo pavadinimas ir būsena.
4. `POST /api/admin/items/:id/reprocess` – įprastas admin veiksmas, paleidžiantis naują AI bandymą tam pačiam įrašui. Automatinis `draft` atnaujinamas nauju rezultatu ir publikuojamas tik praėjęs vartus; `manually_edited_at` apsaugo rankines korekcijas.

**Prompt v8 papildymas (tikslus tekstas):**

```text
- Būklę vertink vizualiai ir visada užpildyk, kai prekė matoma: condition turi būti tavo vertinimo tekstas (pvz., „Vizualiai gera: ...“), o ne null. Jei abejoji dėl defektų, kurių nuotraukoje nesimato, tai įvardyk condition tekste ir klausk atskirai per missingInformation – condition vis tiek užpildyk. null tik tada, kai prekės iš viso nesimato.
```

V7 užšaldytas failas (`BS-005-PROMPT-v7.md`) nekeičiamas – tai istorinis etapas. Nuo šiol galioja v9.

### v9 (2026-12-12, po LEGO atvejo)

**Problema:** LEGO konstruktorius su dėžutės įspėjimu „10+, smulkios detalės“ negalėjo būti publikuotas, nes bet koks netuščias `safetyFlags` sąrašas blokavo. Pagal tą pačią taisyklę būtų blokuojami peiliai, žirklės, stiklinės, virduliai ir didelė asortimento dalis. Tai buvo mūsų sugalvota, ne teisinė taisyklė.

**Sprendimas:**
- `safetyFlags` – tik pirkėjui rodomi įprasti saugos įspėjimai; jie **niekada neblokuoja** publikavimo. PDP rodomas blokas „Saugos įspėjimai“.
- Blokuoja tik `blockingIssue` – laisvos formos LLM sprendimas konkrečiai nesaugios, draudžiamos ar prekybos reikalavimų neatitinkančios prekės atveju. Jokių kategorijų sąrašų, išimčių ar saugos klasifikatorių.
- Promptas `openai-intake-v9` prašo LLM vertinti būtent šios prekės kontekstą, o ne taikyti bendrus draudimus.

**Prompt v9 papildymas (tikslus tekstas):**

```text
- safetyFlags – įprasti pirkėjui rodomi saugos įspėjimai (pvz., „Smulkios detalės“, „10+“, „Suaugusiojo priežiūra“). Jie niekada nėra priežastis nepublikuoti prekės – tiesiog įrašyk juos į kortelę.
- blockingIssue užpildyk tik tada, kai pats, vertindamas būtent šios prekės kontekstą, nustatai, kad ji nesaugi, draudžiama parduoti arba neatitinka prekybos reikalavimų. Įrašyk konkrečią priežastį; kitu atveju null. Nekurk kategorijų sąrašų ar bendrų draudimų.
```

## 1. Siekiamas rezultatas

1. Darbuotojas įkelia 1–8 nuotraukas ir, jei reikia, trumpą pastabą (dydis, būklė, defektas).
2. Sistema **be laboratorijos** paleidžia AI (režimas C), gauna prekės kortelę.
3. Kortelė automatiškai išsaugoma kataloge:
   - **publikojama**, jei yra pavadinimas, aprašymas, kategorija, kaina, bent viena nuotrauka, būklė ir nėra `blockingIssue`;
   - **juodraštis**, jei ko nors trūksta arba LLM nurodė konkretų draudimą – su aiškiomis priežastimis administratoriui.
4. Administratorius `/admin/products` gali koreguoti prekę (pavadinimą, aprašymą, kategoriją, būklę, kainą, atributus) ir ją paslėpti / vėl paskelbti.
5. Pirkėjas `/` ir `/prekes` mato tik realias, paskelbtas prekes; `/prekes/[id]` – nuotraukas, kainą, aprašymą, charakteristikas ir sąžiningą būklę.
6. **Vidinės AI pastabos, šaltiniai, kainodaros pagrindimas ir trūkstamų faktų klausimai pirkėjui nerodomi.**

## 2. Sprendimai

- **Viena prekė = vienas `Product` įrašas, susietas 1:1 su `IntakeItem`.** Nuotraukos nekopijuojamos – naudojamos jau apdorotos intake nuotraukos.
- **Laboratorija lieka įrankiu, ne kasdienio darbo dalimi.** Intake srautas automatiškai sukuria `ExperimentItem` (jei jo dar nėra) ir režimo C run'ą. Run'as – tas pats `experiment.run` kelias, ta pati istorija ir kaštų kontrolė.
- **AI niekada nerašo į parduotuvę tiesiogiai.** Worker'is validuoja `AiRunOutput`, taiko publikavimo vartus ir tik tada sukuria `Product`; žmogaus korekcija – per API.
- **Vartai blokuoja tik tai, kas būtina parduoti:** pavadinimas, aprašymas, kategorija, kaina > 0, nuotrauka, būklė (AI arba žmogaus) ir nėra `blockingIssue`. Įprasti `safetyFlags` neblokuoja – jie rodomi pirkėjui. Neesminiai trūkstami faktai (pvz., modelio kodas) publikuoti netrukdo, bet lieka vidinėse pastabose.
- **Administratoriaus pakeitimai neperrašomi** vėlesnio AI paleidimo: produktas sukuriamas vieną kartą; pakartotinis apdorojimas nesukuria dublikato.
- **Pirkėjo DTO neturi vidinių laukų.** `internalNotes`, `sources`, `warnings`, `missingInformation`, `blockingIssue`, kainos šaltinis – tik admin API. `safetyFlags` rodomi pirkėjui kaip `safetyWarnings`.
- **Modern Pop v2** – ta pati paletė, logotipas, prekių tankis ir kortelės; be demo prekių, be krepšelio, be akcijų.

## 3. Ką keičiame

| # | Pakeitimas | Failai |
|---|---|---|
| 1 | `Product` modelis + `ProductStatus` (`draft` / `published` / `hidden`), 1:1 su `IntakeItem` | `packages/db/prisma/schema.prisma`, migracija |
| 2 | Katalogo kontraktai: viešas summary/detail, admin detail/update, publikavimo vertinimas | `packages/contracts/src/index.ts` |
| 3 | API: `GET /api/store/products`, `GET /api/store/products/:id`, nuotraukų endpointas; admin `GET/PUT/PATCH /api/admin/products`, publikavimas iš intake | `apps/api/src/catalog/*`, `app.module.ts` |
| 4 | Worker: po `media.process` automatinis AI (kai `AI_ENABLED=true`); po sėkmingo realaus run – automatinis produkto sukūrimas/publikavimas | `apps/worker/src/media/*`, `apps/worker/src/experiment/*`, `apps/worker/src/catalog/*` |
| 5 | Web: `(store)` maršrutai `/`, `/prekes`, `/prekes/[id]` su Modern Pop v2; admin `/admin/products`, `/admin/products/[id]` | `apps/web/app/(store)/*`, `apps/web/app/admin/(protected)/products/*`, `apps/web/lib/store.ts`, `store.css` |
| 6 | Admin navigacija: „Katalogas“; laboratorija lieka atskira, bet nėra kasdienio srauto dalis | admin layout, account page |
| 7 | Testai: publikavimo vartai, API katalogas, E2E vitrina + admin redagavimas/slėpimas | `packages/contracts/test`, `apps/api/test`, `apps/worker/test`, `tests/e2e` |

## 4. Publikavimo vartai (deterministiniai)

Blokuoja publikavimą (produktas – `draft`, priežastys matomos adminui):

1. Nėra AI rezultato (`output = null`) arba rezultatas mock (`isMock = true`).
2. Tuščias `title` arba `description`.
3. `priceSuggestion = null` arba `amountCents <= 0`.
4. Nėra nė vienos `ready` nuotraukos.
5. Nėra būklės: nei AI `condition`, nei žmogaus nurodyta `intake.condition`.
6. LLM nurodė konkretų `blockingIssue`.

**Neblokuoja:**
- `category = null` – naudojamas fallback „Kita“;
- `safetyFlags` – rodomi pirkėjui;
- `missingInformation` – tai neužpildyti faktai, o ne publikavimo vartai; tikrieji laukai jau tikrinami aukščiau;
- modelio kodo, medžiagos, komplektacijos ar kito neesminio fakto trūkumas.

## 5. Priėmimo kriterijai

- [x] Įkėlus nuotraukas, sistema be laboratorijos paleidžia AI ir sukuria produkto įrašą (kai `AI_ENABLED=true`); vienos prekės klaida nestabdo kitų. (`AutoIntakeService`, `apps/worker/test/auto-intake.test.ts`; realus paleidimas nenaudotas sąmoningai – žr. §6.)
- [x] Produktas publikuojamas tik praėjęs §4 vartus; kitu atveju – `draft` su konkrečiomis priežastimis (`evaluateProductPublication`, `apps/worker/test/catalog-publisher.test.ts`, `apps/api/test/catalog.test.ts`).
- [x] `Product` unikalus pagal `intakeItemId`; pakartotinis apdorojimas neduoda dublikato (`products_intake_item_id_key`, testas „pakartotinis publikavimas neduoda dublikato“).
- [x] `/` rodo tik realias `published` prekes; nėra demo katalogo (E2E `catalog.spec.ts`, `docs/evidence/BS-006/home-desktop.png`).
- [x] `/prekes` – veikiantis katalogas su paieška; `/prekes/[id]` – nuotraukos, kaina, aprašymas, charakteristikos, būklė (E2E, `pdp-desktop.png`).
- [x] Pirkėjo puslapyje nėra `warnings`, `sources`, `missingInformation`, `safetyFlags`, kainos šaltinio ar AI kaštų (API testas tikrina atsakymo kūną; E2E tikrina, kad „Vidinė kainodaros pastaba“ ir „arneclo.com“ nerodomi).
- [x] Admin `/admin/products` – sąrašas, redagavimas, slėpimas ir vėl publikavimas; pakeitimai matomi vitrinoje (E2E `catalog.spec.ts`, `admin-products.png`, `admin-product-edit.png`).
- [x] **ARNE sportbačiai** (`da865dc3-cf50-4cf6-ad8c-28372b9c8a22`) matomi BigSale kaip reali prekė su 65,00 € kaina, 2 nuotraukomis ir aprašymu. Produktas `efebf52f-e7a0-4861-b104-32253267e2be`, run `ce2666be-aae5-49ed-a8e2-9d27c9e724de`.
- [x] `pnpm check` ir `pnpm test:e2e` žali; axe serious/critical = 0 (23 E2E testai, įskaitant vitriną, PDP ir admin katalogą).
- [x] Jokio krepšelio, mokėjimų, pristatymo, klientų paskyrų ar akcijų.
- [x] **2026-12-12 taisymas:** naujas testinis įkėlimas per įprastą admin API/UI automatiškai paskelbtas (`catalog.product_auto_published`, šalikas `94d69aa2…`), be rankinio publikavimo. Testinis šalikas po patikrinimo paslėptas, kad vitrina liktų švari.
- [x] **2026-12-12 taisymas:** pilkas džemperis `5c84e1c6…` po `reprocess` su v8 automatiškai tapo `published` (`catalog.product_auto_republished`), ne rankiniu būdu.
- [x] **2026-12-12 taisymas:** admin sąraše matoma pagrindinės nuotraukos miniatiūra ir AI/pirkėjo pavadinimas; būsena – „Apdorojama / Paskelbta / Nepaskelbta“ su konkrečia priežastimi. Nuotraukų apdorojimas nebėra rodomas kaip „Paruošta“.
- [x] **2026-12-12 taisymas (LEGO):** įprasti `safetyFlags` neblokuoja publikavimo ir rodomi PDP; LEGO `9b7e54e4…` automatiškai paskelbtas po v9 `reprocess`, saugos įspėjimas „Smulkios detalės“ lieka pirkėjui. Blokuoja tik LLM `blockingIssue`.

## 6. Įrodymai

- `pnpm check` (2026-12-12, po D-046): `db:test:prepare` + typecheck + lint + **security 16 / contracts 49 / config 9 / API 105 / worker 60** testų + `build` – žalia (`docs/evidence/BS-006/pnpm-check.txt`).
- `pnpm test:e2e` (2026-12-12, po v9 taisymo): **23 passed** (2,6 min.), įskaitant „nuo nuotraukos iki realios prekės parduotuvėje“, admin sąrašo miniatiūrą/pavadinimą/būseną, 390 px ir axe serious/critical = 0 (`docs/evidence/BS-006/e2e.txt`).
- ARNE produktas: `efebf52f-e7a0-4861-b104-32253267e2be`, `status=published`, `price_cents=6500`, `category=Avalynė > Laisvalaikio sportbačiai`, 2 nuotraukos, `published_at=2026-12-11T19:40:58Z`; šaltinio run `ce2666be-aae5-49ed-a8e2-9d27c9e724de` (`openai-intake-v7`, 27 579 µUSD). DB išrašas – `db-product.txt`.
- **Pilkas džemperis** (`intake 5c84e1c6…`): priežastis – v7 `condition = null`; produktas `a41c80d3…` su `issues=["Trūksta būklės."]`. Po v8 `reprocess` run `d6cef8b8…` (13,4 s, 42 266 µUSD) produktas tapo `published`, `condition_note` – „Vizualiai gera: …“, be rankinio publikavimo. Auditas: `catalog.product_auto_drafted` → `catalog.product_auto_republished`.
- **Naujas testinis įkėlimas** (šalikas, `caca5366…`): per įprastą admin įkėlimą automatiškai paskelbtas run'u `23adc6aa…` (`openai-intake-v8`, 8,8 s, 27 287 µUSD), auditas `catalog.product_auto_published`. Po patikrinimo šalikas paslėptas (`catalog.product_hidden`), kad vitrina liktų švari.
- **LEGO Star Wars 75389** (`intake 68fdbf21…`, produktas `9b7e54e4…`): v8 buvo neteisėtai sustabdytas dėl `safetyFlags` („Smulkios detalės – pavojus užspringti“). Po v9 `reprocess` run `0bd35fd2…` (13,5 s, 40 098 µUSD) produktas automatiškai tapo `published`; `safetyWarnings` rodomi PDP bloke „Saugos įspėjimai“, `publication_issues=[]`. Auditas: `catalog.product_auto_drafted` → `catalog.product_auto_republished`.
- API: `GET /api/store/products` grąžina tik pirkėjo laukus; `GET /api/store/products/efeb…/photos/4997…/main` – `200 image/jpeg` (220 833 B). Pavyzdys – `store-api.json`.
- Ekranai: `pdp-lego.png`, `home-lego.png`, `admin-items-lego.png` (v9), `home-fixed.png`, `admin-items-fixed.png`, `item-detail-published.png` (v8) (`docs/evidence/BS-006/`), taip pat ARNE `home-desktop.png`, `pdp-desktop.png`, `admin-products.png`, `admin-product-edit.png`.
- **Mokami kvietimai:** v8 – džemperis 42 266 µUSD ir šalikas 27 287 µUSD; v9 – LEGO 40 098 µUSD. Bendra suma vis dar gerokai žemiau $5 lubos.

## 7. Ko ši užduotis nedaro

- Nekuria krepšelio, checkout, mokėjimų, pristatymo, klientų paskyrų, akcijų, kuponų, Wishlist.
- Nekuria kategorijų medžio, paieškos indekso, SEO sitemap, Merchant Center feed.
- Nekeicia BS-003 intake UX; BS-005 v7 lieka istoriniu promptu, galioja v9 (D-045).
