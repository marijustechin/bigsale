# BS-001 · AI Product Intake Lab

> **Užduotis:** praktinis AI prekių identifikavimo, informacijos paieškos, kainodaros ir turinio generavimo eksperimentas.
> **Statusas:** paruošta paleidimui
> **Data:** 2026-12-10
> **Savininkas:** Sakras
> **Priėmimo kriterijai:** §7

---

## 1. Tikslas

Patikrinti **pagrindinę BigSale hipotezę**: ar LLM gali patikimai ir ekonomiškai paversti realias Eimanto prekes parduodamais įrašais.

Tai **ne** L3 įrodymas ir **ne** visos parduotuvės statyba. Tai žvalgomasis eksperimentas, kuris turi duoti duomenų:
- kiek tiksliai AI identifikuoja;
- kiek kainuoja;
- kiek trunka;
- kur klysta;
- kokį modelį ir kelią rinktis.

## 2. Apimtis

| Parametras | Reikšmė |
|---|---|
| Prekių skaičius | 20–30 |
| Kategorijos | ≥ 4 (pvz., buitinė technika, virtuvė, drabužiai, aksesuarai) |
| Modeliai / metodai | 2–3 |
| Kalba | Lietuvių |
| Būklė | Įvairi: nauja, naudota, pažeista pakuotė, neaiški |
| Biudžetas | Fiksuojamas prieš pradedant; orientacinis – iki $30 visam eksperimentui |

## 3. Ką turime gauti iš Eimanto

1. 20–30 realių prekių.
2. Kiekvienai:
   - 2–6 nuotraukas (priekis, etiketė / barkodas, defektai, pakuotė);
   - barkodą, jei yra;
   - trumpą fizinio patikrinimo informaciją (veikia / neveikia, komplektacija);
   - orientacinę savikainą (jei žinoma).
3. Patvirtinimą, kad nuotraukas ir duomenis galima naudoti eksperimentui.

**Duomenų šablonas:** [`BS-001-ITEMS.example.json`](BS-001-ITEMS.example.json). Užpildytą failą ir nuotraukas dedame į `docs/tasks/BS-001-data/` (nepublikuojama).

## 4. Protokolas

1. **Sutvarkyti duomenis** – kiekvienai prekei `item_id`, kategorija, nuotraukos, barkodas.
2. **Rankinis etalonas** – žmogus užfiksuoja: modelis, pagrindiniai atributai, būklė, orientacinė rinkos kaina.
3. **Paleisti 2–3 modelius / metodus** kiekvienai prekei.
4. **Užfiksuoti** kiekvieno paleidimo rezultatą, klaidas, trukmę, tokenus, paieškas, kaštą.
5. **Palyginti** su etalonu.
6. **Suskirstyti klaidas** į kritines ir nekritines.
7. **Pateikti ataskaitą** ir rekomendaciją.

## 5. Ką matuojame

| Laukas | Reikšmė |
|---|---|
| `item_id` | Prekės ID |
| `model` | Modelis / metodas |
| `identified` | Ar teisingai identifikuotas modelis |
| `attributes_ok` | Kiek pagrindinių atributų teisingi |
| `description_ok` | Ar aprašymas be išgalvotų faktų |
| `price_ok` | Ar kaina politikos ribose |
| `sources` | Ar yra šaltiniai |
| `critical_errors` | Kiek kritinių klaidų |
| `minor_errors` | Kiek nekritinių |
| `latency_s` | Trukmė |
| `tokens_in` / `tokens_out` | Tokenai |
| `searches` | Paieškų skaičius |
| `cost_usd` | Kaštas |
| `needs_human` | Ar reikėjo išimties |

## 6. Klaidų klasės

**Kritinė:**
- neteisingas modelis / gamintojas;
- išgalvota specifikacija;
- pavojingos prekės saugos praleidimas;
- neteisinga būklė (nuslėptas defektas);
- kaina už politikos ribų.

**Nekritinė:**
- aprašymo stilius;
- SEO formuluotė;
- trūkstamas neesminis atributas;
- lietuvių kalbos kokybė.

Kritinės klaidos blokuoja publikavimą. Nekritinės – registruojamos.

## 7. Priėmimo kriterijai

- [ ] 20–30 prekių, ≥ 4 kategorijos.
- [ ] 2–3 modeliai / metodai.
- [ ] Kiekvienai prekei – rezultatas su šaltiniais arba „nežinoma“.
- [ ] Išmatuotas kaštas ir trukmė.
- [ ] Klaidos suskirstytos į kritines ir nekritines.
- [ ] Ataskaita su palyginimu ir rekomendacija.
- [ ] Jokių išgalvotų specifikacijų imtyje (arba aiškiai pažymėta, kur jos atsirado).
- [ ] Išlaidos neviršija sutarto biudžeto.

## 8. Rezultatai

- `docs/tasks/BS-001-RESULTS.md` – lentelė + išvados.
- Rekomendacija: modelis, kelias A–D, biudžeto lubos, ką automatizuoti, ką palikti žmogui.
- Sąrašas prekių, kurioms AI nepasitikėjo – būsimiems vartams.

## 9. Ko ši užduotis nedaro

- Nekuria parduotuvės.
- Neįjungia L3.
- Neaprašo viso katalogo.
- Nepakeičia `PRODUCT.md`.
- Nenaudoja produkcijos duomenų.

## 10. Rizikos

| Rizika | Mažinimas |
|---|---|
| Per mažai įvairovės | Bent 4 kategorijos, skirtingos būklės |
| Nuotraukos prastos | Foto instrukcija, adaptyvus protokolas |
| Modeliai brangūs | Biudžeto lubos, pigus pirmas bandymas |
| Duomenų trūkumas | Aiškus sąrašas, ko reikia iš Eimanto |
| Subjektyvus etalonas | Fiksuoti taisykles prieš paleidžiant |

## 11. Kitas žingsnis

Jei rezultatai teigiami – pereiname prie vizualinio prototipo su tomis pačiomis prekėmis (Fazė 0B). Jei neigiami – keičiame hipotezę arba modelį, bet **ne pradedame visos parduotuvės**.
