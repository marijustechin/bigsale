# BigSale PILOT diegimas sdr-node (Sakrui Admin)

> **Statusas:** veikianti PILOT aplinka. 2026-12-14 atnaujinta iki `01ad3ba` (BS-004–BS-007): realus OpenAI, AI atmintis, katalogas ir vitrina. Serverio konfigūraciją tvarko Sakras Admin.
> **Data:** 2026-12-14
> **Aplinka:** PILOT testavimui ir demonstravimui Eimantui, ne produkcija.
> **Adresai:** `https://bigsale.alfasis.lt/` · `https://bigsale.alfasis.lt/admin`
> **Apimtis:** izoliuota BigSale aplinka, HTTPS, prieiga vietiniame tinkle, DB ir nuotraukų išlikimas, saugūs prisijungimo duomenys, veikianti admin sąsaja, katalogas, vitrina, realus OpenAI (worker’yje) ir AI atmintis.
> **Ne apimtis:** atsarginių kopijų automatizavimas, offsite saugykla, atkūrimo testai, produkcinis hardening (2FA, CSP nonce), mokėjimai, pirkėjų paskyros.

**2026-12-14 diegimo faktai (sdr-node):**
- Commit `01ad3ba6562fb53d29412490cd494497ed6d7290`; image `bigsale-app:01ad3ba6562fb53d29412490cd494497ed6d7290`.
- Release: `/srv/bigsale/releases/01ad3ba6562fb53d29412490cd494497ed6d7290`; `current` → šis katalogas.
- Compose projektas: `bigsale` (ne `bigsale-pilot`); override `/etc/bigsale/compose.override.yml`; pass secrets `/var/lib/bigsale/secrets/bigsale.env`.
- Web: `127.0.0.1:3030`; reverse proxy `bigsale.alfasis.lt` → šis portas.
- AI: `AI_ENABLED=true`, `OPENAI_API_KEY` tik worker’yje, `LLM_MODEL=gpt-6.2-sol`.
- Biudžetas: `AI_ITEM_BUDGET_USD=0.50`, laikinai `AI_TOTAL_BUDGET_USD=30.00` (galutinį derina Marijus).
- Admin: `marijus@alfasis.lt`; **seed neleistas, slaptažodis nekeistas**.
- Atsarginė kopija prieš diegimą: `/var/backups/bigsale/20261214-125000/` (DB, uploads, env, override, SHA256SUM).

Šis dokumentas – **Sakrui Admin skirta užduotis**. Serverio konfigūracijos (DNS, reverse proxy, firewall, TLS) nekeičiame iš repo; jas tvarko Sakras atskiru darbu. Šis runbook numato, ką BigSale pusė turi paruošti ir kaip patikrinti rezultatą. Prisijungęs admin slaptažodį gali pasikeisti `/admin/account` (bent 8 simboliai; kitos sesijos atjungiamos).

---

## 1. Atsakomybės ir ribos

| Vaidmuo | Atsakomybė |
|---|---|
| Marijus | Sprendimas dėl PILOT aplinkos ir galutinis priėmimas |
| Sakras Admin | Serverio paruošimas, DNS/TLS/reverse proxy, secrets, diegimas, patikros |
| BigSale repo | Docker Compose, migracijos, seed įrankiai, healthcheck'ai, šis runbook |
| Eimantas | Fizinis telefono testas per HTTPS (`/admin`) |

**Privaloma:** PILOT aplinka izoliuota nuo kitų sdr-node projektų. BigSale neturi naudoti jų tinklų, volume'ų ar DB. Esamos sdr-node atsarginių kopijų infrastruktūros neliečiame.

**Draudžiama:** keisti sdr-node globalią konfigūraciją, atidaryti API ar PostgreSQL į internetą, naudoti demonstracinius admin duomenis, naudoti `SESSION_SECRET` placeholderį, keisti admin slaptažodį be Marijaus sutikimo. AI ir storefront yra įjungti pagal 2026-12-14 užduotį.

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

- Atskiras katalogas: `/srv/bigsale`; aktyvus release – `/srv/bigsale/current` (symlink).
- Atskiras Compose projektas: **`bigsale`** (visi `docker compose` kvietimai su `-p bigsale`).
- Atskiri volume'ai: `bigsale_bigsale-pgdata`, `bigsale_bigsale-uploads`.
- Atskiras tinklas: `bigsale_default`.
- Secrets: `/var/lib/bigsale/secrets/bigsale.env` (root:root 600); state/logs – `/var/lib/bigsale/state`.

Repo klonavimas (jei dar nėra):

Serverio `repo.git` yra bare atspindys; release kuriamas iš konkretaus commit:

```bash
sudo git --git-dir=/srv/bigsale/repo.git fetch origin main:refs/heads/main
sudo git clone --no-checkout /srv/bigsale/repo.git /srv/bigsale/releases/<sha>
sudo git -C /srv/bigsale/releases/<sha> checkout <sha>
```

Visose žemiau esančiose komandose naudojamas sutrumpinimas:

```bash
export DC="docker compose -p bigsale --env-file /var/lib/bigsale/secrets/bigsale.env -f /srv/bigsale/current/docker-compose.yml -f /etc/bigsale/compose.override.yml"
```

---

## 4. DNS, HTTPS ir reverse proxy

BigSale `web` klauso **tik `127.0.0.1:3030`**. Išorinis HTTPS – per esamą sdr-node reverse proxy.

Reikalavimai reverse proxy:

1. `https://bigsale.alfasis.lt/` → `http://127.0.0.1:3030`.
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
        proxy_pass http://127.0.0.1:3030;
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

Caddy atveju pakanka `reverse_proxy 127.0.0.1:3030` su galiojančiu `bigsale.alfasis.lt` sertifikatu.

Jei reverse proxy veikia **kitame konteineryje**, jis negali tiesiogiai pasiekti host `127.0.0.1`. Tokiu atveju Sakras turi užtikrinti pasiekiamumą per host tinklą (pvz., `network_mode: host`) arba `host.docker.internal`; tai derinama atskirai ir nekeičia BigSale compose failų.

**Prieiga vietiniame tinkle:** telefonas turi pasiekti `https://bigsale.alfasis.lt/admin`. Jei LAN DNS nerezoliuoja vardo, laikinai naudoti `/etc/hosts` arba LAN DNS įrašą; sertifikatas turi atitikti vardą. Savarankiškai pasirašyto sertifikato nenaudoti.

---

## 5. Aplinkos konfigūracija

Saugyklos failas: `/var/lib/bigsale/secrets/bigsale.env` (root:root, `600`). Release kataloge `.env` nėra; Compose jį gauna su `--env-file`. Secrets nekopijuoti į repo, chatą ar shell istoriją.

Turinys (reikšmės neviešinamos):

```dotenv
AI_ENABLED=true
LLM_MODEL=gpt-6.2-sol
BIGSALE_RELEASE_SHA=<release sha>
BIGSALE_APP_VERSION=0.1.0+<short sha>
ALLOWED_ORIGINS=https://bigsale.alfasis.lt
BIGSALE_DB_PASSWORD=<hex>
SESSION_SECRET=<≥32 simboliai>
OPENAI_API_KEY=<realus raktas, tik worker'is>
AI_ITEM_BUDGET_USD=0.50
AI_TOTAL_BUDGET_USD=30.00
```

Pastabos:

- `NODE_ENV`, `APP_ENV` ir `DATABASE_URL` neįrašomi – juos nustato Compose / override.
- `SESSION_SECRET` keitimas invaliduoja visas sesijas (reikia prisijungti iš naujo). Nekeičiama be reikalo.
- `OPENAI_API_KEY` į override perduodamas **tik worker'ui**; API/web jo negauna.
- `AI_TOTAL_BUDGET_USD=30.00` – laikinas eksploatacinis pajėgumas, kol Marijus patvirtins galutinį skaičių. `AI_ITEM_BUDGET_USD=0.50` paliktas.
- Biudžeto limitas skaičiuojamas iš `exp_runs`; senas eksperimentų limitas nebeturi būti kasdienio testavimo kliūtis.

Patikrinti Compose konfigūraciją prieš paleidimą:

```bash
$DC config --quiet
```

---

## 6. Pirmas diegimas ir migracijos

```bash
cd /srv/bigsale
$DC up -d --build
```

Kas įvyksta:

1. `db` paleidžiamas su `BIGSALE_DB_PASSWORD` ir esamu volume'u.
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
  "select count(*) from _prisma_migrations where finished_at is not null;"
# 6

$DC exec -T db psql -U bigsale -d bigsale -c "\dt"
# admin_users, admin_sessions, intake_items, intake_photos, audit_log, app_meta, exp_*, products
```

**Draudžiama PILOT aplinkoje:** `prisma migrate dev`, `prisma db push`, `docker compose down -v`.

---

## 7. Administratorius

Administratorius jau sukurtas: `marijus@alfasis.lt`. **Nepaleisti `seed:admin`** ir nekeisti slaptažodžio be Marijaus sutikimo: seed yra upsert ir invaliduotų esamas sesijas.

Slaptažodį galima keisti tik prisijungus per `https://bigsale.alfasis.lt/admin/account` → „Mano paskyra“ (bent 8 simboliai; kitos sesijos atjungiamos). Jei slaptažodis pamirštas – atskiras Mariaus sprendimas, ne automatinis deploy žingsnis.

**DEV ir PILOT tapatybė:** abi aplinkos naudoja `marijus@alfasis.lt` ir tą patį Argon2 slaptažodžio hash. Jei savininkas pasikeičia slaptažodį vienoje aplinkoje, į kitą perkeliamas tik hash (ne slaptažodis ir ne seed); prieš tai padaroma DB kopija, o `admin_sessions` ir duomenys nekeičiami.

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
# AI įjungtas; raktas tik worker'yje (reikšmės nespausdinti)
$DC exec -T api printenv AI_ENABLED       # true
$DC exec -T worker printenv AI_ENABLED    # true
$DC exec -T worker sh -c 'test -n "$OPENAI_API_KEY" && echo set'   # set

# Produkcinis režimas
$DC exec -T api printenv APP_ENV          # production

# SESSION_SECRET nustatytas (reikšmės nespausdinti)
test -n "$($DC exec -T api printenv SESSION_SECRET)" && echo 'SESSION_SECRET: set'

# API ir DB nepublikuoti
$DC port api 3001        # tuščia
$DC port db 5432         # tuščia
ss -ltnp | grep -E ':(3030|3001|5432)' || true
# turi būti tik 127.0.0.1:3030 ir jokio 3001/5432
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

- DB: volume `bigsale_bigsale-pgdata` → `/var/lib/postgresql`.
- Nuotraukos: volume `bigsale_bigsale-uploads` → `/data/uploads` (api + worker).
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
OLD=$(readlink -f /srv/bigsale/current | xargs basename)
NEW=<pilnas-commit-sha>
sudo git --git-dir=/srv/bigsale/repo.git fetch origin main:refs/heads/main
sudo git clone --no-checkout /srv/bigsale/repo.git /srv/bigsale/releases/$NEW
sudo git -C /srv/bigsale/releases/$NEW checkout $NEW
sudo docker build --target runtime -t bigsale-app:$NEW /srv/bigsale/releases/$NEW
```

- Deployinti **tik konkretų commit/tag**, ne `main` be fiksavimo.
- Secrets faile atnaujinti `BIGSALE_RELEASE_SHA=$NEW` ir `BIGSALE_APP_VERSION=0.1.0+<short>`. `OPENAI_API_KEY` keisti tik jei pasikeitė raktas.
- Įrašyti į `/var/lib/bigsale/state/deployments.log`: data, operatorius, senas/naujas SHA, image ID, pastabos.
- Image ID: `sudo docker image inspect bigsale-app:$NEW --format '{{.Id}}'`.
- Veikiančio `web` image: `$DC ps -q web | xargs sudo docker inspect --format '{{.Image}}'`.

### 10.2 Atnaujinimo seka

```bash
# 1. Rankinė DB + uploads kopija (žr. §9.2)
# 2. Dabartinio image'o išsaugojimas rollback'ui
OLD=$(readlink -f /srv/bigsale/current | xargs basename)
sudo docker tag bigsale-app:$OLD bigsale-app:rollback-$OLD

# 3. Naujas commit
NEW=<pilnas-commit-sha>
sudo git --git-dir=/srv/bigsale/repo.git fetch origin main:refs/heads/main
sudo git clone --no-checkout /srv/bigsale/repo.git /srv/bigsale/releases/$NEW
sudo git -C /srv/bigsale/releases/$NEW checkout $NEW
sudo docker build --target runtime -t bigsale-app:$NEW /srv/bigsale/releases/$NEW
# Atnaujinti secrets SHA/app version ir /srv/bigsale/current symlink

# 4. Persistatymas; migrate paleidžiamas automatiškai
sudo ln -sfn /srv/bigsale/releases/$NEW /srv/bigsale/current
$DC up -d --no-build

# 5. Patikros
$DC ps
curl -fsS https://bigsale.alfasis.lt/api/health
$DC logs migrate | tail -20
```

Sėkmės kriterijai: `migrate` Exited (0), `db`/`api`/`web` healthy, `/api/health` `db:ok`, admin login 200, upload → ready.

### 10.3 Rollback

**Kodo rollback be DB atkūrimo** (jei nauja migracija suderinama atgal):

```bash
sudo ln -sfn /srv/bigsale/releases/<ankstesnis-sha> /srv/bigsale/current
# Secrets: BIGSALE_RELEASE_SHA=<ankstesnis-sha>, BIGSALE_APP_VERSION=0.1.0+<short>
$DC up -d --no-build
```

**Greitas rollback su išsaugotu image'u:**

```bash
OLD=<ankstesnis-sha>
sudo ln -sfn /srv/bigsale/releases/$OLD /srv/bigsale/current
# Secrets: BIGSALE_RELEASE_SHA=$OLD, BIGSALE_APP_VERSION=0.1.0+<short>
$DC up -d --no-build
```

**DB rollback:** migracijos – tik į priekį, automatinio `down` nėra. Jei nauja migracija nesuderinama su senu kodu:
1. Sustabdyti `api`/`worker`.
2. Atkurti DB iš `/var/backups/bigsale/<stamp>/db.dump` (§9.3).
3. Grąžinti `current` ir secrets į ankstesnį SHA; paleisti `$DC up -d --no-build`.
4. Patikrinti health ir prekių sąrašą.

Po rollback įrašyti priežastį ir commit'ą į `deployments.log`.

---

## 11. AI ir publikavimas

- `AI_ENABLED=true` nuo 2026-12-14; OpenAI raktas yra tik worker'yje.
- Modelis `gpt-6.2-sol`; promptas `openai-intake-v9`; AI atmintis – `app_meta.ai_memory`.
- `AI_ITEM_BUDGET_USD=0.50`; laikinas bendras `AI_TOTAL_BUDGET_USD=30.00`. Galutinį bendrą biudžetą derina Marijus.
- Realus AI apdoroja įkeltas prekes ir, praėjus publikavimo vartams, automatiškai publikuoja į vitriną.
- `prototype/` nededamas; vitrina – Next.js `/`, `/prekes`, `/prekes/[id]`.
- Nėra krepšelio, mokėjimų, pristatymų ar pirkėjų paskyrų.

---

## 12. Sakro Admin priėmimo checklist

- [x] `/srv/bigsale` atskirtas katalogas; Compose projektas `bigsale`.
- [x] Secrets `/var/lib/bigsale/secrets/bigsale.env` (600); override `/etc/bigsale/compose.override.yml`.
- [x] `APP_ENV=production`, `ALLOWED_ORIGINS=https://bigsale.alfasis.lt`.
- [x] Reverse proxy: galiojantis TLS, `/` ir `/api/*` → `127.0.0.1:3030`.
- [x] `up -d --no-build`; `migrate` Exited (0); 6 migracijos.
- [x] Admin `marijus@alfasis.lt`; seed nepaleistas, slaptažodis nekeistas.
- [x] `https://bigsale.alfasis.lt/api/health` → `db:ok`; `/admin/login` → 200; `/admin` → 307.
- [x] `AI_ENABLED=true`; `OPENAI_API_KEY` set worker'yje; OpenAI `/v1/models` → 200.
- [x] Prieiga iš LAN: `https://bigsale.alfasis.lt/` ir `/admin` pasiekiami.
- [x] API/DB nepublikuoti; tik 443/80 ir `127.0.0.1:3030`.
- [x] Duomenys: 7 intake įrašai, 11 nuotraukų, 1 admin; DB/upload atsarginė kopija.
- [x] Commit SHA, image ID, data ir operatorius įrašyti `/var/lib/bigsale/state/deployments.log`.
- [x] Kitų sdr-node sistemų neliesta; BigSale atskiras Compose projektas.

---

## 13. Nuorodos

- [BS-003 užduotis ir įrodymai](../tasks/BS-003-ADMIN-INTAKE.md)
- [PILOT 2026-12-14 diegimo įrodymai](../evidence/PILOT-2026-12-14.md)
- [Admin tapatybės suvienodinimas 2026-12-14](../evidence/ADMIN-IDENTITY-2026-12-14.md)
- [ARCHITECTURE.md](../ARCHITECTURE.md) – moduliai, portai, saugykla
- [QUALITY.md](../QUALITY.md) – kokybės vartai
- [`docker-compose.yml`](../../docker-compose.yml) ir [`docker-compose.pilot.yml`](../../docker-compose.pilot.yml)
- [README.md](../../README.md) – lokali DEV aplinka
