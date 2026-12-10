# BigSale

Mobilus pirmiausia kuruojamo madų outlet'o el. parduotuvė Lietuvos rinkai.

**Būsena:** dokumentacijos etapas. Kodo dar nėra – šiuo metu kuriamas projekto harness ir architektūros pagrindas.

## Kryptis

- **Rinka:** Lietuva, lietuvių kalba (EN – architektūroje).
- **Modelis:** savas commerce branduolys, self-hosted VPS, jokių trečiųjų šalių parduotuvės platformų.
- **Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL 18 · Drizzle ORM · Docker.
- **Mokėjimai:** Stripe, Paysera, PayPal.
- **Pristatymas:** paštomatai (Omniva, LP Express, DPD, Venipak), kurjeris, atsiėmimas.
- **Principai:** mobile-first, greitis kaip biudžetas, WCAG 2.2 AA, jokių sekimo skriptų.

## Dokumentai

| Dokumentas | Turinys |
|---|---|
| [AGENTS.md](AGENTS.md) | Agentų darbo sutartis: taisyklės, komandos, DoD, draudimai |
| [docs/00-PROJECT.md](docs/00-PROJECT.md) | Vizija, niša, auditorija, KPI, apimtis |
| [docs/01-PRD.md](docs/01-PRD.md) | Funkciniai reikalavimai, srautai, priėmimo kriterijai |
| [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | Stack, schema, duomenų modelis, saugumas, deploy |
| [docs/03-DESIGN-SYSTEM.md](docs/03-DESIGN-SYSTEM.md) | Mobile-first UX, tokenai, komponentai, tonas |
| [docs/04-QUALITY.md](docs/04-QUALITY.md) | Našumo biudžetai, a11y, SEO, analitika, testai |
| [docs/05-ROADMAP.md](docs/05-ROADMAP.md) | Etapai M0–M5 ir išėjimo kriterijai |
| [docs/06-DECISIONS.md](docs/06-DECISIONS.md) | ADR žurnalas ir atviri sprendimai |
| [docs/07-GLOSSARY.md](docs/07-GLOSSARY.md) | Terminai ir pavadinimų konvencijos |
| [docs/08-RESEARCH.md](docs/08-RESEARCH.md) | 2026 m. tyrimų santrauka ir šaltiniai |

## Struktūra (planuojama)

```
src/app/[locale]/   storefront
src/app/admin/      admin panelė
src/app/api/        webhook'ai, health, analytics
src/components/     ui, storefront, admin
src/db/             schema, migrations, queries
src/lib/            auth, payments, shipping, email, search…
content/            MDX puslapiai
docs/               dokumentacija
```

## Greitas startas

Bus prieinamas po M0 etapo:

```bash
pnpm install
docker compose up -d
pnpm db:migrate && pnpm db:seed
pnpm dev
```

## Apie šį README

README – trumpa orientacija. Detalus aprašymas – `docs/` kataloge; darbo taisyklės – `AGENTS.md`. Prieštaravimo atveju prioritetas: `AGENTS.md` → `docs/06-DECISIONS.md` → `docs/01-PRD.md`.

Projektas – privatus. Turinys ir kodas neplatinami be savininko sutikimo.
