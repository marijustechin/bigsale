# BigSale

Vieno pardavėjo nebrangių prekių parduotuvė su AI administravimu: darbuotojas fotografuoja prekę, sistema ją identifikuoja, aprašo, įkainoja ir publikuoja; pirkėjas gauna sąžiningai įvertintą daiktą už gerą kainą.

**Būsena (2026-12-14):** **BS-002 DONE · HUMAN_APPROVED**. **BS-003 DONE · HUMAN_APPROVED** (Marijus, 2026-12-11): admin auth su DB sesijomis, mobilus prekės įvedimas, 1–8 nuotraukų įkėlimas, idempotencija, `media.process` worker su EXIF/GPS šalinimu, būsenos ir retry, „Mano paskyra“ ir slaptažodžio keitimas. **BS-004 realizuota** (laboratorija su mock AI). Po realaus Mariaus testo **privalomas laboratorinis procesas atmestas (D-040)**. **BS-005 BAIGTA** (D-042): OpenAI `gpt-6.2-sol` adapteris, biudžeto rezervacija, realus ARNE paleidimas su `openai-intake-v7`; promptas užšaldytas `docs/tasks/BS-005-PROMPT-v7.md`. **BS-006 DONE · HUMAN_APPROVED (Marijus, 2026-12-14)** (D-043 / D-044 / D-045 / D-046): `products` katalogas, automatinis AI po įkėlimo, publikavimo vartai, Modern Pop v2 vitrina `/`, `/prekes`, `/prekes/[id]`, admin `/admin/products`; `openai-intake-v9` atskiria įprastus saugos įspėjimus (rodomi pirkėjui, neblokuoja) nuo konkretaus `blockingIssue`; automatinį juodraštį galima atnaujinti `reprocess` keliu. **BS-007 DONE · HUMAN_APPROVED (Marijus, 2026-12-14)** (D-047): admin `/admin/settings` vienas „AI atmintis“ tekstas PostgreSQL, automatiškai pridedamas prie kiekvienos prekės AI užklausos. `pnpm check` ir `pnpm test:e2e` žali.

**PILOT (2026-12-14):** `https://bigsale.alfasis.lt/` atnaujintas iki `01ad3ba`; AI įjungta worker’yje, bendras biudžetas laikinai `30.00 USD`, serverio duomenys ir admin išsaugoti. Žr. [`docs/deploy/PILOT-DEPLOYMENT.md`](docs/deploy/PILOT-DEPLOYMENT.md).

## Reikalavimai

- Node.js ≥ 22.12 (patikrinta su 24.20)
- pnpm 11.26 (`corepack enable`)
- Docker + Docker Compose (PostgreSQL 18)

## Greitas startas (lokalus vystymas)

```bash
cp .env.example .env
# peržiūrėkite SESSION_SECRET, ALLOWED_ORIGINS, SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
pnpm install
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm db:seed:admin
pnpm dev
```

- Web: <http://localhost:3000> (admin – <http://localhost:3000/admin>)
- API: <http://localhost:3001/api/health>
- PostgreSQL: `localhost:5432`
- Admin (DEV ir PILOT): `marijus@alfasis.lt`. Slaptažodis – savininko pasirinktas; neskelbiamas kode ar README. Slaptažodį keičia pats savininkas per `/admin/account`; aplinkos naudoja tą pačią tapatybę (D-050).
- Prisijungimo blokavimo **DEV / TEST nėra** (D-039): kiekvienas bandymas tik audituojamas, bet niekas neužrakinama. PILOT / produkcijoje – tik konkrečios paskyros throttle (10 / 5 min.), be globalaus bloko.

`pnpm dev` paleidžia `web`, `api` ir `worker` procesus. API ir worker `.env` nuskaito per Node `--env-file-if-exists`; web nereikia DB prieigos. `UPLOAD_DIR=../../uploads` yra bendras abiem procesams (jų cwd – atitinkamai `apps/api` ir `apps/worker`).

`pnpm db:seed:admin` atsisako `NODE_ENV=production` / `APP_ENV=production`, silpnų slaptažodžių ir placeholderių. Jis skirtas **tik naujai tuščiai aplinkai**; esamo savininko `marijus@alfasis.lt` slaptažodžiui keisti nenaudojamas (D-050).

Jei 3000 / 5432 užimti kitų projektų, naudokite necommit'inamą `docker-compose.override.yml` (šioje mašinoje – 3100 / 5435) ir atitinkamai pakoreguokite `.env` `DATABASE_URL`, `TEST_DATABASE_URL` bei `ALLOWED_ORIGINS`.

## Visas stack per Docker

```bash
cp .env.example .env   # SESSION_SECRET (≥32) ir ALLOWED_ORIGINS yra privalomi
docker compose up --build
```

| Servisas | Paskirtis | Host portas |
|---|---|---|
| `db` | PostgreSQL 18, volume | `127.0.0.1:5432` |
| `migrate` | `prisma migrate deploy`, vienkartinis | — |
| `api` | NestJS + Fastify | **nepublikuojamas** |
| `web` | Next.js `next start`, vitrina + admin, same-origin `/api` proxy | `0.0.0.0:3000` |
| `worker` | pg-boss (`system.noop`, `media.process`, auto AI, catalog publisher) | — |

- `docker compose ps` turi rodyti `db`, `api`, `web` kaip `healthy`, `migrate` – `Exited (0)`, `worker` – veikiantį.
- Nuotraukos saugomos named volume `bigsale-uploads`, prijungtame prie `api` ir `worker` (`/data/uploads`); konteinerių restartas jų nepraranda.
- `SESSION_SECRET` ir `ALLOWED_ORIGINS` be reikšmių – compose nekyla (`${VAR:?}`).
- Admin kūrimas compose DB: `pnpm db:seed:admin` (naudoja `.env` `DATABASE_URL`; `NODE_ENV` turi likti `development`).

### Telefonas LAN'e (DEV)

1. `.env` įrašykite savo LAN origin, pvz. `ALLOWED_ORIGINS=...,http://192.168.1.10:3000` (arba `:3100`, jei naudojate portų override).
2. Paleiskite `docker compose up -d` ir telefone atidarykite `http://<LAN-IP>:3000/admin`.
3. Prisijunkite demo admin duomenimis, spauskite „Pridėti prekę“, nufotografuokite / pasirinkite nuotraukas ir įkelkite.

LAN HTTP leidžiamas **tik DEV** su demonstraciniais duomenimis. Produkcijai būtinas HTTPS, `APP_ENV=production` (tuomet sesijos cookie tampa `__Host-` + `Secure`) ir realūs slaptažodžiai. API ir DB iš LAN nepasiekiami: API neturi host porto, DB publikuojama tik `127.0.0.1`.

## Kanoninė patikra

```bash
pnpm check   # db:test:prepare + typecheck + lint + test + build
```

`pnpm check` naudoja atskirą `TEST_DATABASE_URL` bazę (pavadinimas turi baigtis `_test`) ir ją paruošia prieš testus. Reikia veikiančios DB (`docker compose up -d db`) ir `.env` kintamųjų `DATABASE_URL`, `TEST_DATABASE_URL`, `SESSION_SECRET`, `ALLOWED_ORIGINS`.

Papildomi priėmimo įrodymai:

```bash
pnpm test:e2e   # Playwright: login, capture, įkėlimas, idempotencija, 390 px, axe
```

E2E paleidžia savo API/web (numatytieji portai 3300/3301) ir worker'į, naudoja tą pačią `TEST_DATABASE_URL` bazę. Reikia įdiegtos Chromium: `pnpm exec playwright install chromium`. Portus galima pakeisti `E2E_WEB_PORT` / `E2E_API_PORT`.

Kitos komandos: `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm db:seed:admin`, `pnpm db:test:prepare`, `pnpm db:test:reset`.

## Struktūra

```
apps/
  web/            # Next.js 16 App Router: /, /prekes, /prekes/[id], /admin/*, /api proxy
  api/            # NestJS 12 + Fastify: auth, intake, media, catalog, queue, audit, health
  worker/         # NestJS standalone + pg-boss: system.noop, media.process, auto AI, catalog publisher
packages/
  contracts/      # Zod schemas + client-safe guards (be Zod browser bundle)
  db/             # Prisma schema/client, migracijos, seed, test DB tools
  config/         # Zod env validacija (api / worker / web)
  security/       # Argon2id, sesijos tokenai, secret politika
prototype/        # patvirtintas statinis Modern Pop prototipas (dizaino šaltinis)
docs/             # įskaitant docs/evidence/BS-003/
scripts/          # docker healthcheck
tests/e2e/        # Playwright
uploads/          # lokali nuotraukų saugykla (gitignored)
```

## Stack (BS-003)

TypeScript 5.9 · Next.js 16.5 / React 19.3 · Tailwind CSS 4.3 · NestJS 12.6 + Fastify 5.12 · PostgreSQL 18 · Prisma 6.19 · Zod 4.6 · pg-boss 12.41 · `@node-rs/argon2` 2.2 · `@fastify/multipart` 10.1 · sharp 0.35 · Vitest 5 · Playwright 1.65.

Prisma 6.19 pasirinktas vietoje 7/8 perėjimo: `latest` registre šiuo metu rodo 8.0 RC, o pamatui reikia stabilaus, su Node 24 ir Alpine suderinto varianto. OpenAI modelis – `gpt-6.2-sol`, konfigūruojamas per `LLM_MODEL`; realus adapteris – BS-005 (`AI_ENABLED`, `OPENAI_API_KEY`). Numatytai `AI_ENABLED=false`: tada dirba deterministinis mock ir joks tinklo kvietimas neįvyksta.

## Saugumas ir duomenys

- Sesija – `admin_sessions` DB; cookie turi HMAC parašą, DB – tik SHA-256 hash. 8 h neaktyvumo / 12 h absoliutus limitas, login rotacija.
- Po sėkmingo login – pilna navigacija į `returnUrl` (D-048), kad serveris iš karto surenderintų admin turinį su nauja sesijos cookie.
- Slaptažodis – Argon2id (19 MiB, 2 praėjimai); admin sukuriamas tik atskiru seed. Prisijungęs admin gali pasikeisti slaptažodį `/admin/account`: dabartinis patikrinamas, naujas bent 8 simboliai be kompozicijos reikalavimų; pakeitus kitos aktyvios sesijos atjungiamos.
- Slaptažodžio atkūrimo el. paštu ir 2FA nėra (2FA – prieš produkciją).
- CSRF – `Origin` allowlist + `Sec-Fetch-Site`; `SameSite=Lax`.
- Login throttle – tik PILOT / produkcijoje ir tik pagal paskyrą (10 nepavykę / 5 min., išvaloma po sėkmės); DEV / TEST išjungtas (D-039). Vienas API procesas; bendra saugykla – vėlesnė užduotis.
- Nuotraukos: multipart 1–8 failai, ≤10 MiB / failas, ≤60 MiB / prašymas; formatas tikrinamas pagal turinį (sharp), EXIF/GPS pašalinami, orientacija normalizuojama, main ≤2048 px, thumb ≤480 px.
- Įkėlimas idempotentiškas (`Idempotency-Key` UUID v4); nepavykęs įkėlimas nepalieka DB įrašų ar failų; pakartotinis neįkelia antros prekės.
- Failai nėra `public/`; prieiga – tik autentifikuota API. `audit_log` nerašo slaptažodžių, tokenų ar raw IP/UA.
- Next.js neturi DB prieigos ir LLM raktų; naršyklė visada kreipiasi į same-origin `/api`, o route handler streamina į `API_URL`.
- AI apdorojimas (BS-005/BS-006): `AI_ENABLED=true` + `OPENAI_API_KEY` tik worker'yje. Biudžetas – $0,50 vienai prekei, $5 eksperimentui, kontroliuojamas **prieš** kvietimą rezervacija. Po įkėlimo AI paruošia kortelę ir sukuria katalogo įrašą; **publikavimo vartai** (`evaluateProductPublication`) neleidžia publikuoti be pavadinimo, aprašymo, kainos, nuotraukos, būklės arba kai LLM nurodė konkretų `blockingIssue`. Kategorija – fallback „Kita“; įprasti `safetyFlags` rodomi pirkėjui ir neblokuoja. Promptas `openai-intake-v9` reikalauja vizualios būklės. Vidinės pastabos ir šaltiniai pirkėjui nerodomi.
- **AI atmintis (BS-007):** `/admin/settings` vienas tekstas, saugomas `app_meta.ai_memory`; worker'is jį perskaito prieš kiekvieną prekės AI kvietimą ir prideda prie instrukcijų. Pakeitimai įsigalioja iš karto; jokio vektorinio indekso ar papildomos atminties infrastruktūros.
- **Katalogas (BS-006):** `GET /api/store/products`, `/api/store/products/[id]`, nuotraukų endpointas – tik `published` prekės ir tik pirkėjo laukai. Admin `/admin/products` – korekcija, slėpimas, publikavimas. Jokio krepšelio, mokėjimų, pristatymo ar paskyrų.
- Žinomas trūkumas: CSP su nonce dar neįgyvendinta (fiksuota BS-003 užduotyje prieš produkciją).

## Vizualinis prototipas

**Modern Pop (priimtas 2026-12-10):** [`prototype/`](prototype/) – 36 demo prekės su realistiškomis nuotraukomis, oficialus logotipas, paletė #FAF9F6 / #171717 / #F5D840 / #CE2857 / #1599DC. Nuo BS-006 reali vitrina yra Next.js `/`, `/prekes`, `/prekes/[id]`; prototipas lieka dizaino šaltiniu, ne runtime.

```bash
python -m http.server 4173 --directory prototype
# http://localhost:4173/
```

![BigSale mobile](prototype/preview-mobile.png)

[PDP peržiūra](prototype/preview-pdp.png) · [Promo prekių sraute](prototype/preview-feed-promo.png)

## Principai

- Mobile-first pirkėjui ir darbuotojui.
- AI administravimas – pirmoji hipotezė, ne antras etapas.
- Savas commerce branduolys; išorinės LLM API per adapterį.
- Sąžininga būklė, kaina ir grąžinimas.
- Jokių trečiųjų šalių sekimo skriptų, jokių LLM raktų web procese.
- Paprastumas: vienas faktas – viena vieta.

## Dokumentai

| Dokumentas | Ką atsako |
|---|---|
| [AGENTS.md](AGENTS.md) | Kaip dirbame: autoritetai, užduoties eiga, taisyklės |
| [PRODUCT.md](PRODUCT.md) | Ką kuriame, kam ir kodėl |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Kaip sistema sudaryta |
| [docs/DESIGN.md](docs/DESIGN.md) | Kaip atrodo ir veikia pirkėjui / darbuotojui |
| [docs/QUALITY.md](docs/QUALITY.md) | Kokybės vartai, AI testavimas, SEO |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Ką darome ir kokia tvarka |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Kokie sprendimai priimti |
| [docs/BACKLOG.md](docs/BACKLOG.md) | Funkcijos ir idėjos |
| [docs/GLOSSARY.md](docs/GLOSSARY.md) | Terminai ir konvencijos |
| [docs/tasks/BS-002-MINIMAL-FOUNDATION.md](docs/tasks/BS-002-MINIMAL-FOUNDATION.md) | BS-002 DONE · HUMAN_APPROVED |
| [docs/tasks/BS-003-ADMIN-INTAKE.md](docs/tasks/BS-003-ADMIN-INTAKE.md) | BS-003 DONE · HUMAN_APPROVED; kontraktas ir įrodymai |
| [docs/tasks/BS-004-EXPERIMENT-WORKBENCH.md](docs/tasks/BS-004-EXPERIMENT-WORKBENCH.md) | BS-004 laboratorija (realizuota); etalonas / A/B/C / anketos – neprivalomi (D-040) |
| [docs/tasks/BS-005-OPENAI-INTAKE.md](docs/tasks/BS-005-OPENAI-INTAKE.md) | BS-005 BAIGTA: OpenAI SOL adapteris ir prekės kortelė |
| [docs/tasks/BS-005-PROMPT-v7.md](docs/tasks/BS-005-PROMPT-v7.md) | Užšaldytas `openai-intake-v7` promptas ir realaus ARNE paleidimo įrodymas |
| [docs/tasks/BS-006-CATALOG-STOREFRONT.md](docs/tasks/BS-006-CATALOG-STOREFRONT.md) | BS-006 DONE · HUMAN_APPROVED: nuo nuotraukos iki prekės parduotuvėje |
| [docs/tasks/BS-007-AI-MEMORY.md](docs/tasks/BS-007-AI-MEMORY.md) | BS-007: AI atmintis – vienas admin tekstas PostgreSQL |
| [docs/deploy/PILOT-DEPLOYMENT.md](docs/deploy/PILOT-DEPLOYMENT.md) | PILOT diegimas sdr-node (Sakrui Admin) |
| [docs/tasks/BS-001-2A-READINESS.md](docs/tasks/BS-001-2A-READINESS.md) | BS-001 2A pasirengimas |
| [docs/research/AI-ECONOMICS.md](docs/research/AI-ECONOMICS.md) | AI kaštų modelis |

## Toliau

1. **BS-006 žmogaus peržiūra** – atidaryti <http://localhost:3100> (arba `:3000` su `pnpm dev`), pamatyti ARNE sportbačius, patikrinti admin korekciją ir slėpimą.
2. **Krepšelis, checkout, mokėjimai, pristatymas** – atskira užduotis po BS-006 patvirtinimo; iki tol parduotuvė testinė.
3. **BS-001 2A** – 3–5 realios prekės ir rezultatų vertinimas, kai bus atskirai patvirtintas biudžetas.
4. **PILOT** – Mariaus / Današo priėmimas ir Sakro Admin atliekamas atnaujinimas.

Projektas privatus. Turinys ir kodas neplatinami be savininko sutikimo.
