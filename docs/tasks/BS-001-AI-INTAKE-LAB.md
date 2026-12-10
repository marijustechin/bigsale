# BS-001 · AI Product Intake Lab

> **Užduotis:** praktinis AI prekių identifikavimo, informacijos paieškos, kainodaros ir turinio generavimo eksperimentas.
> **Statusas:** paruošta; laukia 3–5 prekių kalibracijai
> **Data:** 2026-12-10
> **Biudžetas:** derinamas su Marijumi prieš bet kokį mokamą bandymą

---

## 1. Tikslas

Patikrinti **pagrindinę BigSale hipotezę**: ar LLM gali patikimai, ekonomiškai ir pakankamai greitai paversti realias Eimanto prekes parduodamais įrašais.

Tai **ne** L3 įrodymas ir **ne** visos parduotuvės statyba. Tai žvalgomasis eksperimentas, kuris turi duoti duomenų:
- kiek informacijos AI iš tikrųjų reikia;
- kiek tiksliai ji identifikuoja;
- kokia aprašymų komercinė ir kalbinė kokybė;
- kiek kainuoja ir kiek trunka;
- kur klysta;
- kokį modelį ir kelią rinktis.

## 2. Dvi fazės

### 2A. Kalibracija (3–5 prekės)

Pirmiausia testuojame **metodiką**, ne rezultatų apimtį.

- 3–5 realios prekės, bent 3 kategorijos.
- 1 modelis / metodas.
- Visi trys įvesties režimai (§3).
- Tikslas: patikrinti promptus, laukus, vertinimo rubriką, laiko ir kaštų fiksavimą.

**Išėjimo kriterijus:** protokolas veikia, nėra blokuojančių neaiškumų. Jei reikia – taisome ir kartojame su tomis pačiomis prekėmis.

### 2B. Pilnas eksperimentas (20–30 prekių)

- 20–30 prekių, ≥ 4 kategorijos.
- 2–3 modeliai / metodai.
- Visi įvesties režimai.
- Pilnas vertinimas pagal §6.

## 3. Įvesties režimai

Norime nustatyti, kiek informacijos AI tikrai reikia.

| Režimas | Ką darbuotojas pateikia | Ko tikimės |
|---|---|---|
| **Minimalus** | 2–3 nuotraukos (priekis, etiketė, defektas) | Ar AI užtenka vien vaizdo? |
| **Informatyvus** | Nuotraukos + barkodas / etiketė | Kiek padeda barkodas? |
| **Praturtintas** | Nuotraukos + barkodas + fizinio patikrinimo pastaba + savikaina | Kiek padeda žmogaus kontekstas? |

Tikslas – ne „kuo daugiau duomenų“, o **mažiausias pakankamas** rinkinys.

## 4. Ką duoda Marijus / Eimantas

Pirmam etapui – **3–5 prekės**. Nereikia studijos, specialios įrangos ar ilgo pasiruošimo.

1. Nufotografuokite telefonu:
   - priekį,
   - etiketę arba barkodą,
   - defektą / nugarėlę (jei aktualu).
2. Įrašykite vieną sakinį: veikia / neveikia, komplektacija.
3. Jei matote – nurodykite barkodą.
4. Jei žinote – nurodykite savikainą.
5. Sudėkite į vieną katalogą pagal šabloną: [`BS-001-ITEMS.example.json`](BS-001-ITEMS.example.json).

**Laikas vienai prekei:** ~2–3 min. Nereikia aprašymų, kategorijų ar kainų – tai daro AI.

## 5. Protokolas

1. **Nepriklausomas etalonas** – žmogus prieš AI paleidimą užfiksuoja: modelis, pagrindiniai atributai, būklė, orientacinė rinkos kaina, šaltinis.
2. **3 įvesties režimai** kiekvienai prekei.
3. **2–3 modeliai** kiekvienam režimui (2B fazėje).
4. **Fiksavimas** – rezultatas, klaidos, trukmė, tokenai, paieškos, kaštas.
5. **Palyginimas** su etalonu.
6. **Klaidų klasifikavimas** – kritinės / nekritinės.
7. **Išvados** – koks minimalus duomenų rinkinys, koks modelis, kokie vartai.

## 6. Ką vertiname

| Dimensija | Kaip matuojame |
|---|---|
| Identifikacija | Ar teisingas modelis / gamintojas |
| Atributai | Kiek pagrindinių atributų teisingi |
| Aprašymo komercinė kokybė | 1–5 rubrika: aiškumas, nauda pirkėjui, tonas, be „vandens“ |
| Lietuvių kalba | 1–5: gramatika, natūralumas, diakritika, terminija |
| Kainos pagrįstumas | Ar yra šaltinis, ar kompai aktualūs, ar kaina politikos ribose |
| Faktų tikslumas | Kiek specifikacijų turi šaltinį; kiek išgalvotų |
| Žmogaus laikas | Kiek laiko reikėjo iki publikavimo |
| AI kaštas | Tokenai, paieškos, modelis, bendras kaštas |
| Trukmė | Nuo įvesties iki rezultato |
| Kritinės klaidos | Neteisingas modelis, sauga, būklė, kaina |

## 7. Nepriklausomas etalonas

- Etaloną fiksuoja žmogus **prieš** AI paleidimą.
- LLM pasitikėjimas savo atsakymu **nėra** teisingumo įrodymas.
- Abejotini atvejai – dviejų žmonių patikra arba aiškus „nežinoma“.
- Etalonas saugomas atskirai nuo AI rezultatų, kad nebūtų „priderintas“.

## 8. Klaidų klasės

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
- smulkios kalbos klaidos.

Kritinės klaidos blokuoja publikavimą. Nekritinės – registruojamos.

## 9. Priėmimo kriterijai

### 2A kalibracija

- [ ] 3–5 prekės, ≥ 3 kategorijos.
- [ ] Visi trys įvesties režimai.
- [ ] Protokolas ir rubrika veikia.
- [ ] Nėra blokuojančių techninių kliūčių.
- [ ] Sprendimas: tęsti 2B arba taisyti metodiką.

### 2B pilnas eksperimentas

- [ ] 20–30 prekių, ≥ 4 kategorijos.
- [ ] 2–3 modeliai / metodai.
- [ ] Kiekvienai prekei – rezultatas su šaltiniais arba „nežinoma“.
- [ ] Išmatuotas kaštas, trukmė, žmogaus laikas.
- [ ] Klaidos suskirstytos į kritines ir nekritines.
- [ ] Ataskaita su palyginimu ir rekomendacija.
- [ ] Išlaidos neviršija su Marijumi suderinto biudžeto.

## 10. Biudžetas

- **Jokių mokamų bandymų**, kol biudžetas ir tiekėjai nesuderinti su Marijumi.
- Orientacinis 2A biudžetas – iki $5.
- Orientacinis 2B – iki $30.
- Kiekvienas kvietimas fiksuojamas `ai_costs` principu (net jei dar ne DB – CSV / JSON).
- Per-path lubos – žr. [AI-ECONOMICS.md](../research/AI-ECONOMICS.md).

## 11. Rezultatai

- [`BS-001-RESULTS.md`](BS-001-RESULTS.md) – lentelė, suvestinė, klaidų analizė, rekomendacija.
- Rekomendacija: modelis, kelias A–D, minimalus duomenų rinkinys, biudžeto lubos, ką automatizuoti, ką palikti žmogui.
- Sąrašas prekių, kurioms AI nepasitikėjo – būsimiems vartams.

## 12. Ko ši užduotis nedaro

- Nekuria parduotuvės.
- Neįjungia L3.
- Neaprašo viso katalogo.
- Nepakeičia `PRODUCT.md`.
- Nenaudoja produkcijos duomenų.

## 13. Rizikos

| Rizika | Mažinimas |
|---|---|
| Per mažai įvairovės | Bent 3 kategorijos 2A, 4+ 2B |
| Nuotraukos prastos | Paprasta instrukcija, adaptyvus režimas |
| Modeliai brangūs | 2A su pigiausiu, biudžeto lubos |
| Subjektyvus etalonas | Fiksuoti prieš AI, dviguba patikra |
| Duomenų trūkumas | Aiškus 3–5 prekių sąrašas |
| LLM „pasitikėjimas“ klaidingas | Nepriklausomas etalonas |

## 14. Kitas žingsnis

1. Marijus / Eimantas pateikia 3–5 prekes pagal §4.
2. Paleidžiame 2A kalibraciją.
3. Taisome protokolą.
4. Tik tada – 2B su 20–30 prekių.

Jei 2A rezultatai neigiami – keičiame hipotezę arba modelį, bet **nepradedame visos parduotuvės**.
