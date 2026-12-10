# BS-002 · Minimalus realios sistemos pamatas

> **Užduotis:** sukurti monorepo, trijų procesų (web, api, worker) pamatą ir kanoninę patikrą, ant kurio bus statomas admin intake ir BS-001 workbench.
> **Statusas:** pasiūlytas kontraktas; laukia Mariaus / Današo patvirtinimo
> **Data:** 2026-12-10
> **Priklauso nuo:** — (pirmoji realizacijos užduotis)
> **Biudžetas:** $0 (jokių AI kvietimų)

---

## 1. Tikslas

Vienu paleidimu turime veikiantį, bet dar „tuščią“ BigSale pagrindą:

- `web` – Next.js App Router, `/admin` shell;
- `api` – NestJS + Fastify, `/api/health`;
- `worker` – atskiras procesas, prijungtas prie pg-boss;
- PostgreSQL + Prisma migracija;
- Docker Compose;
- `pnpm check` – viena kanoninė patikra.

**Nedarome** prekių įvedimo, nuotraukų, auth, AI, BS-001 workbench, storefront integracijos.

## 2. Apimtis

### 2.1. Monorepo

```
apps/
├─ web/          # Next.js 16 App Router, Tailwind, /admin shell
├─ api/          # NestJS + Fastify, /api/health
└─ worker/       # NestJS standalone, pg-boss
packages/
├─ contracts/    # Zod: HealthResponse, shared error shape
├─ db/           # Prisma schema + client + migration
└─ config/       # Zod env validation
```

- pnpm workspaces; TypeScript strict; project references / workspace imports.
- `packages/db` – vienintelis Prisma client; web jo neimportuoja.
- `packages/contracts` – Zod schemas; API ir web naudoja tuos pačius tipus.
- `packages/config` – `DATABASE_URL`, `PORT`, `API_URL`, `SESSION_SECRET` (placeholder), `AI_ENABLED=false`.

### 2.2. Duomenų bazė

- PostgreSQL 18 per Docker Compose.
- Prisma schema `packages/db/prisma/schema.prisma`.
- Pirmoji migracija: `app_meta` (`key`, `value`, `updated_at`) – schemos versijai.
- Jokių commerce / experiment lentelių šioje užduotyje.
- `prisma migrate deploy` atskiru `migrate` servisu.

### 2.3. API

- NestJS + Fastify adapter; global Zod validation pipe; `requestId`; struktūruotos klaidos.
- `GET /api/health`:
  - `status: "ok"`;
  - `db: "ok" | "fail"` (SELECT 1);
  - `version`, `timestamp`.
- `GET /api/health/live` – be DB.
- CORS nereikia: Caddy / Next proxy same-origin; dev metu API URL per env.
- Jokių kitų endpointų.

### 2.4. Web

- Next.js App Router; Tailwind; Modern Pop tokenai.
- `/admin` – shell:
  - antraštė „BigSale administravimas“;
  - mygtukas „Pridėti prekę“ – disabled su „Bus BS-003“;
  - API health indikatorius.
- `/` – laikinai redirect į `/admin` arba paprastas „Sistema ruošiama“ puslapis. **Storefront lieka `prototype/`.**
- Jokių DB kvietimų, jokių LLM raktų.

### 2.5. Worker

- NestJS application context, be HTTP.
- pg-boss inicijuojamas su ta pačia DB (schema `pgboss`).
- Registruojamas `system.noop` job'as, kuris tik logina `requestId`; naudojamas smoke testui.
- Graceful shutdown; `SIGTERM` baigia job'ą.
- Jokių AI job'ų.

### 2.6. Docker Compose

| Servisas | Paskirtis |
|---|---|
| `db` | PostgreSQL 18, volume |
| `api` | NestJS, port 3001 |
| `web` | Next.js, port 3000 |
| `worker` | pg-boss |
| `migrate` | `prisma migrate deploy`, vienkartinis |

- `.env.example` atnaujintas; jokių realių raktų.
- Healthchecks `db`, `api`, `web`.
- `docker compose up --build` turi pakilti be rankinių žingsnių (išskyrus `.env` kopijavimą).

### 2.7. Kanoninė patikra

`package.json`:

```json
"check": "pnpm typecheck && pnpm lint && pnpm test && pnpm build"
```

- `pnpm test` – Vitest: health schema, config validation, bent vienas API unit test.
- `pnpm test:e2e` – Playwright: `/admin` 200, health indikatorius; neprivaloma `check` dalis, bet turi būti paleidžiama.
- `pnpm check` turi praeiti švariai.

## 3. Priėmimo kriterijai

- [ ] `pnpm install` švarus; lockfile į committed.
- [ ] `pnpm check` praeina.
- [ ] `docker compose up --build` pakelia db/api/web/worker.
- [ ] `GET http://localhost:3001/api/health` → 200, `db: "ok"`.
- [ ] `http://localhost:3000/admin` → 200, matomas shell ir health.
- [ ] Worker loguoja pg-boss prisijungimą ir `system.noop` smoke rezultatą.
- [ ] `prisma migrate deploy` sukuria `app_meta`.
- [ ] Jokių `.env`, raktų, `node_modules`, `.next`, `dist` tracked.
- [ ] `prototype/` neliestas.
- [ ] README / ARCHITECTURE / AGENTS atnaujinti pagal realią struktūrą.
- [ ] Jokių AI kvietimų, jokių mokėjimų, jokių užsakymų.

## 4. Testai

| Testas | Ką tikrina |
|---|---|
| Unit: `HealthResponse` | Zod schema, status/db |
| Unit: config | trūksta `DATABASE_URL` → aiški klaida |
| API integration | `/api/health` su testine DB (arba mock) |
| Playwright | `/admin` 200, matomas „Pridėti prekę“ |
| Docker smoke | visi servisai healthy |

## 5. Saugumas

- Jokių realių paslapčių repo; `.env.example` tik placeholders.
- `SESSION_SECRET` – tik placeholder; realus auth – BS-003.
- API neeksponuojamas viešai be Caddy; dev metu localhost.
- `requestId` loguose; jokių PII.
- Upload dar nėra.

## 6. Rizikos

| Rizika | Mažinimas |
|---|---|
| NestJS + Fastify + Next versijų nesuderinamumas | Pirmiausia scaffold + build; fiksuoti versijas |
| Prisma engine Docker / Alpine | Naudoti suderintą Node image; patikrinti migrate |
| pg-boss schema konfliktai | Atskira `pgboss` schema; migracija |
| Monorepo build tvarka | Turborepo nenaudoti be poreikio; pnpm workspace + TS references |
| Next proxy / CORS | Dev: `API_URL`; prod: Caddy `/api`; jokių wildcard CORS |
| Per didelė apimtis | Jokių auth/upload/AI šioje užduotyje |

## 7. Dokumentai, kuriuos reikia atnaujinti

- `README.md` – paleidimas, struktūra, `pnpm check`.
- `docs/ARCHITECTURE.md` – jei scaffold metu keičiasi versijos / portai.
- `AGENTS.md` – jei komandos skiriasi.
- `docs/QUALITY.md` – testų komanda, jei reikia.

## 8. Ko ši užduotis nedaro

- Nekuria prekių įvedimo, nuotraukų, auth, AI, BS-001 workbench.
- Nekuria storefront integracijos.
- Nekuria mokėjimų, užsakymų, pristatymo.
- Nenaudoja OpenAI ar kitų mokamų API.
- Nepublikuoja nieko viešai.

## 9. Įrodymai atsiskaitymui

- `pnpm check` išvestis.
- `docker compose ps` / health.
- `curl /api/health`.
- `/admin` screenshot.
- `git diff --stat` ir commit SHA.
