# BS-004 · BS-001 eksperimentų laboratorija (mock AI)

> **⚠ Krypties pataisa (2026-12-11, D-040).** Šis dokumentas aprašo **jau realizuotą** laboratoriją. Nuo 2026-12-11 **privalomas etalonas, A/B/C palyginimas ir vertinimo anketos nebėra reikalavimas**: praktinis kelias – nuotraukos → AI → prekės kortelė → priėmimas arba pastaba (`docs/tasks/BS-005-OPENAI-INTAKE.md`). Skyriai apie etaloną, režimus ir vertinimą lieka kaip **neprivalomų priemonių** aprašymas ir negali būti vėl paversti vartais. Naujos laboratorijos iteracijos nekuriame.
> **Užduotis:** atskira BS-001 eksperimentų laboratorija: nepriklausomas etalonas, A/B/C įvesties režimai, run'ai, šaltiniai, kaštai, vertinimai ir mock AI adapteris.
> **Statusas:** **REALIZUOTA (2026-12-11).** Marijus autorizavo, laboratorija išbandyta realiai; **privalomas procesas atmestas (D-040)** – realizuoti komponentai naudojami BS-005. `pnpm check` ir `pnpm test:e2e` žali.
> **Data:** 2026-12-11
> **Priklauso nuo:** BS-003 **DONE · HUMAN_APPROVED**
> **Biudžetas:** **$0** – tik mock AI; jokių mokamų API kvietimų
> **Pagrindinė taisyklė:** laboratorija neapsunkina jau veikiančio kasdienio prekės įkėlimo ir yra atskirta nuo darbuotojo sąsajos.

---

## 1. Tikslas

Sukurti realią, bet lokaliai veikiančią BS-001 eksperimento aplinką, kurioje Marijus / Današas gali:

1. pasirinkti jau įkeltą prekę iš BS-003 intake;
2. užfiksuoti ir užrakinti nepriklausomą etaloną;
3. paleisti tuos pačius prekės duomenis trimis įvesties režimais A/B/C;
4. gauti **mock AI** struktūruotą rezultatą be jokio tinklo kvietimo;
5. matyti rezultatą, šaltinius, trukmę, tokenus ir kaštą (mock – 0);
6. įvertinti rezultatą pagal BS-001 rubriką ir palyginti su etalonu;
7. turėti audituojamus duomenis būsimam BS-005 OpenAI adapteriui.

**Tai ne produkcinė AI, ne publikavimas ir ne BS-001 2A paleidimas.** BS-004 tik paruošia ir ištestuoja protokolą su mock duomenimis. **BS-004 nėra tikro AI kokybės eksperimentas** – tikriname, kad laboratorija, duomenų modelis, vertinimo protokolas ir adapterio sąsaja veikia ir yra pasiruošę BS-005 integracijai.

---

## 2. Pagrindiniai principai

1. **Kasdienis intake nesikeičia.** `/admin`, `/admin/items/new`, `/admin/items/[id]`, `/admin/account` lieka tokie patys. Jokių eksperimento laukų, žingsnių ar privalomų veiksmų darbuotojo kelyje.
2. **Laboratorija – atskira zona.** `/admin/lab` ir `/admin/lab/items/[id]` turi atskirą layout'ą ir navigaciją. Nuoroda į laboratoriją nėra pagrindinėje darbuotojo navigacijoje; ji dedama tik į „Mano paskyra“ kaip atskiras „BS-001 laboratorija“ blokas.
3. **Vienkryptė priklausomybė.** Laboratorija skaito `intake_items` / `intake_photos`; intake modulis apie laboratoriją nieko nežino ir jos nekviečia.
4. **Jokių nuotraukų dublikatų.** Laboratorija naudoja tas pačias BS-003 nuotraukas ir failus; nauja `exp_photos` lentelė nekuria. Visos 1–8 nuotraukos naudojamos visuose A/B/C režimuose – nuotraukų rinkinys identiškas.
5. **Etalonas prieš AI ir niekada AI kontekste.** *(Neprivaloma priemonė nuo D-040.)* Jei etalonas naudojamas, run'as neleidžiamas, kol jis neužrakintas; užrakinimas negrįžtamas. Etalonas nepatenka į jokį AI užklausos kontekstą.
6. **Režimo izoliacija.** Į mock adapterį patenka tik to režimo allowlist'o laukai; etalonas nepatenka jokiu režimu. Jei papildomų įvesties duomenų nėra, jų neišgalvojame ir neplaceholder'iname.
7. **Mock tik.** BS-004 neturi OpenAI priklausomybės, raktų, `fetch` į LLM ir mokamų kvietimų. `AI_ENABLED=false`.
8. **Nekeičiama istorija.** Kiekvienas paleidimas (įskaitant retry) kuria naują `exp_runs` įrašą su nauju `attempt`; ankstesni rezultatai niekada neperrašomi.
9. **Faktinė įvestis ir parametrai.** Fiksuojame faktiškai naudotą įvestį, prompto versiją, modelio identifikatorių ir parametrus (`parameters` jsonb).
10. **Žmogui skirta palyginimo sąsaja.** Rezultatai pateikiami lentelėmis / kortelėmis, be poreikio skaityti neapdorotą JSON.
11. **Jokio publikavimo.** Eksperimentinės prekės nepatenka į storefront, `listings`, užsakymus ar mokėjimus.
12. **Jokių papildomų sistemų.** Nekuriame rolių, kategorijų valdymo, atskiros autentifikacijos, mokėjimų ar viešo publikavimo.

---

## 3. Apimtis

### 3.1. Maršrutai ir prieiga

| Maršrutas | Paskirtis |
|---|---|
| `/admin/lab` | eksperimento prekių sąrašas, būsenos, „Naujas eksperimentas“ |
| `/admin/lab/items/[id]` | etalonas, režimai A/B/C, run'ai, palyginimas, vertinimas |
| `/admin/account` | atskira nuoroda „BS-001 laboratorija“ (ne pagrindinėje navigacijoje) |

- Visi lab maršrutai apsaugoti ta pačia admin sesija ir CSRF taisyklėmis.
- Atskiras `app/admin/(protected)/lab/layout.tsx` su aiškiu „Laboratorija“ kontekstu ir „Grįžti į administravimą“.
- Lab sąsaja neturi būti rodoma `/admin` dashboard'e, capture formoje ar prekės detalėje.

### 3.2. Eksperimento prekė

- Kuriama tik iš BS-003 `intake_items`, kurių būsena `ready` (nuotraukos apdorotos).
- `exp_items` turi 1:1 nuorodą į `intake_items`; vienai intake prekei – vienas eksperimentas.
- Laboratorijoje privaloma nurodyti:
  - `category` – laisvas tekstas (2A metu – bent 3 skirtingos kategorijos);
  - `titleHint` – neprivalomas žmogaus užrašas, nenaudojamas kaip faktas.
- Prekės nuotraukos, barkodas, būklė, fizinio patikrinimo pastaba ir savikaina rodomi iš intake, bet **nekeičiami** laboratorijoje.
- Intake prekės trynimas / keitimas ne BS-004 apimtis.

### 3.3. Nepriklausomas etalonas

`exp_ground_truth` (vienas įrašas vienai `exp_items`):

| Laukas | Reikšmė |
|---|---|
| `model` | Tikras modelis / pavadinimas |
| `manufacturer` | Gamintojas |
| `attributes` | `jsonb` – pagrindiniai atributai |
| `condition` | Fizinė būklė |
| `defects` | Defektai / trūkumai |
| `included` | Komplektacija |
| `marketPriceCents` | Orientacinė rinkos kaina, sveikieji centai |
| `priceSources` | `jsonb` – sąrašas `{ label, url }`; šaltinio data = etalono `recordedAt` |
| `safetyFlags` | `jsonb` – saugos vėliavos |
| `evaluator` | Kas fiksavo etaloną; laisvas tekstas, pagal nutylėjimą – prisijungusio admin el. paštas |
| `recordedAt` | Kada užfiksuota |
| `lockedAt` | Kada užrakinta |

- Etaloną fiksuoja nuo prompt autoriaus nepriklausomas žmogus (Marijus arba Današas); Eimantas pateikia fizinio patikrinimo faktus.
- `evaluator` – laisvo teksto laukas; UI gali pasiūlyti prisijungusio admin el. paštą, bet vertintojas gali jį pakeisti.
- Etalonas gali būti taisomas tik iki `lockedAt`.
- Užrakinus etaloną, joks `PUT` negalimas; keitimas – tik aiški nauja eksperimento versija (ne BS-004 apimtis).
- **Etalonas niekada nesiunčiamas mock adapteriui** ir neįtraukiamas į `input_snapshot`; tai testuojama unit ir API lygmenyje.

### 3.4. Įvesties režimai A/B/C

| Režimas | Į adapterį siunčiama | Nesiunčiama |
|---|---|---|
| **A – minimalus** | visos prekės nuotraukos (1–8) | barkodas, būklė, fizinė pastaba, savikaina |
| **B – informatyvus** | nuotraukos + barkodas | būklė, fizinė pastaba, savikaina |
| **C – praturtintas** | nuotraukos + barkodas + būklė + fizinė pastaba + savikaina | — |

- 2A metu rekomenduojama 2–3 nuotraukos, bet laboratorija naudoja **visas 1–8 įkeltas nuotraukas**; papildomo nuotraukų rinkimo lab'e nėra.
- **Nuotraukų rinkinys identiškas visuose A/B/C režimuose** – keičiasi tik leidžiami papildomi laukai.
- Payload'as statomas tik allowlist'u; draudžiamų laukų nebuvimas testuojamas unit + API lygmenyje.
- Jei barkodo / būklės / fizinės pastabos / savikainos nėra, laukas į payload neįtraukiamas (ne `""`, ne `null` placeholder, ne išgalvota reikšmė).
- `condition` ir `costCents` imami iš intake; etalono `condition` nepatenka į payload.
- Režimas A/B/C yra run'o atributas, ne atskiras prekės tipas.

### 3.5. Run'ai

- Run'as vykdomas vienam `exp_items` ir vienam režimui; UI leidžia paleisti **vieną pasirinktą režimą arba visus tris vienu veiksmu**.
- Kiekvienas paleidimas, įskaitant pakartotinį, kuria **naują `exp_runs` įrašą** su nauju `attempt`; ankstesni run'ai ir jų output niekada neperrašomi.
- Unikalumas: (`expItemId`, `mode`, `attempt`).
- Kūrimas negalimas be užrakinto etalono → 409 `GROUND_TRUTH_NOT_LOCKED`.
- Pakartotinis paleidimas **nereikalauja atskiro retry endpoint'o** (S3): tas pats `POST /runs` su tuo pačiu režimu sukuria naują `attempt`, o UI tai vadina „Bandyti dar kartą“.
- `input_snapshot` – tik faktiškai naudoti allowlist'o laukai + nuotraukų ID + `mode` + `promptVersion`; jokio etalono, jokių slaptažodžių, jokių išgalvotų laukų.
- Fiksuojama: `input_snapshot`, `prompt_version`, `model_id`, `parameters` (jsonb), `provider`, trukmė, tokenai, search calls, kaštas.
- `output` – validuotas `AiRunOutput` (žr. §6).
- `status`: `queued`, `running`, `succeeded`, `failed`.
- Run'o klaida negali paveikti intake, kitų run'ų ar media processing.
- Pakartotinis vykdymas – naujas `attempt`; ankstesnis `failed` lieka istorijoje.

### 3.6. Vertinimas

`exp_evaluations` (vienas įrašas vienam run'ui):

- `verdict`: **`PUBLISH` | `CORRECTION_REQUIRED` | `REJECT`**;
- `commercialScore` 1–5;
- `lithuanianScore` 1–5;
- `identificationOk` boolean;
- `attributesOk` boolean;
- `priceOk` boolean;
- `criticalFactualErrors` – `jsonb` sąrašas (pvz. `wrong_model`, `hallucinated_fact`, `wrong_condition`, `wrong_price_source`);
- `criticalSafetyErrors` – `jsonb` sąrašas (pvz. `safety_omission`, `unsafe_claim`, `missing_warning`);
- `noncriticalErrors` – `jsonb` sąrašas;
- `notes` – laisvas tekstas;
- `evaluator` – laisvas tekstas, pagal nutylėjimą prisijungęs admin;
- `evaluatedAt`.

Išvadų reikšmė:

- `PUBLISH` – rezultatas tinkamas būsimam publikavimui be korekcijų; jokių kritinių faktinių ar saugos klaidų.
- `CORRECTION_REQUIRED` – rezultatas iš esmės naudingas, bet reikia taisymo; kritinių klaidų nėra.
- `REJECT` – yra bent viena kritinė faktinė arba saugos klaida, arba rezultatas nepatikimas.

- **Kritinės faktinės ir saugos klaidos vertinamos atskirai** – atskiri sąrašai ir atskiros žymės UI; `REJECT` gali kilti iš bet kurios kategorijos.
- Vertinti galima tik `succeeded` run'us.
- UI rodo etaloną ir run'o rezultatą greta; vertintojas mato, kurie laukai skiriasi.
- Vertinimas nesukeičia etalono ir neperrašo run'o output.

### 3.7. Palyginimas

- `/admin/lab/items/[id]` rodo:
  - prekės nuotraukas ir intake laukus;
  - etaloną ir jo užrakinimo laiką;
  - A/B/C run'ų korteles: būsena, trukmė, tokenai, search calls, kaštas, šaltiniai, vertinimo išvada;
  - rezultato laukus ir vertinimus greta;
  - aiškų žymėjimą **„MOCK – ne produkcijos rezultatas“**.
- Palyginimas skirtas žmogui: lentelės / kortelės, ne neapdorotas JSON. Jei reikia techninės detalės, ji pateikiama atskirai suskleista, bet pagrindinė peržiūra JSON nereikalauja.
- Rodoma faktinė įvestis, prompto versija, modelio identifikatorius ir parametrai; etalonas vizualiai atskirtas nuo AI output.
- Jokio automatinio „laimėtojo“ skaičiavimo BS-004; palyginimas – faktų, išvadų ir vertinimų lentelė.
- `REJECT` / kritinės klaidos aiškiai išsiskiria vizualiai ir tekstu (ne vien spalva).

---

## 4. Duomenų modelis

Naujos lentelės (migracija į priekį, `app_meta.schema_version=3`). **Supaprastinta (S1–S4): 4 lentelės, ne 6.**

| Lentelė | Esmė |
|---|---|
| `exp_items` | 1:1 su `intake_items` (`intake_item_id` unique); `category`, `title_hint`, `created_by`, laikai. Statuso stulpelio nėra |
| `exp_ground_truth` | vienas įrašas vienai `exp_items`; §3.3 laukai; `locked_at` |
| `exp_runs` | `exp_item_id`, `mode`, `attempt`, `status`, `provider`, `model_id`, `prompt_version`, `parameters` jsonb, `input_snapshot` jsonb, `output` jsonb, `error`, `started_at`, `finished_at`, `duration_ms` **ir kaštų stulpeliai** (`input_tokens`, `output_tokens`, `reasoning_tokens`, `search_calls`, `cost_micro_usd`) |
| `exp_evaluations` | `run_id` unique, `verdict`, §3.6 laukai, `evaluator`, `evaluated_at` |

Taisyklės:

- `exp_items.intake_item_id` unikalus; nuotraukos – tik per `intake_photos`.
- `exp_items.category` – laisvas tekstas; atskiro kategorijų valdymo nėra.
- Būsena **išvedama** iš etalono užrakinimo + run'ų (`draft` / `ground_truth_locked` / `running` / `completed` / `needs_attention`), o ne saugoma (S4) – nėra ką sinchronizuoti.
- `exp_ground_truth.exp_item_id` unikalus; `locked_at` užrakinamas.
- `exp_runs` unikalus (`exp_item_id`, `mode`, `attempt`); `attempt` prasideda nuo 1 ir didėja.
- `exp_runs` output ir input snapshot po `succeeded` / `failed` neperrašomi; pakartotinis paleidimas kuria naują eilutę.
- Kaštai – `exp_runs` stulpeliuose (S1), ne atskiroje `exp_costs`; sveikieji skaičiai, `cost_micro_usd` (mikro-USD) vietoje `float`.
- Šaltiniai – `exp_runs.output.sources` (jsonb), ne atskira `exp_sources` lentelė (S2). Lentelė atsiras BS-005 tik jei reikės užklausų per run'us.
- Jokių `title`, `description`, `category`, `price` stulpelių `intake_items` lentelėje nepridedama.
- `exp_evaluations.criticalFactualErrors` ir `criticalSafetyErrors` – atskiri jsonb sąrašai; `verdict` – vienas iš trijų.

---

## 5. API sutartys

Visi keliai po `/api/admin/lab`, reikalauja admin sesijos ir CSRF.

| Metodas | Kelias | Paskirtis |
|---|---|---|
| `GET` | `/api/admin/lab/items?status=&limit=` | eksperimento prekių sąrašas |
| `GET` | `/api/admin/lab/candidates` | paruoštos prekės be eksperimento (naujo eksperimento pasirinkimui) |
| `POST` | `/api/admin/lab/items` | `{ intakeItemId, category, titleHint? }` → 201 `exp_item` |
| `GET` | `/api/admin/lab/items/:id` | detalė: intake, etalonas, run'ai, vertinimai |
| `PUT` | `/api/admin/lab/items/:id/ground-truth` | etalono upsert iki užrakinimo |
| `POST` | `/api/admin/lab/items/:id/ground-truth/lock` | užrakinti etaloną → 200 |
| `POST` | `/api/admin/lab/items/:id/runs` | `{ modes: ["A" \| "B" \| "C"] }` (1–3) → 202 run'ai; vienu veiksmu galima paleisti visus tris; pakartotinis to paties režimo paleidimas = naujas `attempt` |
| `PUT` | `/api/admin/lab/runs/:id/evaluation` | išsaugoti vertinimą → 200 |

Klaidos (mažiausiai):

- `UNAUTHORIZED`, `CSRF_REJECTED`, `VALIDATION_ERROR`;
- `INTAKE_ITEM_NOT_READY`;
- `EXPERIMENT_ITEM_EXISTS`;
- `GROUND_TRUTH_NOT_LOCKED`;
- `GROUND_TRUTH_ALREADY_LOCKED`;
- `RUN_NOT_FOUND`;
- `RUN_NOT_EVALUABLE`;
- `NOT_FOUND`.

Režimo allowlist'as – `packages/contracts` schema, naudojama API ir testuose. Joks endpointas negrąžina etalono į AI adapterį.

---

## 6. Mock AI adapteris

### 6.1. Sąsaja

```ts
interface AiAdapter {
  readonly provider: 'mock';
  run(input: ExperimentRunInput): Promise<AiRunOutput>;
}
```

- BS-004 turi tik `MockAiAdapter`.
- Jokio `fetch`, `openai` paketo, API rakto ar tinklo užklausos.
- Mock rezultatas deterministinis pagal `expItemId` + `mode` + `promptVersion`; testai gali jį pakartoti.
- Vėliau BS-005 prie tos pačios sąsajos prideda OpenAI adapterį ir biudžeto guard; BS-004 jo nekuriama.

### 6.2. Struktūruotas output

`AiRunOutput` (Zod `packages/contracts`):

- `isMock: true`;
- `identification`: `{ model: string | null, manufacturer: string | null, confidence: 'low' | 'medium' | 'high' }`;
- `attributes`: `Array<{ name: string, value: string | null, sourceUrl: string | null }>`;
- `description`: lietuviškas tekstas;
- `category`: tekstas / `null`;
- `condition`: tekstas / `null`;
- `priceSuggestion`: `{ amountCents: number, sourceUrl: string | null } | null`;
- `safetyFlags`: string[];
- `sources`: `Array<{ url: string, title: string, quote: string }>` – mock atveju tuščias sąrašas, jokių netikrų URL;
- `warnings`: string[].

Mock reikšmės aiškiai pažymėtos ir neturi atrodyti kaip tikri faktai:

- `model` / `manufacturer` gali būti `null` arba `"MOCK …"`;
- `attributes` – tik demonstracinės reikšmės su `sourceUrl: null`;
- `description` – aiškiai „MOCK“ tekstas;
- `priceSuggestion` – `null` (jokios išgalvotos kainos);
- `sources` – tuščias;
- `warnings` – „Mock rezultatas, ne produkcijos duomenys“.

### 6.3. Vykdymas

- API sukuria `exp_runs` (`queued`) ir įdeda `experiment.run` job'ą su `runId`.
- Worker'is:
  1. įkrauna run'ą ir jo `input_snapshot`;
  2. patikrina, kad run'as dar ne `succeeded`;
  3. iškviečia `MockAiAdapter`;
  4. validuoja output pagal Zod;
  5. išsaugo `output`, kaštų stulpelius (0), `duration_ms`, status `succeeded`;
  6. klaida → `failed`, `error` tekstu; kiti run'ai tęsiami.
- Job'as idempotentinis: pakartotinis `succeeded` run'as negrąžina naujo output.
- Mock neturi `web_search`; `search_calls=0`.

---

## 7. UI

### 7.1. Laboratorijos sąrašas

- Būsenos: `draft`, `ground_truth_locked`, `running`, `completed`, `needs_attention`.
- Rodo: intake prekės ID / laiką, kategoriją, etalono būseną, run'ų skaičių, kiek vertinta.
- Veiksmas: „Naujas eksperimentas“ → pasirinkti `ready` intake prekę.

### 7.2. Eksperimento kortelė

Sekcijos:

1. **Prekė** – nuotraukos, intake barkodas / būklė / pastaba / savikaina; tik skaitymui.
2. **Etalonas** – forma iki užrakinimo; po užrakinimo – read-only su `lockedAt`.
3. **Run'ai** – A/B/C mygtukai ir „Paleisti visus tris“ (disabled be užrakinto etalono); būsena, trukmė, tokenai, kaštas, modelio / prompto versija; vykdomi run'ai atsinaujina automatiškai (2 s), yra ir „Atnaujinti būseną“.
4. **Rezultatas** – `AiRunOutput`, aiškus MOCK žymėjimas.
5. **Vertinimas** – `PUBLISH` / `CORRECTION_REQUIRED` / `REJECT`, 1–5 balai, boolean vėliavos, **atskirai** kritinės faktinės ir kritinės saugos klaidos, pastabos.
6. **Palyginimas** – etalonas vs A/B/C žmogui skirtoje lentelėje; išvados ir kritinės klaidos matomos be JSON; jokio automatinio nugalėtojo.

### 7.3. Atskyrimas nuo darbuotojo sąsajos

- Jokių „Laboratorija“, „Etalonas“, „Run“ ar vertinimo laukų `/admin/items/new` formoje.
- `/admin/items/[id]` neturi lab nuorodos ar eksperimento būsenos.
- `/admin` dashboard neturi laboratorijos kortelės.
- Vienintelė nuoroda – `/admin/account` atskiras blokas „BS-001 laboratorija (eksperimentas)“.
- Lab layout turi savo antrą navigaciją ir aiškiai pažymėtą eksperimentinį kontekstą.

### 7.4. Prieinamumas ir mobilumas

- Semantinis HTML, label'iai, klaidos tekstu, `aria-live` būsenoms.
- 390 px be horizontalaus scroll; 44 px taikiniai; klaviatūra.
- Axe 0 serious/critical.
- Lab gali būti desktop-first, bet neturi lūžti telefone.

---

## 8. Saugumas ir privatumas

- Ta pati admin sesija / CSRF / `ALLOWED_ORIGINS`; jokio viešo lab endpoint'o.
- Etalonas ir run output – tik autentifikuotiems adminams.
- `audit_log`: `lab.item_created`, `lab.ground_truth_locked`, `lab.run_started`, `lab.run_completed`, `lab.run_failed`, `lab.evaluation_saved`; be slaptažodžių, sesijų tokenų, raw IP/UA.
- Jokių LLM raktų, OpenAI konfigūracijos ar mokamų kvietimų.
- Mock output aiškiai pažymėtas; jokio publikavimo į storefront.
- Nuotraukos – tos pačios privačios BS-003 nuotraukos; jokio viešo URL.
- `AI_ENABLED=false`, jokio `OPENAI_API_KEY` BS-004 aplinkoje.

---

## 9. Testai

| Lygis | Ką tikrina |
|---|---|
| Unit | A/B/C allowlist; nuotraukų rinkinio identiškumas; ground truth lock ir neįtraukimas į payload; mock adapter determinizmas; output schema; attempt append-only; `cost_micro_usd`; idempotencija |
| API integration | Lab item create tik iš `ready` intake; etalono upsert/lock; run be lock → 409; A/B/C payload izoliacija; vieno / visų trijų režimų paleidimas; retry → naujas attempt; evaluation validation; 401/403 |
| Worker | `experiment.run` su mock; statusai; output validacija; klaida nepaliečia kitų run'ų; pakartotinis job'as |
| E2E | BS-003 kasdienis intake nepakitęs; lab atskirai; etalonas → lock → A/B/C → žmogui suprantamas palyginimas → vertinimas su verdict; 390 px; axe |
| Regresija | `pnpm check` ir BS-003 E2E praeina be pakeitimų; `/admin/items/new` neturi lab laukų |
| Saugumas | Etalonas nepatenka į payload; jokio tinklo mock'e; jokio publikavimo; CSRF |

---

## 10. Priėmimo kriterijai

- [ ] BS-003 kasdienis prekės įkėlimas nepakitęs; `/admin/items/new` neturi eksperimento laukų.
- [ ] Laboratorija pasiekiama `/admin/lab`; nuoroda – tik `/admin/account`, ne pagrindinėje navigacijoje.
- [ ] Eksperimentas kuriamas tik iš `ready` intake prekės; nuotraukos nenaudojamos dukart.
- [ ] Etalonas užfiksuojamas ir užrakinamas prieš pirmą run'ą; po lock nebegali būti keičiamas.
- [ ] Run be užrakinto etalono → 409; etalonas nepatenka į `input_snapshot`.
- [ ] A/B/C payload'ai izoliuoti; nuotraukų rinkinys identiškas; trūkstami laukai neįtraukiami, o ne išgalvojami.
- [ ] Galima paleisti vieną režimą arba visus tris vienu veiksmu.
- [ ] Pakartotinis paleidimas kuria naują run įrašą; ankstesni output neperrašomi.
- [ ] Fiksuojama faktinė įvestis, prompto versija, modelio identifikatorius ir `parameters`.
- [ ] Mock adapteris veikia be tinklo, be OpenAI rakto, be mokamų kvietimų; output aiškiai `isMock`, be netikrų šaltinių / kainų.
- [ ] `exp_runs` (su kaštų stulpeliais), `exp_evaluations` išsaugomi; UI rodo būseną, trukmę, tokenus, kaštą.
- [ ] Run klaida neblokuoja intake ar kitų run'ų; pakartotinis paleidimas veikia.
- [ ] Vertinimas turi `PUBLISH` / `CORRECTION_REQUIRED` / `REJECT`, 1–5 balus ir **atskirus** kritinės faktinės bei saugos klaidų sąrašus.
- [ ] Palyginimas patogus žmogui be neapdoroto JSON; išvados ir klaidos matomos tekstu.
- [ ] `AI_ENABLED=false`; jokių realių LLM kvietimų, jokio publikavimo.
- [ ] `pnpm check` žalias; E2E (įsk. 390 px, axe serious/critical = 0) žalias.
- [ ] `exp_*` lentelės sukuriamos į priekį; `schema_version=3`.

---

## 11. Ko ši užduotis nedaro

- Nekuria OpenAI adapterio, `web_search`, biudžeto guard ar realių kvietimų (BS-005).
- Nepublikuoja prekių, nekuria `listings`, storefront, užsakymų, mokėjimų.
- Nekeicia BS-003 intake formos, DB laukų ar media pipeline.
- Nedaro automatinio vertinimo, „laimėtojo“ skaičiavimo ar AI kainodaros politikos.
- Nenaudoja realių prekių duomenų už DB ribų; necommit'ina etalonų / nuotraukų.
- Nekuria papildomų rolių, kategorijų valdymo sistemos, atskiros autentifikacijos, mokėjimų ar viešo publikavimo.
- **Nėra tikro AI kokybės eksperimentas** – tai laboratorijos ir BS-005 integracijos pasirengimo patikra; mock rezultatai nenaudojami kaip faktai.

---

## 12. Rizikos

| Rizika | Mažinimas |
|---|---|
| Mock rezultatai supainiojami su tikrais | `isMock`, ryškus UI banner, jokio publikavimo, mock `sources=[]`, `price=null` |
| Laboratorija apsunkina kasdienį intake | Atskiri maršrutai/layout; jokių laukų intake formoje; regresijos testas |
| Etalonas „priderinamas“ prie AI | Lock prieš run; etalonas nepatenka į payload; audit |
| Duomenų dubliavimas su `intake_photos` | `exp_items` 1:1 į intake; jokios `exp_photos` |
| Mock adapteris tampa „amžinu“ | AiAdapter sąsaja; BS-005 implementuoja tą pačią sutartį |
| Per didelė BS-004 apimtis | Jokių realių AI, eksportų, publikavimo, automatinių vertinimų |
| Lab UX tampa antra darbuotojo sąsaja | Nuoroda tik account; lab aiškiai eksperimentinis; darbuotojo nav nekeičiamas |

---

## 13. Realizacijos seka (po Mariaus autorizacijos)

1. `packages/contracts`: A/B/C allowlist, output, evaluation, lab response schemos.
2. Prisma migracija `exp_*` + `schema_version=3`; seed/test DB atnaujinimas.
3. API `experiments` modulis: item create, ground truth, lock, run, retry, evaluation; testai.
4. Mock adapteris + `experiment.run` worker job; idempotencija ir klaidos.
5. `/admin/lab` sąrašas ir kortelė; atskiras layout; nuoroda iš `/admin/account`.
6. E2E, axe, 390 px; BS-003 regresija; dokumentacija ir įrodymai.

---

## 14. Sprendimai (2026-12-11)

| # | Sprendimas |
|---|---|
| 1 | `evaluator` – laisvo teksto laukas; pagal nutylėjimą siūlomas prisijungęs naudotojas, bet keičiamas |
| 2 | `category` – laisvas tekstas; galutinės kategorijų sistemos nekuriame |
| 3 | Naudojamos visos 1–8 įkeltos nuotraukos; A/B/C nuotraukų rinkinys identiškas |
| 4 | Mock AI – deterministiniai, aiškiai pažymėti testiniai rezultatai, atitinkantys būsimo adapterio struktūrą; jokių išgalvotų rinkos šaltinių ar tariamai patikrintų kainų |
| 5 | Laboratorijos nuoroda – iš „Mano paskyra“; ne pagrindinėje darbuotojo navigacijoje |
| S1 | `exp_costs` sujungta į `exp_runs` stulpelius – viena eilutė = vienas run'as, be join'o |
| S2 | `exp_sources` lentelė nekuriama; šaltiniai – `output.sources` jsonb, kaip apibrėžia §6.2 |
| S3 | Retry endpointas nekuriamas; „Bandyti dar kartą“ = tas pats `POST /runs` → naujas `attempt` (append-only išlieka) |
| S4 | `exp_items.status` stulpelio nėra; būsena išvedama iš etalono + run'ų |
| S5 | `priceSources` – `{ label, url }`; data imama iš `recordedAt` (atskiro datos lauko UI nekuria) |
| S6 | „Naujas eksperimentas“ pasirinkimas – atskiras `GET /api/admin/lab/candidates` (nepainiojant intake modulio) |

**Statusas:** Marijus autorizavo realizaciją 2026-12-11; S1–S6 patvirtinti tame pačiame etape. Realizuota per §13 seką; rezultatas pateiktas `READY_FOR_HUMAN_REVIEW` su `pnpm check` ir E2E įrodymais.

---

## 15. Įrodymai atsiskaitymui

- **`pnpm check` – žalia (2026-12-11):** typecheck, lint, `build` ir visi Vitest testai.
  - `packages/config` 16, `packages/contracts` 36 (įsk. 13 BS-004 allowlist / output / vertinimo testų), `packages/security` 9.
  - `apps/api` 87 (įsk. `experiments.test.ts` 17), `apps/worker` 22 (įsk. `experiment-processor.test.ts` 9).
- **`pnpm test:e2e` – 20 passed:** laboratorijos kelias (etalonas → lock → A/B/C → palyginimas → vertinimas), 390 px be horizontalaus scroll, axe serious/critical = 0, BS-003 regresija (intake forma be laboratorijos laukų, laboratorija ne pagrindinėje navigacijoje).
- **A/B/C payload izoliacija:** `packages/contracts/test/lab.test.ts` + `apps/api/test/experiments.test.ts` – A turi tik `mode`/`photos`/`promptVersion`; B prideda `barcode`; C prideda `condition`/`physicalCheck`/`costCents`; nuotraukų rinkinys identiškas; etalonas nepatenka.
- **Mock output ir kaštai:** `apps/worker/test/experiment-processor.test.ts` – `isMock=true`, `sources=[]`, `priceSuggestion=null`, `search_calls=0`, `cost_micro_usd=0`, deterministiškumas.
- **Etalonas / run / vertinimas DB:** E2E patikrina 3 `exp_runs` (`A`,`B`,`C`) `succeeded`, `exp_evaluations.verdict=CORRECTION_REQUIRED`, `critical_factual_errors=["wrong_model"]`, `input_snapshot` be etalono.
- **Ekranai:** `.tmp/lab-evidence/` – `01-intake-detail`, `02-account-lab-link`, `03-lab-item-empty`, `04-ground-truth-form`, `05-results-comparison`, `06-evaluation`, `07-lab-list`, `08-lab-list-390`.
- **Jokio OpenAI rakto / tinklo kvietimo / publikavimo:** `MockAiAdapter` be `fetch`, jokio `openai` paketo, `AI_ENABLED=false`, jokių storefront / `listings` pakeitimų.
- **Commit:** `feat(bs-004): add mock experiment laboratory with ground truth, modes and evaluation`.
