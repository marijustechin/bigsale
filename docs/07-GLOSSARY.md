# 07 · Žodynas ir pavadinimų konvencijos

> **Statusas:** gyvas dokumentas
> **Atnaujinta:** 2026-12-09

Šis dokumentas fiksuoja terminus, kad dokumentacija, kodas ir UI kalba reikštų tą patį. UI tekstai – lietuviški, kodo identifikatoriai – angliški.

## 1. Verslo ir UX terminai

| Lietuviškai | Angliškai / kodas | Reikšmė |
|---|---|---|
| Produktas | `product` | Prekė, turinti vieną ar daugiau variantų |
| Variantas | `variant` | Konkretus produktas su dydžiu/spalva ir savo SKU |
| SKU | `sku` | Unikalus sandėlio vienetas |
| Kategorija | `category` | Navigacijos medžio mazgas |
| Kolekcija | `collection` | Kuratoriaus rinkinys (pvz., „Nauja“, „Iki 30 €“) |
| Prekės ženklas | `brand` | Gamintojas arba etiketė |
| Katalogas | `catalog` | Visų aktyvių produktų visuma |
| Produktų sąrašas | PLP (Product Listing Page) | Kategorijos / paieškos rezultatų puslapis |
| Produkto puslapis | PDP (Product Detail Page) | Vieno produkto puslapis |
| Krepšelis | `cart` | Pasirinktų variantų rinkinys |
| Checkout | `checkout` | Užsakymo užbaigimo srautas |
| Užsakymas | `order` | Užbaigtas pirkimas su fiksuotomis kainomis |
| Užsakymo eilutė | `order_item` | Užsakymo dalis su kainos ir produkto snapshot'u |
| Mokėjimas | `payment` | Mokėjimo transakcija pas teikėją |
| Siunta | `shipment` | Fizinio pristatymo įrašas |
| Pristatymo būdas | `shipping_method` | Paštomatas, kurjeris, atsiėmimas |
| Paštomatas | parcel locker | Savitarnos siuntų terminalas |
| Atsargos | `inventory` | Likučių kiekis pagal variantą |
| Rezervacija | `reservation` | Laikinai užblokuotas likutis checkout'o metu |
| Nuolaida | `discount` | Kodo arba automatinė kainos korekcija |
| Norų sąrašas | `wishlist` | Išsaugoti produktai |
| Paskyra | `account` | Kliento prisijungimas ir duomenys |
| Svečio užsakymas | guest checkout | Užsakymas be paskyros |
| Administratorius | `admin` | Parduotuvės valdymo vartotojas |
| Audit log | `audit_log` | Kas, ką ir kada pakeitė |
| PVM | VAT | Pridėtinės vertės mokestis (LT – 21 %) |
| Bruto kaina | gross price | Kaina su PVM, rodoma pirkėjui |
| Neto kaina | net price | Kaina be PVM |
| Konversija | CVR | Užsakymai / sesijos |
| Vidutinė krepšelio vertė | AOV | Pajamos / užsakymų skaičius |
| Krepšelio apleidimas | cart abandonment | Pradėti, bet nebaigti pirkimai |

## 2. Techniniai terminai

| Terminas | Reikšmė projekte |
|---|---|
| RSC | React Server Components – numatytasis Next.js renderinimo būdas |
| Server Action | Serverinė mutacija, iškviečiama iš formos ar kliento komponento |
| Route Handler | HTTP endpointas (`app/api/**/route.ts`), naudojamas webhook'ams |
| ISR | Incremental Static Regeneration – statinių puslapių atnaujinimas |
| RUM | Real User Monitoring – realių vartotojų matavimai |
| CWV | Core Web Vitals (LCP, INP, CLS) |
| LCP | Largest Contentful Paint – didžiausio turinio atvaizdavimas |
| INP | Interaction to Next Paint – sąveikos atsakas |
| CLS | Cumulative Layout Shift – išdėstymo šuoliai |
| EAA | European Accessibility Act – ES prieinamumo aktas |
| WCAG 2.2 AA | Prieinamumo gairių lygis, kurį laikome minimaliu |
| ADR | Architecture Decision Record – sprendimo įrašas |
| DoD | Definition of Done – „padaryta“ apibrėžimas |
| MVP | Minimum Viable Product – mažiausia vertinga versija |

## 3. Pavadinimų konvencijos

**Kodas (TypeScript, DB, failai):**
- Failai ir katalogai – `kebab-case` (`product-card.tsx`, `checkout-flow.ts`).
- Kintamieji, funkcijos – `camelCase`; tipai, komponentai – `PascalCase`; konstantos – `SCREAMING_SNAKE_CASE`.
- DB lentelės ir stulpeliai – `snake_case`, lentelės – daugiskaita (`products`, `order_items`).
- Server Actions – veiksmažodis + objektas (`addToCart`, `placeOrder`, `updateProduct`).
- API maršrutai – daugiskaita, `kebab-case` (`/api/webhooks/stripe`).

**Turinys ir URL:**
- LT viešieji URL – be diakritikos, lietuviški žodžiai (`/moterims/megztiniai`), produktai – `slug` su ID pabaigoje tik jei reikia stabilumo.
- UI tekstai – lietuvių kalba, `lt` locale raktai (`cart.title`, `checkout.payment.method`).
- Valiuta – tik EUR, saugoma centais (`price_cents: 4990`).
- Datos – ISO 8601 UTC saugojimui, `Europe/Vilnius` atvaizdavimui.

**Git:**
- Šakos: `feat/…`, `fix/…`, `chore/…`, `docs/…`.
- Commit'ai: `type(scope): trumpas aprašymas` (Conventional Commits), lietuvių arba anglų k. – nuosekliai.
- PR aprašyme – nuoroda į docs skyrių ir testų rezultatą.
