# 00 · Projekto vizija ir apimtis

> **Statusas:** patvirtinta kryptis, niša – rekomendacija (hipotezė)
> **Savininkas:** projekto vadovas (lead)
> **Atnaujinta:** 2026-12-09

---

## 1. Vienu sakiniu

**BigSale** – mobilus pirmiausia, greitai veikianti kuruojamo madų outlet'o el. parduotuvė Lietuvos pirkėjams, kurioje gera kaina nereiškia chaoso: aiškūs likučiai, sąžiningos nuolaidos ir checkout'as, kurį baigti galima per 60 sekundžių telefone.

## 2. Kodėl šis projektas

Lietuvos madų el. prekyboje dominuoja telefonas, tačiau didelė dalis outlet'ų varomi masyvių platformų šablonų: lėti puslapiai, prastas filtras pagal dydį, krepšelis praranda kontekstą, o checkout'as reikalauja registracijos. Pirkėjas, ieškantis konkretaus dydžio konkrečiu metu, išeina.

Mes statome priešingybę:

- **Greitis kaip funkcija.** Katalogas ir produkto puslapis turi įsikelti per ~2 s 4G telefone, o INP likti žemiau 150 ms.
- **Mobilus pirmiausia, ne „responsive po to“.** Navigacija, filtrai, galerija ir checkout'as projektuojami nykščiui.
- **Skaidrumas.** Kaina su PVM, likutis realiu laiku, pristatymo terminas ir kaina matomi iki checkout'o.
- **Nepriklausomybė.** Savas commerce branduolys, savo duomenys, jokių trečiųjų šalių parduotuvės platformų ar sekimo skriptų.

## 3. Niša: rekomendacija

**Kuruojamas madų outlet'as** – atrinkti drabužiai, avalynė ir aksesuarai vyrams bei moterims, sezonų pabaigos kolekcijos ir nedideli likučiai.

Kodėl būtent ši niša:

1. **Vizuali ir mobilūs jautri.** Didelės nuotraukos, spalvų ir dydžių variantai, norų sąrašas – tai geriausiai parodo mobile-first UX kokybę.
2. **Natūraliai paaiškina prekės ženklą.** „BigSale“ = išpardavimas; outlet formatas reiškia ribotą likutį, todėl nuolaida ir skubėjimas yra autentiški, o ne dirbtiniai.
3. **Paprastas MVP turinys.** Nereikia receptūrų, ingredientų, techninių specifikacijų ar prenumeratų – pakanka produkto, variantų ir nuotraukų.
4. **Aiškus sėkmės matavimas.** Krepšelio vertė, konversija pagal dydį, grąžinimų norma – visa tai išmatuojama nuo pirmos dienos.

**Asortimento kontūras startui:** 300–800 aktyvių SKU, 8–12 kategorijų, 20–40 prekės ženklų, 2 sezonai. Pradžioje – tik sandėlyje esančios prekės (jokio „pre-order“).

> **Keičiamumo taisyklė.** Jei savininkas pasirenka kitą nišą, keičiasi tik turinys, kategorijų medis ir demo duomenys. Architektūra, UX principai, kokybės biudžetai ir šis harness lieka galioti. Sprendimą keisti nišą fiksuojame `docs/06-DECISIONS.md`.

## 4. Auditorija

| Persona | Situacija | Ko tikisi | Kas erzina |
|---|---|---|---|
| **Rūta, 32** | Marketingo specialistė, perka telefone per pietų pertrauką | Greitai rasti dydį, matyti likutį, pristatymas į paštomatą | Registracija, lėtas puslapis, paslėpta pristatymo kaina |
| **Tomas, 41** | IT specialistas, lygina kelis modelius | Tikslios detalės, dydžių lentelė, grąžinimo taisyklės | Neaiškūs variantai, „išsiprašėme“ likutis |
| **Gabija, 24** | Studentė, jautri kainai, mėgsta rinkti norus | Nuolaidos, norų sąrašas, patogus filtras | Priverstinis paskyros kūrimas, painus filtras |

Pirminė rinka – Lietuva, lietuvių kalba. Architektūra paruošta `en` lokalizacijai nuo pirmos dienos, bet MVP turinys – tik `lt`.

## 5. Pozicionavimas

**Kategorija:** kuruojamas madų outlet'as.
**Pažadas:** „Geros prekės už gerą kainą – be chaoso.“
**Skirtumas nuo konkurentų:** greitis, sąžiningas likutis ir checkout'as be paskyros.
**Tonas:** tiesus, savimi pasitikintis, be prabangos pretenzijų; kalba apie daiktus, o ne apie „įkvėpimą“.

## 6. Verslo modelis

- **Modelis:** DTC (tiesioginiai pardavimai), savas sandėlis, siuntimas per paštomatus ir kurjerius.
- **Pajamos:** produktų marža; outlet modelis leidžia dirbti su gilesne nuolaida ir mažesniu likučiu.
- **Kainodara:** bruto kainos su 21 % PVM (LT), EUR; nuolaidos – kodo arba katalogo akcijos principu.
- **Logistika:** paštomatai (Omniva, LP Express, DPD), kurjeris į namus, atsiėmimas vietoje.
- **Mokėjimai:** Stripe (kortelės, Apple Pay / Google Pay), Paysera (bankų mokėjimai), PayPal.
- **Grąžinimai:** 14 dienų teisė grąžinti (ES nuotolinės prekybos taisyklės) – procesas aprašomas atskirai, MVP – rankinis administravimas.

## 7. Principai

1. **Mobile-first.** Bet kuri funkcija pirmiausia suprojektuojama 390 px pločiui, tik po to – didesniems ekranams.
2. **Greitis yra biudžetas.** Kiekvienas trečiosios šalies skriptas, šriftas ar paveikslėlis turi patekti į `docs/04-QUALITY.md` biudžetą.
3. **Savo branduolys.** Katalogas, krepšelis, užsakymai, klientai – mūsų kode ir mūsų duomenų bazėje. Išoriniai teikėjai – tik mokėjimai ir siuntos, per aiškiai apibrėžtą adapterį.
4. **Jokių trečiųjų šalių sekimo.** Jokių pikselių, chat widget'ų, CDN šriftų ar analitikos SaaS pagal nutylėjimą.
5. **Prieinamumas ne po paleidimo.** WCAG 2.2 AA ir EAA reikalavimai – nuo pirmo komponento.
6. **Matuojame, o ne spėliojame.** Kiekviena hipotezė apie UX turi įvykį analitikoje arba A/B testą.

## 8. Sėkmės metrikos

Pradiniai tikslai – pirmiems 6 mėnesiams po paleidimo; peržiūrimi kas mėnesį.

| Metrika | Tikslas | Matavimas |
|---|---|---|
| Konversija (visa / mobili) | ≥ 1,8 % / ≥ 1,5 % | Pirkimai / sesijos |
| Krepšelio apleidimas | < 65 % | `begin_checkout` be `purchase` |
| Vidutinė krepšelio vertė | ≥ 65 € | `purchase` vertė |
| Grįžtamieji klientai | ≥ 20 % per 6 mėn. | Klientai su ≥ 2 užsakymais |
| LCP (p75, mobilus) | ≤ 2,0 s | RUM + Lighthouse CI |
| INP (p75, mobilus) | ≤ 150 ms | RUM |
| CLS (p75, mobilus) | ≤ 0,05 | RUM |
| Uptime | ≥ 99,9 % | Išorinis monitorius |
| Užsakymų su klaida dalis | < 0,5 % | Admin panelė |

## 9. Apimtis

**MVP (privaloma):**
- katalogas, kategorijos, produktų puslapiai, variantai ir likučiai;
- paieška ir filtrai (kategorija, prekės ženklas, dydis, spalva, kaina);
- krepšelis svečiui ir prisijungusiam klientui;
- checkout'as su svečio užsakymu, pristatymo pasirinkimu ir mokėjimu;
- paskyra: registracija, prisijungimas, užsakymų istorija, adresai;
- norų sąrašas;
- admin panelė: produktai, variantai, likučiai, užsakymai, klientai, nuolaidos;
- SEO pagrindai (meta, JSON-LD, sitemap, robots) ir pirmosios šalies analitika;
- el. laiškai: užsakymo patvirtinimas, siuntos pranešimas.

**Ne MVP (sąmoningai atidėta):**
- atsiliepimai ir reitingai;
- daugiakalbis turinys (tik architektūros paruošimas);
- lojalumo programa, dovanų kuponai, prenumeratos;
- mobilioji programėlė;
- marketplace / kelių pardavėjų modelis;
- realaus laiko likučių sinchronizacija su fizine parduotuve;
- automatinis grąžinimų portalas.

## 10. Suinteresuotieji ir sprendimai

| Vaidmuo | Atsakomybė |
|---|---|
| Savininkas | Niša, asortimentas, kainodara, prekės ženklas |
| Lead (agentas) | Architektūra, dokumentacija, įgyvendinimo kokybė |
| Dizaineris (jei bus) | Vizualinė sistema, prototipai |
| Marketingas | Turinys, SEO, kampanijos |

Sprendimai, keičiantys architektūrą ar apimtį, fiksuojami `docs/06-DECISIONS.md` (ADR formatu). Nepatvirtinti klausimai – ten pat, skiltyje „Atviri sprendimai“.

## 11. Prielaidos ir atviri klausimai

**Prielaidos:**
- Parduotuvė – savas sandėlis, ne dropshipping.
- Prekės – fizinės, siunčiamos iš Lietuvos.
- Pirkėjai – B2C, daugiausia Lietuva.
- Komanda – maža (1–3 žmonės + AI agentai).

**Atviri klausimai (sprendžiami iki M2):**
1. Ar reikia sąskaitų faktūrų PDF generavimo MVP, ar pakanka el. laiško su užsakymo duomenimis?
2. Transakcinių el. laiškų siuntimas: savas SMTP VPS ar laikinai išorinis relay?
3. Ar „atsiėmimas vietoje“ turi atskirą adresą ir darbo laiką, ar tai ta pati sandėlio vieta?
4. Ar reikia kelių sandėlių likučių apskaitos, ar pakanka vieno?
5. Prekės ženklo logotipas ir vizualinis identitetas – ar jau yra?
