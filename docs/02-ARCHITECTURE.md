# 02 · Architektūra

> **Statusas:** v1.0 – pagrindas M0 scaffold'ui
> **Atnaujinta:** 2026-12-09
> **Susiję:** [01-PRD.md](01-PRD.md) · [04-QUALITY.md](04-QUALITY.md) · [06-DECISIONS.md](06-DECISIONS.md)

---

## 1. Principai

1. **Vienas deploy'inamas vienetas.** Next.js monolitas (frontend + serverinė logika) + PostgreSQL. Nėra atskiro API serviso, kol jo tikrai nereikia.
2. **Serveris pirmiausia.** Katalogas, kainos, likučiai ir užsakymai generuojami serveryje. Klientas – tik sąveikai.
3. **Savo branduolys.** Jokio Shopify, WooCommerce, BigCommerce, Medusa Cloud ar panašaus. Commerce logika – mūsų kode.
4. **Išoriniai tik ten, kur būtina.** Mokėjimai (Stripe, Paysera, PayPal) ir siuntų teikėjai – per adapterius. Jokių analitikos, chat, CDN šriftų ar pikselių.
5. **PostgreSQL kaip vienintelė būsena.** Sesijos, krepšeliai, eilės (pg-boss), paieška, analitika – viskas vienoje DB. Mažiau judančių dalių.
6. **Self-hosted.** VPS + Docker Compose. Jokių serverless platformų, jokių valdomų paslaugų.

## 2. Stack

| Sluoksnis | Pasirinkimas | Versija (2026-12) | Kodėl |
|---|---|---|---|
| Runtime | Node.js LTS | 26.x „Lithium“ | Aktyvus LTS, native TypeScript, ilgas palaikymas |
| Framework | Next.js (App Router, RSC, Cache Components) | 16.5.x | Server-first, PPR, Server Actions, brandos lygis |
| UI | React | 19.3.x | RSC ir `use()` palaikymas |
| Kalba | TypeScript (strict) | latest (fiksuojama M0) | Tipų sauga visame kode |
| Stilius | Tailwind CSS | 4.3.x | Mažas runtime, dizaino tokenai CSS kintamuosiuose |
| DB | PostgreSQL | 18.x | Brandus, puiki FTS/trgm, JSONB, transakcijos |
| ORM | Drizzle ORM + drizzle-kit | latest | SQL artimas, lengvos migracijos, geras TS tipas |
| Validacija | Zod | 4.x (fiksuojama M0) | Viena schema serveriui ir formoms |
| Auth | Savas (sesijos DB + Argon2id) | – | Pilna kontrolė, jokių SaaS |
| El. paštas | Nodemailer + SMTP | – | Savas relay arba VPS SMTP |
| Eilės | pg-boss | latest (fiksuojama M0) | Darbai Postgres'e, be Redis |
| Vaizdai | sharp | – | AVIF/WebP variantai įkėlimo metu |
| Paieška | PostgreSQL FTS + `pg_trgm` + `unaccent` | – | Jokių Algolia/Meilisearch |
| i18n | next-intl | latest (fiksuojama M0) | `lt` MVP, `en` paruošta |
| Testai | Vitest + Playwright + axe-core | – | Unit, E2E, prieinamumas |
| Kokybė | ESLint (flat) + Prettier + `tsc --noEmit` | – | Nuoseklus kodas |
| Reverse proxy | Caddy 2 | – | Automatinis TLS, paprastas config |
| Konteineriai | Docker + Compose | – | Reproduktyvus deploy'us |

> Versijos fiksuojamos `package.json` ir lockfile'u M0 etape. Jei pasirodo saugos pataisa – atnaujiname pagal [04-QUALITY.md](04-QUALITY.md) priežiūros taisykles.

## 3. Sistemos schema

```
                    ┌──────────────────────────────┐
   Pirkėjas ───────▶│  Caddy (TLS, reverse proxy)  │
                    └──────────────┬───────────────┘
                                   │
                    ┌──────────────▼───────────────┐
                    │  Next.js 16 (web)            │
                    │  ├─ storefront (RSC, ISR)    │
                    │  ├─ checkout (Server Actions)│
                    │  ├─ admin (/admin)           │
                    │  └─ route handlers (webhooks)│
                    └───────┬──────────────┬───────┘
                            │              │
              ┌─────────────▼───┐   ┌──────▼─────────────┐
              │ PostgreSQL 18   │   │  Worker (pg-boss)   │
              │ ├─ commerce     │   │  ├─ reservation TTL │
              │ ├─ sessions     │   │  ├─ emails          │
              │ ├─ jobs         │   │  ├─ pickup sync     │
              │ └─ analytics    │   │  └─ webhook retry   │
              └─────────────────┘   └──────┬─────────────┘
                                           │
                    ┌──────────────────────┼──────────────────────┐
                    │                      │                      │
              ┌─────▼─────┐          ┌─────▼─────┐          ┌─────▼─────┐
              │  Stripe   │          │  Paysera  │          │  PayPal   │
              └───────────┘          └───────────┘          └───────────┘
                    │                      │                      │
              ┌─────▼───────────────────────────────────────────────────▼─┐
              │  Siuntų teikėjai: Omniva, LP Express, DPD, Venipak        │
              │  (paštomatų sąrašai sinchronizuojami į mūsų DB)            │
              └───────────────────────────────────────────────────────────┘
```

**Failų saugykla:** `uploads/` volume (originalai + `sharp` sugeneruoti variantai). Abstrakcija `Storage` leidžia vėliau pereiti prie S3/MinIO be kodo keitimų.

## 4. Repo struktūra

```
bigsale/
├─ src/
│  ├─ app/
│  │  ├─ [locale]/                  # storefront (lt be prefikso, en su /en)
│  │  │  ├─ page.tsx                # namai
│  │  │  ├─ (catalog)/...           # PLP, PDP, kolekcijos, paieška
│  │  │  ├─ krepšelis/
│  │  │  ├─ checkout/
│  │  │  └─ paskyra/
│  │  ├─ admin/                     # admin panelė (lt)
│  │  └─ api/
│  │     ├─ webhooks/{stripe,paysera,paypal}/route.ts
│  │     ├─ health/route.ts
│  │     └─ analytics/route.ts
│  ├─ components/
│  │  ├─ ui/                        # dizaino sistemos primityvai
│  │  ├─ storefront/
│  │  └─ admin/
│  ├─ db/
│  │  ├─ schema/                    # Drizzle schemos pagal domeną
│  │  ├─ migrations/
│  │  └─ queries/                   # skaitymo užklausos
│  ├─ lib/
│  │  ├─ auth/  payments/  shipping/  email/  search/
│  │  ├─ analytics/  cache/  jobs/  storage/  validation/
│  │  └─ utils/
│  ├─ i18n/                         # messages/lt.json, messages/en.json
│  └─ styles/                       # globals.css, tokens.css
├─ content/                         # MDX puslapiai (Apie, Pristatymas...)
├─ public/                          # logo, favicon, OG defaults
├─ docs/                            # šie dokumentai
├─ scripts/                         # seed, import, backup
├─ tests/                           # unit, e2e, a11y
├─ docker-compose.yml
├─ Dockerfile
├─ AGENTS.md
└─ .env.example
```

## 5. Duomenų modelis

### 5.1 Esmė

| Lentelė | Pagrindiniai laukai | Pastabos |
|---|---|---|
| `users` | `id`, `email` (unique), `password_hash`, `name`, `phone`, `role`, `email_verified_at`, `created_at`, `deleted_at` | `role`: customer/support/admin/owner |
| `sessions` | `id`, `user_id`, `token_hash`, `expires_at`, `ip`, `user_agent` | Sesijos ID – atsitiktinis 256 bitų |
| `addresses` | `id`, `user_id`, `label`, `first_name`, `last_name`, `phone`, `line1`, `line2`, `city`, `postal_code`, `country`, `is_default` | |
| `categories` | `id`, `parent_id`, `slug`, `name`, `position`, `is_active`, `meta_title`, `meta_description` | Medis iki 3 lygių |
| `brands` | `id`, `slug`, `name`, `logo_media_id` | |
| `products` | `id`, `slug`, `name`, `description`, `brand_id`, `status`, `vat_rate`, `attributes` (jsonb), `published_at` | `status`: draft/active/archived |
| `product_categories` | `product_id`, `category_id` | M:N |
| `product_options` | `id`, `product_id`, `name`, `position` | Pvz., „Dydis“, „Spalva“ |
| `product_option_values` | `id`, `option_id`, `value`, `hex`, `position` | |
| `variants` | `id`, `product_id`, `sku` (unique), `price_cents`, `compare_at_price_cents`, `weight_grams`, `is_active`, `position` | Kaina – bruto, centais |
| `variant_option_values` | `variant_id`, `option_value_id` | |
| `inventory` | `variant_id` (PK), `quantity`, `reserved`, `updated_at` | `available = quantity - reserved` |
| `stock_movements` | `id`, `variant_id`, `delta`, `reason`, `actor_id`, `created_at` | Auditinis likučių žurnalas |
| `product_media` | `id`, `product_id`, `variant_id`, `path`, `alt`, `width`, `height`, `blurhash`, `position` | |
| `carts` | `id`, `token`, `user_id`, `status`, `expires_at` | `token` – cookie reikšmė |
| `cart_items` | `id`, `cart_id`, `variant_id`, `quantity`, `unit_price_cents` | Kaina – snapshot įdėjimo metu |
| `discounts` | `id`, `code` (unique), `type`, `value`, `min_subtotal_cents`, `starts_at`, `ends_at`, `usage_limit`, `used_count`, `is_active` | Nekaupiamos |
| `orders` | `id`, `number` (unique), `user_id`, `email`, `status`, `payment_status`, `fulfillment_status`, `subtotal_cents`, `discount_cents`, `shipping_cents`, `tax_cents`, `total_cents`, `shipping_address` (jsonb), `billing_address` (jsonb), `notes`, `created_at`, `paid_at` | Kainos – snapshot |
| `order_items` | `id`, `order_id`, `variant_id`, `product_name`, `variant_label`, `sku`, `unit_price_cents`, `quantity`, `line_total_cents`, `tax_rate`, `tax_cents` | |
| `payments` | `id`, `order_id`, `provider`, `provider_payment_id`, `status`, `amount_cents`, `method`, `raw` (jsonb), `created_at` | |
| `shipments` | `id`, `order_id`, `provider`, `tracking_number`, `pickup_point_id`, `status`, `label_url`, `shipped_at`, `delivered_at` | |
| `pickup_points` | `id`, `provider`, `external_id`, `name`, `address`, `city`, `postal_code`, `lat`, `lng`, `is_active`, `synced_at` | Naktinis sinchronizavimas |
| `wishlist_items` | `user_id`, `product_id`, `created_at` | Svečiams – vietinis saugojimas |
| `pages` | `slug`, `title`, `body_mdx`, `status`, `updated_at` | Alternatyva: MDX failai |
| `events` | `id`, `name`, `session_id`, `user_id`, `properties` (jsonb), `created_at` | 90 d. retencija |
| `audit_log` | `id`, `actor_id`, `action`, `entity`, `entity_id`, `diff` (jsonb), `created_at` | |
| `webhook_events` | `id`, `provider`, `event_id`, `type`, `payload`, `status`, `processed_at` | Idempotencija |
| `settings` | `key` (PK), `value` (jsonb) | Pristatymo tarifai, parduotuvės duomenys |

### 5.2 Taisyklės

- **Pinigai – tik sveikieji centai.** Jokio `float`. Valiuta – EUR.
- **Kainos – bruto** (su PVM). PVM skaičiuojamas iš bruto: `tax = round(total * rate / (1 + rate))`.
- **Užsakymas – nemutuoja istorijos.** Produkto pavadinimas, variantas ir kaina nukopijuojami į `order_items`.
- **Likutis – transakcijoje.** `UPDATE inventory SET reserved = reserved + $1 WHERE variant_id = $2 AND quantity - reserved >= $1` – jei 0 eilučių, trūksta likučio.
- **Rezervacija – 15 min.** `reserved` didinamas kuriant užsakymą; sumažinamas apmokėjus (kartu `quantity`) arba pasibaigus TTL.
- **Šalinimas – soft delete** ten, kur istorija svarbi (`users.deleted_at`, `products.status = archived`).
- **Laikas – UTC** (`timestamptz`), atvaizdavimas – `Europe/Vilnius`.

## 6. Pagrindiniai srautai

### 6.1 Checkout

1. Pirkėjas pateikia formą → Server Action `placeOrder`.
2. Validacija (Zod), krepšelio perkainavimas serveryje (kainos niekada neimamos iš kliento).
3. Transakcija: rezervuojamas likutis, sukuriamas `orders` (`pending_payment`) ir `order_items`.
4. `PaymentProvider.createPayment()` → gaunamas redirect URL; įrašomas `payments` (`processing`).
5. Pirkėjas nukreipiamas į teikėjo puslapį; grįžta į `/checkout/rezultatas?order=...`.
6. Serveris **ne tikrina** query parametrų – užklausia teikėjo API ir/arba laukia webhook'o.
7. Webhook (`/api/webhooks/{provider}`): parašo verifikacija → `webhook_events` (idempotencija) → atnaujinamas `payments` ir `orders`.
8. Sėkmė: `paid`, likutis nurašomas, siunčiamas el. laiškas, rodomas patvirtinimas.
9. Nesėkmė / timeout: užsakymas lieka `pending_payment`; TTL darbas atlaisvina likutį; krepšelis išlieka.

### 6.2 Paieška

- `unaccent(lower(name || ' ' || brand || ' ' || sku))` → `tsvector` (GIN indeksas) + `pg_trgm` panašumas klaidoms.
- Papildomi sinonimai (`search_synonyms` lentelė arba `settings`).
- Fasetai skaičiuojami atskira užklausa pagal dabartinius filtrus; kešuojami 60 s.
- Rezultatai – tik `status = active` ir `available > 0` (jei įjungtas filtras).

### 6.3 Kešas ir revalidacija

- PLP/PDP – statiniai su ISR; žymos: `catalog`, `category:{id}`, `product:{id}`, `pickup:{provider}`.
- Admin mutacijos kviečia `revalidateTag()` atitinkamai.
- Krepšelis, checkout, paskyra, paieška – dynamic, be kešo.
- Vienas web instansas MVP: Next.js diskinis ISR kešas. Jei atsiras antras instansas – pereinama prie Redis arba bendro kešo (ADR).

### 6.4 Webhook'ai

- Kiekvienas teikėjas turi atskirą route handler'į.
- Parašas tikrinamas **prieš** bet kokį DB rašymą.
- `webhook_events.event_id` unikalus – pakartotinis pristatymas ignoruojamas.
- Apdorojimas – sinchroninis, bet ilgi veiksmai (el. laiškas) – per pg-boss.
- Klaida → 500, teikėjas kartoja; po N bandymų – alertas admin paneleje.

## 7. Integracijos

### 7.1 Mokėjimai

```ts
interface PaymentProvider {
  id: 'stripe' | 'paysera' | 'paypal'
  createPayment(input: {
    orderId: string
    amountCents: number
    currency: 'EUR'
    returnUrl: string
    cancelUrl: string
    locale: 'lt'
  }): Promise<{ redirectUrl: string; providerPaymentId: string }>
  getPayment(providerPaymentId: string): Promise<PaymentState>
  refund(providerPaymentId: string, amountCents: number): Promise<RefundResult>
  verifyWebhook(request: Request): Promise<WebhookEvent>
}
```

- **Stripe:** hosted Checkout Session (kortelė, Apple Pay, Google Pay). Nenaudojame Stripe.js MVP – mažesnis PCI ir JS plotas.
- **Paysera:** redirect į Paysera mokėjimo puslapį, callback + patvirtinimo užklausa.
- **PayPal:** Orders API, redirect.
- **Idempotencija:** `Idempotency-Key = order.number + ':' + attempt`.
- **Refundacijos:** per adapterį, įrašomos `payments` ir `audit_log`.

### 7.2 Pristatymas

- `shipping_methods` konfigūracija: `locker_omniva`, `locker_lpexpress`, `locker_dpd`, `locker_venipak`, `courier`, `pickup`.
- Tarifai – `settings` (pvz., paštomatas 2,49 €, kurjeris 3,99 €, nemokamai nuo 50 €). Keičiami admin panelėje.
- Paštomatų sąrašas – naktinis `syncPickupPoints` darbas per teikėjų API į `pickup_points`; UI – savas paieškos laukas pagal miestą.
- Etikečių spausdinimas – MVP rankinis teikėjo savitarnoje; sekimo numeris įvedamas admin panelėje. Automatizacija – M4+.

### 7.3 El. paštas

- Nodemailer + SMTP; šablonai – React Email arba paprasti HTML šablonai.
- Laiškai: užsakymo patvirtinimas, mokėjimo klaida, išsiuntimas, slaptažodžio atstatymas, el. pašto patvirtinimas.
- Siuntimas – per pg-boss su retry; nesėkmė matoma admin panelėje.
- **Atviras sprendimas:** savas SMTP VPS ar laikinas relay (žr. [06-DECISIONS.md](06-DECISIONS.md)).

## 8. Saugumas

- **Autentifikacija:** Argon2id (m=64 MB, t=3, p=4), sesijos DB, `__Host-session` cookie (`HttpOnly`, `Secure`, `SameSite=Lax`), rotacija po prisijungimo.
- **2FA:** TOTP admin vartotojams; atsarginiai kodai.
- **CSRF:** Server Actions – same-origin + `Origin`/`Sec-Fetch-Site` patikra; webhook'ai – parašas.
- **Rate limiting:** prisijungimas, registracija, slaptažodžio atstatymas, paieška, checkout – Postgres pagrindu (lango skaitliukai).
- **CSP:** nonce pagrindu, `default-src 'self'`; mokėjimo teikėjai – tik redirect, ne iframe.
- **Antraštės:** HSTS, `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **Failai:** MIME patikra, dydžio limitas (10 MB), `sharp` perkodavimas, EXIF šalinimas.
- **Slaptažodžiai ir raktai:** tik `.env` serveryje; `.env.example` – be reikšmių.
- **SQL:** tik per Drizzle parametrizuotas užklausas; jokio string concatenation.
- **Admin:** IP allowlist (optional), audit log visiems veiksmams, sesijos timeout 8 h.

## 9. Deploy ir operacijos

**Docker Compose servisai:**

| Servisas | Paskirtis | Pastabos |
|---|---|---|
| `caddy` | TLS, reverse proxy | Automatiniai sertifikatai |
| `web` | Next.js standalone | `NODE_ENV=production`, 1 instansas |
| `worker` | pg-boss darbai | Atskiras procesas |
| `migrate` | migracijos | Vienkartinis, prieš `web` startą |
| `db` | PostgreSQL 18 | Volume `pgdata`, `shared_buffers` suderintas |

- **Deploy:** `git pull` → `docker compose build` → `docker compose up -d` → health check → smoke test.
- **Migracijos:** tik į priekį; destruktyvios – dviem etapais (pridėti → pereiti → pašalinti).
- **Backup:** kasnakt `pg_dump` + `uploads/` rsync į atskirą vietą; 14 dienų + 8 savaičių retencija; kartą per mėnesį – atkūrimo testas.
- **Aplinkos:** `production` ir `staging` (atskiras compose projektas ir DB).
- **Sveikata:** `/api/health` tikrina DB ryšį ir migracijų versiją; Caddy health check.
- **Logai:** JSON į stdout, Docker log rotation (10 MB × 5), request ID kiekvienai užklausai.

## 10. Nasumas

- **Renderinimas:** RSC + streaming; PLP/PDP – prerenderintas statinis shell'as (Cache Components / PPR), kaina ir likutis streaminami per `<Suspense>`; checkout dinaminis.
- **JS biudžetas:** ≤ 120 KB gzip pradiniame kelyje; jokių UI bibliotekų, kurios atneša > 20 KB.
- **Vaizdai:** `next/image` + sharp; AVIF su WebP fallback; `sizes` pagal breakpoint'us; LCP vaizdui `priority`, kitiems – lazy; blurhash placeholder.
- **Šriftai:** savo hostinami woff2, `latin` + `latin-ext` (LT diakritika), `font-display: swap`, preload tik pagrindiniam.
- **Trečiųjų šalių skriptai:** 0. Checkout – redirect, ne embed.
- **CSS:** Tailwind 4, jokio runtime CSS-in-JS.
- **Kešas:** ISR + `Cache-Control` ant statinių asset'ų (immutable, 1 m.).

## 11. Stebėjimas

- Struktūrizuoti logai (pino) su `requestId`, `userId` (jei yra), `route`, `durationMs`.
- Klaidų biudžetas: 5xx < 0,1 %; alertas į el. paštą, jei viršijama.
- Uptime Kuma (self-hosted) – kas 1 min. `/api/health` ir pagrindinis puslapis.
- Admin panelėje – „Sistemos būsena“: paskutiniai webhook'ai, nepavykę darbai, lėčiausios užklausos (S).
- RUM: pirmosios šalies `web-vitals` siuntimas į `/api/analytics` (be asmens duomenų).

## 12. Ko sąmoningai nenaudojame

| Sprendimas | Kodėl ne |
|---|---|
| Shopify / WooCommerce / Medusa | Trečiųjų šalių platforma, mažesnė kontrolė, papildomos išlaidos |
| Vercel | Self-hosted principas, kaina, vendor lock-in |
| Algolia / Meilisearch | Papildomas servisas; Postgres FTS pakanka MVP |
| Redis | Kol kas nereikia; pg-boss ir Postgres skaitliukai padengia |
| Google Analytics / Meta Pixel | Privatumas, našumas, jokių trečiųjų šalių sekimo |
| Google Fonts CDN | Trečioji šalis, privatumas, papildomas ryšys |
| Sentry SaaS | Galima savo logai + admin klaidų sąrašas; Sentry self-hosted – vėliau |
| Stripe.js / Embedded Checkout | MVP – hosted redirect; mažesnis JS ir PCI plotas |

## 13. Sprendimų nuorodos

Visi architektūriniai sprendimai fiksuojami [06-DECISIONS.md](06-DECISIONS.md). Šis dokumentas aprašo „kaip“, ADR – „kodėl“.
