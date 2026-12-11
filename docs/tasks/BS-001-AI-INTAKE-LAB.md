# BS-001 · AI Product Intake Lab

> **Užduotis:** praktinis AI prekių identifikavimo, informacijos paieškos, kainodaros ir turinio generavimo eksperimentas.
> **Statusas:** metodika **supaprastinta 2026-12-11 (D-040)**; BS-002/BS-003/BS-004 realizuotos; laukia BS-005 (OpenAI adapteris) ir 2A biudžeto
> **Data:** 2026-12-10 (korekcija 2026-12-11)
> **Biudžetas:** derinamas su Marijumi prieš bet kokį mokamą bandymą

---

> **⚠ Krypties pataisa (2026-12-11, D-040).** Nepriklausomas etalonas, A/B/C palyginimas ir vertinimo rubrika **nebėra privalomi**. Marijus realiai pabandė paprastą kelią – dvi nuotraukos ir viena užklausa – ir gavo komerciškai naudingą rezultatą. Todėl eksperimento protokolas yra toks:
>
> 1. įkeliame 1–8 prekės nuotraukas (BS-003);
> 2. paleidžiame vieną AI apdorojimą (BS-005, OpenAI SOL, `web_search`);
> 3. gauname prekės kortelę: pavadinimas, aprašymas, kategorija, atributai, būklė, kaina, trūkstami faktai, šaltiniai, trukmė, kaštai;
> 4. žmogus **priima** rezultatą arba palieka laisvos formos pastabą;
> 5. fiksuojame kaštą ir trukmę; nieko nepublikuojame.
>
> Skyriai apie etaloną (§7), režimus (§3) ir vertinimo rubriką (§6) lieka kaip **neprivalomos priemonės** – naudojamos tik jei kada prireiktų giluminės kalibracijos. Jų negalima grąžinti kaip privalomo žingsnio be naujo sprendimo `DECISIONS.md`.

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

Pirmiausia tikriname **praktinį kelią**, ne rezultatų apimtį.

- 3–5 realios prekės, bent 3 kategorijos.
- 1 modelis / metodas – **OpenAI `gpt-6.2-sol`**.
- Vienas paleidimas prekei; A/B/C režimai – **neprivalomi** (D-040).
- Tikslas: patikrinti prekės kortelę, kainos šaltinį, trūkstamų faktų klausimus, laiko ir kaštų fiksavimą.
- Realizacija – per realią admin sąsają, DB ir failų saugyklą; ne per JSON failus.

**Išėjimo kriterijus:** kortelė naudinga praktiškai, nėra blokuojančių neaiškumų. Jei reikia – taisome ir kartojame su tomis pačiomis prekėmis.

### 2B. Pilnas eksperimentas (20–30 prekių) – neprivalomas

- 20–30 prekių, ≥ 4 kategorijos.
- Paleidžiamas tik jei 2A parodys, kad verta plėsti; modelių palyginimas – ne privalomas.

## 3. Įvesties režimai (neprivaloma priemonė)

Numatytasis kelias – režimas **C (praturtintas)**: visi turimi faktai. Režimai naudojami tik jei kada prireiktų giluminės kalibracijos.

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

## 5. Protokolas (supaprastintas, D-040)

1. **Įvestis** – 1–8 nuotraukos + tai, ką darbuotojas realiai turi (barkodas, būklė, fizinio patikrinimo pastaba, savikaina). Nieko papildomai neprašome prieš AI.
2. **Vienas AI paleidimas** – be privalomo etalono ir be A/B/C palyginimo. Režimas C (visi turimi faktai) yra numatytasis.
3. **Rezultatas** – prekės kortelė: pavadinimas, aprašymas, kategorija, atributai su šaltiniais, būklė/defektai, kaina su šaltiniu arba `null`, `missingInformation` (konkretūs trūkstami faktai), `warnings`.
4. **Fiksavimas** – `exp_runs`: įvestis, modelis, prompto versija, trukmė, tokenai, paieškos, kaštas (`cost_micro_usd`), output, šaltiniai.
5. **Sprendimas** – žmogus priima rezultatą arba palieka laisvos formos pastabą. Jokių privalomų anketų.
6. **Klaidos** – registruojamos run'o `error` lauke; vienos prekės klaida nestabdo kitų.
7. **Išvados** – kiek informacijos AI iš tikrųjų reikia, kokia kainos kokybė, kur trūksta faktų, kiek kainuoja.

Neprivalomos priemonės (tik jei prireiktų giluminės kalibracijos): nepriklausomas etalonas (§7), A/B/C režimai (§3), 1–5 rubrika (§6).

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

## 7. Nepriklausomas etalonas (neprivaloma priemonė)

- Naudojamas tik jei norima giluminės kalibracijos; **nėra vartai** (D-040).
- Jei naudojamas: fiksuojamas žmogaus **prieš** AI paleidimą ir niekada nesiunčiamas AI.
- LLM pasitikėjimas savo atsakymu **nėra** teisingumo įrodymas.
- Abejotini atvejai – dviejų žmonių patikra arba aiškus „nežinoma“.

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
- [ ] Kiekvienai – vienas AI paleidimas ir prekės kortelė (pavadinimas, aprašymas, kategorija, atributai, būklė, kaina).
- [ ] Kaina su šaltiniu arba `null`; nėra išgalvotų faktų.
- [ ] `missingInformation` pateikia konkrečius trūkstamus faktus, kai jų reikia.
- [ ] Išmatuotas kaštas ir trukmė; biudžetas neviršytas.
- [ ] Sprendimas: tęsti 2B arba koreguoti krypčiai.

### 2B pilnas eksperimentas (neprivalomas)

- [ ] 20–30 prekių, ≥ 4 kategorijos.
- [ ] Kiekvienai prekei – rezultatas su šaltiniais arba „nežinoma“.
- [ ] Išmatuotas kaštas, trukmė, žmogaus laikas.
- [ ] Chroniškai pasikartojančios klaidos užfiksuotos.
- [ ] Išlaidos neviršija su Marijumi suderinto biudžeto.

## 10. Biudžetas

- **Jokių mokamų bandymų**, kol biudžetas ir tiekėjai nesuderinti su Marijumi.
- Orientacinis 2A biudžetas – iki $5.
- Orientacinis 2B – iki $30.
- Kiekvienas kvietimas fiksuojamas `exp_runs` kaštų stulpeliais: modelis, tokenai, paieškos, trukmė, kaštas. Jokių rankinių CSV / JSON kaštų lentelių.
- Per-path lubos – žr. [AI-ECONOMICS.md](../research/AI-ECONOMICS.md).

## 11. Rezultatai

- Rezultatai kaupiami DB (`exp_runs` su output ir šaltiniais; `exp_evaluations` – neprivalomas vertinimas) ir matomi laboratorijoje.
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
| Išgalvoti faktai | Šaltinis arba `null`; `missingInformation` klausimams |
| Duomenų trūkumas | Aiškus 3–5 prekių sąrašas |
| LLM „pasitikėjimas“ klaidingas | Šaltiniai + žmogaus priėmimas (neprivalomas etalonas) |

## 14. Kitas žingsnis

1. BS-002 / BS-003 / BS-004 – **DONE** (pamatas, intake, laboratorija).
2. **BS-005** – viena maža užduotis: OpenAI `gpt-6.2-sol` adapteris, `web_search`, biudžeto guard, prekės kortelė, priėmimas / pastaba (`docs/tasks/BS-005-OPENAI-INTAKE.md`).
3. Marijus patvirtina 2A biudžetą; Eimantas pateikia 3–5 prekes.
4. Paleidžiame 2A su realiomis nuotraukomis; taisome tik tai, kas realiai trukdo. 2B – neprivalomas.

Jei 2A rezultatai neigiami – keičiame hipotezę arba modelį, bet **nepradedame visos parduotuvės**.
