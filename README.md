# BigSale

Vieno pardavėjo nebrangių prekių parduotuvė su AI administravimu: darbuotojas fotografuoja prekę, sistema ją identifikuoja, aprašo, įkainoja ir publikuoja; pirkėjas gauna sąžiningai įvertintą daiktą už gerą kainą.

**Būsena:** harness v2 sutvarkytas; paruoštas BS-001 eksperimentas; Modern Pop prototipas atnaujintas pagal 2026-12-10 verslo patikslinimus, pirmasis prototipas išsaugotas palyginimui.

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

## Vizualiniai prototipai

**Modern Pop (dabartinis, po 2026-12-10 patikslinimų):** [`prototype/`](prototype/) – 36 demo prekės su realistiškomis nuotraukomis, oficialus logotipas, paletė #FAF9F6 / #171717 / #F5D840 / #CE2857 / #1599DC, kompaktiškas hero, matomas paieškos laukas, 5 prekių kolonos desktop, 2 – telefone. Prekė pirmiausia; būklė – suskleista. Komercinės kolekcijos vietoje kainų kritimų.

**v1 – pirmasis prototipas (archyvas):** [`prototype-v1/`](prototype-v1/) – išsaugotas palyginimui.

Paleiskite iš repo šaknies:

```bash
python -m http.server 4173 --directory .
# http://127.0.0.1:4173/prototype/
# http://127.0.0.1:4173/prototype-v1/
```

![BigSale mobile](prototype/preview-mobile.png)

[PDP peržiūra](prototype/preview-pdp.png)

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
prototype/      # v2 Modern Pop
prototype-v1/   # pirmasis prototipas, archyvas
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

1. Antrojo prototipo peržiūra ir korekcijos.
2. BS-001 eksperimentas su realiomis Eimanto prekėmis.
3. Prototipo atnaujinimas realiomis nuotraukomis.
4. Pirmasis vertikalus pjūvis: foto → AI → publikavimas → pirkimas → siuntimas.

Projektas privatus. Turinys ir kodas neplatinami be savininko sutikimo.
