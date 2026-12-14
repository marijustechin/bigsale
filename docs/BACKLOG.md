# BACKLOG.md

> **Funkcijos ir idėjos.** Prioritetai – hipotezės, ne įsipareigojimai. Produkto tiesa – `PRODUCT.md`.
> **Versija:** 2.3 · **Data:** 2026-12-11

---

## 1. Prioritetai

| ID | Funkcija | Prioritetas | Pastaba |
|---|---|---|---|
| B-001 | AI prekių identifikavimas | P0 | BS-001 |
| B-002 | AI aprašymai ir atributai | P0 | BS-001 |
| B-003 | AI rinkos kainų tyrimas | P0 | BS-001 |
| B-004 | Fotografavimo sąsaja | P0 | Mobile capture |
| B-005 | Katalogas ir patraukli parduotuvė | P0 | Realizuota BS-006: Modern Pop v2 vitrina su realiomis prekėmis |
| B-006 | Prekių vietos ir identifikavimas | P0 | Grupės ID / QR |
| B-007 | Krepšelis, užsakymai, mokėjimai | P0 | Fazė 1 |
| B-008 | **Vidinė** kainų istorija | P0 | Nuo pirmos dienos; nepublikojama |
| B-009 | Būklės informacija | P0 | Paprastas PDP blokas |
| B-010 | Kiekio ir krepšelio akcijos | P1 | Fazė 2 |
| B-011 | Automatinė kainodaros politika | P1 | Fazė 3 |
| B-012 | Merchant Center | P1 | Iki komercinio paleidimo |
| B-013 | Balso pastabos | P1 | Admin |
| B-014 | Užsigulėjusių prekių išpardavimas | P1 | Vidinė taisyklė, ne viešas kainų kritimas |
| B-015 | Partijų ekonomikos suvestinė | P1 | Savininko kokpitas |
| B-016 | BigSale radaras | P2 | Nepatenkinta paklausa |
| B-017 | AI komercijos vadybininkas | P2 | Ataskaita, ne prašymai |
| B-018 | Masinis pakavimo sąrašų importas | P2 | PDF / nuotraukos |
| B-019 | Natūralios kalbos paieška | P2 | Vėliau |
| B-020 | AI derybininkas | P3 | Atidėta |
| B-021 | Šokolado meistrų parduotuvė | P3 | Reuse testas |
| B-022 | Komercinės kolekcijos | P1 | Savaitės akcijos, biudžetas, prekės ženklai |
| B-023 | Mėgstamos | P1 | Išsaugotų prekių sąrašas |
| B-024 | Kelių nuotraukų galerija | P0 | PDP; pagrindinė + detalės |
| B-025 | Būklės testų žurnalas | P0 | Tik faktiniai fiziniai testai |
| B-026 | Svarbūs defektai virš CTA | P0 | Prieš pirkimo veiksmą |
| B-027 | Admin intake UI | P0 | Kamera / galerija, kelios nuotraukos, „kitas“ |
| B-028 | BS-001 laboratorija | P0 | Realizuota: run'ai, šaltiniai, kaštai, mock adapteris. **Etalonas, A/B/C ir anketos – neprivalomi (D-040)**; toliau – BS-005 OpenAI adapteris ir prekės kortelė |
| B-029 | OpenAI adapteris + biudžeto guard | P0 | Realizuota (BS-005): `gpt-6.2-sol`, `web_search`, `AI_ENABLED`, rezervacija prieš kvietimą (D-041). Realus ARNE paleidimas atliktas 2026-12-11, promptas užšaldytas (D-042) |
| B-030 | Nuotraukų rikiavimo UX horizontalioje peržiūroje | P3 | „Aukštyn/Žemyn“ nelogiški horizontaliame tinklelyje; ateityje drag & drop arba pagrindinės nuotraukos pasirinkimas. Užregistruota 2026-12-11, dabar netaisoma. |
| B-031 | Prekių katalogas ir vitrina | P0 | Realizuota BS-006: `products`, automatinis AI po įkėlimo, publikavimo vartai, `/`, `/prekes`, `/prekes/[id]` |
| B-032 | Admin katalogo korekcija ir slėpimas | P0 | Realizuota BS-006: `/admin/products`, `/admin/products/[id]`, `PUT` / `PATCH status` |
| B-033 | AI atmintis | P0 | Realizuota BS-007: `/admin/settings`, `app_meta.ai_memory`, pridedama prie kiekvienos prekės AI užklausos |

P0 – pagrindas ir pirmi bandymai. P1 – komerciniam paleidimui. P2 – augimas. P3 – vėliau.

## 2. Idėjos, kurias verta turėti galvoje

| ID | Idėja | Vertė | Statusas |
|---|---|---|---|
| I-001 | Būklės ir komplektacijos blokas | Pasitikėjimas, mažiau grąžinimų | P0, suskleistas PDP blokas |
| I-002 | Kainos kelias (Price Path) | Sąžiningumas, teisė | Atmesta (D-021) |
| I-003 | Kilmės kortelė „Kodėl pigiau“ | Sąžiningumas | Atmesta (D-022) |
| I-004 | Biudžeto kolekcijos | Atradimas | P0 |
| I-005 | Išmanusis krepšelis | AOV, nemokamas pristatymas | P1 |
| I-006 | Dienos lašas | Įprotis, sugrįžimas | P1 |
| I-007 | Foto treneris | Nuotraukų kokybė | P1 |
| I-008 | Balso defektų pastabos | Admin efektyvumas | P1 |
| I-009 | Dublikatų detektorius | Duomenų kokybė | P1 |
| I-010 | Partijos kokpitas | Sprendimai | P1 |
| I-011 | Periodinis auditas | Kokybė be peržiūros | P1 |
| I-012 | Grąžinimo ratas | Vertės atgavimas | P1 |
| I-013 | Rinkinio kūrėjas | AOV | P2 |
| I-014 | Kainos kritimo pranešimai | Sugrįžimas | Atmesta (D-021) |
| I-015 | AI merchandising | Automatinės kolekcijos | P2 |
| I-016 | Radaras | Nepatenkinta paklausa | P2 |
| I-017 | AI komercijos vadybininkas | Automatizuota prekyba | P2 |
| I-018 | Natūralios kalbos paieška | Atradimas | P3 |
| I-019 | Pakavimo sąrašų importas | Admin efektyvumas | P3 |
| I-020 | AI derybininkas | Sell-through | P3, atidėta |
| I-021 | Prekės ženklų naršymas | Atradimas | P1 |

## 3. Ateities galimybės

- B2B partijų pardavimas perpardavėjams.
- Šokolado meistrų profilis.
- Aitvaro / POS integracija.
- EN kalba.
- Mobilioji programėlė / PWA.
- Live shopping / video.
- Lojalumo programa.
- Dovanų kuponai.
- Atsiliepimai ir reitingai.
- Merchant Center + UCP / agentinė prekyba.
- Automatinės siuntų etiketės.
- Sandėlio vietų optimizavimas.

## 4. Kaip pridėti idėją

1. Įrašyk į lentelę su ID, verte ir statusu.
2. Jei idėja keičia produkto apimtį – `DECISIONS.md`.
3. Jei ji jau įgyvendinama – perkelk į `ROADMAP.md` arba `tasks/`.
4. Nepalik dublikatų `PRODUCT.md`.

## 5. Ko sąmoningai nedarome

- Universalaus konstruktoriaus, temų variklio.
- Marketplace / kelių pardavėjų.
- ERP / WMS / POS.
- AI pokalbių roboto pirkėjams.
- Lojalumo / atsiliepimų MVP.
- Savo mokėjimų ar siuntų tinklo.
