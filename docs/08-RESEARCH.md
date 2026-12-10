# 08 · Tyrimų santrauka (2026-12)

> **Statusas:** informacinis priedas – padeda pagrįsti sprendimus, bet nėra taisyklės
> **Tyrimo data:** 2026-12-09
> **Naudota:** vieši šaltiniai, oficiali dokumentacija, npm registras

Šis dokumentas saugo tyrimo išvadas, kuriomis remiasi [00-PROJECT.md](00-PROJECT.md), [01-PRD.md](01-PRD.md) ir [06-DECISIONS.md](06-DECISIONS.md). Pasenus informacijai – atnaujinti arba pažymėti.

## 1. Checkout ir konversija

- Vidutinis dokumentuotas krepšelio apleidimas – **70,22 %** (50 tyrimų vidurkis); vien checkout UX pagerinimas galėtų pakelti konversiją ~35 % ([Baymard](https://baymard.com/lists/cart-abandonment-rate)).
- Apleidimo priežastys (be „tik naršau“): **40 %** per dideli papildomi kaštai, **20 %** per lėtas pristatymas, **19 %** nepasitiki kortele, **18 %** priverstinė registracija, **17 %** per ilgas checkout, **17 %** svetainės klaidos, **12 %** nemato galutinės sumos ([Baymard](https://baymard.com/research-articles/current-state-of-checkout-ux)).
- **59 %** checkout'ų vertinami „mediocre“ ar prasčiau; tik 2 % – „good“.
- Mažiau akivaizdūs, bet veikiantys patternai: paskyros kūrimas **po** patvirtinimo; užpildytų žingsnių sukleidimas į suvestinę; **konkreti pristatymo data**, ne „2 d. d.“; kiekis **− / +** mygtukais; privalomų ir neprivalomų laukų žymėjimas; telefono lauko paaiškinimas.
- Krepšelio vertė: 7–8 laukai laikomi patogiais; vidutinis JAV checkout'as – 23,48 lauko.

**Pasekmės mums:** FR-CO-02…07, FR-CO-14, ADR-011.

## 2. Našumas

- Core Web Vitals slenksčiai nepakitę: **LCP ≤ 2,5 s**, **INP ≤ 200 ms**, **CLS ≤ 0,1** (p75, atskirai mobilus) ([web.dev](https://web.dev/articles/vitals)).
- Mūsų tikslai griežtesni: LCP ≤ 2,0 s, INP ≤ 150 ms, CLS ≤ 0,05 – tai rezervas, ne oficialus standartas.
- LCP dalys: TTFB ~40 %, resurso užkrovimas ~40 %, elemento atvaizdavimas ~10 % ([web.dev](https://web.dev/articles/optimize-lcp)). LCP vaizdas turi būti pirmame HTML, `fetchpriority="high"`, niekada `lazy`.
- Vaizdai: AVIF + WebP su fallback, `srcset`/`sizes` ([web.dev](https://web.dev/articles/choose-the-right-image-format)).
- Šriftai: savo hostinami, `latin` + `latin-ext`, `font-display: swap`, vienas preload.
- Next.js 16 Cache Components / PPR: prerenderintas statinis shell'as + streaminami dinaminiai duomenys ([Next.js docs](https://nextjs.org/docs/app/getting-started/cache-components)).

**Pasekmės mums:** ADR-017, [04-QUALITY.md §2](04-QUALITY.md#2-našumo-biudžetai).

## 3. Mokėjimai ir pristatymas Lietuvoje

- Kortelės vienos nepakanka: LT pirkėjai tikisi **bankų nuorodų** (Swedbank, SEB, Luminor, Citadele, Šiaulių) šalia kortelių ir Apple/Google Pay.
- Realus MVP rinkinys: **Stripe** (kortelės, wallet), **Paysera** (bankų nuorodos), **PayPal**; Klarna – ne prioritetas.
- **Paštomatai – būtinybė**, ne priedas: Omniva, LP Express (Unisend), DPD, Venipak. Paysera Delivery API grąžina paštomatų sąrašus LT/LV/EE ([Paysera](https://developers.paysera.com/guides/delivery/getting-started/integration-library)).
- PSD2/SCA: kortelių mokėjimams gali prireikti 3-D Secure; tai daro įtaką konversijai ([Stripe](https://docs.stripe.com/payments/3d-secure)).
- 14 dienų atsisakymo teisė – rodoma PDP ir checkout'e, ne tik taisyklėse ([ES direktyva 2011/83/ES](https://eur-lex.europa.eu/legal-content/en/ALL/?uri=LEGISSUM:0904_4)).

**Pasekmės mums:** ADR-006, ADR-013, FR-CO-04/05/06.

## 4. Stack'as (versijos, 2026-12-09)

| Komponentas | Versija | Šaltinis |
|---|---|---|
| Next.js | 16.5.1 | [npm](https://registry.npmjs.org/next/latest) |
| React | 19.3.1 | [npm](https://registry.npmjs.org/react/latest) |
| Tailwind CSS | 4.3.5 | [npm](https://registry.npmjs.org/tailwindcss/latest) |
| Node.js | 26.x LTS „Lithium“ | [nodejs/Release](https://github.com/nodejs/Release) |
| PostgreSQL | 18.x (18.6) | [postgresql.org](https://www.postgresql.org/) |

Alternatyvos: Medusa 2.23.x (brandi, bet trečioji šalis – atmesta), Shopify Hydrogen (platformos priklausomybė – atmesta), Saleor (sunkesnis ops). Savas Next.js + Postgres pasirinktas dėl kontrolės ir nepriklausomybės.

## 5. Prieinamumas

- **EAA (Direktyva 2019/882)** el. parduotuvėms taikomas nuo **2025-06-28**; apima identifikavimo, saugumo ir mokėjimo funkcijas ([EUR-Lex](https://eur-lex.europa.eu/eli/dir/2019/882/oj/eng), [Your Europe](https://europa.eu/youreurope/business/selling-in-eu/selling-goods-services/accessibility/index_en.htm)).
- Art. 4(5) gali atleisti mikroomones (< 10 darbuotojų, ≤ 2 mln. €), bet nacionalinis perkėlimas nepatikrintas – **nesiremiame**.
- **WCAG 2.2 AA** nauji kriterijai, aktualūs parduotuvei: 2.4.11 (fokusas nepadengtas), 2.5.7 (tempimas), 2.5.8 (24×24 px tikslas), 3.3.7 (perteklinis įvedimas), 3.3.8 (prieinamas autentifikavimas), 3.2.6 (nuosekli pagalba) ([W3C](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)).
- EN 301 549 versija, susieta su WCAG 2.1, ne 2.2 – todėl statome pagal 2.2 AA.

**Pasekmės mums:** ADR-016, [04-QUALITY.md §3](04-QUALITY.md#3-prieinamumas).

## 6. SEO ir AI era

- Google produktų structured data: `Product` + `Offer` su `shippingDetails` ir `hasMerchantReturnPolicy`; `AggregateRating` – tik su tikrais atsiliepimais ([Google](https://developers.google.com/search/docs/appearance/structured-data/product)).
- **Merchant Center feed** – svarbiausias kanalas į Shopping ir agentinę prekybą.
- `llms.txt`: Google oficialiai nurodo, kad jo nenaudoja ([Google AI features](https://developers.google.com/search/docs/appearance/ai-features)); leidžiame tik kaip neprioritetinį eksperimentą ([llmstxt.org](https://llmstxt.org/)).
- **UCP (Universal Commerce Protocol)** – Google iniciatyva su Shopify, Etsy, Stripe ir kt.; agentinė prekyba standardizuojasi, bet naujai parduotuvei tai 2027 m. klausimas ([Google blog](https://developers.googleblog.com/under-the-hood-universal-commerce-protocol-ucp/)).

**Pasekmės mums:** FR-SEO-07, [04-QUALITY.md §4](04-QUALITY.md#4-seo).

## 7. Privatumas ir sutikimas

- GDPR + ePrivacy: sutikimas turi būti laisvas, konkretus, informuotas, aiškus; slinkimas – ne sutikimas; „Atmesti“ turi būti lygiavertis „Priimti“ ([EDPB gairės 05/2020](https://www.edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-052020-consent-under-regulation-2016679_en)).
- Consent Mode v2 – būtinas naudojant Google rinkodaros įrankius EEE nuo 2025 m. liepos.
- Server-side tracking nesumažina sutikimo reikalavimo – tai tik duomenų minimizavimas.

**Pasekmės mums:** ADR-008, [04-QUALITY.md §5](04-QUALITY.md#5-analitika).

## 8. Ką darėme su šiuo tyrimu

1. Pasirinkome savo branduolį vietoj Medusa/Shopify – sąmoningai, žinodami papildomą darbą.
2. Checkout'ą projektavome pagal Baymard patternus, o ne „kaip atrodo gražiau“.
3. Nustatėme griežtesnius nei oficialūs CWV tikslus.
4. Atsisakėme trečiųjų šalių skriptų ir analitikos SaaS.
5. Statome pagal WCAG 2.2 AA, nepaisant galimos mikroomonės išimties.
6. Merchant Center feed – prioritetinis SEO darbas, `llms.txt` – ne.

## 9. Neapsispresta / nepatikrinta

- Lietuvos EAA perkėlimo tekstas ir mikroomonės išimties taikymas – reikia teisinės peržiūros.
- EN 301 549 versija, šiuo metu nurodyta ES Oficialiajame leidinyje.
- Baymard mobilaus UX benchmark skaičiai – iš antrinių šaltinių.
- Mokėjimų teikėjų įkainiai – tikrinti tiesiogiai prieš sutartį.
- JS biudžeto „120 KB“ – praktinė gairė, ne oficialus standartas.
- Node.js 26 ir pasirinktų bibliotekų suderinamumas – patikrinti M0 metu.
