# DESIGN.md

> **UX ir dizaino principai.** Konkrečios spalvos, šriftai ir išdėstymai tvirtinami tik pamatę veikiantį prototipą.
> **Versija:** 2.0 · **Data:** 2026-12-10

---

## 1. Principai

1. **Mobile-first abiem pusėms** – pirkėjui ir darbuotojui. Admin ne desktop-first.
2. **Prekė, kaina ir akcija dominuoja.** Dizainas padeda atrasti, o ne konkuruoja su turiniu.
3. **Energinga, šiuolaikiška, profesionali.** Ne prabangus butikas, ne chaotiškas turgus.
4. **Spalva ten, kur jos reikia.** Akcentai kainai, būklei, akcijai – ne dekoracijai.
5. **Aiškumas prieš grožį.** Būklė, pristatymas ir grąžinimas matomi be paspaudimų.
6. **Greitis juntamas.** Skeletai, optimistinis krepšelis, jokių tuščių būsenų be veiksmo.
7. **Prieinamumas – dalis dizaino.** Kontrastas, fokusas, klaviatūra, 200 % zoom.

## 2. Keturi pirkėjo scenarijai

Pagal juos vertiname kiekvieną sprendimą:

| Scenarijus | Ko reikia | Kur investuojame |
|---|---|---|
| **Tiesiog naršau** | Įdomios prekės, naujienos, netikėtumai | Naujienų srautas, kolekcijos, redakciniai blokai |
| **Ieškau konkrečiai** | Paieška, filtrai, tiksli info, palyginimas | Paieška, filtrai, PDP detalės |
| **Medžioju akcijas** | Kainų kritimai, kiekio nuolaidos, „ką pirkti kartu“ | Kainos kelias, krepšelio pasiūlymai, kolekcijos |
| **Noriu greitai pirkti** | Trumpas checkout, aiški suma | Checkout, mokėjimai, pristatymas |

**Neoptimizuojame visko vienam scenarijui.** Pirmi trys gali būti pagrindinis BigSale pranašumas.

## 3. Pirkėjo patirtis

### 3.1 Namai / atradimas

- „Naujausios prekės“ – naujausi įrašai.
- Kategorijų plytelės.
- Biudžeto kolekcijos: „Iki 5 €“, „Iki 10 €“, „Iki 20 €“.
- „Kaina krito“ – tikri kritimai.
- Sezoninės / teminės kolekcijos.
- Pasitikėjimo juosta: 14 d. grąžinimas, paštomatai, saugus mokėjimas.

### 3.2 PLP

- Filtras: kategorija, kaina, būklė, prekės ženklas, dydis, spalva.
- Rūšiavimas: naujausi, kaina, būklė.
- Kortelėje: nuotrauka, būklės ženkliukas, pavadinimas, kaina, likutis (jei tiesa).
- Greitas „į krepšelį“ tik be variantų.

### 3.3 PDP

- Didelė galerija, defektų artiniai.
- Būklės blokas: lygis, priežastis, testai, komplektacija.
- „Kodėl pigiau“.
- Kainos kelias.
- Pristatymo data ir kaina.
- „Į krepšelį“ / „Pasiūlyti kainą“ (atidėta).
- Panašūs daiktai.

### 3.4 Krepšelis

- Vienas krepšelis skirtingoms kategorijoms.
- Kiekis − / +.
- Kiekio nuolaidos progresas.
- Nemokamo pristatymo slenkstis.
- **Išmanusis krepšelis:** pasiūlymas, kaip pasiekti slenkstį už panašią galutinę sumą.
- Aiški galutinė suma.

### 3.5 Checkout

- Svečio checkout'as.
- 7–8 privalomi laukai.
- Bankų nuorodos, kortelės, Apple/Google Pay.
- Paštomatai, kurjeris, atsiėmimas.
- Konkreti pristatymo data.
- Klaidos – tekstu, prie lauko.

### 3.6 Radaras (ateitis)

Pirkėjas nurodo, ko ieško („belaidis dulkių siurblys iki 70 €“), ir gauna pranešimą, kai atsiranda. Tai ne norų sąrašas – tai nepatenkintos paklausos signalas.

## 4. Admin patirtis

### 4.1 Capture-first

- Vienas ekranas: kamera, barkodas, balso pastaba, „toliau“.
- AI apdoroja fone; darbuotojas fotografuoja kitą prekę.
- Adaptyvus nuotraukų skaičius pagal kategoriją.
- Išimtys – atskira dėžė, ne nuolatinė peržiūra.

### 4.2 Sandėlis

- Grupės ID / QR, vieta, „kur yra?“.
- Prekė turi būti randama **prieš** publikavimą.
- Paėmimo sąrašas pagal vietą, nuskaitymo patvirtinimas.

### 4.3 Offline

- Lokali eilė, sinchronizavimas.
- Aiškus „laukia sinchronizavimo“ statusas.
- Jokio „viskas dingo“ po ryšio praradimo.

## 5. Vizualinė kryptis

✅ **Modern Pop** – fizinės parduotuvės Pop Art / Comic Book identiteto modernizacija internetui.

- Fonas **#FAF9F6**, juoda **#171717**, geltona **#F5D840**, raudonai rožinė **#CE2857**, mėlyna **#1599DC**.
- Oficialus BigSale logotipas naudojamas be pakeitimų.
- Komiksų elementai – tik promo blokuose (geltona kortelė, starburst, halftone), ne prekių kataloge.
- Prekės, kainos ir būklė dominuoja; tipografija moderni, sąsaja švari.
- Prekių nuotraukos – realistiškos, įrėmintos neutralioje foto zonoje, kad atsiskirtų nuo puslapio fono.
- Editorial sluoksnis: kolekcijos su pavadinimais ir trumpais aprašymais.
- Parašas: būklės blokas ir kainos kelias.

**Ko nedarome:** auto-sukamų karuselių, parallax, popup'ų, dark patterns, netikrų laikmačių, išpūstų kainų, acid lime akcento.

**Antrasis prototipas:** [`prototype/`](../prototype/). Pirmasis – [`prototype-v1/`](../prototype-v1/) palyginimui.

## 6. Prieinamumas ir našumas

- WCAG 2.2 AA.
- Kontrastas ≥ 4,5:1; fokusas matomas; 44 px tikslai.
- Formos: etiketė + klaida tekstu + `aria-describedby`.
- Spalva niekada viena neperduoda reikšmės.
- `prefers-reduced-motion`.
- LCP ≤ 2,0 s, INP ≤ 150 ms, CLS ≤ 0,05 (p75 mobilus).
- Jokių trečiųjų šalių skriptų.

## 7. Ką tikrinsime prototipe

- Ar atradimo srautas tikrai įtraukia?
- Ar būklės blokas sumažina dvejones?
- Ar išmanusis krepšelis padeda, o ne erzina?
- Ar admin capture telpa į 30 s?
- Ar dizainas atrodo profesionalus, o ne pigus?
- Ar mobilus checkout baigiamas be trinties?

> Sprendimus priimame pagal veikiantį prototipą ir matavimus, ne pagal dokumentą.
