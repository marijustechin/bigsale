# BigSale PILOT diegimas sdr-node (Sakrui Admin)

> **Statusas:** diegimo reikalavimai / runbook. PILOT aplinka paruošta ir naudojama praktiniam testavimui (2026-12-11); serverio konfigūraciją tvarko Sakras Admin.
> **Data:** 2026-12-11
> **Aplinka:** PILOT testavimui ir demonstravimui Eimantui, ne produkcija.
> **Adresai:** `https://bigsale.alfasis.lt/` · `https://bigsale.alfasis.lt/admin`
> **Apimtis:** izoliuota BigSale aplinka, HTTPS, prieiga vietiniame tinkle, DB ir nuotraukų išlikimas, saugūs prisijungimo duomenys, veikianti admin sąsaja, „Mano paskyra“ su slaptažodžio keitimu, `AI_ENABLED=false`.
> **Ne apimtis:** atsarginių kopijų automatizavimas, offsite saugykla, atkūrimo testai, produkcinis hardening (2FA, CSP nonce), AI, mokėjimai, viešas prekių publikavimas.

Šis dokumentas – **Sakrui Admin skirta užduotis**. Serverio konfigūracijos (DNS, reverse proxy, firewall, TLS) nekeičiame iš repo; jas tvarko Sakras atskiru darbu. Šis runbook numato, ką BigSale pusė turi paruošti ir kaip patikrinti rezultatą. Prisijungęs admin slaptažodį gali pasikeisti `/admin/account` (bent 8 simboliai; kitos sesijos atjungiamos).

---

## 1. Atsakomybės ir ribos

| Vaidmuo | Atsakomybė |
|---|---|
| Marijus | Sprendimas dėl PILOT aplinkos ir galutinis priėmimas |
| Sakras Admin | Serverio paruošimas, DNS/TLS/reverse proxy, `.env` sukūrimas, diegimas, patikros |
| BigSale repo | Docker Compose, migracijos, seed įrankiai, healthcheck'ai, šis runbook |
| Eimantas | Fizinis telefono testas per HTTPS (`/admin`) |

**Privaloma:** PILOT aplinka izoliuota nuo kitų sdr-node projektų. BigSale neturi naudoti jų tinklų, volume'ų ar DB. Esamos sdr-node atsarginių kopijų infrastruktūros neliečiame.

**Draudžiama:** keisti sdr-node globalią konfigūraciją, atidaryti API ar PostgreSQL į internetą, naudoti demonstracinius admin duomenis, naudoti `SESSION_SECRET` placeholderį, įjungti `AI_ENABLED=true`, publikuoti prekes į storefront.

---

## 2. Serverio prielaidos

- Ubuntu 22.04/24.04 LTS, Docker Engine ir Docker Compose v2.
- **Docker Compose ≥ 2.24** (reikalingas `!override` pilot overlay'e):
  ```bash
  docker compose version
  ```
- `git`, `openssl`, `curl`, `tar`.
- Laisvos vietos: bent 10 GB (image'ai, DB, nuotraukos); stebėti `df -h`.
- Laikas sinchronizuotas (NTP).
- DNS: `bigsale.alfasis.lt` A/AAAA į sdr-node.
- TCP 80 (ACME) ir 443 atidaryti; 3000/3001/5432 – **ne** iš išorės.
- Galiojantis TLS sertifikatas (`bigsale.alfasis.lt`), išduotas esamo sdr-node reverse proxy.
- Deploy vartotojas turi teisę naudoti Docker; `.env` – tik jam skaitomas.

---

## 3. Izoliacija ir katalogai

- Atskiras katalogas: `/opt/bigsale`.
- Atskiras Compose projektas: **`bigsale-pilot`** (visi `docker compose` kvietimai su `-p bigsale-pilot`).
- Atskiri volume'ai: `bigsale-pilot_bigsale-pgdata`, `bigsale-pilot_bigsale-uploads`.
- Atskiras tinklas: `bigsale-pilot_default`.

Repo klonavimas (jei dar nėra):

```bash
sudo install -d -o "$USER" -g "$USER" /opt/bigsale
cd /opt/bigsale
git clone https://github.com/marijustechin/bigsale.git .
```

Jei repo privatus – naudoti read-only deploy raktą arba GitHub token'ą, neįrašytą į shell istoriją ar repo. Po checkout:

```bash
git status --porcelain   # turi būti tuščia
git rev-parse HEAD       # diegiamas commit
```

Visose žemiau esančiose komandose naudojamas sutrumpinimas:

```bash
export DC="docker compose -p bigsale-pilot -f docker-compose.yml -f docker-compose.pilot.yml"
```

---

## 4. DNS, HTTPS ir reverse proxy

BigSale `web` klauso **tik `127.0.0.1:3000`**. Išorinis HTTPS – per esamą sdr-node reverse proxy.

Reikalavimai reverse proxy:

1. `https://bigsale.alfasis.lt/` → `http://127.0.0.1:3000`.
2. **Visas** kelias, įskaitant `/api/*`, eina į `web` (ne tiesiogiai į API). Next.js same-origin proxy pats nukreipia į API.
3. Išsaugoti `Host`, perduoti `X-Forwarded-Proto: https`, `X-Forwarded-For`.
4. `client_max_body_size` **≥ 70 MiB** (60 MiB failų limitas + multipart overhead).
5. `proxy_read_timeout` ir `proxy_send_timeout` **≥ 300 s** (lėtas mobilus įkėlimas).
6. Neužkašuoti `/api/*` atsakymų; `proxy_request_buffering off` rekomenduojama.
7. HTTP → HTTPS redirect; HSTS – tik įsitikinus, kad sertifikatas stabilus.
8. Jokių `3000`, `3001`, `5432` publikavimų į LAN/WAN.

Nginx orientacinis fragmentas:

```nginx
server {
    listen 443 ssl http2;
    server_name bigsale.alfasis.lt;

    client_max_body_size 70m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
        proxy_request_buffering off;
    }
}
```

Caddy atveju pakanka `reverse_proxy 127.0.0.1:3000` su galiojančiu `bigsale.alfasis.lt` sertifikatu.

Jei reverse proxy veikia **kitame konteineryje**, jis negali tiesiogiai pasiekti host `127.0.0.1`. Tokiu atveju Sakras turi užtikrinti pasiekiamumą per host tinklą (pvz., `network_mode: host`) arba `host.docker.internal`; tai derinama atskirai ir nekeičia BigSale compose failų.

**Prieiga vietiniame tinkle:** telefonas turi pasiekti `https://bigsale.alfasis.lt/admin`. Jei LAN DNS nerezoliuoja vardo, laikinai naudoti `/etc/hosts` arba LAN DNS įrašą; sertifikatas turi atitikti vardą. Savarankiškai pasirašyto sertifikato nenaudoti.

---

## 5. Aplinkos konfigūracija

Sukurti `/opt/bigsale/.env`, teisės `600`:

```bash
cd /opt/bigsale
install -m 600 /dev/null .env
```

Sugeneruoti reikšmes (ne demo, ne placeholder):

```bash
openssl rand -base64 48    # SESSION_SECRET (≥32 simboliai)
openssl rand -hex 24       # POSTGRES_PASSWORD (URL-safe)
openssl rand -base64 24    # pirmo admin slaptažodis (≥12 simbolių)
```

`.env` turinys (reikšmes įrašyti savo sugeneruotas):

```dotenv
APP_ENV=production
APP_VERSION=<git describe --tags --always>
LOG_LEVEL=info

# Privaloma: bent 32 simboliai, jokio placeholderio
SESSION_SECRET=<sugeneruota>

# Tikslus browserio origin, be trailing slash
ALLOWED_ORIGINS=https://bigsale.alfasis.lt

# PILOT DB slaptažodis; naudojamas tik per docker-compose.pilot.yml
POSTGRES_PASSWORD=<sugeneruota hex>

# PILOT: jokių mokamų AI kvietimų
AI_ENABLED=false
LLM_MODEL=gpt-6.2-sol
```

Pastabos:

- `NODE_ENV` nerašyti – Compose nustato `production`.
- `DATABASE_URL` nerašyti – pilot overlay'is suformuoja vidinį `postgresql://bigsale:<POSTGRES_PASSWORD>@db:5432/bigsale`.
- `POSTGRES_PASSWORD` keisti tik pirmo diegimo metu. Jei DB volume jau inicializuotas, slaptažodis keičiamas `ALTER USER` arba atkuriant iš snapshot'o.
- `SESSION_SECRET` keitimas invaliduoja visas sesijas (reikia prisijungti iš naujo).
- `.env` niekada necommit'inamas; nekopijuoti į repo ar čatą.
- `AI_ENABLED=false` – privaloma PILOT sąlyga. Jokių OpenAI raktų `.env` faile.

Patikrinti Compose konfigūraciją prieš paleidimą:

```bash
$DC config --quiet
```

---

## 6. Pirmas diegimas ir migracijos

```bash
cd /opt/bigsale
$DC up -d --build
```

Kas įvyksta:

1. `db` paleidžiamas su `POSTGRES_PASSWORD` ir nauju volume'u.
2. `migrate` paleidžia `prisma migrate deploy` (į priekį, be `migrate dev`).
3. `api` ir `worker` startuoja tik po sėkmingo `migrate`.
4. `web` startuoja po `api` healthcheck'o.

Patikros:

```bash
$DC ps -a
# db, api, web – healthy; migrate – Exited (0); worker – Up

$DC logs migrate | tail -20
# turi būti "All migrations have been successfully applied."

$DC exec -T db psql -U bigsale -d bigsale -tAc \
  "select value from app_meta where key='schema_version';"
# 2

$DC exec -T db psql -U bigsale -d bigsale -c "\dt"
# admin_users, admin_sessions, intake_items, intake_photos, audit_log, app_meta
```

**Draudžiama PILOT aplinkoje:** `prisma migrate dev`, `prisma db push`, `docker compose down -v`.

---

## 7. Pirmas administratorius

Naudoti **realų** admin el. paštą ir sugeneruotą slaptažodį. Jokių `admin@bigsale.local`, `bigsale-demo-admin-2026` ar kitų demo reikšmių.

```bash
cd /opt/bigsale
read -rsp 'Admin password: ' ADMIN_PASSWORD; echo

$DC run --rm \
  -e NODE_ENV=development \
  -e APP_ENV=development \
  -e SEED_ADMIN_EMAIL='admin@bigsale.alfasis.lt' \
  -e SEED_ADMIN_PASSWORD="$ADMIN_PASSWORD" \
  migrate pnpm --filter @bigsale/db seed:admin

unset ADMIN_PASSWORD
```

Paaiškinimai:

- `NODE_ENV=development` / `APP_ENV=development` reikalingi **tik seed komandai** – seed sąmoningai atsisako produkcijoje. Tai nekeičia runtime: API/web/worker ir toliau veikia su `production`.
- Slaptažodis ≥12 simbolių, ne silpnas, ne placeholderis. Saugoti slaptažodžių tvarkyklėje.
- Seed'as yra upsert: pakartotinis paleidimas atnaujina slaptažodį ir **invaliduoja visas esamas sesijas**. Nenaudoti kasdien.
- `SEED_ADMIN_*` nepalikti `.env` faile po seed'o.
- Pirmas slaptažodis gali būti ilgas ir sudėtingas – jį galima pasikeisti prisijungus: `https://bigsale.alfasis.lt/admin/account` → „Mano paskyra“. Naujas slaptažodis – bent 8 simboliai, be kompozicijos reikalavimų; pakeitus kitos aktyvios sesijos atjungiamos, dabartinė lieka. Slaptažodį saugoti slaptažodžių tvarkyklėje.

Patikra:

```bash
curl -fsS -o /dev/null -w '%{http_code}\n' https://bigsale.alfasis.lt/admin/login
# 200

curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://bigsale.alfasis.lt/admin
# 307 .../admin/login?returnUrl=%2Fadmin
```

Tada naršyklėje prisijungti per `https://bigsale.alfasis.lt/admin` ir įkelti vieną testinę prekę.

---

## 8. Healthcheck ir sistemos patikra

### 8.1 Automatiniai healthcheck'ai

```bash
$DC ps
# db, api, web: healthy; worker: Up; migrate: Exited (0)

$DC logs api | tail -20
$DC logs worker | tail -20   # "Worker ready", "pg-boss connected"
$DC logs web | tail -20
```

### 8.2 HTTP

```bash
curl -fsS https://bigsale.alfasis.lt/api/health
# {"status":"ok","db":"ok","version":"...","timestamp":"..."}

curl -fsS https://bigsale.alfasis.lt/api/health/live
# {"status":"ok","version":"...","timestamp":"..."}

curl -fsS -o /dev/null -w '%{http_code}\n' https://bigsale.alfasis.lt/admin/login
# 200

curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://bigsale.alfasis.lt/admin
# 307 .../admin/login?returnUrl=%2Fadmin
```

### 8.3 Saugumo ir konfigūracijos patikra

```bash
# AI išjungtas
$DC exec -T api printenv AI_ENABLED       # false
$DC exec -T worker printenv AI_ENABLED    # false

# Produkcinis režimas
$DC exec -T api printenv APP_ENV          # production

# SESSION_SECRET nustatytas (reikšmės nespausdinti)
test -n "$($DC exec -T api printenv SESSION_SECRET)" && echo 'SESSION_SECRET: set'

# API ir DB nepublikuoti
$DC port api 3001        # tuščia
$DC port db 5432         # tuščia
ss -ltnp | grep -E ':(3000|3001|5432)' || true
# turi būti tik 127.0.0.1:3000 (jei web loopback) ir jokio 3001/5432
```

### 8.4 Funkcinis smoke testas

1. `https://bigsale.alfasis.lt/admin` → prisijungti.
2. „Pridėti prekę“ → 1–2 nuotraukos → „Įkelti“.
3. Prekės kortelėje būsena `Apdorojama` → `Paruošta` (polling 2,5 s).
4. Nuotrauka atsidaro per `/api/admin/items/.../main`.
5. `/admin/account` → „Mano paskyra“: pakeisti slaptažodį (bent 8 simboliai), atsijungti ir prisijungti iš naujo su nauju; kitos sesijos turi būti atjungtos.
6. `$DC restart api worker`; palaukti `healthy`; atnaujinti prekę – ji ir nuotraukos išlieka.
7. Sąraše matoma prekė; jokių klaidų `api`/`worker` loguose.

### 8.5 Saugumo patikra

- `http://` turi redirect'inti į `https://`.
- `curl -I https://bigsale.alfasis.lt/admin` neturi grąžinti `Set-Cookie` be sesijos.
- Prisijungus cookie turi būti `Secure`, `HttpOnly`, `SameSite=Lax`, `__Host-bigsale_session` (produkcijoje).
- Bandant `https://bigsale.alfasis.lt:3001` ar `:5432` – ryšys turi nepavykti.

---

## 9. Duomenų išlikimas ir atsarginės kopijos

### 9.1 Išlikimas

- DB: volume `bigsale-pilot_bigsale-pgdata` → `/var/lib/postgresql`.
- Nuotraukos: volume `bigsale-pilot_bigsale-uploads` → `/data/uploads` (api + worker).
- `docker compose restart`, `up -d --build`, `down` (be `-v`) duomenų neturi prarasti.
- **Niekada nenaudoti `docker compose down -v`** ir `docker system prune --volumes` šiame projekte.

### 9.2 Minimali rankinė kopija prieš atnaujinimą

Automatizavimas, offsite ir atkūrimo testai **ne šios užduoties apimtis**. Bet prieš kiekvieną atnaujinimą rekomenduojama rankinė DB + uploads kopija serverio diske:

```bash
sudo install -d -m 700 /var/backups/bigsale
STAMP=$(date +%Y%m%d-%H%M%S)

$DC exec -T db pg_dump -U bigsale -d bigsale -Fc \
  > "/var/backups/bigsale/db-$STAMP.dump"

$DC exec -T worker tar czf - -C /data/uploads . \
  > "/var/backups/bigsale/uploads-$STAMP.tgz"

chmod 600 /var/backups/bigsale/*-$STAMP.*
```

- Kopijas laikyti ne projekto kataloge; prieiga – tik deploy/root.
- Esamos sdr-node backup infrastruktūros **neliesti** ir BigSale prie jos neprijungti be atskiro sprendimo.
- Retencija, tvarkaraštis, offsite ir restore testai – atskira užduotis, kai bus vertingų duomenų.

### 9.3 Atkūrimas (tik avarinis, netestuotas)

Naudoti tik su Mariaus/Sakro pritarimu ir sustabdžius `api`/`worker`:

```bash
$DC stop api worker
# DB: pg_restore į bigsale (volume turi būti paruoštas)
$DC exec -T db pg_restore -U bigsale -d bigsale --clean --if-exists < db-....dump
# uploads: išpakuoti į /data/uploads tomą per laikiną konteinerį arba worker
$DC start api worker
```

Atkūrimo procedūra turi būti formaliai išbandyta atskiroje užduotyje prieš remiantis ja produkcijoje.

---

## 10. Atnaujinimas ir rollback

### 10.1 Versijos identifikavimas prieš diegimą

```bash
cd /opt/bigsale
git fetch --tags --prune
git checkout <naujas-commit-arba-tagas>
test -z "$(git status --porcelain)" && echo 'clean tree'
git rev-parse HEAD | tee DEPLOYED_COMMIT
git describe --tags --always
```

- Deployinti **tik konkretų commit/tag**, ne `main` be fiksavimo.
- `APP_VERSION` `.env` faile nustatyti iš `git describe --tags --always`.
- Įrašyti į `/opt/bigsale/deployments.log`: data, operatorius, commit SHA, image ID, pastabos.
- Image ID: `docker image inspect bigsale-app:local --format '{{.Id}}'`.
- Veikiančio `web` image: `$DC ps -q web | xargs docker inspect --format '{{.Image}}'`.

### 10.2 Atnaujinimo seka

```bash
cd /opt/bigsale

# 1. Rankinė DB + uploads kopija (žr. §9.2)
# 2. Dabartinio image'o išsaugojimas rollback'ui
OLD_SHA=$(git rev-parse --short HEAD)
docker tag bigsale-app:local "bigsale-app:rollback-$OLD_SHA"

# 3. Naujas commit
git fetch --tags --prune
git checkout <naujas-commit-arba-tagas>
test -z "$(git status --porcelain)"
git rev-parse HEAD | tee DEPLOYED_COMMIT

# 4. Persistatymas; migrate paleidžiamas automatiškai
$DC up -d --build

# 5. Patikros
$DC ps
curl -fsS https://bigsale.alfasis.lt/api/health
$DC logs migrate | tail -20
```

Sėkmės kriterijai: `migrate` Exited (0), `db`/`api`/`web` healthy, `/api/health` `db:ok`, admin login 200, upload → ready.

### 10.3 Rollback

**Kodo rollback be DB atkūrimo** (jei nauja migracija suderinama atgal):

```bash
cd /opt/bigsale
git checkout <ankstesnis-commit>
$DC up -d --build
```

**Greitas rollback su išsaugotu image'u:**

```bash
docker tag "bigsale-app:rollback-<old-sha>" bigsale-app:local
$DC up -d --no-build
```

**DB rollback:** migracijos – tik į priekį, automatinio `down` nėra. Jei nauja migracija nesuderinama su senu kodu:
1. Sustabdyti `api`/`worker`.
2. Atkurti DB iš prieš atnaujinimą darytos kopijos (§9.3).
3. Grąžinti kodą į ankstesnį commit ir paleisti `$DC up -d --build`.
4. Patikrinti health ir prekių sąrašą.

Po rollback įrašyti priežastį ir commit'ą į `deployments.log`.

---

## 11. AI ir publikavimo draudimai

- `AI_ENABLED=false` visuose procesuose; jokių OpenAI raktų `.env`.
- BS-003 neturi AI adapterio, `web_search`, biudžeto ar publikavimo endpoint'o.
- `prototype/` į šį serverį nededamas; `https://bigsale.alfasis.lt/` rodo „Sistema ruošiama“ puslapį, ne katalogą.
- Jokių prekių publikavimo į storefront, užsakymų, mokėjimų ar pristatymo.
- BS-004 neprasideda, kol neįvykdytas fizinis BS-003 testas.

---

## 12. Sakro Admin priėmimo checklist

- [ ] `/opt/bigsale` atskirtas katalogas; Compose projektas `bigsale-pilot`.
- [ ] Docker Compose ≥ 2.24; `config --quiet` praeina.
- [ ] `.env` `600`, sugeneruoti `SESSION_SECRET`, `POSTGRES_PASSWORD`, admin slaptažodis; jokių demo reikšmių.
- [ ] `APP_ENV=production`, `ALLOWED_ORIGINS=https://bigsale.alfasis.lt`.
- [ ] Reverse proxy: galiojantis TLS, `/` ir `/api/*` → `127.0.0.1:3000`, body ≥70 MiB, timeout ≥300 s.
- [ ] `up -d --build`; `migrate` Exited (0); `app_meta.schema_version=2`.
- [ ] Admin sukurtas su realiu el. paštu ir stipriu slaptažodžiu; demo `admin@bigsale.local` nenaudotas.
- [ ] `/admin/account` veikia: slaptažodžio keitimas su dabartinio patikra, min 8, kitų sesijų atjungimas.
- [ ] `https://bigsale.alfasis.lt/api/health` → `db:ok`; `/admin/login` → 200; `/admin` → 307 į login.
- [ ] `AI_ENABLED=false` API ir worker procesuose.
- [ ] API/DB nepublikuoti; tik 443/80 ir `127.0.0.1:3000`.
- [ ] Įkelta testinė prekė → `Paruošta`; nuotrauka atsidaro; `restart api worker` duomenų nepraranda.
- [ ] Commit SHA ir image ID įrašyti `DEPLOYED_COMMIT` / `deployments.log`.
- [ ] Esama sdr-node backup infrastruktūra nepaliesta; jokių cron/offsite BigSale.

---

## 13. Nuorodos

- [BS-003 užduotis ir įrodymai](../tasks/BS-003-ADMIN-INTAKE.md)
- [ARCHITECTURE.md](../ARCHITECTURE.md) – moduliai, portai, saugykla
- [QUALITY.md](../QUALITY.md) – kokybės vartai
- [`docker-compose.yml`](../../docker-compose.yml) ir [`docker-compose.pilot.yml`](../../docker-compose.pilot.yml)
- [README.md](../../README.md) – lokali DEV aplinka
