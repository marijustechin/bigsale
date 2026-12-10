# BigSale

Vieno pardavėjo nebrangių prekių parduotuvė su AI administravimu: darbuotojas fotografuoja prekę, sistema ją identifikuoja, aprašo, įkainoja ir publikuoja; pirkėjas gauna sąžiningai įvertintą daiktą už gerą kainą.

**Būsena:** demo prototipas priimtas 2026-12-10; Modern Pop – tolesnio dizaino pagrindas. LLM – OpenAI `gpt-6.2-sol`. Siūloma pradėti **BS-002** (minimalus realios sistemos pamatas); kontraktas laukia patvirtinimo. BS-001 2A bus vykdomas per admin sąsają. 2A biudžetas ($5) dar nepatvirtintas; mokamų kvietimų nebuvo.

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
| [docs/tasks/BS-001-2A-READINESS.md](docs/tasks/BS-001-2A-READINESS.md) | BS-001 2A pasirengimo peržiūra |
| [docs/tasks/BS-002-MINIMAL-FOUNDATION.md](docs/tasks/BS-002-MINIMAL-FOUNDATION.md) | Pirmosios realizacijos kontraktas |
| [docs/research/AI-ECONOMICS.md](docs/research/AI-ECONOMICS.md) | AI kaštų modelis |
| [docs/research/MARKET-2026.md](docs/research/MARKET-2026.md) | 2026 m. rinkos tyrimas |

## Vizualinis prototipas

**Modern Pop (dabartinis, po 2026-12-10 patikslinimų):** [`prototype/`](prototype/) – 36 demo prekės su realistiškomis nuotraukomis, oficialus logotipas, paletė #FAF9F6 / #171717 / #F5D840 / #CE2857 / #1599DC, kompaktiškas hero, matomas paieškos laukas, 5 prekių kolonos desktop, 2 – telefone. Prekė pirmiausia; būklė – suskleista; kelių nuotraukų galerija ir svarbūs defektai virš pirkimo veiksmo. Komercinės kolekcijos vietoje kainų kritimų, dideli promo blokai – prekių sraute.

Pirmasis prototipas išlieka Git istorijoje, bet aktyviai nebeplėtojamas.

**Etapas:** priimtas 2026-12-10. Prototipas nebeplėtojamas be atskiro sprendimo; tolesnis darbas – BS-001 2A.

Paleiskite iš repo šaknies:

```bash
python -m http.server 4173 --directory prototype
# http://localhost:4173/
```

![BigSale mobile](prototype/preview-mobile.png)

[PDP peržiūra](prototype/preview-pdp.png) · [Promo prekių sraute](prototype/preview-feed-promo.png)

## Principai

- Mobile-first pirkėjui ir darbuotojui.
- AI administravimas – pirmoji hipotezė, ne antras etapas.
- Savas commerce branduolys; išorinės LLM API leidžiamos.
- Sąžininga būklė, kaina ir grąžinimas.
- Jokių trečiųjų šalių sekimo skriptų.
- Paprastumas: vienas faktas – viena vieta.

## Struktūra

```
apps/
  web/            # Next.js App Router: storefront + admin UI
  api/            # NestJS + Fastify API
  worker/         # pg-boss worker
packages/
  contracts/      # Zod schemas + types
  db/             # Prisma schema/client/migrations
  config/         # Zod env validation
prototype/        # Modern Pop statinis prototipas
docs/
scripts/
tests/e2e/
```

## Greitas startas

Bus prieinamas po **BS-002**:

```bash
pnpm install
docker compose up -d
pnpm db:migrate
pnpm dev
pnpm check
```

## Toliau

1. **BS-002** – monorepo, Docker, PostgreSQL/Prisma, Nest API, Next admin shell, worker, `pnpm check`.
2. **BS-003** – admin auth, `Pridėti prekę`, multi-photo upload, storage, pg-boss.
3. **BS-004** – BS-001 workbench: etalonas, A/B/C, run'ai, kaštai, vertinimai.
4. **BS-005** – OpenAI `gpt-6.2-sol` adapteris, `web_search`, biudžeto guard.
5. **BS-001 2A** – 3–5 realios prekės, $5 biudžetas, paleidimas.
6. **Fazė 1** – prekė → publikavimas → pirkimas → siuntimas.

Projektas privatus. Turinys ir kodas neplatinami be savininko sutikimo.
