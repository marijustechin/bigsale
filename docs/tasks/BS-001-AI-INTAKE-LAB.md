# BS-001 · AI Product Intake Lab

> **Užduotis:** praktinis AI prekių identifikavimo, informacijos paieškos, kainodaros ir turinio generavimo eksperimentas.
> **Statusas:** metodika paruošta; BS-002 ir BS-003 **DONE · HUMAN_APPROVED**; BS-004 **realizuota (2026-12-11), laukia peržiūros**; toliau – BS-005 (OpenAI adapteris) ir 2A biudžeto patvirtinimas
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
- 1 modelis / metodas – **OpenAI `gpt-6.2-sol`**.
- Visi trys įvesties režimai (§3).
- Tikslas: patikrinti promptus, laukus, vertinimo rubriką, laiko ir kaštų fiksavimą.
- Realizacija – per realią admin sąsają, DB ir failų saugyklą; ne per JSON failus.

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

1. Atidaro admin sąsają telefone / planšetėje / kompiuteryje.
2. `Pridėti prekę` → nufotografuoja arba pasirenka:
   - priekį,
   - etiketę arba barkodą,
   - defektą / nugarėlę (jei aktualu).
3. Įrašo vieną sakinį: veikia / neveikia, komplektacija.
4. Jei mato – nurodo barkodą.
5. Jei žino – nurodo savikainą.
6. `Įkelti` ir iškart gali pereiti prie kitos prekės.

**Laikas vienai prekei:** ~2–3 min. Nereikia aprašymų, kategorijų ar kainų – tai daro AI. JSON failų pildyti nereikia.

## 5. Protokolas

1. **Nepriklausomas etalonas** – žmogus prieš AI paleidimą užfiksuoja: modelis, pagrindiniai atributai, būklė, orientacinė rinkos kaina, šaltinis. Etalonas užrakinamas DB.
2. **3 įvesties režimai** kiekvienai prekei; API statomas tik leidžiamas to režimo payload'as.
3. **2–3 modeliai** kiekvienam režimui (2B fazėje).
4. **Fiksavimas** – rezultatas, klaidos, trukmė, tokenai, paieškos, kaštas DB.
5. **Palyginimas** su etalonu admin UI.
6. **Klaidų klasifikavimas** – kritinės / nekritinės.
7. **Išvados** – koks minimalus duomenų rinkinys, koks modelis, kokie vartai.

**Realizacijos prielaida:** BS-002 (pamatas), BS-003 (admin intake), BS-004 (BS-001 workbench), BS-005 (OpenAI adapteris). Kol jų nėra, eksperimentas nepradedamas.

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
- Kiekvienas kvietimas fiksuojamas `exp_costs` DB įrašu: modelis, tokenai, paieškos, trukmė, kaštas. Jokių rankinių CSV / JSON kaštų lentelių.
- Per-path lubos – žr. [AI-ECONOMICS.md](../research/AI-ECONOMICS.md).

## 11. Rezultatai

- Rezultatai kaupiami DB (`exp_runs`, `exp_sources`, `exp_costs`, `exp_evaluations`) ir matomi admin workbench.
- [`BS-001-RESULTS.md`](BS-001-RESULTS.md) – suvestinė, klaidų analizė, rekomendacija; eksportuojama iš DB.
- Rekomendacija: modelis, kelias A–D, minimalus duomenų rinkinys, biudžeto lubos, ką automatizuoti, ką palikti žmogui.
- Sąrašas prekių, kurioms AI nepasitikėjo – būsimiems vartams.

## 12. Ko ši užduotis nedaro

- Nekuria parduotuvės.
- Neįjungia L3.
- Neaprašo viso katalogo.
- Nepakeičia `PRODUCT.md`.
- Nenaudoja produkcijos duomenų.
- Nepublikuoja eksperimentinių prekių.

## 13. Rizikos

| Rizika | Mažinimas |
|---|---|
| Per mažai įvairovės | Bent 3 kategorijos 2A, 4+ 2B |
| Nuotraukos prastos | Paprasta instrukcija, adaptyvus režimas |
| Modeliai brangūs | 2A su `gpt-6.2-sol`, `reasoning.effort` low/medium, $5 lubos |
| Subjektyvus etalonas | Fiksuoti prieš AI, dviguba patikra |
| Duomenų trūkumas | Aiškus 3–5 prekių sąrašas |
| LLM „pasitikėjimas“ klaidingas | Nepriklausomas etalonas |

## 14. Kitas žingsnis

1. BS-002 – minimalus monorepo / Docker / DB / API / web / worker pamatas.
2. BS-003 – admin auth + prekės įvedimas + nuotraukos + queue.
3. BS-004 – BS-001 workbench su etalonu, režimais, run'ais, kaštais, vertinimais.
4. BS-005 – OpenAI `gpt-6.2-sol` adapteris + `web_search` + biudžeto guard.
5. Marijus patvirtina 2A biudžetą ($5); Eimantas pateikia 3–5 prekes.
6. Paleidžiame 2A; taisome protokolą; tik tada – 2B su 20–30 prekių.

Jei 2A rezultatai neigiami – keičiame hipotezę arba modelį, bet **nepradedame visos parduotuvės**.
