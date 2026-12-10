# AI ekonomika

> **Tyrimo juodraštis.** Skaičiai – prielaidos, ne faktai. Tikslūs kaštai matuojami BS-001 eksperimente.
> **Versija:** 3.0 · **Data:** 2026-12-10

---

## 1. Kodėl tai svarbu

BigSale modelis remiasi nebrangiomis prekėmis. Jei AI apdorojimas vienai prekei kainuoja daugiau nei jos marža, autonominis intake tampa nuostolingu. Todėl kaštas turi būti:

- matuojamas kiekvienai prekei;
- prognozuojamas pagal prekės tipą;
- ribojamas **pagal kelią**, ne viena bendra luba;
- vertinamas ne vienai apdorotai, o **vienai parduotai** prekei.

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

## 3. Kainų prielaidos

> Nuo 2026-12-10 pagrindinis BigSale modelis – **OpenAI `gpt-6.2-sol`**. Gemini ne pagrindinis. Kainos kinta; prieš sutartį tikriname **oficialiuose** tiekėjo kainoraščiuose.

### 3.1. OpenAI GPT-6.2 Sol

| Elementas | Kaina | Šaltinis |
|---|---|---|
| Input | $2,00 / 1M tokenų | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| Cached input | $0,10 / 1M tokenų | ten pat |
| Cache write (30 min.) | $2,50 / 1M tokenų | ten pat |
| Output | $10,00 / 1M tokenų | ten pat |
| Web search | $10,00 / 1 000 kvietimų + search content tokens modelio kaina | ten pat |
| Batch | 50 % standard | ten pat |
| Fast | 2× standard | ten pat |
| Long context (>272K input) | input 2×, output 1,5× | ten pat |

- Modelis: `gpt-6.2-sol`; text + image input, text output; knowledge cutoff 2026-06-01.
- 2A preliminarus kaštas (15 run'ų, 2–3 nuotraukos, 1–2 search): **~$0,70–$1,90**, su retry; lubos $5.
- Detali 2A kaštų lentelė ir prielaidos – [`BS-001-2A-READINESS.md`](../tasks/BS-001-2A-READINESS.md).

### 3.2. Kitos prielaidos

| Elementas | Orientacinė kaina | Pastaba |
|---|---|---|
| Nuotraukos tokenai | priklauso nuo dydžio / `detail`; ~1,2–2,3k tokenų 1024–1600 px nuotraukai | [Vision docs](https://developers.openai.com/api/docs/guides/images-vision) |
| Web search alternatyva | Google API – tik jei OpenAI search kokybės nepakanka | papildomas integravimas |
| Human exception | **dažnai didžiausias kaštas** | matuojama BS-001 |

## 4. Keturi apdorojimo keliai

| Kelias | Kada | Apdorojimas | Orientacinis kaštas |
|---|---|---|---|
| **A** | Barkodas / žinomas modelis | 1 pigus vision + cache, jokios paieškos | ~$0,003–0,01 |
| **B** | Žinomas prekės ženklas | pigus modelis + 1 paieška | ~$0,02–0,05 |
| **C** | Nežinoma prekė | vidutinis modelis + 2–4 paieškos | ~$0,10–0,25 |
| **D** | Sudėtinga / sauga / aukšta vertė | premium modelis + daug paieškų + žmogaus išimtis | ~$0,30–0,75 |

## 5. Scenarijai

### 1 000 prekių / mėn.

| Pasiskirstymas | AI kaštas | Vidurkis / prekei |
|---|---|---|
| 60 % A, 30 % B, 10 % C | ~$35–40 | ~$0,04 |
| 50 % A, 30 % B, 15 % C, 5 % D | ~$75–85 | ~$0,08 |

### 5 000 prekių / mėn.

| Pasiskirstymas | AI kaštas | Vidurkis / prekei |
|---|---|---|
| 60 % A, 30 % B, 10 % C | ~$175–200 | ~$0,04 |
| 50 % A, 30 % B, 15 % C, 5 % D | ~$375–425 | ~$0,08 |

**Išvada:** tipinis kaštas – **$0,04–0,08 / apdorotai prekei**. Tai nėra didelis skaičius, bet jis dar nėra verslo metrika.

## 6. Kaštas vienai parduotai prekei

Verslas uždirba iš parduotų prekių. Jei apdorojome 1 000, o pardavėme 300, viso katalogo AI kaštai tenka tiems 300.

```
ai_cost_per_sold = total_ai_cost / sold_units
ai_share = total_ai_cost / revenue
```

**Pavyzdys:** 1 000 apdorotų prekių, AI kaštas $50, parduota 50 % (500 vnt.), vidutinė kaina €30.

- AI kaštas vienai parduotai prekei: **$0,10**.
- Pajamos: 500 × €30 = €15 000.
- AI dalis nuo pajamų: **~0,33 %**.

Tai gera disproporcija. Tačiau jei parduodama tik 20 %, kaštas vienai parduotai prekei išauga 2,5 karto. Todėl **sell-through yra AI ekonomikos dalis**, ne tik komercijos metrika.

## 7. Žmogaus laikas L3 nėra nulis

L3 panaikina **skaitmeninį** administravimą, ne fizinį darbą:

- fotografavimas;
- fizinis patikrinimas;
- ženklinimas;
- padėjimas į lentyną;
- paėmimas, pakavimas, siuntimas;
- grąžinimų apdorojimas.

Todėl matuojame:

- **digital admin time** – kiek laiko žmogus praleidžia prie ekrano;
- **physical time** – kiek laiko užima fiziniai veiksmai;
- **total labor per item / per order**.

L3 tikslas – digital admin ≈ 0, ne total labor = 0. 30 s vienai prekei yra **digital** tikslo hipotezė, ne viso darbo.

## 8. Didžiausias sutaupymas – batch, ne pigesnis modelis

50 vienodų naujų ausinių:

- **Vienas** AI paleidimas specifikacijoms, aprašymui, kategorijai, kainai.
- 50 vienetų registruojami su tuo pačiu modelio aprašymu.
- Jei būklė vienoda (naujos, sandariai supakuotos) – grupės būklė.
- Jei naudotos – **būklė kiekvienam vienetui atskirai**, net jei modelis tas pats.

Kaštas vienetui = `AI run cost / batch size + individualios būklės kaštas`.

Tai gali sumažinti kaštą 10–50 kartų. Todėl barkodas ir modelio cache yra svarbiau už modelio kainą.

## 9. Adaptyvus maršrutizavimas

### 9.1 Prieš apdorojimą

- Ar yra barkodas?
- Ar modelis / prekės ženklas atpažįstamas?
- Ar prekė jau cache?
- Kokia kategorija ir rizikos lygis?
- Kokia orientacinė vertė?
- Ar nuotraukos pakankamos?

### 9.2 Pakopinis eskaliavimas

1. Pigus modelis bando identifikuoti.
2. Nepakanka – papildoma paieška.
3. Nepakanka – brangesnis modelis.
4. Nepakanka – žmogaus išimtis.

### 9.3 Cache

- Pagal barkodą / modelį.
- Aprašymas ir specifikacijos – pakartotinai.
- Paieškos rezultatai – cache.
- Nuotraukų hash.

## 10. Biudžeto lubos

**Viena bendra $0,15 luba prieštarauja adaptyvumui.** D kelias sąmoningai gali kainuoti daugiau, jei prekė brangi ar rizikinga.

### 10.1 Lubos pagal kelią

| Kelias | Lubos |
|---|---|
| A | ≤ $0,02 |
| B | ≤ $0,06 |
| C | ≤ $0,25 |
| D | ≤ $0,75 |

### 10.2 Lubos pagal vertę

```
cap = min(0.75, max(0.02, 0.05 * expected_price_usd))
```

- €3 prekė → ~$0,16.
- €10 prekė → ~$0,50.
- €100 prekė → $0,75.

### 10.3 Apsaugos

- Mėnesio biudžetas + alertas.
- Search limitas: max 3 be priežasties.
- Retry limitas: 2 laikinoms klaidoms.
- Kill switch brangiam keliui.
- Kiekvienas kvietimas – `ai_costs` įrašas.

## 11. Paslėpti kaštai

- Paieška gali kainuoti daugiau nei modelis.
- Nepavykusios prekės – retry + žmogaus laikas.
- Išimtys – didžiausias kintamasis.
- Nuotraukų saugykla ir variantai.
- Periodinis auditas.
- Modelių kainų pokyčiai.
- Duomenų tvarka / DPA.
- Vendor lock-in.

## 12. Metrikos

| Metrika | Kodėl |
|---|---|
| AI kaštas vienai apdorotai prekei | Techninė |
| **AI kaštas vienai parduotai prekei** | **Verslo** |
| AI kaštas kaip % pajamų | Tvarumas |
| Auto-publish dalis | Autonomijos nauda |
| Kritinės klaidos | Kokybės kaina |
| Digital admin time | Tikrasis sutaupymas |
| Physical time | Nepamestas darbas |
| Paieškų skaičius | Paslėptas kaštas |

## 13. BS-001 eksperimentas

- 20–30 realių prekių, 4+ kategorijos.
- 2–3 modeliai / metodai.
- Fiksuojama: nuotraukos, barkodas, paieškos, modelis, tokenai, trukmė, kaštas, klaidos.
- Klaidos skirstomos į kritines ir nekritines.
- Rezultatas – rekomendacija dėl modelio, kelių ir biudžeto.

**Sėkmės kriterijus:** vidutinis kaštas ≤ $0,10 / apdorotai prekei, kritinių klaidų – 0, ne kritinių – ≤ 10 %.

## 14. Išvados

1. **AI kaštas nėra pagrindinė problema.** Žmogaus išimtys ir duomenų kokybė – didesni kaštai.
2. **Adaptyvus maršrutizavimas būtinas.** Viena luba visoms prekėms – klaida.
3. **Batch ir barkodas – didžiausias sutaupymas.**
4. **Matuokime kaštą vienai parduotai prekei**, ne vienai apdorotai.
5. **L3 nereiškia nulio žmogaus darbo.**
6. **Biudžeto lubos – pagal kelią ir vertę, ne viena visiems.**

## 15. Šaltiniai

- OpenAI modelis `gpt-6.2-sol`: <https://developers.openai.com/api/docs/models/gpt-6.2-sol>
- OpenAI kainos: <https://developers.openai.com/api/docs/pricing>
- OpenAI web search: <https://developers.openai.com/api/docs/guides/tools-web-search>
- OpenAI vaizdų tokenai: <https://developers.openai.com/api/docs/guides/images-vision>
- OpenAI EU data residency: <https://developers.openai.com/api/docs/guides/data-residency>
- Google Gemini kainos (tik palyginimui): <https://ai.google.dev/gemini-api/docs/pricing>

> Ankstesni Gemini / SerpAPI skaičiai nebenaudojami kaip pagrindinio kelio prielaida.
