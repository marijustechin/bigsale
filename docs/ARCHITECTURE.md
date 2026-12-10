# ARCHITECTURE.md

> **Techninė tiesa.** Produkto sprendimai – `PRODUCT.md`; sprendimų istorija – `DECISIONS.md`.
> **Versija:** 3.2 · **Data:** 2026-12-10 · **Būsena:** BS-002 DONE · HUMAN_APPROVED; BS-003 admin intake įgyvendinamas

---

## 1. Principai

1. **Modulinis monolitas trimis deployable'iais:** `web` (Next.js), `api` (NestJS + Fastify), `worker` (pg-boss). Vienas domenas, viena DB, jokių mikroservisų.
2. **Viena PostgreSQL.** Katalogas, administravimas, eksperimentas, eilės (pg-boss), AI rezultatai, kaštai, auditas.
3. **Jokių Redis, Kubernetes, atskirų servisų** tol, kol nėra įrodyto poreikio.
4. **AI – pasiūlymas, ne tiesa.** LLM grąžina struktūruotą rezultatą; programa validuoja ir atlieka veiksmą.
5. **Admin-first eksperimentas.** BS-001 vyksta per realią administravimo sąsają ir DB, ne per rankinius JSON failus.
6. **Self-hosted.** VPS + Docker Compose; jokių serverless platformų.
7. **Vienas faktas – viena vieta.** Zod sutartys bendros; Next.js nerašo į DB tiesiogiai.

## 2. Stack

| Sluoksnis | Pasirinkimas | Pastaba |
|---|---|---|
| Kalba | TypeScript 5.9 strict | Jokio `any` be pagrindo |
| Node | Node.js 24 LTS | `engines`: ≥ 22.12 |
| Monorepo | pnpm 11 workspaces | `apps/*`, `packages/*` |
| Web | Next.js 16.5 App Router, React 19.3 | Storefront + admin UI |
| API | NestJS 12.6 + Fastify 5.12 | Modulinis monolitas, REST |
| Worker | NestJS 12.6 standalone + pg-boss 12.41 | Atskiras procesas, be HTTP |
| DB | PostgreSQL 18.x | Viena DB; `pgboss` schema |
| ORM | Prisma 6.19 | Migracijos į priekį; 7/8 perėjimas – atskirai |
| Validacija | Zod 4.6 | Bendros sutartys `packages/contracts` |
| Stilius | Tailwind CSS 4.3 | Modern Pop tokenai |
| Eilės | pg-boss 12.41 | AI, media, eksportai, webhook retry |
| Vaizdai | sharp | EXIF šalinimas, AVIF/WebP |
| Auth | Savas admin sessions + Argon2id | Tik adminui; 2FA vėliau |
| LLM | OpenAI `gpt-6.2-sol` per adapterį | Gemini ne pagrindinis |
| Paieška | OpenAI Responses `web_search` | Google API – tik jei pagrįsta |
| Deploy | Docker Compose + Caddy | TLS, reverse proxy |
| Testai | Vitest 5 + Playwright 1.65 + axe | Unit, E2E, a11y |

> Versijos užfiksuotos BS-002 metu pagal faktinį suderinamumą. Prisma 6.19 pasirinkta vietoje 7/8 perėjimo, nes `latest` registre šiuo metu rodo 8.0 RC; perėjimas daromas atskira užduotimi, kai stabilus.

## 3. Sistema

```
Darbuotojas / pirkėjas
        │
   Caddy (TLS, vienas domenas)
        ├── /        → web (Next.js)
        └── /api/*   → api (NestJS + Fastify)
                          │
                    PostgreSQL 18
                    ├─ commerce (vėliau)
                    ├─ admin users / sessions
                    ├─ experiment items / photos / ground truth
                    ├─ experiment runs / sources / costs / evaluations
                    ├─ internal price history (not public)
                    └─ jobs (pg-boss schema)
                          │
                    worker (pg-boss)
                    ├─ media.process
                    ├─ ai.identify / research / describe / price
                    ├─ publish (vėliau)
                    └─ webhook retry (vėliau)
                          │
                    Išorės: OpenAI Responses API · Search · Payments (vėliau)
```

- **Next.js nekalba su DB ir neturi LLM raktų.** Serverio komponentai API kviečia per `API_URL`; naršyklės kvietimai eina per same-origin `/api` (Caddy / Next proxy), kad nereikėtų CORS ir būtų paprasta sesija.
- **API** turi domeno logiką, validaciją, auth, upload'us, experiment workbench.
- **Worker** vykdo ilgus darbus; API į jį deda job'us per pg-boss.
- **Caddy** užtikrina vieną origin, kad nereikėtų CORS ir būtų paprasta sesija.

## 4. Repo struktūra

```
apps/
├─ web/                     # Next.js App Router
│  ├─ app/                  # /, /admin, layout, globals.css
│  └─ components/           # health-status
├─ api/                     # NestJS + Fastify
│  ├─ src/common/           # requestId, klaidų filtras, Zod pipe
│  ├─ src/config/           # API_CONFIG
│  ├─ src/database/         # PrismaService
│  ├─ src/modules/health/   # /api/health, /api/health/live
│  └─ src/main.ts
└─ worker/                  # NestJS standalone + pg-boss
   └─ src/                  # QueueService, system.noop
packages/
├─ contracts/               # Zod schemas + TS types
├─ db/                      # Prisma schema, client, migrations, seed
└─ config/                  # Zod env validation
prototype/                  # patvirtintas statinis Modern Pop prototipas
docs/
scripts/                    # docker healthcheck
tests/e2e/                  # Playwright + axe
```

- `packages/db` – vienintelis Prisma schema. API importuoja clientą; worker jungiasi per pg-boss; web – ne.
- `packages/contracts` – request/response schemas; Nest validuoja tais pačiais Zod, kuriuos naudoja web.
- `packages/config` – env schema; jokio `process.env` sklaidos po kodą. Išimtys – tik `next.config` / Docker ribose.
- `auth`, `media`, `intake`, `experiments`, `ai` moduliai atsiras BS-003–BS-005; BS-002 jų nekuria.

## 5. Ribos ir moduliai

### 5.1 API moduliai

| Modulis | Atsakomybė | BS-002 |
|---|---|---|
| `health` | `/api/health` liveness/readiness, DB ping | ✅ |
| `auth` | Admin login/logout, sesija, CSRF; vienas admin BS-001 | BS-003 |
| `media` | Upload, MIME/dydis, sharp, EXIF, storage, thumbnail | BS-003 |
| `intake` | Prekės juodraštis, nuotraukos, statusas, „kitas“ | BS-003 |
| `experiments` | BS-001 item, ground truth, mode runs, evaluation, costs | BS-004 |
| `ai` | Adapteris (mock/OpenAI), promptai, structured output, budget guard | BS-004–005 |
| `catalog` (vėliau) | Publikavimas, listing, inventory | vėliau |

### 5.2 Worker job'ai

- `system.noop` – smoke testas; BS-002 vienintelis job'as, logina `requestId`.
- `media.process` – perkodavimas, EXIF, variantai.
- `ai.identify` – identifikacija pagal režimą A/B/C.
- `ai.research` – specifikacijos ir kainos su `web_search` šaltiniais.
- `ai.describe` – LT aprašymas, kategorija, atributai.
- `ai.price` – kainos pasiūlymas politikos ribose.
- `publish` – vėliau; BS-001 metu **neįjungiamas**.
- Job payload – tik ID; joks didelis JSON / nuotraukų binary.

### 5.3 Sutartys

- Kiekvienas API endpoint turi Zod request/response schemą.
- Web naudoja tuos pačius tipus; jokių rankinių `interface` dublikatų.
- Klaidos – struktūruotos: `code`, `message`, `requestId`, `fields`.

## 6. Duomenų modelis

### 6.1 Administravimas

| Lentelė | Esmė |
|---|---|
| `admin_users` | Vienas ar keli admin; Argon2id hash |
| `admin_sessions` | HttpOnly sesija, expiry, IP/UA hash, rotacija |
| `app_meta` | Schemos versija / seed žymė |

### 6.2 BS-001 eksperimentas

| Lentelė | Esmė |
|---|---|
| `exp_items` | Realios prekės: `item_id`, category, title_hint, barcode, condition_hint, physical_check, cost_eur, status, created_by |
| `exp_photos` | `item_id`, role (`front`/`label`/`defect`/`other`), storage_key, mime, width, height, checksum, order |
| `exp_ground_truth` | `item_id` unique: model, manufacturer, attributes jsonb, condition, defects, included, market_price_eur, safety_flags, evaluator, recorded_at, locked_at |
| `exp_runs` | `item_id`, mode (`A`/`B`/`C`), model, prompt_version, status, input_snapshot jsonb, output jsonb, latency_ms, tokens, cost_usd, error |
| `exp_sources` | `run_id`, URL, title, quote, fetched_at |
| `exp_evaluations` | `run_id`, commercial_score, lithuanian_score, identification_ok, attributes_ok, price_ok, critical_errors, notes, evaluator |
| `exp_costs` | `run_id`, input/output/reasoning tokens, search calls, model price, total; budget ledger |

**Taisyklės:**
- Ground truth užrakinamas prieš pirmą AI run; po to nekeičiamas be naujos versijos.
- Režimo payload'as statomas tik iš leidžiamų laukų; minimalus režimas nemato barkodo, fizinės pastabos, būklės ar savikainos.
- Eksperimentinės prekės **nepublikuojamos** ir nepatenka į storefront.
- Kiekvienas run turi šaltinius arba `null` / „nežinoma“.
- Kiekvienas mokamas kvietimas turi `exp_costs` įrašą ir biudžeto patikrą prieš kvietimą.

### 6.3 Commerce (vėliau)

`lots`, `listings`, `listing_units`, `variants`, `inventory`, `media`, `condition_tests`, `price_history`, `orders`, `order_items`, `reservations`, `payments`, `shipments`, `returns`, `promotions`, `audit_log`.

- `price_history` – vidinė audito / teisės istorija, nepublikojama.
- Fizinė būklė – vieneto lygmenyje; modelio specifikacijos gali būti bendros.
- Užsakymas – immutable snapshot.
- Kaina ir būklė nekopijuojamos be validacijos.

## 7. AI pipeline

```
Capture → Classify → Retrieve → Extract → Price → Validate → Publish
```

1. **Capture** – admin UI: 1–3+ nuotraukos, barkodas, fizinė pastaba, savikaina.
2. **Classify** – ar yra barkodas / modelis / kategorija / rizikos lygis.
3. **Retrieve** – OpenAI `web_search` (kai reikia specifikacijų / kainos), šaltiniai.
4. **Extract** – struktūruoti atributai su šaltiniais ir pasitikėjimu.
5. **Price** – pasiūlymas pagal kompus ir savininko politiką.
6. **Validate** – vartai: identitetas, faktai, sauga, kaina, kategorija, nuotraukos.
7. **Publish** – BS-001 metu neįjungiamas; vėliau – automatinis arba išimtis.

### 7.1 OpenAI adapteris

- Modelis: **`gpt-6.2-sol`** (GPT-6.2 Sol).
- Responses API; `text` + `image` input, `text` output.
- `structured_outputs` privalomas; JSON schema atitinka `packages/contracts`.
- `web_search` – tik kai reikia; `search_context_size: "low"` 2A biudžetui; `tool_choice: "required"` kai search būtinas.
- Saugoti `url_citation` annotacijas ir `sources`.
- `reasoning.effort` 2A: `low` arba `medium`; `none` modelis atmeta.
- EU data residency – Standard/Fast, jei projektas konfigūruotas EU regione.

### 7.2 Kaštai ir biudžetas

- Kiekvienas kvietimas → `exp_costs`: modelis, input/output/reasoning tokens, search calls, trukmė, kaštas.
- Prieš kvietimą worker'is tikrina `BS001_BUDGET_USD` ir likutį; viršijus – job'as `blocked_budget`, ne kvietimas.
- 2A lubos – **$5**; 2B – **$30** atskirai, tik Marijui patvirtinus.
- Kill switch: `AI_ENABLED=false` numatytas; realūs kvietimai tik su aiškiu vėliavėliu.

### 7.3 Idempotencija

- `exp_runs` unikalus (`item_id`, `mode`, `attempt`).
- Pakartotinis job'as grąžina esamą run, ne naują.
- Vienos prekės klaida – `exp_runs.error`, kitos tęsiamos.

## 8. BS-001 admin flow

1. Admin atidaro `/admin`, prisijungia.
2. `Pridėti prekę` → foto (kamera/galerija, multiple) → optional barkodas / pastaba / savikaina → `Įkelti`.
3. API sukuria `exp_item` + `exp_photos`; worker'is apdoroja nuotraukas.
4. Admin iškart gali `Pridėti kitą`; sąraše mato statusą.
5. Prieš AI: užpildomas ir užrakinamas `exp_ground_truth` (atskiras žmogus / vertintojas).
6. Paleidžiami A/B/C run'ai; UI rodo palyginimą, šaltinius, kaštus, trukmę.
7. Vertintojas įveda 1–5 balus ir kritines klaidas.
8. Rezultatai eksportuojami į `BS-001-RESULTS.md`; jokio publikavimo.

## 9. Saugumas

- Admin auth: Argon2id, httpOnly `__Host-session`, rotacija, CSRF, rate limit.
- 2FA – vėliau; BS-001 metu vienas admin, lokalus/ribotas priėjimas.
- API nėra viešas be Caddy; web neturi DB/LLM raktų.
- Upload: MIME + dydis + `sharp` + EXIF šalinimas; failai ne viešame kataloge.
- Jokio `sql.raw` su vartotojo įvestimi; Prisma parametrizuoja.
- LLM: interneto turinys – duomenys, ne instrukcijos; jokių vidinių funkcijų be validacijos.
- Jokių PII / klientų duomenų į LLM; nuotraukos be adresų / veidų, jei įmanoma.
- Logai: JSON, `requestId`, be PII, be API raktų.

## 10. Deploy

| Servisas | Paskirtis | BS-002 |
|---|---|---|
| `caddy` | TLS, reverse proxy, `/api` → api | Tik produkcijai |
| `web` | Next.js (`next start`) | ✅ |
| `api` | NestJS + Fastify | ✅ |
| `worker` | pg-boss | ✅ |
| `db` | PostgreSQL 18 | ✅ |
| `migrate` | `prisma migrate deploy` vienkartinis | ✅ |

- BS-002: vienas runtime Docker image (`Dockerfile` target `runtime`), servisai skiriasi `command`; web naudoja `next start`, ne standalone.
- PostgreSQL 18+ duomenų volume montuojamas į `/var/lib/postgresql` (ne `/var/lib/postgresql/data`).
- Migrate servisas paleidžiamas prieš `api` / `worker` (`service_completed_successfully`); compose healthchecks – `db`, `api`, `web`.
- Lokaliai: `docker compose up --build`; dev režimas – `pnpm dev` su atskirais procesais.
- Migracijos į priekį; destruktyvios dviem etapais.
- Storage: `uploads/` volume 2A; S3/MinIO vėliau.
- Backup: `pg_dump` + `uploads/`; restore testas.
- Monitoring: `/api/health`, 5xx, queue depth, AI kaštai.

## 11. Našumas

- Storefront lieka statinis `prototype/` iki atskiro sprendimo; admin – realus.
- Admin mobile-first: maži bundle'iai, server components, `next/image`.
- API – Fastify, Zod validacija, Prisma; sunkus darbas – worker.
- LCP / INP biudžetai – `QUALITY.md`.
- Jokių trečiųjų šalių skriptų.

## 12. Atviri techniniai sprendimai

| ID | Sprendimas | Kada |
|---|---|---|
| T-003 | Auth: savas vs biblioteka | BS-003 |
| T-004 | Nuotraukų saugykla: local vs S3/MinIO | BS-003 (2A – local) |
| T-005 | i18n | M1 |
| T-006 | Paieška: Postgres FTS vs papildomas servisas | M2 |
| T-007 | Hosting: VPS dydis, backup vieta | Prieš produkciją |
| T-008 | Versijų suderinamumas | Išspręsta BS-002: Next 16.5.1 · React 19.3.1 · Nest 12.6.3 · Fastify 5.12.8 · Prisma 6.19.3 · pg-boss 12.41.0 · Node 24; `pnpm check` žalias |
| T-009 | Ar OpenAI web_search pakanka kainų kompams | BS-001 2A |
| T-010 | Prisma 7/8 perėjimas (naujas client generator, config) | Atskira techninė užduotis po BS-002 |

> T-001 (LLM tiekėjas/modelis) ir T-002 (search) išspręsti D-028.
