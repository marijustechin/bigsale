# BigSale

Vieno pardavėjo nebrangių radinių parduotuvė su AI administravimu: darbuotojas fotografuoja prekę, sistema ją identifikuoja, aprašo, įkainoja ir publikuoja; pirkėjas gauna sąžiningai įvertintą daiktą už gerą kainą.

**Būsena:** harness v2 sutvarkytas, programavimas dar nepradėtas. Pirmoji užduotis – [BS-001 AI Product Intake Lab](docs/tasks/BS-001-AI-INTAKE-LAB.md).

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
| [docs/research/AI-ECONOMICS.md](docs/research/AI-ECONOMICS.md) | AI kaštų modelis |
| [docs/research/MARKET-2026.md](docs/research/MARKET-2026.md) | 2026 m. rinkos tyrimas |

## Principai

- Mobile-first pirkėjui ir darbuotojui.
- AI administravimas – pirmoji hipotezė, ne antras etapas.
- Savas commerce branduolys; išorinės LLM API leidžiamos.
- Sąžininga būklė, kaina ir grąžinimas.
- Jokių trečiųjų šalių sekimo skriptų.
- Paprastumas: vienas faktas – viena vieta.

## Struktūra

```
AGENTS.md
PRODUCT.md
README.md
docs/
  ARCHITECTURE.md
  DESIGN.md
  QUALITY.md
  ROADMAP.md
  DECISIONS.md
  BACKLOG.md
  GLOSSARY.md
  research/
  tasks/
src/            # bus sukurta M0
content/
public/
scripts/
tests/
```

## Greitas startas

Bus prieinamas po M0:

```bash
pnpm install
docker compose up -d
pnpm db:migrate && pnpm db:seed
pnpm dev
```

## Toliau

1. BS-001 eksperimentas su realiomis Eimanto prekėmis.
2. Vizualinis prototipas su tomis pačiomis prekėmis.
3. Pirmasis vertikalus pjūvis: foto → AI → publikavimas → pirkimas → siuntimas.

Projektas privatus. Turinys ir kodas neplatinami be savininko sutikimo.
