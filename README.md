# BigSale

Vieno pardavėjo nebrangių prekių parduotuvė su AI administravimu: darbuotojas fotografuoja prekę, sistema ją identifikuoja, aprašo, įkainoja ir publikuoja; pirkėjas gauna sąžiningai įvertintą daiktą už gerą kainą.

**Būsena:** demo prototipas priimtas 2026-12-10. Modern Pop – patvirtintas tolesnio dizaino pagrindas. Kitas etapas – BS-001 2A; laukiama 3–5 realių prekių ir LLM tiekėjo, modelio bei biudžeto patvirtinimo. Pirmasis prototipas lieka tik Git istorijoje.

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

## Vizualinis prototipas

**Modern Pop (dabartinis, po 2026-12-10 patikslinimų):** [`prototype/`](prototype/) – 36 demo prekės su realistiškomis nuotraukomis, oficialus logotipas, paletė #FAF9F6 / #171717 / #F5D840 / #CE2857 / #1599DC, kompaktiškas hero, matomas paieškos laukas, 5 prekių kolonos desktop, 2 – telefone. Prekė pirmiausia; būklė – suskleista; kelių nuotraukų galerija ir svarbūs defektai virš pirkimo veiksmo. Komercinės kolekcijos vietoje kainų kritimų, dideli promo blokai – prekių sraute.

Pirmasis prototipas išlieka Git istorijoje, bet aktyviai nebeplėtojamas.

**Etapas:** priimtas 2026-12-10. Prototipas nebeplėtojamas be atskiro sprendimo; tolesnis darbas – BS-001 2A.

Paleiskite iš repo šaknies:

```bash
python -m http.server 4173 --directory .
# http://127.0.0.1:4173/prototype/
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
prototype/      # Modern Pop prototipas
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
