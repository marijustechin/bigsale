# BS-001 2A · Pasirengimo peržiūra

> **Statusas:** peržiūra atnaujinta 2026-12-10; **kryptis pakoreguota 2026-12-11 (D-040)** – nepriklausomas etalonas ir A/B/C nėra privalomi, todėl žemiau esantys §2.2 / §2.3 reikalavimai laikomi **neprivalomais**; galioja supaprastintas protokolas ([BS-001-AI-INTAKE-LAB.md](BS-001-AI-INTAKE-LAB.md) §5). **2A biudžetas dar nepatvirtintas**; mokamų kvietimų nebuvo.
> **Kontraktas:** [BS-001-AI-INTAKE-LAB.md](BS-001-AI-INTAKE-LAB.md); artimiausia užduotis – [BS-005-OPENAI-INTAKE.md](BS-005-OPENAI-INTAKE.md).
> **Tikslas:** suvesti, kas dar turi būti sutvarkyta prieš pirmą mokamą kvietimą.

---

## 1. Kas jau nuspręsta

| Sprendimas | Reikšmė |
|---|---|
| Modelis | **OpenAI `gpt-6.2-sol`** (GPT-6.2 Sol), ne Gemini |
| API | Responses API; `text` + `image` input, `text` output; structured outputs |
| Paieška | Responses `web_search` su `url_citation` ir `sources`; Google – tik jei pagrįsta |
| Realizacija | Reali admin sąsaja + DB + failų saugykla; ne JSON failai |
| Stack | NestJS + Fastify API, Next.js web, PostgreSQL + Prisma, pg-boss worker |
| Apsauga | Eksperimentinės prekės nepublikuojamos; `AI_ENABLED` + biudžeto guard |
| 2A lubos | **$5**; 2B – $30 atskirai, tik Marijui patvirtinus |

Oficialūs šaltiniai: [modelio kortelė](https://developers.openai.com/api/docs/models/gpt-6.2-sol), [kainos](https://developers.openai.com/api/docs/pricing), [web search](https://developers.openai.com/api/docs/guides/tools-web-search), [vaizdų tokenai](https://developers.openai.com/api/docs/guides/images-vision), [EU data residency](https://developers.openai.com/api/docs/guides/data-residency).

## 2. Kas dar blokuoja 2A

### 2.1. Biudžetas ir OpenAI organizacija

- Reikia atskiro Mariaus **$5 2A biudžeto** patvirtinimo.
- OpenAI projektas/organizacija, API raktas – ne repo, tik `.env`.
- EU data residency Standard/Fast; patikrinti, ar projektas tam sukonfigūruotas, ir duomenų saugojimo/DPA sąlygas.
- Sustojimo taisyklė: 80 % biudžeto sunaudota, o run'ai nebaigti → stop.

**EU data residency preliminari patikra (2026-12-10, vieši OpenAI šaltiniai):**

- OpenAI siūlo **Data residency** regioną „Europe (EEA + Switzerland)“, endpointas `eu.api.openai.com`; apima apdorojimą ir saugojimą, bet ne „system data“ (paskyra, usage, billing). Šaltiniai: [data residency guide](https://developers.openai.com/api/docs/guides/data-residency), [OpenAI blog](https://openai.com/index/introducing-data-residency-in-europe/).
- Responses API ir `web_search` ES režime palaikomi. **Vaizdų įvestis ES režime reikalauja papildomo OpenAI patvirtinimo** – tai svarbiausia 2A rizika, nes eksperimentas remiasi nuotraukomis.
- Reikia **atskiro ES projekto**; regiono po sukūrimo pakeisti negalima ([projektų valdymas](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform)). Kaina – apie **+10 %** modeliams, išleistiems nuo 2026-03-05 (įskaitant `gpt-6.2`), t. y. $5 ≈ $5,50 ([kainos](https://developers.openai.com/api/docs/pricing)). Minimalaus įsipareigojimo viešai nepatvirtinta.
- Išvada: tai **neblokuoja BS-002**. Prieš 2A Marijus turi patvirtinti ES projektą, vaizdų approval ir biudžetą; kol to nėra – jokių mokamų kvietimų.

### 2.2. Nepriklausomas etalonas DB, ne JSON

Kontrakto §5/§7 reikalauja etalono **prieš AI paleidimą**, atskirai nuo AI rezultatų. `ITEMS.example.json` tam netinka.

**DB modelis:** `exp_ground_truth` su `model`, `manufacturer`, `attributes`, `condition`, `defects`, `included`, `market_price_eur`, `price_sources`, `safety_flags`, `evaluator`, `recorded_at`, `locked_at`.

Etaloną fiksuoja nuo prompt autoriaus nepriklausomas žmogus (siūloma Marijus arba Današas). Eimantas pateikia fizinio patikrinimo faktus. Etalonas užrakinamas prieš pirmą AI run.

### 2.3. Rezultatų šablonas run'ams

Reikia vienos eilutės **vienam run'ui**, ne vienai prekei. Privalomi laukai:

- `run_id`, `item_id`, `mode` (A/B/C), `model`, `prompt_version`;
- `commercial_score` 1–5, `lithuanian_score` 1–5;
- `human_time_min`, `duration_s`;
- `sources`, `critical_errors`, `noncritical_errors`;
- `input_tokens`, `output_tokens`, `search_calls`, `cost_usd`;
- `ground_truth_match`, `evaluator`.

2A: 5 prekės × 3 režimai = 15 run'ų. Be šio modelo palyginimas nebus audituojamas.

### 2.4. Įvesties režimų izoliacija

| Režimas | Į AI siunčiama | Nesiunčiama |
|---|---|---|
| A – minimalus | 2–3 nuotraukos | barkodas, fizinė pastaba, būklė, savikaina |
| B – informatyvus | nuotraukos + barkodas / etiketė | fizinė pastaba, būklė, savikaina |
| C – praturtintas | nuotraukos + barkodas + fizinė pastaba + būklė + savikaina | — |

Etalonas nesiunčiamas jokiu režimu. API turi statyti payload'ą pagal režimo allowlist'ą; testas privalo tai patikrinti.

### 2.5. Kainos šaltiniai

`web_search` duoda `url_citation` ir `sources`; tai tinka, bet 2A reikia patikrinti:

- ar modelis randa aktualius LT / EU kompus;
- ar kainos data ir šaltinis išsaugomi;
- ar modelis nemėgina „iš atminties“ pateikti kainos be šaltinio.

Jei 2A metu search kokybė nepakankama – kainos dalį atidedame 2B ir žymime „neįvertinta“. **Nepritariu** kainai be šaltinio.

### 2.6. Vertinimo ribos ir privatumas

- Kas vertina komercinį aprašymą ir lietuvių kalbą; 1–5 rubrikos anchor'ai.
- Laikas: nuo „pradėta fotografuoti“ iki „rezultatas priimtas publikuoti“, įskaitant fizinį patikrinimą ir taisymus; AI laukimas atskirai.
- Nuotraukos: Eimanto sutikimas dėl siuntimo OpenAI, EXIF šalinimas, apkarpymas, saugojimas `uploads/` su ribota prieiga.
- 2A venkime mains-powered technikos su pažeista izoliacija; jei tokia patenka – `safety_flags` ir „neparduodama“.

## 3. Preliminarus 2A kaštas

Assumptions: 5 prekės × 3 režimai = **15 run'ų**; 2–3 nuotraukos; `detail: high`; 1–2 `web_search`; `reasoning.effort` low/medium; standard tier.

| Eilutė | Low | High |
|---|---:|---:|
| Nuotraukos / run | ~3,7k tokenų | ~6,8k tokenų |
| Prompt + schema | ~1,5k | ~2,5k |
| Search content | ~2k | ~6k |
| Output + reasoning | ~2k | ~5k |
| Input kaštas ($2/M) | ~$0,014 | ~$0,031 |
| Output kaštas ($10/M) | ~$0,020 | ~$0,050 |
| Search calls (1–2 × $0,01) | ~$0,010 | ~$0,020 |
| **Vienas run** | **~$0,04** | **~$0,10** |
| **15 run'ų** | **~$0,70** | **~$1,50** |
| **Su 25 % retry** | **~$0,90** | **~$1,90** |

- 2A lubos **$5** turi pakankamą rezervą; net su didesniu reasoning ir 3 search call'ais tikėtina < $3.
- Tikslus skaičius priklauso nuo nuotraukų dydžio, `detail`, search kiekio ir reasoning; prieš run'ą galima naudoti token counting, o kaštą fiksuoti `exp_costs`.
- 2B su 2–3 modeliais ir 20–30 prekių gali būti **$15–$30+**; $30 gali būti įtempta. 2B biudžetą reikės perskaičiuoti pagal 2A faktinius duomenis.

## 4. Siūloma 2A imtis

5 prekės, 3 kategorijos, sąmoningai skirtingo sunkumo:

1. saugi buitinė technika su etikete / modeliu;
2. virtuvės prekė be etiketės;
3. drabužis su dydžiu ir būkle;
4. namų prekė su matomu defektu;
5. mažos vertės aksesuaras.

Jei Eimantas neturi būtent tokių – renkamės iš turimų, bet išlaikome 3 kategorijas ir vieną „sunkią“ prekę.

## 5. Siūlomas 2A go/no-go

- [ ] 5 prekės, ≥ 3 kategorijos, visi 3 režimai.
- [ ] Etalonas užfiksuotas prieš AI; yra šaltiniai.
- [ ] 0 kritinių saugos / būklės klaidų.
- [ ] Identifikacija ≥ 4/5 arba aiškus „nežinoma“, ne hallucination.
- [ ] Komercinis aprašymas ir lietuvių kalba – vidurkis ≥ 4/5.
- [ ] Kaina turi šaltinį arba aiškiai „neįvertinta“.
- [ ] Nėra blokluojančių protokolo kliūčių.
- [ ] Sprendimas: 2B / taisyti metodiką.

Tai **siūlymas**, ne pakeistas kontraktas; patvirtinus fiksuojame.

## 6. Realizacijos seka

1. **BS-002** – monorepo, Docker, PostgreSQL/Prisma, Nest API, Next admin shell, worker, `pnpm check`.
2. **BS-003** – admin auth, `Pridėti prekę`, multi-photo upload, storage, pg-boss, statusas.
3. **BS-004** – BS-001 workbench: etalonas, A/B/C, run'ai, šaltiniai, kaštai, vertinimai, mock AI.
4. **BS-005** – OpenAI `gpt-6.2-sol` adapteris, `web_search`, biudžeto guard; realūs kvietimai tik už `AI_ENABLED`.
5. **BS-001 2A** – 3–5 prekės, biudžetas $5, paleidimas.

Iki BS-005 pabaigos jokių mokamų kvietimų. Iki BS-002–004 pabaigos jokio realaus AI – tik mock adapteris ir pipeline testai.

## 7. Ko nedarome

- Nekeisiame BS-001 metodikos be susitarimo.
- Nepaleidžiame mokamų API bandymų.
- Nestatome produkcinės parduotuvės, mokėjimų, užsakymų, pristatymo.
- Nenaudojame realių prekių duomenų už gitignore / DB ribų.
