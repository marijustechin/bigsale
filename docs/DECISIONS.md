# DECISIONS.md

> **Sprendimų žurnalas.** Fiksuoja, ką nusprendėme ir kodėl. Neužgožia `PRODUCT.md`.
> **Versija:** 2.1 · **Data:** 2026-12-10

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
| O-001 | LLM tiekėjas ir modelis | BS-001 |
| O-002 | Search API vs savas sprendimas | BS-001 |
| O-003 | Ar Eimantas importuotojas? CE / WEEE / GPSR | Kategorijos, teisė |
| O-004 | PVM režimas naujoms ir naudotoms prekėms | Finansai |
| O-005 | Kokios kategorijos startui | Compliance, asortimentas |
| O-006 | Pristatymo kaina ir nemokamo pristatymo slenkstis | Vieneto ekonomika |
| O-007 | Kas dirbs adminu, kokie įrenginiai | Admin UX |
| O-008 | Atskira vieta internetinėms prekėms | Operacijos |
| O-009 | Nuotraukų saugykla: local vs S3/MinIO | M0 |
| O-010 | Auth: savas vs biblioteka | M0 |
| O-011 | Ar reikia sąskaitų PDF MVP | Finansai |
| O-012 | Merchant Center feed formatas ir dažnis | P1 |

## 6. Kaip keisti sprendimą

1. Naujas ID su data ir statusu.
2. Jei keičia ankstesnį – senajame įrašoma „Pakeista D-XXX“.
3. Atnaujinamas susijęs dokumentas (PRODUCT / ARCHITECTURE / BACKLOG).
4. Jei keičiasi apimtis – atnaujinamas ROADMAP.
