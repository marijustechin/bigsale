# BS-006 · Nuo nuotraukos iki prekės parduotuvėje

> **Užduotis:** įkeltos nuotraukos + trumpa pastaba → AI kortelė → prekė kataloge → reali prekė BigSale vitrinoje. Jei trūksta būtinos informacijos arba yra saugos abejonių – prekė lieka juodraštyje.
> **Statusas:** **įgyvendinta 2026-12-11; laukia žmogaus peržiūros.** `pnpm check` ir `pnpm test:e2e` žali. ARNE sportbačiai paskelbti realioje vitrinoje; naujų mokamų AI kvietimų nebuvo – panaudotas jau gautas `openai-intake-v7` rezultatas.
> **Priklauso nuo:** BS-003 intake, BS-005 OpenAI adapteris ir užšaldytas `openai-intake-v7` promptas (`BS-005-PROMPT-v7.md`), patvirtintas Modern Pop v2 prototipas.
> **Nekuriame:** krepšelio, mokėjimų, pristatymo, klientų paskyrų, akcijų, kolekcijų, paieškos indekso, antros laboratorijos, naujų AI eksperimentų.

---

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

## 6. Įrodymai

- `pnpm check` (2026-12-11): `db:test:prepare` + typecheck + lint + **security 16 / contracts 46 / config 9 / API 100 / worker 57** testų + `build` – žalia (`docs/evidence/BS-006/pnpm-check.txt`).
- `pnpm test:e2e` (2026-12-11): **23 passed** (2,6 min.), įskaitant „nuo nuotraukos iki realios prekės parduotuvėje“ (publikavimas → vitrina → PDP → admin korekcija → slėpimas → grąžinimas), 390 px ir axe serious/critical = 0 (`docs/evidence/BS-006/e2e.txt`).
- ARNE produktas: `efebf52f-e7a0-4861-b104-32253267e2be`, `status=published`, `price_cents=6500`, `category=Avalynė > Laisvalaikio sportbačiai`, 2 nuotraukos, `published_at=2026-12-11T19:40:58Z`; šaltinio run `ce2666be-aae5-49ed-a8e2-9d27c9e724de` (`openai-intake-v7`, 27 579 µUSD). DB išrašas – `db-product.txt`.
- API: `GET /api/store/products` grąžina tik pirkėjo laukus; `GET /api/store/products/efeb…/photos/4997…/main` – `200 image/jpeg` (220 833 B). Pavyzdys – `store-api.json`.
- Ekranai: `home-desktop.png`, `home-mobile.png`, `pdp-desktop.png`, `admin-products.png`, `admin-product-edit.png` (`docs/evidence/BS-006/`).
- **Sąmoningai neatlikta:** naujas mokamas AI kvietimas. Marijus / Današas nurodė, kad AI eksperimentų pakanka; BS-006 naudoja jau gautą v7 rezultatą, o automatinis kelias padengtas `AutoIntakeService` testu ir `media.process` integracija. Pirmas realus auto-paleidimas įvyks, kai bus įkelta nauja prekė su `AI_ENABLED=true`.

## 7. Ko ši užduotis nedaro

- Nepaleidžia naujų mokamų AI kvietimų demonstracijai (naudojamas jau gautas v7 rezultatas).
- Nekuria krepšelio, checkout, mokėjimų, pristatymo, klientų paskyrų, akcijų, kuponų, Wishlist.
- Nekuria kategorijų medžio, paieškos indekso, SEO sitemap, Merchant Center feed.
- Nekeicia BS-003 intake UX ir BS-005 prompto.
