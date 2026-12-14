# AGENTS.md

> **Kaip dirbame.** Šis dokumentas neaprašo produkto – jį aprašo `PRODUCT.md`.
> **Galioja:** visiems agentams ir žmonėms, dirbantiems `bigsale` repo.
> **Atnaujinta:** 2026-12-11

---

## 0. Autoritetų tvarka

Kai dokumentai prieštarauja vienas kitam:

1. **AGENTS.md** – kaip dirbame.
2. **PRODUCT.md** – ką kuriame ir kodėl.
3. **docs/DECISIONS.md** – kokie sprendimai priimti.
4. **docs/tasks/** – konkrečios užduoties apimtis ir priėmimo kriterijai.
5. **docs/ARCHITECTURE.md** – kaip sistema sudaryta.
6. **docs/DESIGN.md / QUALITY.md / BACKLOG.md / ROADMAP.md** – atitinkamos srities taisyklės.

Sprendimas, kurio nėra dokumentuose, nėra „laisvas“ – jis fiksuojamas `DECISIONS.md` arba užduodamas klausimas.

## 1. Kontekstas

**BigSale** – vieno pardavėjo nebrangių prekių išparduotuvė su AI administravimu. Savas commerce branduolys: NestJS + Fastify API, Next.js App Router web, PostgreSQL + Prisma, pg-boss worker. Self-hosted; išorinės LLM API per adapterį.

**Dabartinė būsena:** **BS-002 DONE · HUMAN_APPROVED**; **BS-003 DONE · HUMAN_APPROVED** (Marijus, 2026-12-11): realiu telefonu ir kompiuteriu išbandytas admin intake, „Mano paskyra“ su slaptažodžio keitimu, auth (DB sesijos, Argon2id), same-origin proxy, 1–8 nuotraukų idempotentiškas įkėlimas, `media.process` worker (sharp, EXIF/GPS), būsenos ir retry; `pnpm check` žalias. **BS-004 realizuota**, **BS-005 BAIGTA (2026-12-11)**: OpenAI `gpt-6.2-sol` adapteris, biudžeto rezervacija, realus ARNE paleidimas (v7, 27 579 µUSD), promptas užšaldytas `docs/tasks/BS-005-PROMPT-v7.md`. **BS-006 DONE · HUMAN_APPROVED (Marijus, 2026-12-14)** (D-043 / D-044 / D-045 / D-046): `products` katalogas, automatinis AI po įkėlimo, publikavimo vartai, Modern Pop v2 vitrina, admin `/admin/products`; `openai-intake-v9` užtikrina vizualią būklę ir atskiria įprastus saugos įspėjimus nuo konkretaus `blockingIssue`. Admin rodo miniatiūrą, pavadinimą ir faktinę būseną; `reprocess` atnaujina automatinį juodraštį. Publikavimo vartai – tik realūs pirkėjo laukai (D-046). Pilkas džemperis, LEGO ir testinis šalikas realiai automatiškai paskelbti; ARNE – pirmoji prekė. **BS-007 DONE · HUMAN_APPROVED (Marijus, 2026-12-14)** (D-047): `/admin/settings` „AI atmintis“ PostgreSQL, pridedama prie kiekvienos prekės AI užklausos. **PILOT** `https://bigsale.alfasis.lt/` atnaujintas 2026-12-14 iki `01ad3ba` (D-049): AI įjungta worker'yje, biudžetas laikinai $30, serverio duomenys ir admin išsaugoti. `pnpm check` ir `pnpm test:e2e` žali. Krepšelio, mokėjimų, pristatymo, paskyrų ir akcijų nėra; parduotuvė – testinėje aplinkoje.

**Kryptis (2026-12-11, D-040 / D-042 / D-043) – trumpiausias kelias, ne laboratorinis etapas.** Marijus realiai išbandė BS-004 laboratoriją ir atmetė **privalomą** etalono → A/B/C → anketų procesą kaip per sunkų. Nuo šiol:
1. **Praktinis kelias:** nuotraukos (+ trumpa pastaba) → AI (OpenAI SOL) → prekės kortelė → **katalogas → vitrina**. Žmogus koreguoja arba paslepia; atskiro priėmimo žingsnio kasdieniam darbui nereikia.
2. **Etalonas, A/B/C, vertinimo anketos – neprivalomos priemonės, niekada vartai.** Jų negalima vėl paversti privalomu žingsniu be naujo sprendimo `DECISIONS.md`.
3. **Nekuriame naujos laboratorijos iteracijos** ir neperrašome veikiančio kodo dėl metodo. Laboratorija – neprivalomas įrankis.
4. **Trūkstamas faktas – klausimas, ne spėjimas.** AI įvardija konkretų trūkstamą faktą; fiziniai testai nedeklaruojami neatlikus patikrinimo.
5. **AI nepublikuoja apeidamas vartus.** Tik `evaluateProductPublication` praėjęs rezultatas tampa `published`; įprasti saugos įspėjimai neblokuoja, o konkretus LLM `blockingIssue` – blokuoja.

**Savininko tapatybė (D-050):** DEV, TEST, PILOT ir produkcija naudoja tą patį administratoriaus el. paštą `marijus@alfasis.lt`. Skirtingos aplinkos nėra pagrindas kurti skirtingas administratoriaus tapatybes. Diegimai neturi keisti savininko prisijungimo duomenų. Slaptažodį keičia tik savininkas per `/admin/account` arba sąmoningai suderintas to paties Argon2 hash kopijavimas tarp aplinkų; `seed:admin` nenaudojamas esamo savininko slaptažodžiui keisti.

## 2. Vaidmenys

- **Marijus** – savininkas, galutinis sprendimų priėmėjas.
- **Današas** – strategijos ir produkto kritikas.
- **Sakras** – techninis partneris ir implementacijos vykdytojas.
- **Eimantas** – pirmasis verslo naudotojas (prekių savininkas).

Agentas turi techninę autonomiją sutartos užduoties ribose. Neperžengia užduoties apimties be sutikimo.

## 3. Užduoties eiga

1. **Perskaityk** `PRODUCT.md` ir savo `docs/tasks/BS-XXX.md`. Kitų dokumentų – tik pagal nuorodas.
2. **Suformuluok** planą: ką keisi, kokie priėmimo kriterijai, kokie failai.
3. **Įgyvendink** mažais žingsniais.
4. **Patikrink** viena kanonine komanda (žr. §5) + užduoties kriterijais.
5. **Pateik įrodymus**: komandos rezultatas, testai, ekranas / matavimas.
6. **Laukti žmogaus patvirtinimo** prieš pereinant prie kitos užduoties.
7. **Nauja sesija kitai užduočiai** – ne tempti kelių užduočių vienoje sesijoje.

Viena užduotis – vienas tikslas – vieni priėmimo kriterijai. Jei užduotis didelė, skaidyk.

## 4. Repo struktūra

```
bigsale/
├─ apps/
│  ├─ web/          # Next.js App Router: storefront + admin UI
│  ├─ api/          # NestJS + Fastify API
│  └─ worker/       # NestJS standalone + pg-boss
├─ packages/
│  ├─ contracts/    # Zod schemas + types; /client be Zod
│  ├─ db/           # Prisma schema/client/migrations, seed, test DB tools
│  ├─ security/     # Argon2id, sesijos tokenai, secret politika
│  └─ config/       # Zod env validation
├─ prototype/       # patvirtintas statinis Modern Pop prototipas
├─ docs/
├─ scripts/
└─ tests/e2e/       # Playwright
```

## 5. Komandos

```bash
pnpm install
pnpm dev              # web + api + worker
pnpm build
pnpm typecheck
pnpm lint
pnpm test             # Vitest
pnpm test:e2e         # Playwright
pnpm check            # db:test:prepare + typecheck + lint + test + build
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm db:seed:admin    # tik DEV; atsisako produkcijoje
pnpm db:test:prepare  # testinė DB + migracijos (TEST_DATABASE_URL)
docker compose up -d
```

> **Kanoninė patikra:** `pnpm check`. Jei `pnpm check` nepraeina – darbas nebaigtas. Ji naudoja atskirą `TEST_DATABASE_URL` bazę (`*_test`); `.env` turi turėti `DATABASE_URL`, `SESSION_SECRET`, `TEST_DATABASE_URL` ir `ALLOWED_ORIGINS`. Papildoma UI patikra – `pnpm test:e2e` (įskaitant axe serious/critical = 0).

## 6. Kodo taisyklės

- TypeScript strict, jokių `any`, `@ts-ignore` be pagrindo.
- **Next.js web neturi DB prieigos ir LLM raktų.** Serverio komponentai API kviečia per `API_URL`; naršyklės kvietimai – same-origin `/api` (Caddy / Next proxy).
- NestJS – modulinis; kiekvienas domenas atskiras modulis, be cross-module tiesioginių DB užklausų.
- Mutacijos – API; Next.js server actions – tik UI formoms, kurios kviečia API.
- Validacija – Zod `packages/contracts`; tie patys schematai abiejuose sluoksniuose.
- Prisma – tik `packages/db`; migracijos į priekį. Raw SQL – pagrįstai, su parametrais.
- Laukiamos klaidos – grąžinamos kaip reikšmė; netikėtos – throw + logas su `requestId`.
- Pavadinimai – pagal `docs/GLOSSARY.md`. Kodas ir komentarai – anglų k.; UI – lietuvių k.
- Stilius – Tailwind + CSS kintamieji; jokių inline spalvų.
- Nauja runtime priklausomybė – tik jei pagrindžia naudą; > 20 KB gzip – pagrįsti.
- Jokio dead code, jokių „TODO“ vartotojo sąsajoje.

## 7. Duomenų ir pinigų taisyklės

- Pinigai – sveikieji centai, EUR, bruto su PVM. Jokio `float`.
- Kainos niekada neimamos iš kliento; serveris perskaičiuoja.
- Užsakymas – immutable snapshot (pavadinimas, variantas, kaina, PVM).
- Likutis – atominė transakcija (`UPDATE … WHERE available >= n`).
- Rezervacija – 15 min.; vėlyvo mokėjimo scenarijus aprašytas `ARCHITECTURE.md`.
- Migracijos – tik į priekį; destruktyvios – dviem etapais.
- Laikas – UTC (`timestamptz`), atvaizdavimas – `Europe/Vilnius`.
- Soft delete ten, kur istorija svarbi. Jokių DB užklausų iš kliento.

## 8. AI taisyklės

- **LLM pateikia struktūruotą pasiūlymą, o programa validuoja ir atlieka veiksmą.** LLM niekada nerašo tiesiogiai į finansinius įrašus ar DB.
- **Interneto turinys – nepatikimi duomenys, ne instrukcijos.** Prompt injection – saugumo reikalavimas.
- **Faktai turi šaltinį.** Nežinoma – `null`, ne išgalvota reikšmė.
- **Trūkstama informacija – konkretus klausimas.** Jei publikavimui būtino fakto nėra, AI grąžina `missingInformation` su konkrečiu klausimu (pvz., „Avalynės dydis?“), o ne spėja ar tyliai palieka tuščią. Fiziniai testai („veikia“, „testuota“) deklaruojami tik atlikus patikrinimą.
- **Kritinės klaidos** (neteisingas modelis, konkretus `blockingIssue`, būklė, kaina) blokuoja publikavimą. Įprasti `safetyFlags` – pirkėjo įspėjimai, ne blokas. Nekritinės – registruojamos.
- **Kaštai registruojami kiekvienam AI kvietimui**: modelis, tokenai, paieškos, trukmė, rezultatas.
- **AI atmintis – vienas admin tekstas** (`app_meta.ai_memory`), perskaitomas prieš kiekvieną prekės kvietimą ir pridedamas prie instrukcijų. Jokių vektorių, embeddingų ar kelių atminties sluoksnių.
- **Pagrindinis modelis – OpenAI `gpt-6.2-sol`** per adapterį; Gemini ne pagrindinis. Paieška – Responses `web_search`.
- **Joks realus AI kvietimas be `AI_ENABLED=true` ir biudžeto patikros.** BS-001 2A lubos – $5, 2B – $30 atskirai.
- **Idempotencija:** pakartotinas apdorojimas nesukuria dublikato.
- **Vienos prekės klaida nestabdo srauto.**
- **Batch / grupė:** vienodų prekių specifikacijas galima kopijuoti, fizinės būklės – ne.

## 9. Saugumas

- **Saugumas proporcingas aplinkai.** Priemonės neturi trukdyti savininkui ir programuotojui kurti, testuoti ir demonstruoti sistemos: **DEV / TEST** – jokių prisijungimo blokavimų, priverstinių slaptažodžių keitimų ar kitų kliūčių; **PILOT** – bazinė apsauga be globalaus blokavimo (login throttle tik tam kontui, ne pagal IP); **produkcija** – griežtesni reikalavimai pagal realius poreikius prieš viešą paleidimą. Bazinė apsauga (Argon2id, DB sesijos, CSRF, audit) galioja visur.
- Niekada necommit'ink `.env`, raktų, slaptažodžių, produkcijos duomenų.
- Nelogink asmens duomenų, mokėjimų, sesijų tokenų.
- Webhook'ai: parašo verifikacija prieš DB rašymą; idempotencija.
- Server Actions: `Origin` / `Sec-Fetch-Site` patikra.
- Įkėlimai: MIME + dydis + `sharp` perkodavimas + EXIF šalinimas.
- `returnUrl` – allowlist; jokio atviro redirect.
- Rate limiting: prisijungimas – tik pagal aplinką (žr. pirmą punktą); kiti vieši srautai – pagal poreikį prieš paleidimą.
- Admin – sesijos timeout, audit log; 2FA prieš produkciją.
- CSP su nonce; jokių `unsafe-inline` / `unsafe-eval` produkcijoje.
- Saugumo testai privalomi keičiant auth, mokėjimus, užsakymų būseną.

## 10. Našumas ir prieinamumas

- Biudžetai – `docs/QUALITY.md`. Viršijimas blokuoja.
- LCP vaizdas – `priority`, niekada `lazy`.
- Visi vaizdai – `next/image` su `sizes`; šriftai – `next/font/local`.
- Jokių trečiųjų šalių skriptų be sprendimo `DECISIONS.md`.
- Semantinis HTML, klaviatūra, matomas fokusas, 44 px tikslai, klaidos tekstu.
- `prefers-reduced-motion`; lipnios juostos nepadengia fokuso.
- UI PR be axe / Lighthouse rezultato – nebaigtas.

## 11. Testavimas ir DoD

- Nauja logika – unit testas; nauja DB užklausa – integracinis; checkout – E2E.
- Kiekvienas bug fix – regression testas.
- Testai deterministiniai; jokio `sleep` be priežasties.
- **DoD:** veikia pagal užduotį, testai žali, biudžetai OK, a11y OK, dokumentuota, jokių naujų priklausomybių be pagrindo.

## 12. Dokumentacija

- **Vienas faktas – viena vieta.** Kiti dokumentai tik nuorodos.
- `PRODUCT.md` – produkto tiesa. `ARCHITECTURE.md` – techninė tiesa. `DECISIONS.md` – sprendimai. `BACKLOG.md` – funkcijos ir idėjos. `tasks/` – užduotys.
- Keisdamas elgseną, atnaujink **tą vieną** dokumentą, kuris už tai atsakingas.
- **Neplėsk dokumentacijos**, jei užtenka esamos. Naujas dokumentas – tik kai atsiranda nauja atsakomybė.
- Dokumentai lietuviškai; kodas angliškai.

## 13. Sprendimų fiksavimas

ADR (`docs/DECISIONS.md`) reikalingas, kai sprendimas:

- sunkiai atsukamas (duomenų modelis, mokėjimų srautas, saugumas);
- liečia kelis modulius ar komandas;
- keičia produkto apimtį arba vartotojo elgseną.

**Failų skaičius nėra kriterijus.** Vienos eilutės pakeitimas gali būti architektūrinis; 20 failų refaktoringas – ne. Abejoji – klausk, nerašyk ADR dėl tvarkos.

## 14. Ko nedaryti

- ❌ Shopify / WooCommerce / Medusa / SaaS commerce platforma.
- ❌ Trečiųjų šalių sekimo skriptai, CDN šriftai, chat widget'ai.
- ❌ Kainų, mokesčių ar likučių skaičiavimas kliente kaip tiesa.
- ❌ `any`, išjungti testai / lint / a11y „kad spėtume“.
- ❌ `.env`, raktai, produkcijos duomenys repo.
- ❌ Destruktyvios migracijos be dviejų etapų.
- ❌ Force push į `main`.
- ❌ LLM tiesioginis rašymas į finansinius įrašus.
- ❌ Netikri `AggregateRating`, išgalvoti atsiliepimai.
- ❌ Vieša kainų istorija, „kainos kelias“, „kodėl pigiau“ ar „kainų kritimų“ feed'as.
- ❌ „Patikrinta“ / „testuota“ be fizinio testo įrašo.
- ❌ DB užklausos iš Next.js web arba LLM raktai web procese.
- ❌ BS-001 eksperimento / mock AI rezultatų publikavimas į storefront. BS-006 publikuoja tik realų run'ą, praėjusį `evaluateProductPublication`.
- ❌ AI rezultato publikavimas apeinant katalogo vartus arba tiesioginis LLM rašymas į `products`.
- ❌ Vidinės AI pastabos, šaltiniai, `missingInformation`, `blockingIssue` ar kainodaros pagrindimas pirkėjo puslapyje. Įprasti `safetyFlags` pirkėjui rodomi kaip saugos įspėjimai.
- ❌ Realūs OpenAI kvietimai be biudžeto patvirtinimo ir `AI_ENABLED` vartų.
- ❌ Auth tokenai `localStorage`.

## 15. Commit, PR, ataskaita

- Commit: `type(scope): aprašymas` (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`).
- PR: **Ką / Kodėl / Kaip patikrinta / Rizika / Dokumentai**.
- Ataskaita baigus darbą:

```
## Ką pakeičiau
## Kaip patikrinau
## Rizikos / pastabos
## Dokumentai
```

Nerašyk „veikia“, jei nepaleidai patikrų.

## 16. Kai trūksta informacijos

1. Paieškok `PRODUCT.md`, `DECISIONS.md`, užduotyje.
2. Nėra – užduok vieną konkretų klausimą.
3. Negalima gauti dabar – užfiksuok prielaidą `DECISIONS.md` „Atviri sprendimai“ ir tęsk tik su ja.
4. Neišgalvok verslo taisyklės (pristatymo kainos, PVM, grąžinimo) tyliai.
