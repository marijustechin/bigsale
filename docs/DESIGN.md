# DESIGN.md

> **UX ir dizaino principai.** Modern Pop kryptis patvirtinta; spalvos ir logotipas fiksuoti.
> **Versija:** 2.2 · **Data:** 2026-12-11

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
| **Ieškau pasiūlymų** | Savaitės akcijos, kiekio nuolaidos, „ką pirkti kartu“ | Krepšelio pasiūlymai, kolekcijos, biudžeto filtrai |
| **Noriu greitai pirkti** | Trumpas checkout, aiški suma | Checkout, mokėjimai, pristatymas |

**Neoptimizuojame visko vienam scenarijui.** Pirmi trys gali būti pagrindinis BigSale pranašumas.

## 3. Pirkėjo patirtis

### 3.1 Namai / atradimas

**Neviešiname kainų istorijos, kainos kelio, „kodėl pigiau“ ar kainų kritimų.** Akcijos – kampanijos, ne nuolatinis kainų mažėjimas.

- „Naujausios prekės“ – naujausi įrašai.
- Kategorijų plytelės.
- Biudžeto kolekcijos: „Iki 5 €“, „Iki 10 €“, „Iki 20 €“.
- Komercinės kolekcijos: savaitės akcijos, naujausios prekės, prekės ženklai.
- Mobiliajame puslapyje – kompakčios kolekcijos prieš katalogą, kad prekės pasirodytų kuo anksčiau; dideli reklaminiai blokai – prekių sraute.
- Sezoninės / teminės kolekcijos.
- Pasitikėjimo juosta: 14 d. grąžinimas, paštomatai, saugus mokėjimas.

### 3.2 PLP

- Filtras: kategorija, kaina, būklė, prekės ženklas, dydis, spalva.
- Rūšiavimas: naujausi, kaina, būklė.
- Kortelėje: nuotrauka, būklės ženkliukas, pavadinimas, kaina, likutis (jei tiesa).
- Greitas „į krepšelį“ tik be variantų.

### 3.3 PDP

- Kelių nuotraukų galerija: pagrindinė nuotrauka + detalės.
- Prekė pirmiausia: didelė galerija, prekės ženklas, pavadinimas, kaina.
- Trumpas aprašymas ir svarbiausios savybės.
- Pristatymo data ir kaina.
- Ryškus „į krepšelį“.
- Reikšmingi defektai – matomi **prieš** pirkimo veiksmą.
- Būklė, defektai ir komplektacija – aiškiai prieinami, bet suskleisti žemiau pirkimo veiksmo; komplektacija rodoma vieną kartą.
- „Fiziniai testai“ – tik su faktiniais testų įrašais; vizuali apžiūra atskirai. Nėra testų – „Fiziniai testai neatlikti“.
- Įprasti gaminio saugos įspėjimai (pvz., „smulkios detalės“, „10+“) rodomi PDP bloke „Saugos įspėjimai“ ir netrukdo parduoti; konkretus draudimas (`blockingIssue`) reiškia, kad prekė nepublikuojama.
- Panašūs daiktai.
- **Nėra** „kodėl pigiau“ ir kainos kelio.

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

Pirkėjas nurodo, ko ieško („belaidis dulkių siurblys iki 70 €“), ir gauna pranešimą, kai atsiranda. Tai ne mėgstamų sąrašas – tai nepatenkintos paklausos signalas.

## 4. Admin patirtis

### 4.1 Capture-first

- Admin – **naršyklėje**, mobile-first; telefonas, planšetė, kompiuteris.
- Vienas aiškus kelias: `Pridėti prekę` → foto (kamera arba galerija, viena ar kelios) → optional laukai → `Įkelti` → `Pridėti kitą`.
- AI apdoroja fone; darbuotojas iškart gali fotografuoti kitą prekę.
- Sąraše matomas statusas: įkelta, apdorojama, reikia dėmesio, paruošta.
- Adaptyvus nuotraukų skaičius pagal kategoriją; nereikalaujama užpildyti visko.
- Išimtys – atskira dėžė, ne nuolatinė peržiūra.

### 4.2 AI apdorojimas, katalogas ir prekės kortelė (D-040 / D-043)

- Įkėlus nuotraukas, AI apdorojimas vyksta **automatiškai**; laboratorija – neprivalomas įrankis, ne kasdienis žingsnis.
- Prekės kortelė: pavadinimas, aprašymas, kategorija, atributai, būklė/defektai, kaina su šaltiniu arba „nepasiūlyta“.
- Sistema taiko publikavimo vartus: yra pavadinimas, aprašymas, kategorija, kaina, nuotrauka, būklė, 0 saugos vėliavų – prekė `published`; kitu atveju – `draft` su priežastimis.
- „Trūksta informacijos“ – konkretūs klausimai; AI pastabos, šaltiniai ir kaštai matomi tik administratoriui.
- Administratorius `/admin/products` koreguoja kortelę ir gali paslėpti / vėl paskelbti prekę.
- **Pirkėjui vidinės AI pastabos, šaltiniai ir kainodaros pagrindimas nerodomi.**
- BS-006 etape krepšelio, mokėjimų, pristatymo, paskyrų ir akcijų nėra.

### 4.3 Sandėlis

- Grupės ID / QR, vieta, „kur yra?“.
- Prekė turi būti randama **prieš** publikavimą.
- Paėmimo sąrašas pagal vietą, nuskaitymo patvirtinimas.

### 4.4 Offline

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
- Parašas: būklės blokas, be viešos kainų istorijos.

**Ko nedarome:** auto-sukamų karuselių, parallax, popup'ų, dark patterns, netikrų laikmačių, išpūstų kainų, acid lime akcento.

**Modern Pop prototipas:** [`prototype/`](../prototype/). Pirmasis prototipas lieka Git istorijoje.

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
