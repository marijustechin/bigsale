# 01 · Produkto reikalavimai (PRD)

> **Statusas:** v1.0 – pagrindas M1–M3
> **Atnaujinta:** 2026-12-09
> **Susiję:** [00-PROJECT.md](00-PROJECT.md) · [02-ARCHITECTURE.md](02-ARCHITECTURE.md) · [03-DESIGN-SYSTEM.md](03-DESIGN-SYSTEM.md) · [04-QUALITY.md](04-QUALITY.md)

---

## 1. Tikslas

Apibrėžti, ką MVP turi daryti, kad pirkėjas telefone per 60 sekundžių rastų tinkamą dydį, įdėtų į krepšelį ir saugiai apmokėtų, o parduotuvės savininkas galėtų valdyti asortimentą ir užsakymus be programuotojo pagalbos.

## 2. Pagrindinis srautas

```
Namai → Kategorija / Paieška → Filtras → PDP → Dydis → Krepšelis
   → Pristatymas → Kontaktai → Mokėjimas → Patvirtinimas → El. laiškas
```

Srautas turi veikti:
- **be registracijos** (svečio užsakymas – numatytasis);
- **telefone 390 px** pločio ekrane, vienoje rankoje;
- **sugedus mokėjimui** – grąžinant pirkėją į krepšelį su išsaugotu užsakymu ir aiškiu klaidos paaiškinimu;
- **be privalomų trečiųjų šalių skriptų** (išskyrus mokėjimo teikėjo puslapį).

## 3. Personos

Žr. [00-PROJECT.md §4](00-PROJECT.md#4-auditorija). PRD sprendimai tikrinami pagal Rūtos (skuba, telefonas) ir Tomo (detalių lyginimas) scenarijus.

## 4. Funkciniai reikalavimai

Prioritetai: **M** – būtina MVP, **S** – turėtų būti, **C** – galėtų būti, **W** – sąmoningai ne.

### E1 · Katalogas ir naršymas

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-CAT-01 | Kategorijų medis iki 3 lygių; kiekviena kategorija turi PLP su SEO URL | M |
| FR-CAT-02 | PLP: produktų kortelės su nuotrauka, pavadinimu, prekės ženklu, kaina, nuolaida, dydžių prieinamumu | M |
| FR-CAT-03 | Filtrai: kategorija, prekės ženklas, dydis, spalva, kaina, ar yra likutis, nuolaida | M |
| FR-CAT-04 | Rūšiavimas: aktualumas, naujausi, kaina ↑/↓, didžiausia nuolaida | M |
| FR-CAT-05 | Filtrų būsena URL parametruose; „Išvalyti viską“; aktyvių filtrų lustai | M |
| FR-CAT-06 | Puslapiavimas po 24; naršomas ir crawl'inamas (`?page=N`), be begalinio scroll MVP | M |
| FR-CAT-07 | Tuščias rezultatas: pasiūlymai, artimiausios kategorijos, paieškos laukas | M |
| FR-CAT-08 | Kolekcijos („Nauja“, „Iki 30 €“, „Paskutiniai vienetai“) kaip atskiros PLP | S |
| FR-CAT-09 | Produkto kortelėje – greitas „į krepšelį“ tik jei vienas variantas | C |

**Priėmimo kriterijai (FR-CAT-03/05):** pasirinkus du filtrus, URL atsinaujina, rezultatas filtruojamas serveryje, o „atgal“ grąžina ankstesnę būseną. Filtrų skydelis telefone – bottom sheet, klaviatūra naviguojamas, ESC uždaro.

### E2 · Produkto puslapis (PDP)

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-PDP-01 | Nuotraukų galerija: swipe telefone, thumbnail'ai, zoom; pirmoji nuotrauka – LCP elementas | M |
| FR-PDP-02 | Variantai: dydis ir spalva; nepasiekiami variantai aiškiai pažymėti, ne paslėpti | M |
| FR-PDP-03 | Kaina su PVM, sena kaina ir nuolaidos procentas, jei taikoma | M |
| FR-PDP-04 | Likutis: „Yra sandėlyje“, „Liko N“, „Išparduota“; atnaujinamas serveryje | M |
| FR-PDP-05 | Pristatymo informacija: **konkreti data** (ne „2 d. d.“) ir kaina pagal pasirinktą būdą | M |
| FR-PDP-06 | Dydžių lentelė (bendras modelis + prekės ženklo lentelė, jei skiriasi) | M |
| FR-PDP-07 | Sudėtis, priežiūra, kilmė, grąžinimo sąlygos – accordion | M |
| FR-PDP-08 | Sticky „Į krepšelį“ telefone; pasirinkus dydį mygtukas aktyvus | M |
| FR-PDP-09 | Norų sąrašo mygtukas (širdis) su būsena | M |
| FR-PDP-10 | „Panašūs produktai“ / „Sudėtinga su“ (4–8 kortelės) | S |
| FR-PDP-11 | Atsiliepimai ir reitingai | W |

**Priėmimo kriterijai:** nepasirinkus dydžio, „Į krepšelį“ neleidžia tęsti ir fokusuoja dydžio pasirinkimą; pasirinkus išparduotą variantą, mygtukas virsta „Pranešti, kai bus“ (S) arba aiškiai neaktyvus (M).

### E3 · Krepšelis

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-CART-01 | Krepšelis veikia be prisijungimo (cookie tokenas), išlieka 30 dienų | M |
| FR-CART-02 | Kiekio keitimas **− / + mygtukais** (ne tik laukeliu), šalinimas, tarpinė suma, nuolaidos kodas | M |
| FR-CART-03 | Pristatymo kainos ir terminų peržiūra prieš checkout'ą | M |
| FR-CART-04 | Prisijungus – krepšelio sujungimas su paskyros krepšeliu | M |
| FR-CART-05 | Įspėjimai: likutis pasikeitė, kaina pasikeitė, prekė išparduota | M |
| FR-CART-06 | Mini-krepšelis desktop'e (drawer), telefone – atskiras puslapis | S |
| FR-CART-07 | „Tęsti apsipirkimą“ ir rekomendacijos krepšelyje | C |

### E4 · Checkout ir mokėjimas

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-CO-01 | Svečio checkout'as be paskyros; paskyra sukuriama tik pasirinkus | M |
| FR-CO-02 | Vienas puslapis su trimis blokais: kontaktai → pristatymas → mokėjimas; **7–8 privalomi laukai**, užpildyti blokai suskleidžiami į peržiūros suvestinę | M |
| FR-CO-03 | Adresas: vardas, pavardė, telefonas, el. paštas, gatvė, miestas, pašto kodas, šalis (LT); privalomi ir neprivalomi laukai pažymėti; paaiškinta, kam reikia telefono | M |
| FR-CO-04 | Pristatymas: paštomatas (Omniva / LP Express / DPD / Venipak), kurjeris, atsiėmimas | M |
| FR-CO-05 | Paštomato pasirinkimas: savas sąrašas pagal miestą, be trečiųjų šalių žemėlapio skripto | M |
| FR-CO-06 | Mokėjimas: Stripe (kortelė, Apple Pay, Google Pay), Paysera, PayPal | M |
| FR-CO-07 | Užsakymo suvestinė su PVM, pristatymo kaina, **konkrečia pristatymo data** ir galutine suma; bendra kaina matoma nuo PDP iki checkout'o | M |
| FR-CO-08 | Būtini sutikimai: Taisyklės, Privatumo politika; rinkodaros sutikimas – neprivalomas | M |
| FR-CO-09 | Idempotentiškas užsakymo sukūrimas (dvigubas paspaudimas neduoda dviejų užsakymų) | M |
| FR-CO-10 | Nesėkmės atvejai: mokėjimas atmestas, laikas baigėsi, tinklo klaida – aiškūs žingsniai | M |
| FR-CO-11 | Sėkmės puslapis su užsakymo numeriu ir el. laiško patvirtinimu | M |
| FR-CO-12 | Express checkout (Apple Pay / Google Pay) PDP ir krepšelyje | S |
| FR-CO-13 | Atsiskaitymas dovanų kodu / kreditu | W |
| FR-CO-14 | Paskyros sukūrimas siūlomas **po** užsakymo patvirtinimo, ne prieš checkout'ą | M |

**Priėmimo kriterijai (FR-CO-01/06/09):**
- Svečias gali apmokėti be registracijos per ≤ 4 privalomus laukus pirmame bloke.
- Pasirinkus paštomatą, kaina ir terminas atsinaujina iš karto, be puslapio perkrovimo.
- Paspaudus „Apmokėti“ du kartus, sukuriamas vienas užsakymas ir viena mokėjimo sesija.
- Grįžus iš teikėjo su nesėkme, krepšelis išlieka, o klaida paaiškinama lietuviškai.

### E5 · Paskyra

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-ACC-01 | Registracija el. paštu ir slaptažodžiu; slaptažodžio stiprumo reikalavimai | M |
| FR-ACC-02 | Prisijungimas, atsijungimas, „Pamiršau slaptažodį“ | M |
| FR-ACC-03 | El. pašto patvirtinimas (neblokuoja pirkimo) | S |
| FR-ACC-04 | Užsakymų istorija su statusais ir detalėmis | M |
| FR-ACC-05 | Adresų knyga (numatytasis adresas) | M |
| FR-ACC-06 | Norų sąrašas, matomas paskyroje | M |
| FR-ACC-07 | Paskyros ištrynimas (GDPR) | M |
| FR-ACC-08 | Socialinis prisijungimas | W |

### E6 · Norų sąrašas

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-WISH-01 | Širdies mygtukas PLP ir PDP; būsena matoma iš karto | M |
| FR-WISH-02 | Svečio norai saugomi vietoje; prisijungus – sujungiami | M |
| FR-WISH-03 | Norų puslapis su „į krepšelį“ ir „pašalinti“ | M |
| FR-WISH-04 | „Pranešti, kai kaina sumažės“ | W |

### E7 · Admin panelė

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-ADM-01 | Prisijungimas su role (owner, admin, support) ir 2FA (TOTP) | M |
| FR-ADM-02 | Produktai: kurti, redaguoti, archyvuoti; variantai su SKU, kaina, likučiu | M |
| FR-ADM-03 | Nuotraukų įkėlimas, tvarkymas, alt tekstai; automatinis AVIF/WebP generavimas | M |
| FR-ADM-04 | Kategorijų ir kolekcijų tvarkymas | M |
| FR-ADM-05 | Likučių koregavimas su priežastimi ir audit log | M |
| FR-ADM-06 | Užsakymai: peržiūra, statuso keitimas, pastabos, siuntos duomenys, refundacija | M |
| FR-ADM-07 | Klientų peržiūra (be slaptažodžių ir mokėjimo duomenų) | M |
| FR-ADM-08 | Nuolaidų kodai: procentas / fiksuota suma, limitai, galiojimas | M |
| FR-ADM-09 | Pardavimų suvestinė: užsakymai, pajamos, AOV, konversija | S |
| FR-ADM-10 | Turinio puslapiai (Apie, Pristatymas, Grąžinimas) | S |
| FR-ADM-11 | Masinis produktų importas CSV | C |

### E8 · Turinys ir SEO

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-SEO-01 | Kiekvienas PLP/PDP turi `title`, `description`, canonical, OG duomenis | M |
| FR-SEO-02 | JSON-LD: Organization, WebSite, BreadcrumbList, Product su Offer | M |
| FR-SEO-03 | `sitemap.xml` (produktai, kategorijos, kolekcijos, puslapiai) ir `robots.txt` | M |
| FR-SEO-04 | Semantinė HTML struktūra, vienas `h1`, prasmingi antraštės lygiai | M |
| FR-SEO-05 | 404 ir 500 puslapiai su navigacija | M |
| FR-SEO-06 | Turinio puslapiai MDX formatu (Apie, Pristatymas, Grąžinimas, Privatumas, Slapukai) | M |
| FR-SEO-07 | Google Merchant Center produktų feed, sinchronizuojamas su katalogu (Shopping ir agentinės prekybos pamatas) | S |

### E9 · Analitika

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-AN-01 | Pirmosios šalies įvykiai: `view_item_list`, `select_item`, `view_item`, `add_to_cart`, `remove_from_cart`, `view_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info`, `purchase`, `search` | M |
| FR-AN-02 | Įvykiai nesiunčia asmens duomenų; IP – sutrumpintas, be trečiųjų šalių | M |
| FR-AN-03 | Admin suvestinė: srautas, konversija, populiariausi produktai, paieškos be rezultatų | S |
| FR-AN-04 | UTM ir kampanijų žymėjimas | S |

### E10 · Sistema ir operacijos

| ID | Reikalavimas | Prioritetas |
|---|---|---|
| FR-SYS-01 | El. laiškai: užsakymo patvirtinimas, mokėjimo klaida, išsiuntimas su sekimo numeriu, slaptažodžio atstatymas | M |
| FR-SYS-02 | Webhook'ai: Stripe, Paysera, PayPal su parašo verifikacija ir idempotencija | M |
| FR-SYS-03 | Atsargų rezervacija 15 min.; pasibaigus – atlaisvinama | M |
| FR-SYS-04 | Refundacijos per admin, sinchronizuojamos su teikėju | S |
| FR-SYS-05 | Sveikatos endpointas `/api/health` ir struktūrizuoti logai | M |
| FR-SYS-06 | Dienos atsarginės kopijos ir atkūrimo procedūra | M |

## 5. Nefunkciniai reikalavimai

- **Nasumas:** žr. [04-QUALITY.md](04-QUALITY.md) biudžetus (LCP ≤ 2,0 s, INP ≤ 150 ms, CLS ≤ 0,05, p75 mobilus).
- **Prieinamumas:** WCAG 2.2 AA; EAA taikomi reikalavimai el. parduotuvėms.
- **Saugumas:** OWASP Top 10; jokio slapto rakto kliente; visos mutacijos – serveryje.
- **Privatumas:** GDPR; minimalus duomenų rinkimas; jokių trečiųjų šalių sekimo skriptų.
- **Prieinamumas 24/7:** self-hosted VPS, Docker, automatinis restartas.
- **Lokalizacija:** `lt` MVP, `en` architektūroje; valiuta EUR; laiko zona Europe/Vilnius.

## 6. Būsenų modeliai

**Užsakymas:**
`pending_payment → paid → processing → shipped → delivered`
Šalutinės: `cancelled`, `refunded`, `partially_refunded`, `expired`.

**Mokėjimas:**
`requires_action → processing → succeeded | failed | cancelled`; vėliau `refunded`, `partially_refunded`.

**Siunta:**
`created → label_ready → handed_over → in_transit → delivered | returned`.

**Likutis:**
`available → reserved (15 min.) → sold`; rezervacija atšaukiama grįžus į krepšelį arba pasibaigus laikui.

## 7. Prioritetų suvestinė (MoSCoW)

- **Must:** E1, E2, E3, E4, E5 (be FR-ACC-03), E6, E7 (FR-ADM-01…08), E8 (FR-SEO-01…06), E9 (FR-AN-01/02), E10.
- **Should:** FR-CAT-08, FR-PDP-10, FR-CART-06, FR-CO-12, FR-ACC-03, FR-ADM-09/10, FR-AN-03/04, FR-SYS-04, FR-SEO-07.
- **Could:** FR-CAT-09, FR-CART-07, FR-WISH-04, FR-ADM-11.
- **Won't (MVP):** FR-PDP-11, FR-CO-13, FR-ACC-08.

## 8. Priklausomybės ir rizikos

| Rizika | Poveikis | Mažinimas |
|---|---|---|
| Mokėjimo teikėjų API kaita | Checkout neveikia | Adapteris + sandbox testai + webhook logai |
| Paštomatų sąrašų kaita | Klaidingas pasirinkimas | Naktinis sinchronizavimas + rankinis taisymas |
| Didelės nuotraukos | LCP > 2,5 s | Upload metu generuojami variantai, AVIF, CDN-less optimizacija |
| Vienas serveris | Prastova | Container restart, health check, dienos backup, atkūrimo testas |
| Teisiniai tekstai | Atitiktis | Konsultacija su teisininku prieš paleidimą |
| Asortimento duomenys | Neteisingi likučiai | CSV importas + audit log + rezervacijos |

## 9. Atviri klausimai

Žr. [00-PROJECT.md §11](00-PROJECT.md#11-prielaidos-ir-atviri-klausimai). Papildomai:
- Ar reikia dovanų įpakavimo pasirinkimo?
- Ar „atsiėmimas vietoje“ turi būti rodomas kaip atskiras pristatymo būdas su adresu ir laiku?
- Koks numatytasis pristatymo būdas – paštomatas ar kurjeris? (Pasiūlymas: paštomatas.)
