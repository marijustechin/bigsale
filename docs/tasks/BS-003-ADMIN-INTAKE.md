# BS-003 · Darbuotojo prekės įvedimas (admin intake)

> **Užduotis:** darbuotojas telefone prisijungia, įkelia prekę su nuotraukomis ir pasirenkama papildoma informacija, iškart tęsia darbą; sistema saugiai išsaugo failus ir fone paruošia nuotraukas.
> **Statusas:** **DONE · HUMAN_APPROVED** (Marijus, 2026-12-11); realus telefonas ir kompiuteris išbandyti
> **Peržiūra:** Današas 2026-12-11 rekomendavo priimti; Marijus 2026-12-11 patvirtino. 2026-12-11 papildytas „Mano paskyra“ ir slaptažodžio keitimas
> **Data:** 2026-12-10 (papildyta 2026-12-11)
> **Priklauso nuo:** BS-002 **DONE · HUMAN_APPROVED**

> **2026-12-14 pataisa:** neteisingi prisijungimo duomenys dabar grąžina `401` su `Neteisingas el. paštas arba slaptažodis.` (ne bendrą „Reikia prisijungti“). Pasibaigus sesijai slaptažodžio keitimo forma nukreipia į login su `reason=session-expired` ir parodo „Sesija baigėsi. Prisijunkite iš naujo.“ Slaptažodis nekeičiamas ir seed nepasileidžia be Mariaus sutikimo.
>
> **2026-12-14 papildymas:** po sėkmingo login forma daro pilną `window.location.replace(returnUrl)` navigaciją, kad serveris iš karto surenderintų admin turinį su nauja sesijos cookie. Anksčiau `router.replace()` + `router.refresh()` galėjo grąžinti tuščią admin apvalkalą iki rankinio refresh (D-048).
>
> **2026-12-14 tapatybė:** DEV ir PILOT administratorius suvienodintas į `marijus@alfasis.lt`; abiejose aplinkose tas pats Mariaus pasirinktas slaptažodžio hash. `seed:admin` nenaudotas, esamos paskyros ir duomenys išsaugoti (D-050).
> **Biudžetas:** $0 (jokių AI kvietimų)
> **Audito pastabos:** įtrauktos – portų apribojimas, SESSION_SECRET, same-origin API; Prisma versija ir Docker image optimizavimas nekeičiami.

---

## 1. Tikslas

Vienas paprastas mobilus kelias:

**Prisijungti → „Pridėti prekę“ → nufotografuoti / pasirinkti nuotraukas → (nebūtinai) papildoma informacija → „Įkelti“ arba „Įkelti ir pridėti kitą“ → tęsti darbą.**

Numatytajame kelyje **nėra privalomų** prekės pavadinimo, aprašymo, kategorijos ar pardavimo kainos laukų. Prekės turinį, kategoriją ir kainą vėliau kurs AI (BS-004–BS-005); dabar fiksuojame tik tai, ką darbuotojas realiai turi: nuotraukas ir, jei reikia, papildomą informaciją.

Prisijungęs administratorius turi „Mano paskyra“ (`/admin/account`) su slaptažodžio keitimu – sugeneruotą pirmo admin slaptažodį galima pakeisti patogesniu telefonui (bent 8 simboliai).

## 2. Apimtis

### 2.1. Autentifikacija

- Vienas admin naudotojas (seeded), jokios registracijos, slaptažodžio atkūrimo el. paštu ar 2FA.
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/password`.
- Sesija – DB (`admin_sessions`), ne JWT ir ne `localStorage`.
- Slaptažodis – Argon2id; sesijos tokenas – 32 atsitiktiniai baitai, DB saugomas tik SHA-256 hash.
- Sesijos slinkimas: **8 h neaktyvumo / 12 h absoliutus**; pasibaigus – 401 ir prisijungimo puslapis.
- Login rate limit: **5 nepavykę bandymai / 15 min.** vienam IP+el. paštui; atsakymas 429 su `Retry-After`.
- Admin seed – tik atskiru `pnpm db:seed:admin`; atsisako `NODE_ENV=production`, silpno (< 12 simbolių) ar placeholder slaptažodžio. Jokio numatyto slaptažodžio repo.
- Prisijungęs admin gali pasikeisti slaptažodį `/admin/account`; patikrinamas dabartinis, naujas – bent 8 simboliai, be kompozicijos reikalavimų; kitos aktyvios sesijos panaikinamos (žr. §2.9).

### 2.2. Prekės įvedimas

- Viena forma: nuotraukos + pasirenkami laukai.
- **Privaloma:** 1–8 nuotraukų.
- **Neprivaloma:** barkodas, būklė (`condition`), fizinio patikrinimo pastaba, savikaina centais.
- **Nėra** laukų: pavadinimas, aprašymas, kategorija, pardavimo kaina.
- Nuotraukų tvarka = darbuotojo pasirinkta tvarka; pirmoji – pagrindinė.
- „Įkelti“ – įkelia ir atidaro prekės būsenos kortelę.
- „Įkelti ir pridėti kitą“ – įkelia, išvalo formą, grąžina fokusą į „Fotografuoti“; darbuotojas lieka tame pačiame ekrane.
- Po įkėlimo prekė atsiranda „Naujausios prekės“ sąraše su būsena.

### 2.3. Nuotraukos

- Kamera (`capture="environment"`) ir galerija (multiple).
- Formatai: **JPEG, PNG, WebP**. HEIC/HEIF, GIF, SVG, AVIF šiame etape atmetami aiškiu pranešimu; realus Eimanto telefono testas – priėmimo dalis (žr. §15).
- Kiekis: 1–8; vienas failas ≤ 10 MiB; visas prašymas ≤ 60 MiB.
- Turinys tikrinamas pagal faktinį failo turinį (sharp metadata), ne pagal `Content-Type` ar plėtinį.
- Atmetama: netinkamas formatas, sugadintas failas, per maža raiška (< 320 px trumpesnė pusė), per didelis pikselių skaičius (> 40 MP), animuotas/puslapių failas, dubliuojantis tos pačios prekės failas (pagal SHA-256).
- Peržiūra: tinklelis, nuotraukos pašalinimas, eiliškumo keitimas aukštyn/žemyn (ne tik drag-and-drop), bendras progresas ir klaidų sąrašas.
- Nuotraukos apdorojamos fone: orientacijos normalizavimas, EXIF/GPS šalinimas, proporcingas sumažinimas (pagrindinė ≤ 2048 px, miniatiūra ≤ 480 px), jokio apkarpymo ir jokių spalvų filtrų.
- Galutiniai failai saugomi tik privačiai; prieiga – tik per autentifikuotą API.

### 2.4. Foninis apdorojimas ir būsena

- API priima ir validuoja failus, išsaugo juos laikiname kataloge, sukuria `intake_items` + `intake_photos` įrašus ir įdeda `media.process` job'ą.
- Jei job'o įdėjimas nepavyksta, prekė tampa `needs_attention` ir gali būti pakartota per retry endpointą.
- Worker'is apdoroja nuotraukas ir atnaujina būseną:
  - prekė: `processing` → `ready` arba `needs_attention`;
  - nuotrauka: `pending` → `ready` arba `failed`.
- Viena nepavykusi nuotrauka nestabdo kitų; prekė tampa `needs_attention`, UI leidžia „Bandyti dar kartą“ (`POST /api/admin/items/:id/retry`).
- Job'as idempotentinis: pakartotinis paleidimas neapdoroja jau `ready` nuotraukų ir nesukuria dublikatų.
- UI būseną atnaujina polling'u (2–3 s), kol `processing`; jokių websocket'ų.

### 2.5. Idempotencija

- Klientas kiekvienam įkėlimo bandymui generuoja `Idempotency-Key` (UUID v4) ir naudoja tą patį raktą pakartojant nepavykusį bandymą.
- `intake_items` turi unikalų (`created_by`, `client_request_id`); pakartotinis prašymas su tuo pačiu raktu grąžina **tą patį** item'ą ir neįkelia naujų failų.
- Dvigubas paspaudimas arba tinklo retry negali sukurti dviejų prekių ar dviejų nuotraukų rinkinių.

### 2.6. Same-origin API prieiga

- Naršyklė visada kreipiasi į tą patį origin: `GET/POST/DELETE /api/...` per web.
- Next.js route handler `app/api/[...path]/route.ts` (Node runtime) proxina į `API_URL`; perduoda `cookie`, `content-type`, `accept`, `origin`, `sec-fetch-site`, `x-request-id`, `idempotency-key`; grąžina `set-cookie`, `content-type`, `content-length`, `etag`, `cache-control`, `x-request-id`.
- Proksis: tik `/api/*`, fiksuotas `API_URL`, jokio atviro proxy, jokių hop-by-hop antraščių; kūnas streaminamas (įskaitant multipart).
- API nebegamina CORS atsakymų; API nepasiekiamas iš naršyklės tiesiogiai.
- Serverio komponentai (auth guard, status) gali kreiptis į `API_URL` tiesiogiai, perduodami request cookies.

### 2.7. Portai ir tinklas

- `db`: publikuojamas tik **127.0.0.1:5432** (lokaliam vystymui); LAN neturi priėjimo.
- `api`: compose'e **visiškai nepublikuojamas**; pasiekiamas tik vidiniame tinkle per web proxy.
- `web`: publikuojamas **0.0.0.0:3000**, kad telefonas LAN'e galėtų atidaryti `http://<LAN-IP>:3000/admin`.
- API konteinerio viduje klauso `0.0.0.0:3001`; lokaliame `pnpm dev` – `127.0.0.1:3001`.
- `docker compose ps` turi rodyti tik `web` su host portu; `docker compose port api 3001` neturi grąžinti mapping'o.

### 2.8. Failų saugykla

- `UPLOAD_DIR` (dev: `./uploads`; compose: `/data/uploads`) – **named volume** `bigsale-uploads`, montuojamas į `api` ir `worker`.
- Failai nėra `public/` kataloge ir nėra servuojami statiniu būdu.
- Raktai generuojami UUID principu (`items/<itemId>/<photoId>/main.jpg`, `thumb.jpg`); vartotojo failo vardas nenaudojamas kelyje.
- Rašymas atominis (temp + rename); po sėkmingo apdorojimo laikini originalai ištrinami.
- Konteinerių restartas neturi prarasti nei įrašų, nei failų.

### 2.9. Mano paskyra ir slaptažodžio keitimas

- Maršrutas `/admin/account` (apsaugotas), navigacijoje „Mano paskyra“.
- Forma: dabartinis slaptažodis, naujas slaptažodis, naujo slaptažodžio pakartojimas.
- Dabartinis slaptažodis tikrinamas serveryje; neteisingas – 400 `VALIDATION_ERROR` su `fields.currentPassword`.
- Naujas slaptažodis – **bent 8 simboliai**, jokių privalomų didžiųjų raidžių, skaičių ar specialiųjų simbolių. Maks. 256.
- Pakartojimas tikrinamas UI; serveriui siunčiamas tik `currentPassword` ir `newPassword`.
- Kiekviename lauke atskiras „Rodyti“ / „Slėpti“ valdiklis (`aria-pressed`), 44 px taikinys.
- `autocomplete="current-password"` dabartiniam, `autocomplete="new-password"` naujam ir pakartojimui; `name`/`id` leidžia naršyklės slaptažodžių tvarkyklėms.
- Sėkmė: 200 `{ changed: true, sessionsRevoked: n }`; dabartinė sesija lieka, **kitos aktyvios sesijos ištrinamos**.
- Slaptažodžio atkūrimo el. paštu, 2FA, kelių adminų valdymo nėra.

## 3. Darbuotojo srautas (telefonas)

1. Atidaro `http://<LAN-IP>:3000/admin`; jei nėra sesijos – nukreipiamas į `/admin/login?returnUrl=/admin`.
2. Prisijungia; patenka į `/admin`.
3. Spaudžia didelį „Pridėti prekę“.
4. Ekrane „Nauja prekė“ mato „Fotografuoti“ ir „Pasirinkti iš galerijos“.
5. Nufotografuoja / pasirenka 1–8 nuotraukas; mato peržiūrą, gali pašalinti ir perrikiuoti.
6. Jei reikia, atidaro „Papildoma informacija“: barkodas, būklė, fizinio patikrinimo pastaba, savikaina.
7. Spaudžia „Įkelti“ arba „Įkelti ir pridėti kitą“.
8. Mato progresą; sėkmės atveju – patvirtinimą ir būseną „Apdorojama“.
9. „Įkelti ir pridėti kitą“ – forma išvaloma, fokusas grįžta į „Fotografuoti“, darbas tęsiamas iš karto.
10. „Naujausios prekės“ sąraše mato būseną; paspaudęs prekę – nuotraukas, būseną ir „Bandyti dar kartą“, jei reikia.

## 4. Duomenų modelis

Naujos lentelės (migracija į priekį, be destruktyvių pakeitimų):

| Lentelė | Esmė |
|---|---|
| `admin_users` | `id`, `email` (unique), `password_hash` (Argon2id), `created_at`, `updated_at` |
| `admin_sessions` | `id`, `user_id`, `token_hash` (SHA-256, unique), `created_at`, `last_seen_at`, `expires_at`, `ip_hash`, `user_agent_hash` |
| `intake_items` | `id`, `created_by`, `client_request_id` (unique su user), `status` (`processing`/`ready`/`needs_attention`), `barcode?`, `condition?`, `physical_check?`, `cost_cents?`, `created_at`, `updated_at` |
| `intake_photos` | `id`, `item_id`, `storage_key`, `thumbnail_key?`, `mime_type`, `bytes`, `width?`, `height?`, `checksum_sha256`, `sort_order`, `status` (`pending`/`ready`/`failed`), `error_code?`, `created_at`, `updated_at` |
| `audit_log` | `id`, `actor_id?`, `action`, `entity_type`, `entity_id?`, `request_id`, `metadata` (jsonb), `created_at` |

Taisyklės:

- `intake_items` **neturi** pavadinimo, aprašymo, kategorijos ar pardavimo kainos stulpelių.
- `intake_photos` unikalus (`item_id`, `checksum_sha256`) – tos pačios nuotraukos dublikatas atmetamas.
- `sort_order` unikalus item'e; 0..n-1.
- `cost_cents` – sveikasis skaičius ≥ 0; jokių `float`.
- `condition` – viena iš: `new`, `like_new`, `very_good`, `good`, `acceptable`, `with_defects`, `for_parts` (UI rodo lietuviškas etiketes).
- `audit_log` nerašo slaptažodžių, sesijų tokenų, raw IP/UA; IP/UA – tik HMAC hash.
- `app_meta.schema_version` pakeliamas į `2`.

## 5. API sutartys

Visi keliai po `/api`; autentifikuoti admin keliai reikalauja galiojančios sesijos. Klaidos – esamas `ErrorResponse` (`code`, `message`, `requestId`, `fields?`).

### 5.1. Auth

| Metodas | Kelias | Kūnas / atsakymas |
|---|---|---|
| `POST` | `/api/auth/login` | `{ email, password }` → 200 `{ email }` + `Set-Cookie` |
| `POST` | `/api/auth/logout` | → 204, sesija DB ištrinama, cookie išvalomas |
| `GET` | `/api/auth/me` | → 200 `{ email }` arba 401 |
| `POST` | `/api/auth/password` | `{ currentPassword, newPassword }` → 200 `{ changed: true, sessionsRevoked }`; kitos sesijos ištrinamos |

`POST /api/auth/login` neteisingi duomenys → 401 `UNAUTHORIZED` su `Neteisingas el. paštas arba slaptažodis.`

`POST /api/auth/password` klaidos: neteisingas dabartinis → 400 `fields.currentPassword`; naujas < 8 arba toks pat → 400 `fields.newPassword`; be sesijos → 401; be leidžiamo `Origin` → 403.

### 5.2. Prekės

| Metodas | Kelias | Paskirtis |
|---|---|---|
| `POST` | `/api/admin/items` | multipart: `photos` (1–8, eilės tvarka), `barcode?`, `condition?`, `physicalCheck?`, `costCents?`; header `Idempotency-Key` → 201 item'as |
| `GET` | `/api/admin/items?limit=20` | naujausios prekės su būsena ir nuotraukų skaičiumi |
| `GET` | `/api/admin/items/:id` | prekė, nuotraukos, būsenos |
| `POST` | `/api/admin/items/:id/retry` | pakartotinai apdoroti nepavykusias nuotraukas → 202 |
| `GET` | `/api/admin/items/:id/photos/:photoId/:variant` | `main` arba `thumb`; autentifikuotas binary |

`POST /api/admin/items` sėkmė:

```json
{
  "id": "uuid",
  "status": "processing",
  "photos": [{ "id": "uuid", "sortOrder": 0, "status": "pending" }],
  "createdAt": "2026-12-10T12:00:00.000Z",
  "deduplicated": false
}
```

Pakartotinis `Idempotency-Key` → 200, tas pats `id`, `deduplicated: true`, jokių naujų failų.

Klaidų kodai (mažiausiai): `UNAUTHORIZED`, `CSRF_REJECTED`, `RATE_LIMITED`, `VALIDATION_ERROR`, `UNSUPPORTED_MEDIA_TYPE`, `PAYLOAD_TOO_LARGE`, `DUPLICATE_PHOTO`, `NOT_FOUND`, `IDEMPOTENCY_KEY_REQUIRED`, `PROCESSING_FAILED`.

### 5.3. Failų atsakymai

- Neautentifikuotas admin kelias → 401, be duomenų nutekėjimo.
- Netinkamas `Origin` mutacijai → 403.
- Per didelis kūnas → 413.
- Netinkamas formatas / sugadintas failas → 415 arba 400 su `fields`.
- Rate limit → 429 + `Retry-After`.

## 6. Darbuotojo sąsaja

### 6.1. Maršrutai

| Maršrutas | Paskirtis |
|---|---|
| `/admin/login` | prisijungimas; jau prisijungus – redirect į `/admin` |
| `/admin` | „Pridėti prekę“ + naujausios prekės ir būsenos |
| `/admin/account` | „Mano paskyra“: el. paštas ir slaptažodžio keitimas |
| `/admin/items/new` | capture-first forma |
| `/admin/items/[id]` | prekės būsena, nuotraukos, retry |

### 6.2. Forma

- Vienas ekranas, be kelių žingsnių wizard'io.
- Viršuje dideli „Fotografuoti“ ir „Pasirinkti iš galerijos“ taikiniai (≥ 44 px).
- Nuotraukų tinklelis; kiekviena turi „Pašalinti“, „Aukštyn“, „Žemyn“ ir eilės numerį.
- „Papildoma informacija“ – suskleistas blokas; visi laukai neprivalomi.
- Savikaina įvedama eurais su 2 skaitmenimis po kablelio, serveriui siunčiama centais.
- Mygtukai „Įkelti“ ir „Įkelti ir pridėti kitą“; kol vyksta įkėlimas – disabled.
- Progresas: bendras procentas + `įkelta n/m`; klaidos – tekstu, ne tik spalva.
- Po sėkmės: patvirtinimas su prekės nuoroda; „Įkelti ir pridėti kitą“ išvalo formą ir fokusuoja „Fotografuoti“.
- Tinklo klaida: išlaikomos pasirinktos nuotraukos ir laukai; „Bandyti dar kartą“ naudoja tą patį `Idempotency-Key`.
- Jokių „Pavadinimas“, „Aprašymas“, „Kategorija“, „Pardavimo kaina“ laukų.

### 6.3. Būsena

- Sąraše: būsenos žymė (`Apdorojama`, `Paruošta`, `Reikia dėmesio`), nuotraukų skaičius, laikas.
- Detalėje: nuotraukų peržiūra, būsena, klaidos tekstas, „Bandyti dar kartą“.
- `processing` metu – polling kas 2–3 s; pasibaigus – sustoja.
- `aria-live` pranešimai apie būsenos pasikeitimą.

### 6.4. Prieinamumas ir mobilumas

- 390 px pločio testas: jokio horizontalaus scroll.
- Visi taikiniai ≥ 44 px; matomas fokusas; klaviatūra įmanoma viskas, įskaitant eiliškumą.
- Semantinis HTML, etiketės, klaidos tekstu, `aria-describedby`.
- Axe: 0 `serious` / `critical`.
- Lighthouse (admin): LCP ≤ 2,0 s, CLS ≤ 0,05; TBT kaip INP proxy.
- Privačios nuotraukos – `next/image` su `unoptimized` (optimizer negali perduoti sesijos) ir `sizes`; jokio viešo URL.

### 6.5. Mano paskyra

- `/admin/account` rodo prisijungusio admin el. paštą ir slaptažodžio keitimo formą.
- Trys laukai: „Dabartinis slaptažodis“, „Naujas slaptažodis“, „Pakartokite naują slaptažodį“.
- Kiekvienas laukas turi „Rodyti“ / „Slėpti“ (aria-pressed), 44 px; `autocomplete` – `current-password` / `new-password`.
- Kliento validacija: tuščias dabartinis, naujas < 8, nesutampantis pakartojimas, naujas = dabartinis – aiškios klaidos tekstu.
- Sėkmė parodoma `role="status"` su `sessionsRevoked` skaičiumi; laukai išvalomi.
- Klaida – `role="alert"`, laukų klaidos – prie atitinkamo lauko; slaptažodžiai niekada nerodomi loguose.

## 7. Saugumas

- **SESSION_SECRET:** privalomas, ≥ 32 simboliai, jokio numatytojo; žinomi placeholder'iai (`dev-placeholder`, `change-me`, `secret`) atmetami visose aplinkose. Compose neturi fallback (`${SESSION_SECRET:?}`); be `.env` vertės stack'as nekyla.
- Sesijos cookie: HttpOnly, SameSite=Lax, Path=/; `Secure` ir `__Host-bigsale_session` produkcijoje (HTTPS); dev/LAN HTTP – `bigsale_session` be `Secure` (rizika fiksuojama §12).
- Sesijos tokenas pasirašomas HMAC-SHA256 su `SESSION_SECRET`; DB – SHA-256 hash; rotacija login metu.
- CSRF: visos mutacijos reikalauja `Origin` iš `ALLOWED_ORIGINS`; jei yra `Sec-Fetch-Site` – ne `cross-site`. SameSite=Lax – papildomas sluoksnis.
- Login rate limit – žr. §2.1; atmintyje, vienam API procesui (BS-003 riba; vėliau DB/Redis).
- Slaptažodžio keitimas: dabartinis tikrinamas `verifyPassword`; naujas – Argon2id, bent 8 simboliai; pakeitimas ir kitų sesijų trynimas – vienoje DB transakcijoje; audit log.
- Upload: MIME + magic + sharp metadata + dydis + pikselių limitas; failo vardas nenaudojamas kelyje; `..`/absoliučiai keliai neįmanomi.
- EXIF/GPS pašalinami; originalūs failai nėra vieši; failų atsakymai `Cache-Control: private`.
- Jokių PII loguose; `requestId` visur; audit log be slaptažodžių/tokenų.
- `returnUrl` – tik `/admin` prefiksas; jokio atviro redirect.
- CSP su nonce – jei neįgyvendinama šioje užduotyje, fiksuojama kaip atskiras trūkumas prieš produkciją; login/ADMIN neturi trečiųjų šalių skriptų.

## 8. Konfigūracija ir Docker

### 8.1. Env

| Kintamasis | Privalomas | Pastaba |
|---|---|---|
| `DATABASE_URL` | taip | PostgreSQL |
| `TEST_DATABASE_URL` | tik testams | atskira testinė DB; `pnpm check` ir E2E naudoja |
| `SESSION_SECRET` | taip | ≥ 32; jokio default |
| `ALLOWED_ORIGINS` | taip | kableliais atskirti leidžiami origin (`http://localhost:3000`, LAN URL) |
| `API_URL` | web | API vidinis adresas |
| `UPLOAD_DIR` | ne | dev `./uploads`; compose `/data/uploads` |
| `API_HOST` | ne | dev `127.0.0.1`; compose `0.0.0.0` |
| `PORT` | ne | API 3001 |
| `AI_ENABLED` | ne | `false` |
| `LLM_MODEL` | ne | `gpt-6.2-sol`, nepakeista |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | tik seed | ne runtime; jokio default |

### 8.2. Compose

- `db`: `127.0.0.1:5432:5432`; volume.
- `api`: jokių `ports`; tik vidinis `3001`; `HOST=0.0.0.0`.
- `web`: `0.0.0.0:3000:3000`; `API_URL=http://api:3001`; `SESSION_SECRET` required.
- `worker`: mount tas pats `uploads` volume; be portų.
- `migrate`: kaip BS-002.
- `SESSION_SECRET` ir `DATABASE_URL` – per `.env`; jokių demo fallback.
- Prisma versija ir Docker image optimizavimas **nekeičiami** (audito pastaba).

## 9. Priėmimo kriterijai

### Auth

- [x] Seed'as sukuria vieną admin; DB hash prasideda `$argon2id$`; silpnas/placeholder slaptažodis atmetamas; produkcijoje seed draudžiamas.
- [x] Login su teisingais duomenimis nustato HttpOnly sesijos cookie ir leidžia `/admin`; neteisingi duomenys – 401 be užuominų.
- [x] 5 nepavykę login bandymai per 15 min. → 429 su `Retry-After`.
- [x] Neprisijungęs `/admin` → redirect į `/admin/login?returnUrl=...`; admin API → 401.
- [x] Logout ištrina sesiją DB ir cookie; pakartotinis prašymas – 401.
- [x] Pasibaigusi sesija (8 h idle / 12 h absolute) → 401 ir login.
- [x] `SESSION_SECRET` nėra / trumpas / placeholder → API nešauna startuoti su aiškia klaida; compose be vertės nekyla.
- [x] `returnUrl` su išoriniu URL atmetamas.
- [x] Prisijungęs admin `/admin/account` mato el. paštą ir slaptažodžio keitimo formą.
- [x] Dabartinis slaptažodis tikrinamas; neteisingas → 400 su `fields.currentPassword`, slaptažodis nekeičiamas.
- [x] Naujas slaptažodis – bent 8 simboliai, be kompozicijos reikalavimų; trumpesnis atmetamas.
- [x] Naujo slaptažodžio pakartojimas tikrinamas UI; nesutapimas rodomas tekstu.
- [x] Slaptažodžio rodymo / slėpimo valdikliai veikia; `autocomplete` – `current-password` / `new-password`.
- [x] Pakeitus slaptažodį dabartinė sesija lieka, kitos aktyvios sesijos atjungiamos; senas slaptažodis nebeveikia, naujas – veikia.
- [x] Slaptažodžio atkūrimo el. paštu ir 2FA nėra.

### Prekės įvedimas

- [x] Prisijungęs darbuotojas `/admin` mato „Pridėti prekę“ ir naujausių prekių sąrašą.
- [x] Formoje yra „Fotografuoti“, „Pasirinkti iš galerijos“, nuotraukų peržiūra, „Pašalinti“, „Aukštyn/Žemyn“.
- [x] Formoje **nėra** pavadinimo, aprašymo, kategorijos ar pardavimo kainos laukų; API schema jų taip pat neturi.
- [x] Su 1–8 nuotraukomis ir tuščiais papildomais laukais įkėlimas pavyksta.
- [x] Barkodas, būklė, fizinio patikrinimo pastaba ir savikaina išsaugomi; tušti – `null`; savikaina – sveikieji centai.
- [x] Nuotraukų tvarka išsaugoma DB (`sort_order`) ir API atsakyme; pirmoji – pagrindinė.
- [x] „Įkelti ir pridėti kitą“ išvalo formą, grąžina fokusą į „Fotografuoti“ ir palieka darbuotoją tame pačiame ekrane.
- [x] Įkėlimo metu matomas progresas (`n/m` + %), mygtukai disabled; sėkmė rodo nuorodą į prekę.
- [x] Klaida rodoma tekstu; pasirinktos nuotraukos ir laukai išlieka; „Bandyti dar kartą“ veikia.
- [x] Dvigubas paspaudimas / pakartotas prašymas su tuo pačiu `Idempotency-Key` sukuria vieną prekę ir vieną nuotraukų rinkinį.

### Failai ir apdorojimas

- [x] Atmetamas 0 arba 9 failai, > 10 MiB failas, > 60 MiB prašymas, netinkamas formatas, suklastotas `.jpg`, SVG, sugadintas failas, animuotas failas, dubliuota nuotrauka.
- [x] Po atmetimo nelieka nei DB įrašų, nei failų.
- [x] EXIF/GPS pašalinti; orientacija vizualiai teisinga; nėra apkarpymo; kraštinių santykis išsaugotas; pagrindinė ≤ 2048 px, miniatiūra ≤ 480 px.
- [x] Failai saugomi `UPLOAD_DIR`, raktai UUID pagrindu, ne `public/`; `..`/absoliutus kelias negali pasiekti failo.
- [x] Worker'is apdoroja `media.process`; prekė `processing` → `ready`; klaida → `needs_attention`; retry veikia; job'as idempotentinis.
- [x] Nuotraukos atsisiuntimas be sesijos → 401; su sesija – teisingas `Content-Type`, `ETag`, `Cache-Control: private`.
- [x] `docker compose restart api worker` po įkėlimo: prekė, nuotraukos ir failai išlieka; `GET` toliau grąžina 200.

### Same-origin, portai, tinklas

- [x] Naršyklė visus API prašymus siunčia į tą patį origin (`/api/...`); tinkle nėra tiesioginių `localhost:3001` ar LAN API prašymų.
- [x] `docker compose ps` / `docker compose port`: `web` publikuojamas `0.0.0.0:3000`; `api` neturi host porto; `db` – tik `127.0.0.1:5432`.
- [x] Telefonas LAN'e atidaro `http://<LAN-IP>:3000/admin`, prisijungia ir įkelia prekę. **Patvirtinta realiu telefonu 2026-12-11**; LAN origin, cookies ir mobilus 390 px kelias taip pat patikrinti Playwright Chromium.
- [x] API/DB portai iš kito LAN įrenginio nepasiekiami.
- [x] Cross-origin POST be leidžiamo `Origin` → 403; same-origin → praeina.
- [x] Proxy atmeta ne `/api` kelius ir neperduoda hop-by-hop antraščių; `Set-Cookie` praeina.

### UI / kokybė

- [x] 390 px mobilus: jokio horizontalaus scroll; visi taikiniai ≥ 44 px; klaviatūra veikia; fokusas matomas.
- [x] Axe: 0 `serious` / `critical`; Lighthouse LCP ≤ 2,0 s, CLS ≤ 0,05.
- [x] Būsena matoma sąraše ir detalėje; `processing` atsinaujina be rankinio reload; `needs_attention` turi aiškų veiksmą.
- [x] Jokių AI kvietimų, raktų, publikavimo į storefront, BS-001 workbench ar mokamų API.
- [x] `pnpm check` žalias; E2E ir Docker restart įrodymai pateikti.

## 10. Testai

| Lygis | Ką tikrina |
|---|---|
| Unit | Env (`SESSION_SECRET`), slaptažodžio hash/verify, sesijos tokenas/expiry, rate limit, slaptažodžio keitimo schema (min 8), `condition`/`cost_cents`, upload schemos, idempotencija |
| API integration | Fastify inject + testinė DB: auth, 401/403/429, slaptažodžio keitimas ir kitų sesijų trynimas, multipart validacija, eiliškumas, idempotencija, failų atsakymai, retry |
| Worker unit | Sharp: EXIF/GPS šalinimas, orientacija, proporcijos, idempotentinis apdorojimas, klaidos būsena |
| E2E (Playwright) | Login → capture → peržiūra/pašalinimas/eiliškumas → papildomi laukai → įkelti → būsena → „pridėti kitą“; Mano paskyra / slaptažodžio keitimas / kitos sesijos; klaidos; 390 px; axe |
| Docker smoke | Restartas, volume persistavimas, portų mapping'ai, same-origin tinklas |
| Saugumas | Path traversal, MIME spoof, CSRF, session expiry, dabartinio slaptažodžio patikra, kitų sesijų panaikinimas, slaptažodžių/tokenų nelogavimas |

## 11. Kanoninė patikra

**Viena kanoninė komanda: `pnpm check`.**

Ji apima:

1. `pnpm db:test:prepare` – testinės DB paruošimas (jei dar nėra) ir migracijos;
2. `pnpm typecheck`;
3. `pnpm lint`;
4. `pnpm test` – unit + API integration su testine DB (be Docker restart/E2E);
5. `pnpm build`.

Prielaidos: įjungtas Docker, `docker compose up -d db`, užpildytas `.env` (`DATABASE_URL`, `SESSION_SECRET`, `TEST_DATABASE_URL`). `pnpm check` turi praeiti be rankinių žingsnių.

**Papildomi priėmimo įrodymai (ne `check` dalis):** `pnpm test:e2e`, Docker restart/persistencijos testas, portų patikra iš telefono/LAN, axe/Lighthouse rezultatai. Tai atskiri vartai, kaip BS-002; jie nepakeičia kanoninės komandos.

> Jei norima, kad `pnpm check` apimtų ir E2E, tam reikia papildomo testinio web/API paleidimo ir Playwright naršyklės; tai padidina check trukmę ir priklausomybes. Siūlau palikti atskirai – žr. §15.

## 12. Rizikos

| Rizika | Mažinimas |
|---|---|
| HEIC telefonuose | BS-003 atmeta su aiškiu pranešimu; prieš priėmimą testuojama su Eimanto telefonu; jei HEIC realus – atskiras sprendimas (client-side konversija arba libheif) |
| LAN HTTP (be TLS) | Tik lokaliam pilotui; produkcijoje Caddy + HTTPS + `Secure`/`__Host-` cookie; rizika fiksuojama |
| Dideli multipart per Next proxy | Streaminimas, 60 MiB limitas, E2E su 8×10 MiB; jei nepakanka – Caddy kaip vienintelis ingress |
| Argon2id native priklausomybė | Rinktis `@node-rs/argon2` su musl prebuilt; Docker build testas |
| Laikinų failų kaupimasis | Worker ištrina po sėkmės; retry išlaiko; TTL cleanup – vėlesnė užduotis |
| Rate limit atmintyje | Vienas API procesas BS-003; restartas atkuria limitą; vėliau DB/Redis |
| Vienas admin be 2FA | BS-001/2A ribota prieiga; 2FA prieš produkciją |
| Testinės DB paruošimas | `pnpm db:test:prepare`; CI turi PostgreSQL |
| `SESSION_SECRET` rotacija | Login sesijos tampa negaliojančios; dokumentuota |

## 13. Ko ši užduotis nedaro

- Nekuria AI adapterio, promptų, `web_search`, kaštų apskaitos ar mock AI.
- Nekuria BS-001 workbench, etalono, A/B/C run'ų, vertinimų.
- Nenaudoja OpenAI ar kitų mokamų API; `AI_ENABLED=false`.
- Nepublikuoja prekių į storefront; jokių `listing`, `orders`, mokėjimų, pristatymo.
- Nekeicia Prisma versijos, Docker image optimizavimo.
- Nedaro daugiavartotojiško admin, registracijos, password reset, 2FA.
- Nedaro S3/MinIO, CDN, vaizdų transformacijų CDN.
- Nedaro HEIC konversijos, nebent atskirai patvirtinta po telefono testo.

## 14. Įrodymai atsiskaitymui

- `pnpm check` išvestis (exit 0).
- `pnpm test:e2e` išvestis + mobile screenshot'ai.
- `docker compose ps`, `docker compose port`, tinklo patikra iš telefono/LAN.
- Restarto testas: prieš/po failų hash'ai, `GET` rezultatai.
- EXIF testo fixture'as ir `sharp.metadata()` rezultatas (be EXIF, teisinga orientacija).
- Axe/Lighthouse rezultatai.
- DB įrašų pavyzdžiai (be PII).
- `git diff --stat`, commit SHA.

## 15. Siūlomi sprendimai ir atviri klausimai

**Siūlau patvirtinti:**

1. **Vienas multipart `POST /api/admin/items`** su `Idempotency-Key` (ne atskiri create/photo/finalize endpoint'ai). Mažiau būsenų, atominis įkėlimas, bendras progresas. Alternatyva – po vieną nuotrauką; daugiau retry kontrolės, bet daliniai item'ai.
2. **Next route handler proxy** vietoje Caddy: mažiau infrastruktūros, veikia ir `pnpm dev`, ir compose. Caddy – vėliau produkcijai/TLS.
3. **HEIC atmetamas** su aiškiu pranešimu; prieš užduoties priėmimą patikrinama su Eimanto telefonu. Jei HEIC realiai naudojamas, įtraukiame konversiją dar BS-003 metu.
4. **Vienas seeded admin**, be password reset ir 2FA. 2FA – prieš produkciją.
5. **Portai:** db – tik loopback; api – be host porto; web – `0.0.0.0:3000` LAN'ui.
6. **`pnpm check` be E2E**, su testine DB; E2E ir Docker restart – atskiri priėmimo įrodymai. Jei norite vienos komandos su viskuo, įtrauksiu E2E į `check`, bet jis taps lėtesnis ir priklausomas nuo naršyklės.

**Reikia atsakymo:**

- Ar pritariate 1–6 siūlymams, ypač HEIC ir `pnpm check` apimčiai?
- Ar LAN HTTP (be TLS) priimtinas 2A lokaliam pilotui, ar reikalaujame HTTPS jau BS-003?

**Atsakyta 2026-12-10 (Marijus / Današas):** 1–6 patvirtinti. HEIC laikinai nepalaikomas; jei realaus telefono testas parodys poreikį, konversija daroma BS-003 metu. Kamera – standartinės telefono / naršyklės galimybės. LAN HTTP leidžiamas DEV su demo duomenimis; produkcijai HTTPS. DB/API tiesioginės prieigos iš LAN nereikia; web turi būti pasiekiamas telefonu. `pnpm check` lieka kanoninė; E2E ir Docker restart – papildomi įrodymai. Galutinis priėmimas apima fizinį telefoną.

## 16. Realizacijos seka (po patvirtinimo)

1. DB migracijos + `packages/contracts` auth/intake schemos + `SESSION_SECRET` užčiaupimas.
2. Auth API + web login/session guard + seed.
3. Same-origin proxy + portų apribojimai.
4. Upload API + storage + validacija + idempotencija.
5. `media.process` worker + būsenos + retry.
6. Intake UI + naujausių prekių sąrašas + būsenos.
7. Testai, E2E, Docker restart, a11y/Lighthouse, dokumentacija, įrodymai.

## 17. Realizacijos rezultatas (2026-12-10; DONE 2026-12-11)

**Būsena:** **DONE · HUMAN_APPROVED** (Marijus, 2026-12-11). Današas 2026-12-11 rekomendavo priimti. Praktinis testas atliktas realiu telefonu ir kompiuteriu; slaptažodžio keitimas išbandytas praktiškai. Užduoties apimtis neperžengta: jokių realių AI kvietimų, mokamų API, BS-001 workbench, publikavimo į storefront, užsakymų ar mokėjimų. `AI_ENABLED=false`.

**2026-12-11 papildymas (praktinio priėmimo trūkumas):** į BS-003 įtraukta „Mano paskyra“ ir slaptažodžio keitimas. Sugeneruotas pirmo admin slaptažodis gali būti per sudėtingas rankiniam įvedimui telefone, todėl prisijungęs admin gali jį pasikeisti: tikrinamas dabartinis slaptažodis, naujas – bent 8 simboliai be kompozicijos reikalavimų, pakartojimas, rodymas/slėpimas, `autocomplete`, o pakeitus – kitos aktyvios sesijos panaikinamos. Slaptažodžio atkūrimo el. paštu ir 2FA nėra.

**Ką pakeista:**

- DB migracija `20261210143927_bs003_admin_intake`: `admin_users`, `admin_sessions`, `intake_items`, `intake_photos`, `audit_log`; `app_meta.schema_version=2`.
- `packages/security`: Argon2id, sesijos tokeno HMAC, SHA-256 hash, IP/UA pseudonimizavimas, slaptažodžių / secret politika.
- `packages/contracts`: auth/intake schemos, klaidų kodai, `Idempotency-Key` UUID v4, `parseEuroToCents`, `sanitizeAdminReturnUrl`, slaptažodžio keitimo sutartis (min 8, client guard); atskiras `@bigsale/contracts/client` be Zod (D-036).
- API: auth (DB sesijos, 8 h idle / 12 h absolute, CSRF, login rate limit, **slaptažodžio keitimas su dabartinio patikra ir kitų sesijų trynimu**), intake (multipart, idempotencija, sąrašas, detalė, retry, foto atsakymai), media (turinio validacija, saugi saugykla), queue (pg-boss), audit.
- Worker: `media.process` su sharp – orientacija, EXIF/GPS šalinimas, main ≤2048 px, thumb ≤480 px, būsenos, izoliuotos klaidos, idempotencija.
- Web: `proxy.ts` cookie gate (be `/api`), streaming `/api/[...path]` proxy, login, apsaugotas admin shell, **`/admin/account` su „Mano paskyra“ forma**, capture-first forma su standartiniais file input'ais, „Įkelti ir pridėti kitą“, progresas, būsenos polling, retry, 390 px mobilus UI.
- Docker: `web` – vienintelis `0.0.0.0:3000`; `api` be host porto; `db` tik `127.0.0.1:5432`; `bigsale-uploads` volume `api` + `worker`; `SESSION_SECRET` / `ALLOWED_ORIGINS` privalomi.
- `pnpm check` = `db:test:prepare` + typecheck + lint + test + build; `pnpm test:e2e` su atskiru testiniu DB ir worker'iu.

**Įrodyta:**

| Įrodymas | Rezultatas | Failas |
|---|---|---|
| `pnpm install --frozen-lockfile` | 0 klaidų; lockfile sutampa | [`pnpm-install.txt`](../evidence/BS-003/pnpm-install.txt) |
| `pnpm check` | 0 klaidų; 132 testai (config 16, contracts 23, security 9, API 71, worker 13); build žalias | [`pnpm-check.txt`](../evidence/BS-003/pnpm-check.txt) |
| `pnpm test:e2e` | 16/16; login, capture, eiliškumas, optional laukai, „pridėti kitą“, klaidos, dublikatas, **Mano paskyra / slaptažodžio keitimas / kitos sesijos**, 390 px, axe serious/critical = 0 | [`e2e.txt`](../evidence/BS-003/e2e.txt) |
| Docker `ps` / portai | `web` `0.0.0.0:3100` (override; numatytas 3000), `db` `127.0.0.1:5435`, `api` be host porto, uploads volume | [`docker-compose-ps.txt`](../evidence/BS-003/docker-compose-ps.txt), [`docker-ports.txt`](../evidence/BS-003/docker-ports.txt) |
| Compose be `SESSION_SECRET` / `ALLOWED_ORIGINS` | stack'as nekyla, aiški klaida | [`docker-required-env.txt`](../evidence/BS-003/docker-required-env.txt) |
| Restart `api` + `worker` | prekė `ready`, 2 nuotraukos, `main`/`thumb` hash'ai nepakitę, temp tuščias, thumb 200 | [`docker-restart.txt`](../evidence/BS-003/docker-restart.txt) |
| Mano paskyra / slaptažodžio keitimas | 200 `{changed:true,sessionsRevoked:1}`; dabartinė sesija 200, kita – 401; senas login 401, naujas 200; grąžinimas 200 | [`password-change.txt`](../evidence/BS-003/password-change.txt) |
| EXIF / GPS / orientacija | input 1600×1200 orientation 6 → main 1200×1600, thumb 360×480; EXIF/GPS/TIFF/IPTC/XMP nėra | [`exif.txt`](../evidence/BS-003/exif.txt) |
| > 60 MiB prašymas | 413 `PAYLOAD_TOO_LARGE` per Next proxy (479 ms) ir tiesiogiai API (450 ms); DB įrašų nepadaugėjo | [`oversize.txt`](../evidence/BS-003/oversize.txt) |
| Seed / secret guard | produkcijoje seed draudžiamas; silpnas slaptažodis atmestas; `SESSION_SECRET=short` API nešauna startuoti | [`seed-guards.txt`](../evidence/BS-003/seed-guards.txt), [`config-guards.txt`](../evidence/BS-003/config-guards.txt) |
| LAN | `http://192.168.8.123:3100/admin/login` → 200; API 3001 ir DB 5435 iš LAN nepasiekiami; mobilus 390 px flow (login → upload → ready) be horizontalaus scroll | [`docker-lan.txt`](../evidence/BS-003/docker-lan.txt) |
| Lighthouse (mobili, Docker) | medianos: login LCP 1,56 s, admin 1,67 s, capture 1,67 s, **Mano paskyra 1,57 s**; CLS ≤ 0,001; a11y 100; best-practices 100; SEO 60 (sąmoningas `noindex`) | [`lighthouse.txt`](../evidence/BS-003/lighthouse.txt) |
| DB pavyzdžiai | `intake_items` be pavadinimo/kategorijos/pardavimo kainos; `intake_photos` eiliškumas, matmenys, checksum; audit be PII | [`db-samples.txt`](../evidence/BS-003/db-samples.txt) |
| Ekranai | mobile dashboard / capture / detalė, desktop dashboard / capture, Mano paskyra mobile / desktop | [`admin-mobile-dashboard.png`](../evidence/BS-003/admin-mobile-dashboard.png), [`admin-capture-mobile.png`](../evidence/BS-003/admin-capture-mobile.png), [`admin-item-mobile.png`](../evidence/BS-003/admin-item-mobile.png), [`admin-desktop-dashboard.png`](../evidence/BS-003/admin-desktop-dashboard.png), [`admin-capture-desktop.png`](../evidence/BS-003/admin-capture-desktop.png), [`admin-account-mobile.png`](../evidence/BS-003/admin-account-mobile.png), [`admin-account-desktop.png`](../evidence/BS-003/admin-account-desktop.png) |

**Nukrypimai / žinomos ribos:**

- **HEIC/HEIF nepalaikomas** (pagal patvirtintą išlygą); atmetamas aiškiu pranešimu, unit testas tikrina `ftyp` atpažinimą. Jei fizinis telefonas naudos HEIC ir tai trukdys darbui, konversija įtraukiama dar BS-003 metu.
- **Fizinis telefonas išbandytas 2026-12-11** realiu telefonu ir kompiuteriu; Mariaus patvirtinimas gautas. Likę UX pastabos registruojamos atskirai (žr. BACKLOG B-030 dėl nuotraukų rikiavimo horizontaliame tinklelyje).
- CSP su nonce dar neįgyvendinta (žinomas trūkumas prieš produkciją). Kitos antraštės (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) įjungtos.
- Login rate limit – atmintyje, vienam API procesui. Bendra saugykla (DB/Redis) – kai atsiras antras API procesas.
- **Slaptažodžio atkūrimo el. paštu ir 2FA nėra** (pagal šios iteracijos apimtį); 2FA – prieš produkciją.
- `.env.example` seed reikšmės skirtos tik naujai tuščiai aplinkai; esamo savininko `marijus@alfasis.lt` slaptažodžiui keisti nenaudojamos (D-050). Produkcijai reikia realaus `SESSION_SECRET` ir `APP_ENV=production`.
- Lighthouse matavimuose buvo 1,52–2,20 s LCP išsibarstymas dėl host apkrovos; pateikta 3 bandymų medianos (1,56–1,67 s). Visi bandymai CLS ≤ 0,001.
- Prisma 6.19 ir Docker image strategija nekeista (pagal audito pastabą); `pnpm check` naudoja atskirą testinę DB, E2E – papildomas vartas.

**PILOT diegimas:** [`docs/deploy/PILOT-DEPLOYMENT.md`](../deploy/PILOT-DEPLOYMENT.md) – sdr-node `https://bigsale.alfasis.lt/` reikalavimai Sakrui Admin (HTTPS, izoliuotas compose projektas, `.env`, migracijos, pirmas admin, healthcheck, išlikimas, atnaujinimas/rollback, commit identifikavimas). PILOT aplinka naudojama praktiniam testavimui; serverio konfigūraciją tvarko Sakras Admin.
