# BS-007 – AI atmintis

> **Užduotis:** vienas redaguojamas tekstinis laukas administravimo nustatymuose „AI atmintis“, saugomas PostgreSQL. Jo turinys automatiškai pridedamas prie kiekvienos prekės AI apdorojimo užklausos. Pakeitimai įsigalioja iš karto.
> **Statusas:** **HUMAN_APPROVED (Marijus, 2026-12-14).** Laukas veikia, pirmasis BigSale atminties tekstas išsaugotas.
> **Priklauso nuo:** BS-006 (HUMAN_APPROVED).
> **Nekuriame:** vektorinės atminties, embeddingų, per-prekinės atminties, istorijos, šablonų bibliotekos, atskiro memory serviso.

## 1. Sprendimas

- Vienas `TEXT` laukas `app_meta` lentelėje, raktas `ai_memory`. Jokių naujų lentelių, jokių migracijų.
- Admin `/admin/settings` – viena `textarea` su etikete „AI atmintis“.
- `GET/PUT /api/admin/settings/ai-memory` – tik autentifikuotam adminui.
- Worker'is **prieš kiekvieną** prekės AI kvietimą perskaito `ai_memory` iš DB ir prideda prie `instructions`. Todėl pakeitimas įsigalioja iš karto, be restarto ar cache.
- Turinys įskaičiuojamas į kašto sąmatą (`promptChars`), kad biudžeto guard'as išliktų teisingas.
- Maksimalus ilgis – 20 000 simbolių; tai apsauga nuo atsitiktinio dviejų megabaitų įklijavimo, ne turinio taisyklė.

## 2. Ką keičiame

| # | Pakeitimas | Failai |
|---|---|---|
| 1 | `AiMemorySchema`, `AI_MEMORY_MAX_LENGTH` | `packages/contracts/src/index.ts`, `client.ts` |
| 2 | Admin settings API + auditas | `apps/api/src/settings/*`, `app.module.ts` |
| 3 | Worker: perskaityti atmintį ir perduoti adapteriui | `apps/worker/src/experiment/experiment-processor.service.ts`, `ai-adapter.ts`, `openai-adapter.ts` |
| 4 | Admin `/admin/settings` + navigacija | `apps/web/app/admin/(protected)/settings/*`, `components/admin/ai-memory-form.tsx`, `lib/settings.ts`, admin layout |
| 5 | Testai | API settings, worker adapter/processor, E2E settings |

## 3. Priėmimo kriterijai

- [x] Admin gali įrašyti, išsaugoti ir vėl atidaryti tą patį tekstą.
- [x] Tekstas saugomas PostgreSQL `app_meta.ai_memory`.
- [x] Worker'is perskaito jį prieš kiekvieną run'ą; pakeitimas matomas kitame AI kvietime be restarto.
- [x] Atmintis pridedama prie instrukcijų ir įskaičiuojama į kašto sąmatą.
- [x] Be sesijos – 401; per ilgas tekstas – 400.
- [x] Pakeitimas audituojamas tik ilgiu, ne turiniu.
- [x] `pnpm check` ir `pnpm test:e2e` žali.

## 4. Ko nedaro

- Nekaupia kelių atminties įrašų.
- Nedaro semantinės paieškos, embeddingų ar RAG.
- Nesaisto atminties su preke, kategorija ar sesija.
- Nekeicia BS-006 publikavimo vartų.

## 5. Įrodymai

- `pnpm check`: security 16 / contracts 49 / config 9 / API 109 / worker 61 + build.
- `pnpm test:e2e`: 26 passed, axe serious/critical = 0.
- API testai: `apps/api/test/settings.test.ts`.
- Worker testai: `apps/worker/test/openai-adapter.test.ts`, `experiment-processor.test.ts`.
- E2E: `tests/e2e/settings.spec.ts`.
