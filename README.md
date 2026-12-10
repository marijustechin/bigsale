# BigSale

Vieno pardavėjo nebrangių prekių parduotuvė su AI administravimu: darbuotojas fotografuoja prekę, sistema ją identifikuoja, aprašo, įkainoja ir publikuoja; pirkėjas gauna sąžiningai įvertintą daiktą už gerą kainą.

**Būsena (2026-12-10):** **BS-002 minimalus pamatas įgyvendintas** ir laukia Mariaus patvirtinimo (`READY_FOR_HUMAN_REVIEW`). Veikia monorepo, PostgreSQL + Prisma migracija, NestJS API, Next.js admin shell, pg-boss worker ir `pnpm check`. Mokamų AI kvietimų nebuvo; `prototype/` neliestas. **BS-003 kontraktas pasiūlytas** (admin auth, prekės įvedimas, nuotraukos) ir laukia patvirtinimo.

## Reikalavimai

- Node.js ≥ 22.12 (patikrinta su 24.20)
- pnpm 11.26 (`corepack enable`)
- Docker + Docker Compose (PostgreSQL 18)

## Greitas startas (lokalus vystymas)

```bash
cp .env.example .env
pnpm install
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm dev
```

- Web: <http://localhost:3000> (admin – <http://localhost:3000/admin>)
- API: <http://localhost:3001/api/health>
- PostgreSQL: `localhost:5432`

`pnpm dev` paleidžia `web`, `api` ir `worker` procesus. API ir worker `.env` nuskaito per Node `--env-file-if-exists`; web nereikia DB prieigos.

Jei 3000 / 5432 užimti kitų projektų, naudokite necommit'inamą `docker-compose.override.yml` su kitais host portais ir atitinkamai pakoreguokite `.env` `DATABASE_URL`.

## Visas stack per Docker

```bash
cp .env.example .env   # rekomenduojama; compose turi dev numatytąsias reikšmes
docker compose up --build
```

| Servisas | Paskirtis | Host portas |
|---|---|---|
| `db` | PostgreSQL 18, volume | 5432 |
| `migrate` | `prisma migrate deploy`, vienkartinis | — |
| `api` | NestJS + Fastify | 3001 |
| `web` | Next.js `next start` | 3000 |
| `worker` | pg-boss (`system.noop` smoke) | — |

`docker compose ps` turi rodyti `db`, `api`, `web` kaip `healthy`, `migrate` – `Exited (0)`, `worker` – veikiantį. Worker loguose matomas `pg-boss connected` ir `system.noop processed requestId=…`.

## Kanoninė patikra

```bash
pnpm check   # typecheck + lint + test + build
```

Papildomai:

```bash
pnpm test:e2e   # Playwright: /admin, struktūra, axe (serious/critical = 0)
```

E2E reikia veikiančios DB (`docker compose up -d db`, `pnpm db:migrate`) ir įdiegtos Chromium:
`pnpm exec playwright install chromium`. Jei 3000/3001 užimti, naudokite `E2E_WEB_PORT` / `E2E_API_PORT`.

Kitos komandos: `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm db:generate`, `pnpm db:migrate`, `pnpm db:seed`.

## Struktūra

```
apps/
  web/            # Next.js 16 App Router: /admin shell, Modern Pop tokenai
  api/            # NestJS 12 + Fastify: /api/health, /api/health/live
  worker/         # NestJS standalone + pg-boss (schema pgboss)
packages/
  contracts/      # Zod: HealthResponse, ErrorResponse
  db/             # Prisma schema/client, migracijos, seed
  config/         # Zod env validacija (api / worker / web)
prototype/        # patvirtintas statinis Modern Pop prototipas (neliestas)
docs/
scripts/          # docker healthcheck
tests/e2e/        # Playwright
```

## Stack (BS-002)

TypeScript 5.9 · Next.js 16.5 / React 19.3 · Tailwind CSS 4.3 · NestJS 12.6 + Fastify 5.12 · PostgreSQL 18 · Prisma 6.19 · Zod 4.6 · pg-boss 12.41 · Vitest 5 · Playwright 1.65.

Prisma 6.19 pasirinktas vietoje 7/8 perėjimo: `latest` registre šiuo metu rodo 8.0 RC, o pamatui reikia stabilaus, su Node 24 ir Alpine suderinto varianto. OpenAI modelis – `gpt-6.2-sol`, konfigūruojamas per `LLM_MODEL`; AI adapteris bus BS-005, dabar `AI_ENABLED=false`.

## Vizualinis prototipas

**Modern Pop (priimtas 2026-12-10):** [`prototype/`](prototype/) – 36 demo prekės su realistiškomis nuotraukomis, oficialus logotipas, paletė #FAF9F6 / #171717 / #F5D840 / #CE2857 / #1599DC. Prototipas nebeplėtojamas be atskiro sprendimo; storefront lieka jame, kol bus pastatyta reali parduotuvė.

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
| [docs/tasks/BS-002-MINIMAL-FOUNDATION.md](docs/tasks/BS-002-MINIMAL-FOUNDATION.md) | Šios užduoties kontraktas ir įrodymai |
| [docs/tasks/BS-003-ADMIN-INTAKE.md](docs/tasks/BS-003-ADMIN-INTAKE.md) | BS-003 pasiūlytas kontraktas (admin intake) |
| [docs/tasks/BS-001-2A-READINESS.md](docs/tasks/BS-001-2A-READINESS.md) | BS-001 2A pasirengimas |
| [docs/research/AI-ECONOMICS.md](docs/research/AI-ECONOMICS.md) | AI kaštų modelis |

## Toliau

1. **BS-003** – admin auth, `Pridėti prekę`, multi-photo upload, storage, pg-boss.
2. **BS-004** – BS-001 workbench: etalonas, A/B/C, run'ai, kaštai, vertintojai, mock AI.
3. **BS-005** – OpenAI `gpt-6.2-sol` adapteris, `web_search`, biudžeto guard.
4. **BS-001 2A** – 5 realios prekės, 3 kategorijos, $5 biudžetas po atskiro Mariaus patvirtinimo.

Projektas privatus. Turinys ir kodas neplatinami be savininko sutikimo.
