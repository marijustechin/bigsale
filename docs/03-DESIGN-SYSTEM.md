# 03 · Dizaino sistema

> **Statusas:** v1.0 – kryptis, tikslinama su vizualiniu identitetu
> **Atnaujinta:** 2026-12-09
> **Susiję:** [01-PRD.md](01-PRD.md) · [04-QUALITY.md](04-QUALITY.md)

---

## 1. Dizaino principai

1. **Nykštys pirmiausia.** Pirminiai veiksmai (dydis, į krepšelį, filtras, apmokėti) – apatinėje ekrano trečdalyje, 44 px aukščio minimumas.
2. **Vienas ekranas – vienas sprendimas.** PDP klausia „kokio dydžio?“, krepšelis – „ar viską?“, checkout – „kur ir kaip pristatyti?“.
3. **Turinys, ne chromas.** Mažiau rėmelių, daugiau produkto. Nuotrauka – didžiausias elementas puslapyje.
4. **Greitis juntamas.** Skeletai vietoje spinner'ių, optimistinis krepšelis, jokių tuščių būsenų be paaiškinimo.
5. **Aiškumas prieš grožį.** Kaina, pristatymo data ir grąžinimo sąlyga matomi be paspaudimų.
6. **Prieinamumas – dalis dizaino.** Kontrastas, fokusas, klaviatūra ir 200 % zoom tikrinami kiekviename komponente.

## 2. Informacinė architektūra

```
/                                  Namai
/moterims  /vyrams  /aksesuarai  /avalynė
/moterims/drabuziai/megztiniai     PLP (iki 3 lygių)
/kolekcijos/{slug}                 Kuruojamos kolekcijos
/paieska?q=                        Paieškos rezultatai
/prekes/{slug}                     PDP
/krepselis                         Krepšelis
/checkout                          Kontaktai → pristatymas → mokėjimas
/checkout/rezultatas               Patvirtinimas / klaida
/paskyra  /paskyra/uzsakymai        Paskyra
/paskyra/uzsakymai/{numeris}
/paskyra/adresai  /paskyra/norai  /paskyra/nustatymai
/norai                             Svečio norai
/apie  /pristatymas  /grazinimas  /privatumas  /slapukai  /kontaktai
/admin/*                           Admin panelė (lt, be locale prefikso)
```

URL – lietuviški, be diakritikos, `kebab-case`. Puslapiavimas – `?page=N`. Filtrų būsena – query parametrais (`?dydis=M&spalva=juoda`), kad būtų galima dalintis nuoroda.

## 3. Navigacija

### 3.1 Mobilus (390 px)

- **Viršutinė juosta (56 px):** logotipas kairėje; dešinėje – paieška, paskyra, krepšelis su kiekiu. Slankiojant žemyn slepiasi, aukštyn – pasirodo; fokusuotas elementas niekada nepadengiamas (WCAG 2.4.11).
- **Apatinė navigacija (56 px + `safe-area-inset-bottom`):** Namai · Paieška · Norai · Krepšelis · Paskyra. Nerodoma PDP (ten – sticky „Į krepšelį“), checkout'e ir admin panelėje.
- **Paieška:** per visą ekraną; pradžioje – paskutinės paieškos, populiarios kategorijos; rašant – produktų, kategorijų ir prekės ženklų pasiūlymai; „Žiūrėti visus rezultatus“.
- **Filtrai:** apatinis lapas (bottom sheet), 90 % ekrano aukščio, su „Rodyti N produktų“ mygtuku; aktyvūs filtrai – lustai virš tinklelio.
- **Krepšelio patvirtinimas:** po „Į krepšelį“ – trumpas toast + krepšelio ikona trumpam pažymima; jokio modalaus lango, kuris nutraukia naršymą.

### 3.2 Desktop (≥ 1024 px)

- Logotipas, horizontali navigacija (Moterims, Vyrams, Aksesuarai, Išpardavimas), paieška, paskyra, norai, krepšelis.
- Mega meniu – kategorijos ir 2–3 akcentinės nuorodos; atidaroma focus'u arba pelės užvedimu, uždaroma ESC.
- PLP filtrai – kairysis stulpelis (240 px), lipnus.
- PDP – galerija kairėje (60 %), informacija dešinėje (40 %), lipni.
- Krepšelis – mini-krepšelio drawer, pilnas puslapis – atskirai.

## 4. Puslapių blueprintai

### 4.1 Namai

1. Pranešimų juosta („Nemokamas pristatymas nuo 50 €“) – uždaroma, įsimenama sesijoje.
2. Hero kampanija: 4:5 nuotrauka telefone, 16:9 desktop; viena antraštė, vienas CTA.
3. Kategorijų plytelės (3–4).
4. „Naujausi“ – 2 stulpelių tinklelis telefone, 4 desktop.
5. Išpardavimo juosta + produktai su nuolaida.
6. Pasitikėjimo juosta: 14 d. grąžinimas · paštomatai · saugus mokėjimas.
7. Sezoninė redakcinė sekcija (nuotrauka + tekstas).

### 4.2 PLP

1. Breadcrumb (tik nuo 2 lygio).
2. `h1` + produktų skaičius; trumpas aprašymas (suklendas, SEO tekstas apačioje).
3. Lipni juosta: „Filtrai (N)“ · „Rūšiuoti“.
4. Aktyvių filtrų lustai su „×“ ir „Išvalyti“.
5. Tinklelis: 2 stulpeliai telefone, 3 planšetėje, 4 desktop; kortelės 3:4.
6. Puslapiavimas (24 / psl.) – numeruotas, crawl'inamas.
7. Tuščias rezultatas: paaiškinimas, pasiūlymai, „Išvalyti filtrus“.

**Produkto kortelė:** nuotrauka (desktop hover – antra nuotrauka), širdis viršuje dešinėje, ženkliukai („Nauja“, „−30 %“), prekės ženklas, pavadinimas (2 eilutės), kaina + sena kaina, turimi dydžiai (iki 5 + „+N“).

### 4.3 PDP

1. Breadcrumb.
2. Galerija: swipe, skaičiuotukas „1/6“, didinimas, vaizdo įrašas (jei yra); pirmoji nuotrauka – LCP, `fetchpriority="high"`, jokio lazy.
3. Prekės ženklas (nuoroda), `h1`, kaina su PVM, nuolaida, „Likutis: N“.
4. Spalva – rutuliukai su pavadinimu; dydis – plytelės, išparduoti perbraukti (ne paslėpti), „Dydžių lentelė“.
5. Kiekis − / +.
6. **Į krepšelį** (pilnas plotis telefone), širdis šalia.
7. Pristatymas: „Pristatymas į paštomatą – ketvirtadienį, 12-11, 2,49 €“.
8. Accordion: aprašymas, sudėtis ir priežiūra, pristatymas ir grąžinimas.
9. „Panašūs produktai“ – 4–8 kortelės.
10. Lipni apatinė juosta pasirodo, kai pagrindinis CTA išnyksta iš ekrano: kaina + pasirinktas dydis + „Į krepšelį“.

### 4.4 Krepšelis

- `h1` „Krepšelis“ + prekių skaičius.
- Eilutė: 80×100 nuotrauka, prekės ženklas, pavadinimas, dydis/spalva, kaina, kiekis − / +, „Pašalinti“.
- Dešinėje / apačioje: tarpinė suma, nuolaidos kodas, pristatymo įvertis, „Pristatymas skaičiuojamas kitame žingsnyje“, iš viso, CTA.
- Pasitikėjimo juosta ir „Tęsti apsipirkimą“.
- Tuščias krepšelis: iliustracija + „Naujausi“ produktai.

### 4.5 Checkout

- Minimalus header: logotipas, „Saugus atsiskaitymas“, pagalbos nuoroda. Jokios navigacijos, kuri išvestų iš srauto.
- 3 žingsniai-accordion: **Kontaktai → Pristatymas → Mokėjimas**. Užpildytas žingsnis suskleidžiamas į 2 eilučių suvestinę su „Keisti“.
- **7–8 privalomi laukai.** „Adreso 2 eilutė“ paslėpta po nuoroda. Telefono laukelyje – paaiškinimas „Reikalingas, kad kurjeris praneštų apie pristatymą“.
- Express mokėjimai (Apple Pay / Google Pay) – viršuje, jei prieinami; po jais – įprastas kelias.
- Pristatymo būdai – kortelės su kaina ir **konkrečia data**; paštomato pasirinkimas – toje pačioje sekcijoje, miesto paieška + sąrašas (be trečiųjų šalių žemėlapio).
- Mokėjimo būdai – radio kortelės su logotipais: Stripe (kortelė, Apple/Google Pay), Paysera (bankų nuorodos), PayPal.
- Suvestinė telefone – sulenkiama į „Iš viso: 49,90 €“ juostą, desktop – lipni dešinėje.
- Klaidos – ties lauku, tekstu, su `aria-describedby`; viršuje – klaidų suvestinė su nuorodomis į laukus.
- CTA: „Apmokėti 49,90 €“ – vienintelis ryškus mygtukas ekrane.

### 4.6 Patvirtinimas

- Žalias ženklas, „Ačiū! Užsakymas #10234 priimtas“.
- Kas toliau: patvirtinimo el. laiškas, pristatymo data, sekimo nuoroda atsiras vėliau.
- Suvestinė ir pristatymo adresas.
- „Sukurti paskyrą“ – slaptažodžio laukas, kad kitą kartą būtų greičiau (neprivaloma).
- „Tęsti apsipirkimą“.

### 4.7 Paskyra

- Skirtukai: Užsakymai · Adresai · Norai · Nustatymai.
- Užsakymų kortelės su statuso ženkliuku, data, suma, „Peržiūrėti“.
- Adresų knyga su numatytuoju adresu.
- Nustatymai: vardas, el. paštas, slaptažodis, paskyros ištrynimas (GDPR).

### 4.8 Admin

- Desktop pirmiausia, bet veikia ir telefone.
- Kairysis meniu: Suvestinė · Produktai · Užsakymai · Klientai · Nuolaidos · Turinys · Nustatymai.
- Lentelės su paieška, filtrais, puslapiavimu; eilutės veiksmai.
- Produkto forma: pagrindinė info → variantai → nuotraukos → SEO.
- Užsakymo detalė: laiko juosta, mokėjimai, siunta, pastabos, refundacija.

## 5. Komponentų inventorius

| Komponentas | Variantai / būsenos | Pastabos |
|---|---|---|
| `Button` | primary, secondary, ghost, danger; sm/md/lg; loading, disabled | Min. 44 px; loading – nekeičia pločio |
| `IconButton` | 44×44; aria-label privalomas | Širdis, uždaryti, +/− |
| `Price` | current, compare-at, discounted; tabular nums | Centai → formatuojama `lt-LT` |
| `Badge` | new, sale, low-stock, sold-out | Ne vien spalva – ir tekstas |
| `ProductCard` | grid, compact, horizontal (krepšelyje) | Nuotrauka 3:4, `sizes` teisingi |
| `ProductGrid` | 2/3/4 stulpeliai | Skeletai įkėlimo metu |
| `FilterSheet` | mobile bottom sheet / desktop sidebar | Fokusas į lauką, ESC, scroll lock |
| `SortSelect` | – | Native select telefone |
| `Pagination` | numbered | `?page=` |
| `Gallery` | swipe, thumbnails, zoom | Klaviatūra: rodyklės, ESC |
| `SizePicker` | available, unavailable, selected | Nepasiekiami – perbraukti, `aria-disabled` |
| `QuantityStepper` | − / + / input | Min 1, max likutis |
| `Accordion` | single/multiple | `aria-expanded`, animacija 180 ms |
| `Breadcrumb` | – | `nav` + `aria-label` |
| `Input`, `Select`, `Checkbox`, `RadioCard` | default, error, disabled | Label viršuje, 16 px fontas |
| `AddressForm` | – | Autocomplete tokenai |
| `LockerPicker` | search, list, selected | Be išorinių skriptų |
| `PaymentMethod` | card, bank link, wallet | Logotipas + pavadinimas |
| `OrderSummary` | full, compact, sticky | |
| `Drawer` | left/right/bottom | Fokusas spąstais, ESC |
| `Toast` | success, error, info | `aria-live="polite"` |
| `Skeleton` | card, text, gallery | Jokio spinner'io puslapio lygiu |
| `EmptyState` | – | Visada su veiksmu |
| `TrustBar` | – | 3–4 punktai |
| `Steps` | – | Checkout progresas |

## 6. Dizaino tokenai

### 6.1 Spalvos

| Tokenas | Reikšmė | Naudojimas |
|---|---|---|
| `--ink` | `#101012` | Tekstas, pagrindinis CTA |
| `--ink-soft` | `#3A3A3E` | Antrinis tekstas |
| `--muted` | `#6E6E73` | Meta, pagalbinis tekstas (kontrastas ≥ 4,5:1 ant paper) |
| `--line` | `#E4E2DC` | Rėmeliai, skirtukai |
| `--paper` | `#F7F6F2` | Puslapio fonas |
| `--surface` | `#FFFFFF` | Kortelės, formos |
| `--accent` | `#D7261E` | Nuolaidos, išpardavimo akcentai |
| `--accent-hover` | `#B71E17` | |
| `--success` | `#1F7A4D` | Sėkmė, pristatyta |
| `--warning` | `#8A5A00` | Liko mažai |
| `--danger` | `#B3261E` | Klaidos |
| `--focus` | `#1A5CFF` | Fokuso žiedas (2 px, offset 2) |
| `--overlay` | `rgba(16,16,18,.48)` | Modalai, sheet |

Tamsi tema MVP nepalaikoma – sąmoningas sprendimas (mažiau testavimo, fashion fotografija geriau atrodo šviesiame fone).

### 6.2 Tipografija

- **Display:** „Archivo“ (variable, 500–700) – antraštės, kainos dideliuose blokuose. `letter-spacing: -0.02em`.
- **UI:** „Inter“ (variable, 400–600) – tekstas, formos, lentelės.
- Abu savo hostinami `woff2`, `latin` + `latin-ext` (ą č ę ė į š ų ū ž), `font-display: swap`; preload – tik UI 400.

| Stilius | Dydis / eilutė (mob.) | Dydis / eilutė (desk.) | Naudojimas |
|---|---|---|---|
| `display-xl` | 40 / 44 | 56 / 60 | Hero |
| `display` | 32 / 36 | 40 / 44 | Kampanijų antraštės |
| `h1` | 28 / 32 | 32 / 36 | Puslapio antraštė |
| `h2` | 22 / 28 | 24 / 28 | Sekcijos |
| `h3` | 18 / 24 | 20 / 24 | Kortelių grupės |
| `body-lg` | 18 / 28 | 18 / 28 | Įžangos |
| `body` | 16 / 24 | 16 / 24 | Pagrindinis |
| `small` | 14 / 20 | 14 / 20 | Meta, pagalba |
| `caption` | 12 / 16 | 12 / 16 | Ženkliukai, teisiniai |
| `price` | 20 / 24 | 20 / 24 | Kainos, tabular nums |

### 6.3 Erdvė, rėmeliai, judesys

- **Tarpai:** 4 px bazė – 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.
- **Konteineris:** max 1280 px; padding 16 / 24 / 32.
- **Rėmeliai:** `sm 4`, `md 8`, `lg 12`, `full 999`. Kortelės – 4, formos – 8, lapai – 12.
- **Šešėliai:** tik overlay elementams (`0 8px 24px rgba(0,0,0,.12)`); kortelės – rėmelis, ne šešėlis.
- **Judesys:** 120 ms (mikro), 180 ms (accordion), 240 ms (drawer); `cubic-bezier(.2,0,0,1)`; `prefers-reduced-motion` – be animacijų.
- **Breakpointai:** 390 (bazė), 640, 768, 1024, 1280, 1536.
- **Z-index:** base 0, sticky 20, header 30, bottom nav 40, sheet 50, toast 60, modal 70.

## 7. Formos ir validacija

- Etiketė virš lauko, niekada – tik placeholder.
- Laukų aukštis 48 px, fontas 16 px (iOS nepriartina).
- `autocomplete` tokenai: `email`, `tel`, `given-name`, `family-name`, `address-line1`, `postal-code`, `address-level2`.
- Validacija – išėjus iš lauko (blur) ir pateikus formą; klaida – po lauku, raudona + ikona + tekstas.
- Klaidų suvestinė formos viršuje su nuorodomis į laukus (a11y).
- Privalomi laukai žymimi „*“ ir paaiškinimu; neprivalomi – aiškiai „(neprivaloma)“.
- Slaptažodžių laukai: „Rodyti slaptažodį“, leidžiama įklijuoti, jokio „CAPTCHA“ MVP.

## 8. Turinio tonas

- Trumpai, konkrečiai, be „Oups!“ ir be anglicizmų, kai yra geras lietuviškas atitikmuo.
- Veiksmo žodžiai mygtukuose: „Į krepšelį“, „Apmokėti 49,90 €“, „Grįžti į krepšelį“, „Rodyti daugiau“.
- Kainos – su „€“ gale, lietuvišku formatavimu (`49,90 €`), PVM – „(su PVM)“.
- Klaidos sako, ką daryti: „Mokėjimas nepavyko. Pinigai nenuskaityti. Bandykite dar kartą arba rinkitės kitą būdą.“
- Tuščios būsenos siūlo veiksmą: „Krepšelis tuščias. Pradėkite nuo naujienų.“

| Situacija | Tekstas |
|---|---|
| Įdėta į krepšelį | „Įdėta į krepšelį · Peržiūrėti“ |
| Liko mažai | „Liko 2 vnt.“ |
| Išparduota | „Šio dydžio nebėra“ |
| Pristatymas | „Pristatymas į paštomatą: ketvirtadienį, 12-11“ |
| Mokėjimo klaida | „Mokėjimas nepavyko. Pinigai nenuskaityti. Bandykite dar kartą.“ |
| Sesija baigėsi | „Jūsų krepšelis išsaugotas. Prisijunkite, kad tęstumėte.“ |

## 9. Paveikslėliai ir medija

- Produktas: 3:4, originalas ≥ 1600 px ilgiausia kraštinė; AVIF (q50) + WebP (q75); variantai 320/480/640/960/1280.
- Kampanija: 4:5 mobilui, 16:9 desktop; tekstas – HTML, ne paveikslėlyje.
- Alt tekstas: „{prekės ženklas} {pavadinimas} {spalva} – {vaizdas}“; dekoratyvūs – `alt=""`.
- Vaizdo įrašas: 6–10 s, be garso, `muted`, `playsinline`, `poster`; ne autoplay su garsu.
- Jokių stock nuotraukų su svetimais veidais be licencijos.

## 10. Prieinamumo dizaino taisyklės

- Kontrastas: tekstas ≥ 4,5:1, didelis tekstas ≥ 3:1, UI komponentai ≥ 3:1.
- Fokusas matomas visada (2 px `--focus`, offset 2), net ant tamsaus CTA.
- Tikslai ≥ 44×44 px (viršija WCAG 2.5.8 24 px minimumą).
- Reikšmė niekada perduodama vien spalva – visada + tekstas/ikona.
- Judesys gerbia `prefers-reduced-motion`; jokio automatinio karuselės sukimosi.
- 200 % zoom ir 320 px plotis – turinys nenukenčia, horizontalaus scroll nėra.
- Lipnios juostos ir toast'ai nepadengia fokusuoto elemento.
- Formos klaidos – tekstu, susietos su lauku; sėkmės pranešimai – `aria-live`.

## 11. Testavimo matrica

| Įrenginys / naršyklė | Prioritetas |
|---|---|
| iPhone SE (375×667), Safari | A |
| iPhone 15 (390×844), Safari | A |
| Android mid-range (360×800), Chrome | A |
| iPad (768×1024), Safari | B |
| MacBook 1440, Chrome/Safari | A |
| Windows 1920, Chrome/Edge/Firefox | B |
| Klaviatūra + NVDA (Windows) | A |
| VoiceOver (iOS) | A |
| 200 % zoom, 320 px | A |

## 12. Ką darome ir ko nedarome

**Darome:** dideles nuotraukas, aiškią hierarchiją, juodą CTA, raudoną tik nuolaidoms, daug balto ploto, greitus perėjimus.

**Nedarome:** karuselių su auto-sukimu, parallax, custom scrollbar'ų, modalų su video, „cookie“ sienų, dark mode MVP, ikonų rinkinių > 20 KB, dekoratyvinių animacijų, kurios stabdo INP.
