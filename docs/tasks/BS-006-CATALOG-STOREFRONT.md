# BS-006 · Nuo nuotraukos iki prekės parduotuvėje

> **Užduotis:** įkeltos nuotraukos + trumpa pastaba → AI kortelė → prekė kataloge → reali prekė BigSale vitrinoje. Jei trūksta būtinos informacijos arba yra saugos abejonių – prekė lieka juodraštyje.
> **Statusas:** **taisyta 2026-12-12; laukia žmogaus peržiūros.** Pirmas realus bandymas (pilkas džemperis) atskleidė `condition = null` problemą – ji išspręsta promptu `openai-intake-v8` ir `reprocess` keliu, džemperis paskelbtas automatiškai. Naujas testinis įkėlimas (šalikas) taip pat automatiškai atsirado parduotuvėje. `pnpm check` ir `pnpm test:e2e` žali.
> **Priklauso nuo:** BS-003 intake, BS-005 OpenAI adapteris ir užšaldytas `openai-intake-v7` promptas (`BS-005-PROMPT-v7.md`), patvirtintas Modern Pop v2 prototipas.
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

V7 užšaldytas failas (`BS-005-PROMPT-v7.md`) nekeičiamas – tai istorinis etapas. Nuo šiol galioja v8.

## 1. Siekiamas rezultatas

1. Darbuotojas įkelia 1–8 nuotraukas ir, jei reikia, trumpą pastabą (dydis, būklė, defektas).
2. Sistema **be laboratorijos** paleidžia AI (režimas C), gauna prekės kortelę.
3. Kortelė automatiškai išsaugoma kataloge:
   - **publikojama**, jei yra pavadinimas, aprašymas, kategorija, kaina, bent viena nuotrauka, būklė ir nėra saugos vėliavų;
   - **juodraštis**, jei ko nors trūksta arba yra saugos abejonių – su aiškiomis priežastimis administratoriui.
4. Administratorius `/admin/products` gali koreguoti prekę (pavadinimą, aprašymą, kategoriją, būklę, kainą, atributus) ir ją paslėpti / vėl paskelbti.
5. Pirkėjas `/` ir `/prekes` mato tik realias, paskelbtas prekes; `/prekes/[id]` – nuotraukas, kainą, aprašymą, charakteristikas ir sąžiningą būklę.
6. **Vidinės AI pastabos, šaltiniai, kainodaros pagrindimas ir trūkstamų faktų klausimai pirkėjui nerodomi.**

## 2. Sprendimai

- **Viena prekė = vienas `Product` įrašas, susietas 1:1 su `IntakeItem`.** Nuotraukos nekopijuojamos – naudojamos jau apdorotos intake nuotraukos.
- **Laboratorija lieka įrankiu, ne kasdienio darbo dalimi.** Intake srautas automatiškai sukuria `ExperimentItem` (jei jo dar nėra) ir režimo C run'ą. Run'as – tas pats `experiment.run` kelias, ta pati istorija ir kaštų kontrolė.
- **AI niekada nerašo į parduotuvę tiesiogiai.** Worker'is validuoja `AiRunOutput`, taiko publikavimo vartus ir tik tada sukuria `Product`; žmogaus korekcija – per API.
- **Vartai blokuoja tik tai, kas būtina parduoti:** pavadinimas, aprašymas, kategorija, kaina > 0, nuotrauka, būklė (AI arba žmogaus), 0 saugos vėliavų. Neesminiai trūkstami faktai (pvz., modelio kodas) publikuoti netrukdo, bet lieka vidinėse pastabose.
- **Administratoriaus pakeitimai neperrašomi** vėlesnio AI paleidimo: produktas sukuriamas vieną kartą; pakartotinis apdorojimas nesukuria dublikato.
- **Pirkėjo DTO neturi vidinių laukų.** `internalNotes`, `sources`, `warnings`, `missingInformation`, `safetyFlags`, kainos šaltinis – tik admin API.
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
2. Tuščias `title`, `description` arba `category`.
3. `priceSuggestion = null` arba `amountCents <= 0`.
4. Nėra nė vienos `ready` nuotraukos.
5. `safetyFlags` nelygus tuščiam sąrašui.
6. Nėra būklės: nei AI `condition`, nei žmogaus nurodyta `intake.condition`.
7. `missingInformation` turi `field` iš būtinų: `title`, `description`, `category`, `price`, `photos`.

Neblokuoja: modelio kodo, medžiagos, komplektacijos ar kito neesminio fakto trūkumas; jie lieka `internalNotes` ir adminui rodomi kaip „Trūksta informacijos“.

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

## 6. Įrodymai

- `pnpm check` (2026-12-12, po taisymo): `db:test:prepare` + typecheck + lint + **security 16 / contracts 46 / config 9 / API 103 / worker 59** testų + `build` – žalia (`docs/evidence/BS-006/pnpm-check.txt`).
- `pnpm test:e2e` (2026-12-12, po taisymo): **23 passed** (2,1 min.), įskaitant „nuo nuotraukos iki realios prekės parduotuvėje“ (publikavimas → vitrina → PDP → admin korekcija → slėpimas → grąžinimas), admin sąrašo miniatiūrą/pavadinimą/būseną, 390 px ir axe serious/critical = 0 (`docs/evidence/BS-006/e2e.txt`).
- ARNE produktas: `efebf52f-e7a0-4861-b104-32253267e2be`, `status=published`, `price_cents=6500`, `category=Avalynė > Laisvalaikio sportbačiai`, 2 nuotraukos, `published_at=2026-12-11T19:40:58Z`; šaltinio run `ce2666be-aae5-49ed-a8e2-9d27c9e724de` (`openai-intake-v7`, 27 579 µUSD). DB išrašas – `db-product.txt`.
- **Pilkas džemperis** (`intake 5c84e1c6…`): priežastis – v7 `condition = null`; produktas `a41c80d3…` su `issues=["Trūksta būklės."]`. Po v8 `reprocess` run `d6cef8b8…` (13,4 s, 42 266 µUSD) produktas tapo `published`, `condition_note` – „Vizualiai gera: …“, be rankinio publikavimo. Auditas: `catalog.product_auto_drafted` → `catalog.product_auto_republished`.
- **Naujas testinis įkėlimas** (šalikas, `caca5366…`): per įprastą admin įkėlimą automatiškai paskelbtas run'u `23adc6aa…` (`openai-intake-v8`, 8,8 s, 27 287 µUSD), auditas `catalog.product_auto_published`. Po patikrinimo šalikas paslėptas (`catalog.product_hidden`), kad vitrina liktų švari.
- **Saugos vartai** testiniu atveju (keptuvė, `cf385e24…`): automatiškai sukurtas `draft` su „Saugos abejonė: Tinkamumas sąlyčiui su maistu nepatvirtintas.“ – į vitriną nepateko.
- API: `GET /api/store/products` grąžina tik pirkėjo laukus; `GET /api/store/products/efeb…/photos/4997…/main` – `200 image/jpeg` (220 833 B). Pavyzdys – `store-api.json`.
- Ekranai: `home-fixed.png`, `admin-items-fixed.png`, `item-detail-published.png` (`docs/evidence/BS-006/`), taip pat ankstesni ARNE `home-desktop.png`, `pdp-desktop.png`, `admin-products.png`, `admin-product-edit.png`.
- **Mokami kvietimai:** du v8 paleidimai taisymo patikrai (džemperis 42 266 µUSD, šalikas 27 287 µUSD); bendra suma vis dar gerokai žemiau $5 lubos.

## 7. Ko ši užduotis nedaro

- Nekuria krepšelio, checkout, mokėjimų, pristatymo, klientų paskyrų, akcijų, kuponų, Wishlist.
- Nekuria kategorijų medžio, paieškos indekso, SEO sitemap, Merchant Center feed.
- Nekeicia BS-003 intake UX; BS-005 v7 lieka istoriniu promptu, galioja v8 (D-044).
