# ROADMAP.md

> **Eiliškumas.** Ką darome ir kokia tvarka. Funkcijų sąrašas – `BACKLOG.md`.
> **Versija:** 2.1 · **Data:** 2026-12-10

---

## 1. Principas

**AI administravimas yra pirmoji technologinė hipotezė, ne antras etapas.**

Krepšelį, katalogą, užsakymus ir mokėjimus vienaip ar kitaip realizuosime. Tačiau dar nežinome, kaip patikimai ir ekonomiškai LLM atpažins realias Eimanto prekes. Tai tikriname **prieš** statydami visą parduotuvę.

Pirmi du darbai gali vykti lygiagrečiai:

```
Fazė 0:  AI eksperimentas (BS-001)  ─┐
         Vizualinis prototipas       ─┴─→ Fazė 1 → Fazė 2 → Fazė 3 → Fazė 4
```

## 2. Fazė 0 – AI eksperimentas ir vizualinis prototipas

**Trukmė:** 2–3 sav. (lygiagrečiai).

### 0A. BS-001 AI Product Intake Lab

- 20–30 realių Eimanto prekių, 4+ kategorijos.
- 2–3 modeliai / metodai.
- Identifikavimas, specifikacijos, aprašymai, kainodara, kaštai, trukmė, klaidos.
- Rezultatas: `docs/tasks/BS-001-AI-INTAKE-LAB.md` ataskaita.

**Išėjimo kriterijai:**
- Kiekvienai prekei – rezultatas su šaltiniais.
- Išmatuotas kaštas ir trukmė.
- Atskirtos kritinės ir nekritinės klaidos.
- Rekomendacija dėl modelio ir kelių A–D.

### 0B. Vizualinis prototipas

- 15–20 realių prekių su tikromis nuotraukomis (iš BS-001) – po 2A; iki tol – aiškiai atskirtas demo asortimentas.
- Namai, PLP, PDP, krepšelis, checkout (statinis).
- Vertiname pagal keturis scenarijus (DESIGN.md).
- Modern Pop kryptis patvirtinta po 0B peržiūros (D-020).

**Rezultatas:** `prototype/` – Modern Pop interpretacija, atnaujinta pagal 2026-12-10 verslo patikslinimus, su 36 demo prekėmis ir realistiškomis nuotraukomis. **Etapas priimtas 2026-12-10.** Prototipas nebeplėtojamas be atskiro sprendimo; kitas etapas – BS-001 2A. Admin capture ekranas dar neprototipuotas – jis lieka BS-001 / M0 dalimi.

**Išėjimo kriterijai:**
- Prototipas atrodo kaip parduotuvė, ne kaip demo.
- Pirkėjo kelias telefone aiškus.
- Admin capture ekranas suprantamas be paaiškinimų.

## 3. Fazė 1 – Pirmasis vertikalus pjūvis

**Tikslas:** nuo prekės iki užsakymo, su realia preke.

- Katalogas, įrašai, vienetai, būklė, **vidinė** kainų istorija, nuotraukų galerija, būklės testų žurnalas.
- Admin: priėmimas, fotografavimas, AI draft, publikavimas, išimtys.
- Krepšelis, checkout, mokėjimai, užsakymai.
- Sandėlio vieta, QR / grupės ID, paėmimas.
- El. laiškai, patvirtinimas.
- SEO pagrindai, Merchant Center feed (P1).

**Išėjimo kriterijai:**
- Viena reali prekė praeina visą kelią: foto → AI → publikavimas → pirkimas → siuntimas.
- Checkout veikia su bent vienu mokėjimo teikėju.
- Likutis ir rezervacija neleidžia dvigubo pardavimo.
- Admin gali rasti prekę sandėlyje.

## 4. Fazė 2 – Pilnas prekybos ciklas

- Visi mokėjimo teikėjai (Stripe, Paysera, PayPal).
- Pristatymo būdai, paštomatai, etiketės.
- Grąžinimai, būklės pervertinimas, relist.
- Paskyros, mėgstamos, komercinės kolekcijos.
- Akcijos: kiekio, krepšelio, nemokamas pristatymas.
- Admin: užsakymai, klientai, nuolaidos, ataskaitos.
- Būklės ir komplektacijos blokas (suskleistas PDP), komercinės kolekcijos, svarbūs defektai virš CTA.

**Išėjimo kriterijai:**
- Eimantas gali realiai prekiauti be programuotojo.
- Darbuotojas gali apdoroti užsakymą ir grąžinimą.
- Merchant Center feed sinchronizuojamas.

## 5. Fazė 3 – Autonominė komercija

- L3 autonomija: auto-publish daugumai kategorijų.
- Kainodaros politikos variklis, amžiaus laiptai, **vidinis** automatinis markdown (nepublikuojamas kaip kainų kritimai).
- Partijų ekonomikos kokpitas.
- Išmanusis krepšelis, kolekcijos, radaras.
- AI komercijos vadybininkas (ataskaita, ne kiekvieno veiksmo prašymas).
- Periodinis auditas, kokybės metrikos.

**Išėjimo kriterijai:**
- ≥ 90 % prekių publikuojama be žmogaus.
- Kritinių klaidų – 0 imtyje.
- Savininkas mato, ką sistema nuveikė.
- AI kaštas – biudžete.

## 6. Fazė 4 – Paleidimas ir augimas

- Komercinis paleidimas.
- SEO: kategorijos, išparduotų URL politika, turinys.
- Merchant Center, Search Console, matavimas.
- Rinkodara, kampanijos, grąžinimai, klientų aptarnavimas.
- B2B partijos, šokolado profilis, EN – vėliau.

**Išėjimo kriterijai:**
- Pirmi realūs užsakymai.
- Konversija ir AOV matuojami.
- Palaikymo našta valdoma.

## 7. Priklausomybės ir rizikos

| Rizika | Poveikis | Mažinimas |
|---|---|---|
| LLM tikslumas mažesnis nei tikėtasi | L3 nepavyksta | BS-001 pirmas; rankinis fallback |
| AI kaštai viršija biudžetą | Nuostolinga | Adaptyvus kelias, lubos, audit |
| Compliance (CE/WEEE/GPSR) | Kategorijos ribojamos | Teisinė analizė prieš paleidimą |
| PVM režimas | Finansinės klaidos | Buhalterijos konsultacija |
| Vienas kūrėjas | Tempas | Maža apimtis, jokių „nice to have“ |
| Sezoninis srautas | Našumas | Apkrovos testas |
| Duomenų praradimas | Verslo sustojimas | Backup + restore testas |

## 8. Ko neperkeliame į vėlesnį etapą

- AI eksperimentas – pirmas.
- Merchant Center – iki komercinio paleidimo.
- **Vidinė** kainų istorija – nuo pirmos dienos (nepublikojama).
- Būklės informacija – nuo pirmos dienos.
- Likutis ir rezervacija – nuo pirmo checkout.
- Backup – nuo pirmos produkcinės dienos.

## 9. Ko nedarome iš anksto

- Lojalumo, atsiliepimų, EN, B2B portalo.
- Universalaus konstruktoriaus, temų variklio.
- Mikroservisų, Kubernetes, Redis.
- AI derybininko (atidėta).
- Natūralios kalbos paieškos (vėliau).
