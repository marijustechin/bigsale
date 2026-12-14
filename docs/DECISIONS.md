# DECISIONS.md

> **Sprendimų žurnalas.** Fiksuoja, ką nusprendėme ir kodėl. Neužgožia `PRODUCT.md`.
> **Versija:** 3.4 · **Data:** 2026-12-14

---

## 1. Kada rašomas sprendimas

ADR reikalingas, kai sprendimas:

- sunkiai atsukamas (duomenų modelis, mokėjimų srautas, saugumas);
- liečia kelis modulius ar komandas;
- keičia produkto apimtį ar vartotojo elgseną.

**Failų skaičius – ne kriterijus.** Vienos eilutės pakeitimas gali būti architektūrinis; 20 failų refaktoringas – ne.

Formatai: **Priimta** · **Pasiūlyta** · **Atidėta** · **Atmesta** · **Pakeista**.

## 2. Priimti sprendimai

| ID | Sprendimas | Statusas | Pasekmės |
|---|---|---|---|
| D-001 | BigSale – vieno pardavėjo įvairių kategorijų nebrangių prekių parduotuvė, ne marketplace'as | Priimta | Vienas atsakingas, vienas krepšelis, vienas grąžinimas |
| D-002 | AI administravimas – kertinė hipotezė, tikrinama pirmiausia | Priimta | BS-001 prieš visą parduotuvę |
| D-003 | Galutinis autonomijos tikslas – L3 | Priimta | Nuolatinės peržiūros nėra; vartai + išimtys + periodinis auditas |
| D-004 | LLM pateikia struktūruotą pasiūlymą; programa validuoja ir vykdo | Priimta | Jokio tiesioginio LLM rašymo į DB / finansus |
| D-005 | Interneto turinys – nepatikimi duomenys, ne instrukcijos | Priimta | Prompt injection – saugumo reikalavimas |
| D-006 | Išorinės LLM API; self-hosted LLM atidedamas | Priimta | Mažesnės ops sąnaudos; adapteris prieš lock-in |
| D-007 | Modulinis monolitas: Next.js + PostgreSQL + worker | Priimta | Jokių mikroservisų / Kubernetes / Redis be poreikio |
| D-008 | Self-hosted VPS + Docker Compose | Priimta | Pilna kontrolė; didesnė ops atsakomybė |
| D-009 | Internetinės prekės fiziškai atskirtos nuo parduotuvės | Priimta | Atskira zona, QR / grupės ID, jokio double-sell |
| D-010 | Katalogas: partija → įrašas → vienetas | Priimta | Modelio specifikacijos bendros, fizinė būklė individuali |
| D-011 | Vienodų prekių specifikacijas galima kopijuoti, būklės – ne | Priimta | Batch taupo AI kaštus, bet ne būklės tikslumą |
| D-012 | Savikaina – vidutinė partijos vieneto, kaina – rinkos | Priimta | Marža vertinama partijos lygmenyje |
| D-013 | **Vidinė** kainų istorija ir sprendimų atsekamumas nuo pradžių | Priimta | 30 d. „ankstesnės kainos“ taisyklė; istorija nepublikojama |
| D-014 | Autonominė kainodara tik savininko politikos ribose | Priimta | Už ribų – išimtis žmogui |
| D-015 | Ne SaaS, ne marketplace, ne universalus konstruktorius | Priimta | Reuse per branduolį + profilį, ne per konfigūratorių |
| D-016 | Merchant Center feed – P1, iki komercinio paleidimo | Priimta | SEO ir Shopping nuo starto, ne po metų |
| D-017 | Aiškus dokumentų autoritetas: AGENTS → PRODUCT → DECISIONS → task → ARCHITECTURE | Priimta | Agentas neperskaito 3 000 eilučių prieš mygtuko taisymą |
| D-018 | Vienas faktas – viena vieta; dokumentai neplėčiami be poreikio | Priimta | Mažiau prieštaravimų |
| D-019 | ADR – tik sunkiai atsukamiems / kelių modulių sprendimams | Priimta | Jokios „3 failai → ADR“ taisyklės |
| D-020 | Modern Pop vizualinė kryptis patvirtinta kaip tolesnio dizaino pagrindas | Priimta | Paletė, oficialus logotipas, komiksas tik promo blokuose |
| D-021 | Jokios viešos kainų istorijos, „kainos kelio“, „kodėl pigiau“ ar „kainų kritimų“ | Priimta | Akcijos – kampanijos; vidinė automatinė kainodara ir vidinė istorija lieka |
| D-022 | PDP pirmiausia rodo prekę, kainą, aprašymą, savybes ir pirkimą; būklė – suskleista | Priimta | Būklė, defektai ir komplektacija prieinami, bet ne ekspertizės ataskaita |
| D-023 | „Mėgstamos“ vietoje „Norų“; komercinės kolekcijos vietoje kainų kritimų | Priimta | Savaitės akcijos, biudžetas, prekės ženklai, naujausios |
| D-024 | PDP: kelių nuotraukų galerija; svarbūs defektai virš pirkimo; testai – tik faktiniai | Priimta | Komplektacija rodoma vieną kartą; vizuali apžiūra atskirai |
| D-025 | Mobilus home: kompakčios kolekcijos prieš katalogą, dideli promo blokai prekių sraute | Priimta | Prekės pasirodo anksčiau; pirmoji versija pašalinta, lieka Git istorijoje |
| D-026 | Demonstracinio prototipo etapas priimtas; Modern Pop – tolesnio dizaino pagrindas | Priimta | Prototipas nebeplėtojamas be atskiro sprendimo; kitas etapas – BS-001 2A |
| D-027 | Standartinis stack: TypeScript, NestJS + Fastify, Next.js App Router, PostgreSQL, Prisma, Zod, Tailwind, pg-boss, Playwright, Docker Compose | Priimta | 3 deployable'iai: web, api, worker; modulinis monolitas |
| D-028 | Pagrindinis LLM – OpenAI `gpt-6.2-sol`; Gemini ne pagrindinis; paieška – Responses `web_search` | Priimta | OpenAI adapteris; Google tik pagal poreikį; EU data residency |
| D-029 | BS-001 vykdomas per realią admin sąsają, DB ir failų saugyklą, ne per JSON/rankikinius skriptus | Priimta | Eksperimentinės prekės nepublikuojamos; duomenys DB |
| D-030 | Minimalus admin modulis: tik prekės įvedimas, nuotraukos, AI rezultatai, etalonas, run'ai, vertinimai | Priimta | Jokių užsakymų, mokėjimų, pristatymo, viešo publikavimo |
| D-031 | Realizacijos seka: BS-002 pamatas → BS-003 intake → BS-004 BS-001 workbench → BS-005 OpenAI adapteris → BS-001 2A | Priimta | Kiekviena užduotis turi atskirą kontraktą ir patikrą |
| D-032 | Admin auth – savos DB sesijos (`admin_sessions`), Argon2id, HMAC pasirašytas cookie, 8 h idle / 12 h absoliutus; `APP_ENV` skiria DEV cookie nuo produkcijos `__Host-` + `Secure` | Priimta (BS-003) | Vienas admin; 2FA, password reset ir bendra saugykla – vėliau |
| D-033 | Vienas multipart `POST /api/admin/items` su `Idempotency-Key`; failai pirmiausia laikini, po validacijos atominiai perkeliami, DB įrašai – vienoje transakcijoje; foninis `media.process`; local `UPLOAD_DIR` + named volume | Priimta (BS-003) | Nepavykęs įkėlimas nepalieka DB/failų; pakartotinis neįkelia antros prekės; S3 – vėliau |
| D-034 | Same-origin Next route handler proxy; web – vienintelis LAN ingress (`0.0.0.0:3000`), API be host porto, DB tik `127.0.0.1`; DEV LAN HTTP su demo duomenimis, produkcijai HTTPS | Priimta (BS-003) | Nėra CORS; API/DB nepasiekiami iš LAN; produkcijoje `APP_ENV=production` |
| D-035 | BS-003 nepalaiko HEIC/HEIF; atmetama aiškiu pranešimu. Konversija įtraukiama tik jei realaus telefono testas parodys, kad tai trukdo darbui | Priimta (BS-003) | Telefono testas – priėmimo dalis; konversija – atskiras sprendimas |
| D-036 | Naršyklės komponentai naudoja `@bigsale/contracts/client` (type guards ir grynos funkcijos) be Zod; Zod lieka API/serveriui | Priimta (BS-003) | Admin JS bundle išlieka QUALITY biudžete; LCP medianos 1,56–1,67 s |
| D-037 | Slaptažodžio keitimas prisijungus: dabartinio patikra, naujas bent 8 simboliai be kompozicijos reikalavimų, pakartojimas UI, rodymas/slėpimas, `autocomplete`; kitos aktyvios sesijos trinamos, dabartinė lieka. Slaptažodžio atkūrimo el. paštu ir 2FA nėra | Priimta (BS-003, 2026-12-11) | Admin gali susikurti telefonui patogų slaptažodį; pametus slaptažodį – operatoriaus seed, ne self-service |
| D-038 | BS-004 – atskira eksperimentų laboratorija (`/admin/lab`) su mock AI: `exp_items` 1:1 su `intake_items`, užrakintas etalonas niekada nepatenka į AI kontekstą, A/B/C allowlist'ai, append-only run'ai, `PUBLISH`/`CORRECTION_REQUIRED`/`REJECT` vertinimas ir atskiri faktinių / saugos kritinių klaidų sąrašai. Supaprastinta: 4 lentelės vietoje 6 (`exp_costs` → `exp_runs` kaštų stulpeliai, be `exp_sources`, be `exp_items.status`, be retry endpointo). Kasdienis intake nekeičiamas; jokių rolių, kategorijų valdymo, mokėjimų ar publikavimo | Priimta (Marijus autorizavo 2026-12-11; realizuota) – **privalomumo dalis pakeista D-040** | Įrankis ir kodas lieka; etalonas, A/B/C ir anketos – neprivalomos priemonės. BS-005 keičia `AI_ADAPTER` ir prideda biudžeto guard |
| D-039 | Saugumas proporcingas aplinkai: login throttle **išjungtas DEV ir TEST**, PILOT / produkcijoje – tik **pagal paskyrą** (10 nepavykę / 5 min., išvaloma po sėkmės), jokio IP ar globalaus blokavimo. Bazinė apsauga (Argon2id, DB sesijos, CSRF, audit) nepakitusi; DEV prisijungimas – `.env` seed duomenimis | Priimta (Marijus / Današas, 2026-12-11) | Kūrimas ir demonstravimas niekada neužrakinami; PILOT neturi bendro bloko visiems; likutinė rizika – 10 klaidų gali 5 min. užrakinti vieną paskyrą (trumpas langas, audituojama) |
| D-040 | **Privalomo laboratorinio proceso atsisakymas** po realaus Mariaus testo: nepriklausomas etalonas, A/B/C palyginimas ir išsamios vertinimo anketos **nėra privalomas kelias**. Tikslas – nuotraukos → AI (OpenAI SOL) → žmogui suprantama prekės kortelė (pavadinimas, aprašymas, kategorija, atributai, būklė, kaina) + šaltiniai, trukmė, kaštai → priėmimas arba laisva pastaba; trūkstamas kritinis faktas – konkretus AI klausimas. Išlieka adapterio sąsaja, worker, run istorija, šaltiniai, kaštai; laboratorija – neprivalomas įrankis. BS-005 – viena maža užduotis | Priimta (Marijus / Današas, 2026-12-11) | Keičia D-038 ir D-030 privalomumo dalį; anketų/etalono negrąžinti kaip vartų be naujo sprendimo; jokio publikavimo eksperimento metu; nauja laboratorijos iteracija nekuria |
| D-041 | **Biudžeto kontrolė vykdoma prieš kvietimą, ne po jo.** Worker'is iš tikrojo request'o apskaičiuoja worst-case sąmatą (nuotraukų tokenai pagal dimensijas, prompt'o ilgis, `max_output_tokens`, paieškų rezervas) ir **rezervuoja** ją `exp_runs.cost_reserved_micro_usd` transakcijoje po `pg_advisory_xact_lock`. Blokuojama, jei `SUM(cost_micro_usd) + SUM(cost_reserved_micro_usd)` viršija prekės ($0,50) ar bendrą ($5) lubą; tada `BUDGET_EXCEEDED` / `ITEM_BUDGET_EXCEEDED` ir jokio tinklo kvietimo. Kaštas – tik iš tiekėjo `usage`; rezervacija po kvietimo pakeičiama tikru kaštu arba atlaisvinama. `succeeded` / `running` run'as pakartotinai neapdorojamas (apsauga nuo dvigubo mokėjimo). Realus kvietimas tik su `AI_ENABLED=true` ir `OPENAI_API_KEY` | Priimta (Marijus / Današas, 2026-12-11; realizuota BS-005) | Planuojamas kaštas niekada neviršija lubų; sąmatos rezervas ($0,08–0,13 vienam paleidimui) laikinai sumažina likusį biudžetą, kol kvietimas baigiasi; vienos prekės pakartotinis bandymas gali būti blokuotas, jei ankstesni bandymai jau išnaudojo $0,50 |
| D-042 | **BS-005 užbaigtas: promptas `openai-intake-v7` užšaldytas.** Užfiksuota tiksli instrukcija, vartotojo šablonas, schema ir realaus ARNE paleidimo įrodymas (`docs/tasks/BS-005-PROMPT-v7.md`). Daugiau AI eksperimentų šiame etape nestartuojama; BS-006 naudoja jau gautą v7 rezultatą, nauji mokami kvietimai – tik atskiram poreikiui | Priimta (Marijus / Današas, 2026-12-11) | Promptas keičiamas tik keičiant `OPENAI_PROMPT_VERSION`; v7 failas nekeičiamas; kaštų lubos lieka galioti |
| D-043 | **BS-006 – katalogas ir vitrina: `Product` 1:1 su `IntakeItem`, automatinis publikavimas su vartais.** Įkėlus nuotraukas, worker'is automatiškai paleidžia AI (kai `AI_ENABLED=true`), validuoja `AiRunOutput` ir sukuria vieną produktą. Publikuojama tik jei yra pavadinimas, aprašymas, kategorija, kaina > 0, nuotrauka, būklė ir 0 saugos vėliavų (**D-045 pakeitė:** blokuoja tik `blockingIssue`, safetyFlags rodomi); kitu atveju – `draft` su priežastimis. Administratorius gali koreguoti ir slėpti. Pirkėjo DTO neapima vidinių AI pastabų, šaltinių, trūkstamų faktų ar kainos pagrindimo. Vitrina – patvirtintas Modern Pop v2; be krepšelio, mokėjimų, pristatymo, paskyrų ir akcijų | Priimta (Marijus / Današas, 2026-12-11) | Laboratorija tampa neprivalomu įrankiu; kasdienis kelias – intake → katalogas → vitrina; AI niekada nerašo tiesiogiai į parduotuvę; pirmoji reali prekė – ARNE sportbačiai |
| D-044 | **BS-006 taisymas po pirmo realaus bandymo (pilkas džemperis, `5c84e1c6…`).** Priežastis: AI `condition` buvo `null`, todėl publikavimo vartai pagrįstai paliko `draft` su „Trūksta būklės“. Sprendimas: promptas `openai-intake-v8` – kai prekė matoma, `condition` privalo būti vizualaus vertinimo tekstas, o JSON schema neleidžia `null`; paslėpti defektai – atskiras `missingInformation` klausimas, ne blokas. Admin gauna `workflowState` (`processing` / `published` / `unpublished`) su konkrečia priežastimi, sąraše – miniatiūrą ir AI pavadinimą. Automatinį juodraštį galima atnaujinti nauju AI bandymu (`reprocess`) ir jis publikuojamas tik praėjęs vartus; rankiniu būdu koreguotas juodraštis neperrašomas (`manually_edited_at`). Užduotis – **ne** publikuoti rankiniu būdu, o pašalinti priežastį ir leisti sistemai paskelbti | Priimta (Marijus / Današas, 2026-12-12) | Nuotraukų apdorojimas nebėra „prekė paruošta“; admin mato faktinę būseną; v7 lieka istorinis; v8 keičia tik būklės taisyklę; papildomas AI bandymas – tik per įprastą admin veiksmą ir biudžeto vartus |
| D-045 | **Saugos įspėjimai neblokuoja publikavimo (ankstesnė automatinių vartų taisyklė atšaukiama).** Po LEGO atvejo (`68fdbf21…`, dėžutė „10+, smulkios detalės“) pripažinta, kad bet koks netuščias `safetyFlags` sąrašas neturi blokuoti prekybos. Nuo `openai-intake-v9`: `safetyFlags` – įprasti pirkėjui rodomi saugos įspėjimai; jie niekada nestabdo publikavimo. Blokuoja tik LLM kontekstinis `blockingIssue` – konkreti nesaugios, draudžiamos ar prekybos reikalavimų neatitinkančios prekės priežastis. Jokių kategorijų sąrašų, išimčių ar saugos klasifikatorių. PDP rodo „Saugos įspėjimai“ bloką | Priimta (Marijus / Današas, 2026-12-12) | LEGO, peiliai, žirklės, stiklinės, virduliai ir kitos įprastos prekės gali būti parduodamos; sprendimą dėl realaus draudimo priima LLM, ne hardcoded taisyklė; `blockingIssue` lieka `internal_notes` ir admin matomas |
| D-046 | **Publikavimo vartai tikrina tik realius pirkėjo laukus.** Pašalinti du mūsų sugalvoti blokai: (1) `category` nebereikalaujama – jei AI negrąžina kategorijos, naudojamas „Kita“; (2) `missingInformation` nebedubliuoja laukų patikros – jei `title`, `description`, `price` ir nuotrauka yra, AI atviras klausimas neblokuoja. Lieka: AI rezultatas (ne mock), pavadinimas, aprašymas, kaina > 0, nuotrauka, būklė ir konkretus `blockingIssue`. Admin korekcija išlieka | Priimta (Marijus / Današas, 2026-12-12) | Mažiau dirbtinių sustojimų; kategorija – organizacinis, ne pardavimo blokas; AI klausimai lieka adminui, bet ne vartais |
| D-047 | **BS-007 – AI atmintis: vienas admin tekstas, jokios papildomos infrastruktūros.** `app_meta.ai_memory` (TEXT) saugomas PostgreSQL; `/admin/settings` vienas laukas; `GET/PUT /api/admin/settings/ai-memory`. Worker'is prieš kiekvieną prekės AI kvietimą perskaito reikšmę ir prideda prie `instructions`, todėl pakeitimai įsigalioja iš karto. Nėra vektorių, embeddingų, RAG, istorijos ar kelių atminties lygių. 20 000 simbolių riba – techninė, ne turinio taisyklė; turinys įskaičiuojamas į kašto sąmatą | Priimta (Marijus, 2026-12-14) | Vienas paprastas laukas, kurį Marijus gali keisti be kodo; visas AI elgesys keičiamas vienu tekstu; audituojamas tik ilgis, ne turinys |
| D-048 | **Po sėkmingo login – pilna dokumento navigacija, ne Next client Router Cache.** `router.replace()` + `router.refresh()` galėjo parodyti tuščią admin apvalkalą iki rankinio refresh. Login forma dabar daro `window.location.replace(returnUrl)`; serveris iš karto gauna naują sesijos cookie ir surenderina apsaugotą layout'ą. Autentifikacijos mechanizmas (DB sesijos, Argon2id, CSRF) nesikeičia | Priimta (Marijus, 2026-12-14) | Vienas patikimas post-login perėjimas; jokių router cache race; returnUrl lieka sanitizuotas |
| D-049 | **PILOT 2026-12-14: BigSale atnaujintas iki `01ad3ba`, įjungtas realus OpenAI.** Išsaugoti 7 intake įrašai, 11 nuotraukų, admin `marijus@alfasis.lt` ir jo slaptažodis; seed nepaleistas. OpenAI raktas perduodamas tik worker'ui, modelis `gpt-6.2-sol`, promptas `openai-intake-v9`, AI atmintis – `app_meta.ai_memory`. `AI_ITEM_BUDGET_USD=0.50`; bendras laikinai `30.00 USD`, kol Marijus patvirtins galutinį. Web lieka `127.0.0.1:3030` už esamo reverse proxy, prieiga iš LAN išlaikyta; kitos sdr-node sistemos neliestos | Priimta (Marijus, 2026-12-14) | Serverio duomenys ir prisijungimas nepakeisti; Marijus gali iš karto testuoti sandėlyje; biudžeto klausimas lieka atviras atskiru susitarimu |
| D-050 | **Viena savininko administratoriaus tapatybė visose aplinkose.** DEV ir PILOT administratorius – `marijus@alfasis.lt`; abiejose aplinkose naudojamas tas pats Mariaus pasirinktas Argon2 slaptažodžio hash. DEV paskyros el. paštas pakeistas iš `admin@bigsale.local`, jos `id`, sesijos ir visi duomenys išsaugoti; PILOT hash nukopijuotas iš DEV, slaptažodis nebuvo keičiamas. Seed nenaudotas. Ateityje diegimai nekeičia savininko prisijungimo duomenų; slaptažodį keičia tik savininkas per `/admin/account` arba sąmoningai perkeliamas hash | Priimta (Marijus, 2026-12-14) | Skirtingos aplinkos nebeturi skirtingos admin tapatybės; nėra naujos autentifikacijos infrastruktūros; klaidos rizika – tik hash sinchronizavimo tvarka |

## 3. Pakeisti / atšaukti sprendimai

| ID | Ankstesnis sprendimas | Statusas | Kodėl |
|---|---|---|---|
| S-001 | Madų outlet'as kaip niša | Pakeista | BigSale – įvairių kategorijų nebrangių prekių parduotuvė |
| S-002 | 65 € AOV tikslas | Atšauktas | Skaičius buvo hipotezė, ne sprendimas |
| S-003 | Fiksuoti šriftai, spalvos, animacijų trukmė | Pakeista | Modern Pop patvirtintas (D-020) |
| S-004 | Absoliutus „jokių trečiųjų šalių servisų“ draudimas | Pakeista | LLM API leidžiamos; savas – tik commerce branduolys |
| S-005 | AI derybininkas kaip aktyvi funkcija | Atidėta | Reikia sell-through ir kainodaros duomenų |
| S-006 | „Daugiau nei 3 failai → ADR“ | Atšauktas | Failų skaičius neparodo sprendimo reikšmingumo |
| S-007 | 21 % PVM kaip standartinis visoms prekėms | Atidėta | Reikia buhalterijos atsakymo dėl naudotų prekių |
| S-008 | „Reikia laukti 30 dienų prieš mažinant kainą“ | Pakeista | Sumažinti galima bet kada; „ankstesnė kaina“ – mažiausia per 30 d. |
| S-009 | L3 be vartų / išimčių | Pakeista | L3 su kategorijų vartais, išimtimis ir periodiniu auditu |
| S-010 | Vieša kainų istorija / kainos kelias / kainų kritimai | Pakeista | D-021: neviešiname; vidinė istorija lieka |
| S-011 | Kilmės kortelė „Kodėl pigiau“ | Pakeista | D-022: būklė ir komplektacija – suskleistas blokas |
| S-012 | Next.js monolitas + Drizzle ORM | Pakeista | D-027: NestJS + Fastify API, Next.js web, Prisma |
| S-013 | BS-001 per JSON failus ir rankinius skriptus | Pakeista | D-029: reali admin sąsaja, DB ir storage |

## 4. Atidėti sprendimai

| ID | Sprendimas | Kada |
|---|---|---|
| A-001 | AI derybininkas / pasiūlymai | P3, turint duomenų |
| A-002 | Lojalumo programa | P4+ |
| A-003 | Atsiliepimai ir reitingai | P4+ |
| A-004 | EN kalba | P4+ |
| A-005 | B2B partijų portalas | P4+ |
| A-006 | Šokolado profilis | P4+ |
| A-007 | Aitvaro / POS integracija | P4+ |
| A-008 | Natūralios kalbos paieška | P2/P3 |

## 5. Atviri sprendimai

| ID | Klausimas | Blokuoja |
|---|---|---|
| O-003 | Ar Eimantas importuotojas? CE / WEEE / GPSR | Kategorijos, teisė |
| O-004 | PVM režimas naujoms ir naudotoms prekėms | Finansai |
| O-005 | Kokios kategorijos startui | Compliance, asortimentas |
| O-006 | Pristatymo kaina ir nemokamo pristatymo slenkstis | Vieneto ekonomika |
| O-007 | Kas dirbs adminu, kokie įrenginiai | Admin UX |
| O-008 | Atskira vieta internetinėms prekėms | Operacijos |
| O-011 | Ar reikia sąskaitų PDF MVP | Finansai |
| O-012 | Merchant Center feed formatas ir dažnis | P1 |
| O-013 | 2A biudžeto ($5) patvirtinimas | BS-001 2A |
| O-014 | OpenAI organizacija/projektas, EU data residency ir duomenų saugojimo sąlygos | BS-001 2A |

> **O-013 išspręstas 2026-12-11 (Marijus / Današas):** biudžetas patvirtintas – **$0,50 vienos prekės apdorojimui**, **$5 visam pradiniam eksperimentui**; ribos realiai kontroliuojamos prieš kvietimą (D-041).

> O-009 (nuotraukų saugykla) ir O-010 (auth) išspręsti BS-003: **D-033** (local volume, S3 vėliau) ir **D-032** (savos DB sesijos). O-014 preliminariai patikrinta 2026-12-10: ES rezidencija egzistuoja, bet reikia atskiro ES projekto, vaizdų įvesties patvirtinimo ir +10 % kainos; detalesnė analizė – `docs/tasks/BS-001-2A-READINESS.md` §2.1. Sprendimas lieka atviras ir neblokuoja BS-002.

> O-001 (LLM tiekėjas/modelis) ir O-002 (search) išspręsti **D-028**.

## 6. Kaip keisti sprendimą

1. Naujas ID su data ir statusu.
2. Jei keičia ankstesnį – senajame įrašoma „Pakeista D-XXX“.
3. Atnaujinamas susijęs dokumentas (PRODUCT / ARCHITECTURE / BACKLOG).
4. Jei keičiasi apimtis – atnaujinamas ROADMAP.
