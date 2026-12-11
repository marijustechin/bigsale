# ARCHITECTURE.md

> **Techninė tiesa.** Produkto sprendimai – `PRODUCT.md`; sprendimų istorija – `DECISIONS.md`.
> **Versija:** 4.4 · **Data:** 2026-12-11 · **Būsena:** BS-002/BS-003 DONE · HUMAN_APPROVED; BS-004 realizuota (mock laboratorija), laukia žmogaus peržiūros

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
| Slaptažodžiai | `@node-rs/argon2` 2.2 | Argon2id; musl prebuilt Docker'iui |
| Įkėlimai | `@fastify/multipart` 10.1 + sharp 0.35 | Streaminimas, MIME pagal turinį, EXIF/GPS šalinimas |
| LLM | OpenAI `gpt-6.2-sol` per adapterį | Gemini ne pagrindinis |
| Paieška | OpenAI Responses `web_search` | Google API – tik jei pagrįsta |
| Deploy | Docker Compose + Caddy | TLS, reverse proxy |
| Testai | Vitest 5 + Playwright 1.65 + axe | Unit, E2E, a11y |

> Versijos užfiksuotos BS-002 metu pagal faktinį suderinamumą. Prisma 6.19 pasirinkta vietoje 7/8 perėjimo, nes `latest` registre šiuo metu rodo 8.0 RC; perėjimas daromas atskira užduotimi, kai stabilus.

## 3. Sistema

```
Darbuotojas (telefonas)                       Pirkėjas (vėliau)
        │                                            │
        └──────────────┬─────────────────────────────┘
                       │ DEV: http://<LAN-IP>:3000 · PROD: https://bigsale.lt
                Next.js web (App Router)
                ├─ /admin/login, /admin, /admin/items/*
                ├─ /api/[...path] same-origin proxy (streaming)
                └─ proxy.ts – pigus /admin cookie gate
                       │ API_URL (vidinis tinklas)
                NestJS + Fastify API
                ├─ auth (sesijos, CSRF, rate limit)
                ├─ intake (prekės, būsenos, retry)
                ├─ media (multipart, saugykla, validacija)
                ├─ queue (pg-boss producer)
                └─ audit
                       │
                PostgreSQL 18
                ├─ admin_users / admin_sessions
                ├─ intake_items / intake_photos
                ├─ audit_log
                ├─ app_meta
                └─ jobs (pg-boss schema)
                       │
                worker (pg-boss consumer)
                ├─ media.process (sharp: orientacija, EXIF/GPS, main + thumb)
                └─ system.noop (smoke)
                       │
               uploads/ (named volume, api + worker)
                       │
                Išorės: OpenAI Responses API · Search (BS-005, vėliau)
```

- **Next.js nekalba su DB ir neturi LLM raktų.** Serverio komponentai API kviečia per `API_URL`; naršyklės kvietimai eina per same-origin `/api` route handlerį, kuris streamina kūną ir grąžina `Set-Cookie`. `/api` sąmoningai nepatenka į `proxy.ts` matcher'į, kad Next nebuffertų 60 MiB multipart kūno.
- **API** turi domeno logiką, validaciją, auth, upload'us, queue producer'į ir auditą.
- **Worker** vykdo ilgus darbus; API į jį deda job'us per pg-boss.
- **Failai** nėra `public/`; prieiga tik per autentifikuotą API. Compose naudoja `bigsale-uploads` volume, lokalus `pnpm dev` – `uploads/`.

## 4. Repo struktūra

```
apps/
├─ web/                     # Next.js App Router
│  ├─ app/                  # /, /admin/login, /admin, /admin/account, /admin/items/*, /api/[...path]
│  ├─ components/           # items-list, items-panel, health-status, status-badge
│  ├─ lib/                  # api fetch, session guard, labels
│  └─ proxy.ts              # /admin cookie gate (be /api)
├─ api/                     # NestJS + Fastify
│  ├─ src/auth/             # login/logout/me, sesijos, CSRF, rate limit
│  ├─ src/audit/            # audit_log
│  ├─ src/common/           # requestId, klaidų filtras, Zod pipe, Public
│  ├─ src/config/           # API_CONFIG
│  ├─ src/database/         # PrismaService
│  ├─ src/intake/           # /api/admin/items, būsenos, retry, foto atsakymai
│  ├─ src/media/            # multipart, validacija, saugykla
│  ├─ src/queue/            # pg-boss producer
│  ├─ src/modules/health/   # /api/health, /api/health/live
│  └─ src/main.ts
└─ worker/                  # NestJS standalone + pg-boss
   └─ src/                  # QueueService, media.process, PrismaService
packages/
├─ contracts/               # Zod schemas + browser-safe guards (`/client`)
├─ db/                      # Prisma schema, client, migrations, seeds, test DB tools
├─ config/                  # Zod env validation
└─ security/                # Argon2id, session tokens, secret policy
prototype/                  # patvirtintas statinis Modern Pop prototipas
uploads/                    # lokali nuotraukų saugykla (gitignored)
docs/
scripts/                    # docker healthcheck
tests/e2e/                  # Playwright + axe
```

- `packages/db` – vienintelis Prisma schema. API ir worker importuoja clientą; web – ne.
- `packages/contracts` – request/response schemas; API validuoja jais. Naršyklės komponentai naudoja `@bigsale/contracts/client` (be Zod), kad admin JS išliktų biudžete (D-036).
- `packages/security` – Argon2id, sesijos tokeno HMAC, IP/UA pseudonimizavimas; naudoja API ir seed.
- `packages/config` – env schema; jokio `process.env` sklaidos po kodą. Išimtys – `next.config` / Docker ribose.
- `experiments` modulis sukurtas BS-004; `ai` adapteris gyvena worker'yje (`AI_ADAPTER`), BS-005 keičia tik jį.

## 5. Ribos ir moduliai

### 5.1 API moduliai

| Modulis | Atsakomybė | BS-003 |
|---|---|---|
| `health` | `/api/health` liveness/readiness, DB ping | ✅ |
| `auth` | Admin login/logout/me, slaptažodžio keitimas, sesija, CSRF, rate limit | ✅ |
| `media` | Multipart, MIME/dydis, sharp validacija, saugykla | ✅ |
| `intake` | Prekė, nuotraukos, būsena, retry, foto atsakymai | ✅ |
| `queue` | pg-boss producer (`media.process`) | ✅ |
| `audit` | `audit_log` įrašai be PII | ✅ |
| `experiments` | BS-001 item, ground truth, mode runs, evaluation, kaštų stulpeliai | ✅ (BS-004) |
| `ai` | Adapteris (mock/OpenAI), structured output, budget guard | mock ✅ (BS-004); OpenAI – BS-005 |
| `catalog` (vėliau) | Publikavimas, listing, inventory | vėliau |

### 5.2 Worker job'ai

- `system.noop` – smoke testas; logina `requestId`.
- `media.process` – BS-003: orientacijos normalizavimas, EXIF/GPS šalinimas, `main` ≤2048 px ir `thumb` ≤480 px, būsenų atnaujinimas. Idempotentinis: `ready` nuotraukos praleidžiamos.
- `experiment.run` – BS-004: mock adapteris, `input_snapshot` validacija, output validacija, kaštų stulpeliai (mock – 0). Idempotentinis: `succeeded` run'as neapdorojamas antrą kartą. `retryLimit=0`; naujas bandymas paleidžiamas iš laboratorijos.
- `ai.identify` – identifikacija pagal režimą A/B/C (BS-005, toje pačioje `experiment.run` eilėje).
- `ai.research` – specifikacijos ir kainos su `web_search` šaltiniais (BS-005).
- `ai.describe` – LT aprašymas, kategorija, atributai (BS-005).
- `ai.price` – kainos pasiūlymas politikos ribose (BS-005).
- `publish` – vėliau; BS-001 metu **neįjungiamas**.
- Job payload – tik ID; joks didelis JSON / nuotraukų binary.
- `media.process` retry: `retryLimit=2`, `retryDelay=30`, `retryBackoff=true`; API retry endpointas iš naujo įdeda job'ą.

### 5.3 Sutartys

- Kiekvienas API endpoint turi Zod request/response schemą.
- Web naudoja tuos pačius tipus; jokių rankinių `interface` dublikatų.
- Klaidos – struktūruotos: `code`, `message`, `requestId`, `fields`.
- Naršyklės komponentai importuoja tik `@bigsale/contracts/client` (type guards + grynos funkcijos), kad Zod nepatektų į admin JS bundle (D-036).

## 6. Duomenų modelis

### 6.1 Administravimas

| Lentelė | Esmė |
|---|---|
| `admin_users` | Vienas ar keli admin; Argon2id hash |
| `admin_sessions` | Sesija: token SHA-256 hash, `expires_at` (12 h), `last_seen_at` (8 h idle), IP/UA HMAC. Slaptažodžio keitimas trina visas kitas to admin sesijas |
| `intake_items` | Darbuotojo prekė: `created_by`, `client_request_id` (idempotencija), būsena, optional barkodas/būklė/pastaba/savikaina; **be pavadinimo, kategorijos, pardavimo kainos** |
| `intake_photos` | Originalas → `main` / `thumb`; MIME, matmenys, SHA-256, `sort_order`, būsena, klaidos kodas |
| `audit_log` | Veiksmas, entity, `request_id`, metadata; be slaptažodžių/tokenų/raw IP/UA |
| `app_meta` | Schemos versija (`schema_version=3`) / seed žymė |

**Taisyklės:**
- `intake_items` unikalus (`created_by`, `client_request_id`); pakartotinis įkėlimas grąžina tą patį įrašą.
- `intake_photos` unikalus (`item_id`, `checksum_sha256`) ir (`item_id`, `sort_order`).
- Failų raktai – serverio generuojami `items/<itemId>/<photoId>/main|thumb.<ext>`; vartotojo failo vardas nenaudojamas.
- `cost_cents` – sveikieji centai; būklė – fiksuotas enum.

### 6.2 BS-001 eksperimentas

> Realizuota BS-004 (D-038). Laboratorija naudoja tas pačias `intake_items` / `intake_photos`; atskirų `exp_photos` nėra. Būsena išvedama, o ne saugoma; kaštai – `exp_runs` stulpeliuose; šaltiniai – `output.sources` (jsonb). **Etalonas ir `exp_evaluations` – neprivalomi (D-040)**; etalonas niekada nepatenka į AI payload'ą.

| Lentelė | Esmė |
|---|---|
| `exp_items` | 1:1 su `intake_items` (`intake_item_id` unique): category, title_hint, created_by, laikai. **Jokių kopijuojamų intake laukų, jokio status stulpelio** |
| `exp_ground_truth` | `exp_item_id` unique: model, manufacturer, attributes jsonb, condition, defects, included, market_price_cents, price_sources jsonb, safety_flags jsonb, evaluator, recorded_at, locked_at |
| `exp_runs` | `exp_item_id`, mode (`A`/`B`/`C`), attempt, status, provider, model_id, prompt_version, parameters jsonb, input_snapshot jsonb, output jsonb, error, laikai, duration_ms ir kaštų stulpeliai (input/output/reasoning tokens, search_calls, cost_micro_usd) |
| `exp_evaluations` | `run_id` unique: verdict (`PUBLISH`/`CORRECTION_REQUIRED`/`REJECT`), 1–5 balai, boolean vėliavos, **atskiri** critical_factual_errors / critical_safety_errors / noncritical_errors (jsonb), notes, evaluator, evaluated_at |

**Taisyklės:**
- Ground truth užrakinamas prieš pirmą AI run; po to nekeičiamas be naujos versijos.
- Režimo payload'as statomas tik iš leidžiamų laukų; minimalus režimas nemato barkodo, fizinės pastabos, būklės ar savikainos. Etalonas nepatenka į jokį payload'ą.
- Eksperimentinės prekės **nepublikuojamos** ir nepatenka į storefront.
- `exp_runs` unikalus (`exp_item_id`, `mode`, `attempt`); kiekvienas bandymas – nauja eilutė, output neperrašomas.
- Kaštai – sveikieji mikro-USD; BS-004 mock visada 0. BS-005 biudžeto guard tikrina juos prieš kvietimą.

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

- Kiekvienas kvietimas → `exp_runs` kaštų stulpeliai: modelis, input/output/reasoning tokens, search calls, trukmė, kaštas.
- Prieš kvietimą worker'is tikrina `AI_BUDGET_USD` (vieno run'o lubas) ir bendrą `exp_runs.cost_micro_usd` sumą; viršijus – job'as `blocked_budget`, ne kvietimas.
- 2A lubos – **$5**; 2B – **$30** atskirai, tik Marijui patvirtinus.
- Kill switch: `AI_ENABLED=false` numatytas; realūs kvietimai tik su aiškiu vėliavėliu.

### 7.3 Idempotencija

- `exp_runs` unikalus (`exp_item_id`, `mode`, `attempt`).
- Pakartotinis job'as `succeeded` run'ą palieka nepakeistą; naujas bandymas – nauja eilutė.
- Vienos prekės klaida – `exp_runs.error`, kitos tęsiamos.

## 8. Admin flow

### 8.1 BS-003 prekės įvedimas

1. Darbuotojas atidaro `http://<LAN-IP>:3000/admin`; be sesijos `proxy.ts` nukreipia į `/admin/login?returnUrl=...`.
2. Prisijungia (Argon2id, DB sesija); patenka į `/admin`, mato „Pridėti prekę“ ir naujausias prekes.
3. `/admin/account`: „Mano paskyra“ – gali pasikeisti slaptažodį (dabartinis patikrinamas, naujas ≥8; kitos sesijos atjungiamos).
4. `/admin/items/new`: standartiniai `<input type="file">` su `capture="environment"` ir galerija (multiple). Jokios nuosavos kameros sąsajos.
5. Pasirenka 1–8 nuotraukas, mato peržiūrą, gali pašalinti ir perrikiuoti; optional laukai – barkodas, būklė, fizinio patikrinimo pastaba, savikaina.
6. `Įkelti` / `Įkelti ir pridėti kitą` → vienas multipart `POST /api/admin/items` su `Idempotency-Key`.
7. API validuoja turinį, atominiai išsaugo failus ir `intake_items` + `intake_photos`, įdeda `media.process`.
8. Worker'is apdoroja nuotraukas; UI polling'u (2,5 s) atnaujina `processing` → `ready` / `needs_attention`.
9. „Įkelti ir pridėti kitą“ išvalo formą ir grąžina fokusą į „Fotografuoti“; darbas tęsiamas.
10. Klaida – tekstu; nuotraukos ir laukai išlieka; pakartojimas naudoja tą patį `Idempotency-Key`. `needs_attention` atveju – „Bandyti dar kartą“ (`POST /api/admin/items/:id/retry`).

### 8.2 Prekės kortelė iš nuotraukų (BS-005; laboratorija – neprivaloma)

> Kryptis: D-040. Privalomo etalono → A/B/C → anketų proceso nėra. Kontraktas: [`docs/tasks/BS-005-OPENAI-INTAKE.md`](tasks/BS-005-OPENAI-INTAKE.md).

1. Įkelta prekė (BS-003) atsidaro laboratorijoje; eksperimentas sukuriamas iš paruoštos prekės.
2. **Vienas AI paleidimas** (režimas C, visi turimi faktai) – be privalomo etalono. Etalonas, jei užpildytas, niekada nesiunčiamas AI.
3. Worker'is su `AI_ENABLED` / `OPENAI_API_KEY` / biudžeto vartais kviečia OpenAI SOL adapterį su nuotraukomis ir `web_search`.
4. Rezultatas validuojamas pagal `AiRunOutput` ir saugomas `exp_runs` (output, šaltiniai, trukmė, tokenai, kaštas).
5. UI rodo prekės kortelę žmogui: pavadinimas, aprašymas, kategorija, atributai su šaltiniais, būklė, kaina, `missingInformation`, AI pastabos, trukmė, kaštas.
6. Žmogus **priima** arba palieka laisvos formos pastabą (`exp_runs.accepted_at` / `feedback`). Jokio publikavimo.

Neprivalomos priemonės: etalonas, A/B/C režimai, 1–5 rubrika – lieka kaip atskiri įrankiai, niekada kaip vartai.

## 9. Saugumas

- Admin auth: Argon2id; sesijos DB; cookie `bigsale_session` DEV / `__Host-bigsale_session` + `Secure` produkcijoje; HMAC parašas; 8 h idle / 12 h absoliutus; rotacija login metu.
- Slaptažodžio keitimas: dabartinis tikrinamas `verifyPassword`; naujas ≥8 simbolių, Argon2id; slaptažodžio atnaujinimas ir kitų sesijų trynimas – vienoje DB transakcijoje; audit `auth.password_changed` be slaptažodžių.
- CSRF: visos mutacijos tik su `Origin` iš `ALLOWED_ORIGINS`; `Sec-Fetch-Site` cross-site atmetamas; `SameSite=Lax`.
- Login throttle (D-039): **išjungtas DEV / TEST**; PILOT ir produkcijoje – tik **pagal paskyrą** (10 nepavykę / 5 min., po sėkmės išvaloma), jokio IP ar globalaus blokavimo. Atmintyje viename API procese (bendra saugykla – vėliau). Bazinė apsauga – Argon2id, DB sesijos, CSRF, audit – galioja visose aplinkose.
- API nepasiekiamas iš LAN; web – vienintelis ingress. Produkcijoje HTTPS (Caddy) ir `APP_ENV=production`.
- Upload: turinio MIME + dydis + `sharp` metadata + pikselių limitas; EXIF/GPS šalinimas; failai ne viešame kataloge; `..`/absoliutūs keliai neįmanomi.
- Idempotencija: `Idempotency-Key` UUID v4 + unikalus (`created_by`, `client_request_id`); pakartotinis neįkelia failų.
- Jokio `sql.raw` su vartotojo įvestimi; Prisma parametrizuoja.
- LLM: interneto turinys – duomenys, ne instrukcijos; jokių vidinių funkcijų be validacijos.
- Jokių PII / klientų duomenų į LLM; nuotraukos be adresų / veidų, jei įmanoma.
- Logai: JSON, `requestId`, be PII, be API raktų. Audit log – be slaptažodžių, sesijų tokenų ir raw IP/UA.
- CSP su nonce – dar neįgyvendinta (žinomas trūkumas prieš produkciją, žr. BS-003 §17).

## 10. Deploy

| Servisas | Paskirtis | BS-003 |
|---|---|---|
| `caddy` | TLS, reverse proxy | Tik produkcijai |
| `web` | Next.js (`next start`) + `/api` proxy | ✅ `0.0.0.0:3000` |
| `api` | NestJS + Fastify | ✅ be host porto |
| `worker` | pg-boss | ✅ be portų |
| `db` | PostgreSQL 18 | ✅ `127.0.0.1:5432` |
| `migrate` | `prisma migrate deploy` vienkartinis | ✅ |

- Vienas runtime Docker image (`Dockerfile` target `runtime`), servisai skiriasi `command`; web naudoja `next start`, ne standalone.
- PostgreSQL 18+ duomenų volume montuojamas į `/var/lib/postgresql` (ne `/var/lib/postgresql/data`).
- `bigsale-uploads` named volume → `/data/uploads` į `api` ir `worker`; failai išlieka po restarto.
- Compose reikalauja `SESSION_SECRET` (≥32, ne placeholder) ir `ALLOWED_ORIGINS`; be jų stack'as nekyla.
- `APP_ENV=development` DEV/LAN HTTP režimui (cookie be `Secure`); produkcijoje `APP_ENV=production` + HTTPS.
- Migrate servisas paleidžiamas prieš `api` / `worker` (`service_completed_successfully`); compose healthchecks – `db`, `api`, `web`.
- Lokaliai: `docker compose up --build`; dev režimas – `pnpm dev` su atskirais procesais.
- Migracijos į priekį; destruktyvios dviem etapais.
- Storage: local volume BS-003; S3/MinIO vėliau (T-004).
- Backup: `pg_dump` + `uploads/`; restore testas.
- Monitoring: `/api/health`, 5xx, queue depth, AI kaštai.
- PILOT diegimas sdr-node serveryje (HTTPS, izoliuotas compose projektas, atnaujinimo/rollback procedūra): [`docs/deploy/PILOT-DEPLOYMENT.md`](deploy/PILOT-DEPLOYMENT.md).

## 11. Našumas

- Storefront lieka statinis `prototype/` iki atskiro sprendimo; admin – realus.
- Admin mobile-first: maži bundle'iai, server components, `next/image`.
- API – Fastify, Zod validacija, Prisma; sunkus darbas – worker.
- LCP / INP biudžetai – `QUALITY.md`.
- Jokių trečiųjų šalių skriptų.

## 12. Atviri techniniai sprendimai

| ID | Sprendimas | Kada |
|---|---|---|
| T-003 | Auth: savas vs biblioteka | **Išspręsta BS-003 (D-032):** savos DB sesijos + Argon2id |
| T-004 | Nuotraukų saugykla: local vs S3/MinIO | **Išspręsta BS-003 (D-033):** local `UPLOAD_DIR` + volume; S3 vėliau |
| T-005 | i18n | M1 |
| T-006 | Paieška: Postgres FTS vs papildomas servisas | M2 |
| T-007 | Hosting: VPS dydis, backup vieta | Prieš produkciją |
| T-008 | Versijų suderinamumas | Išspręsta BS-002: Next 16.5.1 · React 19.3.1 · Nest 12.6.3 · Fastify 5.12.8 · Prisma 6.19.3 · pg-boss 12.41.0 · Node 24; `pnpm check` žalias |
| T-009 | Ar OpenAI web_search pakanka kainų kompams | BS-001 2A |
| T-010 | Prisma 7/8 perėjimas (naujas client generator, config) | Atskira techninė užduotis po BS-002 |
| T-011 | CSP su nonce (be `unsafe-inline`) | Prieš produkciją |
| T-012 | HEIC/HEIF konversija | Tik jei realaus telefono testas parodys poreikį (D-035) |
| T-013 | Login rate limit bendra saugykla (DB/Redis) | Kai bus daugiau nei vienas API procesas |

> T-001 (LLM tiekėjas/modelis) ir T-002 (search) išspręsti D-028.
