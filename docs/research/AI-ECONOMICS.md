# AI ekonomika: vienos prekės apdorojimo kaštai

> **Statusas:** tyrimo juodraštis, 2026-12-09
> **Tikslas:** įvertinti visos AI grandinės kaštą vienai prekei ir pagrįsti adaptyvų resursų naudojimą.
> **Naudota:** vieši kainų šaltiniai (2026-12-09). Kainos kinta – prieš sutartį tikrinti oficialiai.

---

## 1. Kodėl tai svarbu

BigSale modelis remiasi nebrangiomis prekėmis. Jei AI apdorojimas vienai prekei kainuoja daugiau nei jos marža, autonominis intake tampa nuostolingu. Todėl kaštas turi būti:

- **matuojamas** kiekvienai prekei;
- **prognozuojamas** pagal prekės tipą;
- **ribojamas** biudžeto;
- **adaptyvus** – pigi prekė neapdorojama kaip brangi.

## 2. Kaštų komponentai

| Komponentas | Kas tai | Ar dominuoja |
|---|---|---|
| Vision / image tokens | Nuotraukų analizė | Vidutiniškai |
| Text tokens (input) | Etiketės, aprašymai, paieškos rezultatai | Vidutiniškai |
| Text tokens (output) | Pavadinimas, aprašymas, atributai, SEO | Vidutiniškai |
| Web search | Kompų ir specifikacijų paieška | Dažnai dominuoja |
| Retry / failed items | Pakartotini bandymai | Mažai, bet kintama |
| Human exception | Žmogaus laikas | **Dažnai didžiausias** |
| Storage / image processing | Nuotraukų variantai | Mažai |
| Evaluation / QA | Periodinis auditas | Mažai |

## 3. Kainų prielaidos (2026-12-09)

| Elementas | Orientacinė kaina | Šaltinis |
|---|---|---|
| Pigus vision modelis | $1,35–2,00 / 1M input; $6,75–10 / 1M output | [Gemini pricing](https://cloud.google.com/model-garden/pricing), [GPT-6.2 Sol](https://www.respan.ai/models/gpt-6.2-sol) |
| Premium modelis | $8 / 1M input; $40 / 1M output | [GPT-6.2 Astra](https://shattered.io/gemini-vs-chatgpt-vs-claude-business-batch-retention-residency-dec-9/) |
| Claude šeima | Kainos priklauso nuo modelio; žr. oficialų kainoraštį | [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| Nuotraukos tokenai | ~258 (Gemini) – ~1 000 (konservatyvu) | [Gemini pricing](https://cloud.google.com/model-garden/pricing) |
| Web search | $0,01–0,025 / užklausa | [SerpAPI](https://serpapi.com/pricing) |
| Batch nuolaida | iki 50 % kai kuriems modeliams | Vendor dokumentacija |

> Skaičiai – **orientaciniai**. Tikslą kainą turėsime išmatuoti su pasirinktu tiekėju ir realiomis Eimanto nuotraukomis.

## 4. Keturi apdorojimo keliai

### Kelias A – barkodas / žinomas modelis

- 1–2 nuotraukos, trumpas tekstas, jokios paieškos.
- Pigus modelis.
- **Kaštas: ~$0,003–0,01 / prekei.**

### Kelias B – žinomas prekės ženklas, viena paieška

- 3–5 nuotraukos, 1 paieška, pigus modelis.
- **Kaštas: ~$0,02–0,05 / prekei.**

### Kelias C – nežinoma prekė, kelios paieškos

- 5–8 nuotraukos, 2–4 paieškos, vidutinis / premium modelis.
- **Kaštas: ~$0,10–0,25 / prekei.**

### Kelias D – sudėtinga, aukštos vertės arba saugos rizikos prekė

- Daug nuotraukų, daug paieškų, premium modelis, retry, žmogaus išimtis.
- **Kaštas: ~$0,30–0,70 / prekei + žmogaus laikas.**

## 5. Scenarijai

### 1 000 prekių / mėn.

| Pasiskirstymas | AI kaštas | Vidurkis / prekei |
|---|---|---|
| 60 % A, 30 % B, 10 % C | ~$35–40 | ~$0,04 |
| 50 % A, 30 % B, 15 % C, 5 % D | ~$75–80 | ~$0,08 |

### 5 000 prekių / mėn.

| Pasiskirstymas | AI kaštas | Vidurkis / prekei |
|---|---|---|
| 60 % A, 30 % B, 10 % C | ~$175–200 | ~$0,04 |
| 50 % A, 30 % B, 15 % C, 5 % D | ~$375–400 | ~$0,08 |

**Išvada:** net ir pesimistiniu scenarijumi AI kaštas yra **$0,04–0,08 už prekę** – apie 0,4–2,7 % tipinės 3–10 € prekės kainos. Brangiausias scenarijus (visos prekės – C/D) kainuotų $0,20–0,50 už prekę ir būtų per brangus mažos vertės prekėms. Todėl **adaptyvus maršrutizavimas yra būtinas, ne optimizacija.**

## 6. Palyginimas su žmogaus darbu

| Scenarijus | Laikas / prekei | Kaštas 1 000 prekių |
|---|---|---|
| Rankinis aprašymas | 5–10 min. | €1 000–2 000 |
| AI + 30 s žmogaus + 10 % išimčių | ~1,1 min. vidurkis | €200–250 |
| AI be žmogaus (L3) | 0 | €40–80 |

> Darbo kaštas – €12/val. prielaida. Tikslą reikia patikrinti su Eimantu.

## 7. Adaptyvus resursų naudojimas

### 7.1 Maršrutizavimas prieš apdorojimą

Prieš kviečiant modelį, sistema įvertina:

- ar yra barkodas?
- ar modelis / prekės ženklas atpažįstamas?
- ar prekė jau yra cache?
- kokia kategorija ir rizikos lygis?
- kokia orientacinė vertė?
- ar nuotraukos pakankamos?

Pagal tai parenkamas kelias A–D.

### 7.2 Pakopinis eskaliavimas

1. Pigus modelis bando identifikuoti.
2. Jei pasitikėjimas žemas – papildoma paieška.
3. Jei vis dar žema – brangesnis modelis.
4. Jei vis dar ne – žmogaus išimtis.

Niekada nešvaistomas premium modelis ten, kur užtenka barkodo.

### 7.3 Cache

- Produktas pagal barkodą / modelį.
- Aprašymas ir specifikacijos – pakartotinai naudojami.
- Paieškos rezultatai – cache’inami.
- Nuotraukų hash – jei ta pati nuotrauka jau apdorota.

### 7.4 Biudžeto ribos

- **Vienos prekės lubos:** $0,15 (viršijus – išimtis).
- **Mėnesio biudžetas:** pagal apimtį, su alertu.
- **Search limitas:** max 3 paieškos vienai prekei be priežasties.
- **Retry limitas:** 2 bandymai laikinoms klaidoms.
- **Kill switch:** išjungti brangų kelią, jei biudžetas viršytas.

### 7.5 Batch ir asinchroniškumas

- Apdorojimas fone, darbuotojas nelaukia.
- Panašios prekės – grupėmis.
- Batch API, kur duoda nuolaidą.

## 8. Paslėpti kaštai

- **Paieška** gali kainuoti daugiau nei modelis, jei daroma 3–5 užklausos.
- **Nepavykusios prekės** – retry ir žmogaus laikas.
- **Išimtys** – didžiausias kintamasis.
- **Nuotraukų saugykla ir variantai** – auga su katalogu.
- **Periodinis auditas** – žmogaus laikas.
- **Modelių kainų pokyčiai** – reikia adapterio.
- **Duomenų tvarka / DPA** – teisinis darbas.
- **Vendor lock-in** – promptai ir schemos turi būti perkeliami.

## 9. Metrikos

| Metrika | Kodėl |
|---|---|
| AI kaštas vienai publikuotai prekei | Pagrindinė ekonomikos metrika |
| AI kaštas vienai išimčiai | Parodo, kur brangsta |
| AI kaštas kaip % prekės kainos | Ar modelis tvarus konkrečiai prekei |
| AI kaštas 1 000 € pajamų | Ryšys su verslu |
| Auto-publish dalis | Autonomijos nauda |
| Faktų klaidos | Kokybės kaina |
| Žmogaus laikas vienai prekei | Tikroji alternatyva |
| Paieškų skaičius vienai prekei | Paslėptas kaštas |

## 10. Piloto testas

1. 100 realių Eimanto prekių, 4 kategorijos.
2. Fiksuojama: nuotraukos, barkodas, paieškos, modelis, tokenai, laikas, kaina, klaidos.
3. Lyginami 2–3 modeliai.
4. Nustatomi kelių A–D slenksčiai.
5. Patvirtinamas biudžetas ir lubos.

**Sėkmės kriterijus:** vidutinis AI kaštas ≤ $0,10/prekei ir faktų klaidų ≤ 2 % imtyje.

## 11. Išvados

1. **AI kaštas nėra pagrindinė problema.** Žmogaus išimtys ir duomenų kokybė – didesni kaštai.
2. **Adaptyvus maršrutizavimas būtinas.** Be jo mažos vertės prekės bus nuostolingos.
3. **Biudžeto lubos ir telemetrija nuo pirmos dienos.**
4. **Paieška – kintamas kaštas.** Riboti užklausas ir cache’inti.
5. **Pigiausias kelias – barkodas.** Kuo daugiau prekių turi barkodą, tuo pigiau.
6. **Premium modelį naudoti tik ten, kur jis keičia rezultatą.**

## 12. Šaltiniai

- Gemini modelių kainos: <https://cloud.google.com/model-garden/pricing>
- GPT-6.2 Sol kaina: <https://www.respan.ai/models/gpt-6.2-sol>
- GPT-6.2 Astra kaina: <https://shattered.io/gemini-vs-chatgpt-vs-claude-business-batch-retention-residency-dec-9/>
- Claude kainos: <https://platform.claude.com/docs/en/about-claude/pricing>
- SerpAPI kainos: <https://serpapi.com/pricing>
