# AGENTS.md

> **Kas tai:** šio repo agentų darbo sutartis. Skaitoma prieš bet kokį darbą.
> **Galioja:** visiems agentams ir žmonėms, dirbantiems `bigsale` repo.
> **Atnaujinta:** 2026-12-09

---

## 0. Pirmiausia perskaityk

1. Šį failą iki galo.
2. `docs/00-PROJECT.md` – ką statome ir kodėl.
3. `docs/01-PRD.md` – ką turi daryti produktas.
4. `docs/02-ARCHITECTURE.md` – kaip jis sudėtas.
5. `docs/04-QUALITY.md` – kokybės vartai, kurių negalima apeiti.
6. `docs/06-DECISIONS.md` – jau priimti sprendimai; neperpildyk jų savo nuomone.

Jei dokumentai prieštarauja vienas kitam – sustok ir pranešk. Nepasirink „patogesnio“ varianto tyliai.

## 1. Projekto kontekstas

**BigSale** – mobilus pirmiausia kuruojamo madų outlet'o el. parduotuvė Lietuvai. Savas commerce branduolys (Next.js 16 + PostgreSQL 18), self-hosted VPS, jokių trečiųjų šalių parduotuvės platformų ar sekimo skriptų. Išoriniai – tik mokėjimai (Stripe, Paysera, PayPal) ir siuntų teikėjai per adapterius.

**Dabartinė būsena:** dokumentacijos etapas. Kodo dar nėra; komandos žemiau – sutartis, kurią įgyvendins M0 etapas.

## 2. Dokumentų autoritetas

Kai kyla konfliktas, prioritetas:

1. `AGENTS.md` (šis failas) – darbo taisyklės.
2. `docs/06-DECISIONS.md` – priimti sprendimai.
3. `docs/01-PRD.md` – funkciniai reikalavimai.
4. `docs/02-ARCHITECTURE.md` – techninė sandara.
5. `docs/03-DESIGN-SYSTEM.md` – UI/UX taisyklės.
6. `docs/04-QUALITY.md` – biudžetai ir vartai.
7. `docs/05-ROADMAP.md` – eiliškumas.
8. `docs/00-PROJECT.md` – vizija.
9. `docs/07-GLOSSARY.md` – terminai.

Sprendimas, kurio nėra dokumentuose, nėra „laisvas“ – jis fiksuojamas ADR arba užduodamas klausimas.

## 3. Komandos

```bash
pnpm install            # priklausomybės
pnpm dev                # Next.js dev server (localhost:3000)
pnpm build              # produkcinis build
pnpm start              # produkcinis serveris
pnpm typecheck          # tsc --noEmit
pnpm lint               # ESLint
pnpm test               # Vitest (unit + integration)
pnpm test:e2e           # Playwright
pnpm db:generate        # Drizzle migracijos generavimas
pnpm db:migrate         # migracijų taikymas
pnpm db:seed            # demo duomenys
docker compose up -d    # web + db + caddy lokaliai
```

> Šios komandos bus sukurtos M0. Jei komandos nėra – tai M0 trūkumas, ne priežastis apeiti procesą.

## 4. Repo struktūra

Žr. [docs/02-ARCHITECTURE.md §4](docs/02-ARCHITECTURE.md#4-repo-struktūra). Trumpai:

- `src/app/[locale]/` – storefront (RSC).
- `src/app/admin/` – admin panelė.
- `src/app/api/` – webhook'ai, health, analytics.
- `src/components/ui|storefront|admin/` – komponentai pagal priklausomybę.
- `src/db/schema|queries/` – Drizzle schema ir užklausos.
- `src/lib/*` – domeno servisai (auth, payments, shipping, email, search…).
- `content/` – MDX puslapiai.
- `docs/` – šie dokumentai.

## 5. Darbo eiga

1. **Perskaityk** susijusius dokumentus ir esamą kodą (ne spėliok).
2. **Suformuluok** užduotį: ką keisi, kokie priėmimo kriterijai, kokie failai.
3. **Parašyk planą** – 3–7 žingsniai; jei keičiasi > 3 failai arba architektūra – pirmiau ADR.
4. **Įgyvendink** mažais, testuojamais žingsniais.
5. **Patikrink**: typecheck → lint → test → build → (jei UI) E2E/a11y.
6. **Atnaujink dokumentus**, jei keitėsi elgsena, sprendimas ar apimtis.
7. **Pranešk** §17 formatu.

Nedaryk kelių nesusijusių pakeitimų viename PR. Jei užduotis didelė – skaidyk.

## 6. Kodo taisyklės

- **TypeScript strict.** Jokių `any`; nežinomam tipui – `unknown` + narrowing. Non-null assertion (`!`) – tik su komentaru, kodėl saugu.
- **Server Components pagal nutylėjimą.** `'use client'` – tik lapeliuose, kuriems reikia būsenos/efektų. Nesikelsk duomenų katalogo puslapiuose kliente.
- **Mutacijos – Server Actions.** Route handlers – tik webhook'ams, health ir analytics. Jokių „API dėl API“.
- **Validacija – Zod** ties kiekviena riba (forma, route handler, webhook payload, env).
- **Klaidos:** laukiamos klaidos – kaip grąžinama reikšmė (`{ ok: false, code, message }`), netikėtos – `throw` ir loguojamos su `requestId`.
- **Pavadinimai** – pagal [docs/07-GLOSSARY.md](docs/07-GLOSSARY.md). Kodas ir komentarai – anglų k.; UI tekstai – lietuvių k. ir tik iš `messages/`.
- **Failai** – `kebab-case`, komponentai – `PascalCase`, server actions – `camelCase` veiksmažodis + objektas.
- **Stilius** – Tailwind utilitės + CSS kintamieji; jokių inline spalvų; `cn()` pagalbinė funkcija.
- **Priklausomybės** – nauja runtime priklausomybė tik su ADR; jei > 20 KB gzip – pagrįsti biudžete.
- **Jokio dead code, jokių „TODO“ vartotojo sąsajoje, jokių komentuotų blokų.**

## 7. Duomenų taisyklės

- **Pinigai – tik sveikieji centai** (`integer`), EUR, bruto su PVM. Jokio `float`, jokio `Number` skaičiavimo su trupmenomis.
- **Kainos niekada neimamos iš kliento.** Serveris perskaičiuoja krepšelį kiekvieno checkout'o metu.
- **Užsakymas – immutable snapshot.** Produkto pavadinimas, variantas, kaina, PVM įrašomi į `order_items`.
- **Likutis – tik transakcijoje** su atominiu `UPDATE … WHERE available >= $1`.
- **Rezervacija – 15 min.**; atlaisvinama TTL darbu arba rankiniu veiksmu.
- **Migracijos – tik į priekį.** Destruktyvūs pakeitimai – dviem etapais (pridėti → pereiti → pašalinti).
- **Laikas – UTC** (`timestamptz`); atvaizdavimas – `Europe/Vilnius`.
- **Šalinimas** – soft delete ten, kur istorija svarbi; jokio `DELETE` be priežasties.
- **Jokių DB užklausų iš kliento** ir jokių slaptų ID viešuose URL.

## 8. Saugumo taisyklės

- Niekada necommit'ink `.env`, raktų, slaptažodžių, produkcijos duomenų.
- Niekada nelogink asmens duomenų, mokėjimo duomenų, sesijų tokenų.
- Webhook'ai: parašo verifikacija **prieš** DB rašymą; idempotencija per `webhook_events`.
- Server Actions: validuok `Origin`/`Sec-Fetch-Site`; nejunk CSRF „vėliau“.
- Įkėlimai: MIME + dydis + `sharp` perkodavimas + EXIF šalinimas.
- `returnUrl` – tik allowlist; jokio atviro redirect.
- Rate limiting – prisijungimas, registracija, reset, paieška, checkout.
- Admin – 2FA, sesijos timeout, audit log.
- CSP – nonce; jokių `unsafe-inline`/`unsafe-eval` produkcijoje.
- Saugumo testai – privalomi keičiant auth, mokėjimus, užsakymų būseną.

## 9. Našumo taisyklės

- Biudžetai – [docs/04-QUALITY.md §2](docs/04-QUALITY.md#2-našumo-biudžetai). Viršijimas – blokuojantis.
- LCP vaizdas – `priority`/`fetchpriority="high"`, niekada `loading="lazy"`.
- Visi vaizdai – `next/image` su teisingais `sizes`; jokių neoptimizuotų PNG/JPEG.
- Šriftai – tik `next/font/local`; jokių CDN.
- Jokių trečiųjų šalių skriptų. Jei atrodo, kad „reikia“ – pirmiau ADR.
- Kliento komponentai – kuo mažesni; jokio didelio UI rėmo be pagrindimo.
- Kiekvienas PR su UI – Lighthouse CI rezultatas aprašyme.

## 10. Prieinamumo taisyklės

- Semantinis HTML pirmiausia; `div` – tik kai nėra prasmės.
- Kiekvienas interaktyvus elementas – klaviatūra, matomas fokusas, 44 px tikslas.
- Formos: etiketė + `aria-describedby` klaidai; klaidos – tekstu.
- Spalva niekada viena neperduoda reikšmės.
- `prefers-reduced-motion` gerbiamas.
- Lipnios juostos nepadengia fokusuoto elemento.
- Kiekvienas UI PR – axe rezultatas; „serious“/„critical“ – blokuoja.

## 11. Testavimas

- Nauja logika – unit testas; nauja DB užklausa – integracinis; pakeistas checkout'as – E2E.
- Kiekvienas bug fix – regression testas.
- Testai turi būti deterministiniai; jokio `sleep` be priežasties.
- Testiniai duomenys – per `seed.ts` arba fixtures, ne produkcijos kopija.
- Mokėjimai – tik sandbox raktai; webhook'ai – su `stripe trigger` arba rankiniu payload'u.

## 12. Definition of Done

Žr. [docs/04-QUALITY.md §8](docs/04-QUALITY.md#8-definition-of-done). Trumpai: veikia, ištestuota, biudžetuose, be a11y klaidų, dokumentuota, be naujų priklausomybių be ADR.

## 13. Dokumentacijos ir sprendimų keitimas

- Architektūros, apimties ar UX principų pakeitimas – naujas ADR `docs/06-DECISIONS.md`.
- PRD keičiamas, kai keičiasi funkcija ar priėmimo kriterijai.
- Design system keičiamas, kai keičiasi tokenas, komponentas ar pattern.
- Jei keitimas liečia kelis dokumentus – atnaujink visus tame pačiame PR.
- Dokumentai rašomi lietuviškai; kodas – angliškai.

## 14. Ko nedaryti (hard no)

- ❌ Shopify, WooCommerce, Medusa, BigCommerce, jokia SaaS commerce platforma.
- ❌ Trečiųjų šalių JS: chat, pikseliai, A/B, žemėlapiai, CDN šriftai, analitika.
- ❌ Kliento pusėje skaičiuoti kainas, mokesčius ar likučius kaip tiesą.
- ❌ `any`, `@ts-ignore`, išjungti ESLint taisyklę be pagrindimo.
- ❌ Praleisti testus ar a11y, kad „spėtume“.
- ❌ Commit'inti `.env`, raktus, produkcijos duomenis.
- ❌ Destruktyvios migracijos be dviejų etapų.
- ❌ Force push į `main`.
- ❌ Keisti mokėjimų/uzsakymų būsenų logiką be ADR ir testų.
- ❌ Netikri `AggregateRating` ar išgalvoti atsiliepimai.
- ❌ Autentifikacijos tokenai `localStorage`.
- ❌ „Laikinai“ apeiti biudžetus be įrašyto termino.

## 15. Darbas keliems agentams

- Prieš pradėdamas paskelbk, kuriuos failus/katalogus imsi.
- Neliestų tų pačių failų lygiagrečiai; jei būtina – susitark ir daryk mažais žingsniais.
- Baigęs paleisk `typecheck`, `lint`, `test` ir, jei aktualu, `build`.
- Lead agentas peržiūri diff'ą ir paleidžia pilną patikrą prieš merge.
- Konfliktą sprendžia lead, ne „paskutinis įrašęs“.

## 16. Commit ir PR

- Commit'ai: `type(scope): aprašymas` (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`).
- Vienas commit – viena loginė mintis; jokio „wip“ į `main`.
- PR aprašyme: **Ką**, **Kodėl**, **Kaip patikrinta**, **Rizika**, **Dokumentai**.
- PR neturi mažinti testų aprėpties ar biudžetų.
- Review – ne formalumas: tikrink elgseną, ne tik stilių.

## 17. Ataskaitos formatas

Baigęs darbą, visada rašyk:

```
## Ką pakeičiau
- …

## Kaip patikrinau
- `pnpm typecheck` – ok
- `pnpm test` – N testų, 0 klaidų
- (jei UI) Lighthouse / axe – rezultatai

## Rizikos / pastabos
- …

## Dokumentai
- Atnaujinta: …
```

Nerašyk „viskas veikia“, jei nepaleidai patikrų. Nerašyk „turėtų veikti“.

## 18. Kai trūksta informacijos

1. Paieškok atsakymo dokumentuose.
2. Jei nėra – suformuluok vieną konkretų klausimą savininkui.
3. Jei atsakymo negalima gauti dabar – užfiksuok prielaidą `docs/06-DECISIONS.md` „Atviri sprendimai“ ir tęsk tik su ta prielaida.
4. Niekada neišgalvok verslo taisyklės (pristatymo kainos, grąžinimo termino, PVM) tyliai.
