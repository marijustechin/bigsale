# PRODUCT.md

> **BigSale – kanoninis produkto dokumentas**
> **Versija:** 2.2
> **Data:** 2026-12-11
> **Būsena:** Modern Pop patvirtintas; BS-006 riba – katalogas ir vitrina be krepšelio / mokėjimų
> **Autoritetas:** produkto klausimais šis dokumentas viršesnis už kitus `docs/` failus. Kiti dokumentai jį papildo, bet nekartoja.

**Kas atsako į ką:**
- **PRODUCT.md** – ką kuriame, kam ir kodėl.
- **docs/ARCHITECTURE.md** – kaip sistema sudaryta.
- **docs/DESIGN.md** – kaip ji atrodo ir veikia.
- **docs/QUALITY.md** – kokie kokybės vartai.
- **docs/ROADMAP.md** – kokia tvarka einame.
- **docs/DECISIONS.md** – kokie sprendimai priimti.
- **docs/BACKLOG.md** – ką darome ir kokiomis idėjomis tikime.
- **docs/tasks/** – konkrečios užduotys ir įrodymai.

**Žymėjimas:** ✅ patvirtinta · 🟡 siūloma · ❓ atvira · 🔮 ateitis.

---

## 1. Esmė

**BigSale – vieno pardavėjo nebrangių prekių išparduotuvė, kurioje darbuotojas nufotografuoja prekę, o sistema ją identifikuoja, aprašo, įkainoja ir publikuoja; pirkėjas gauna sąžiningai įvertintą daiktą už gerą kainą.**

Tai ne marketplace'as, ne universali platforma, ne madų outlet'as. Tai **internetinė išparduotuvė su AI administravimu**.

> BigSale nėra pigių daiktų sąrašas. Tai vieta, kur žmogus eina ieškoti, randa dažniau nei tikėjosi ir gali pasitikėti tuo, ką gauna.

**Nekuriame:** SaaS platformos, marketplace'o, universalaus konstruktoriaus, ERP/WMS/POS, AI pokalbių roboto pirkėjams, atsiliepimų/lojalumo/daugiakalbystės MVP, savo mokėjimų ar siuntų tinklo.

## 2. Problema ir proga

Pirkėjas, ieškantis nebrangių prekių, renkasi tarp Vinted (gera pasiūla, bet žmonių tarpusavio prekyba ir skirtinga kokybė), Temu (pigu, bet ilgas pristatymas ir netikrumas), Skelbiu.lt (skelbimų lenta, ne parduotuvė) ir fizinės parduotuvės (ribotas asortimentas). Jis nori **pigaus, bet ne loterijos**.

Pardavėjas gauna mišrias partijas: šimtus skirtingų prekių, dažnai po vieną vienetą. Kiekvienos aprašymas rankiniu būdu yra lėtas ir brangus. Būtent čia AI duoda ekonominę vertę.

✅ Nuo 2026-07-01 ES panaikino €150 muito lengvatą mažos vertės siuntoms ir įvedė 3 € muitą už kiekvieną prekę ([European Commission](https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1491)). Tai brangina smulkias siuntas iš Kinijos ir didina vietinio sandėlio vertę.

## 3. Auditorija

### Pirkėjai

| Segmentas | Ko ieško | Ko bijo |
|---|---|---|
| Biudžeto šeima | Namų reikmenų, virtuvės, smulkios technikos | Kad daiktas neveiks ar bus sugadintas |
| Studentas | Drabužių, aksesuarų, dekoro, dovanų | Kad „pigus“ reiškia „vienkartinis“ |
| Meistras / DIY | Įrankių, dalių, priedų | Kad trūks komplektacijos |
| Medžiotojas | Netikėtų pasiūlymų, gerų kainų | Kad akcija netikra |
| Mažo miesto pirkėjas | Viską, ko nėra vietoje | Kad reikės važiuoti ar ilgai laukti |

Pagrindinė auditorija – **LT mažmeniniai pirkėjai, ieškantys nebrangių prekių ir gerų pasiūlymų**. ✅

### Administratorius

Ne IT specialistas. Fiziškai dirba sandėlyje: priima, fotografuoja, pakuoja, siunčia, atsako klientams. Naudojasi telefonu, dažnai viena ranka, kartais su prastu internetu. **Admin UX turi būti ne prastesnis už pirkėjo UX.**

## 4. Vertė ir pozicionavimas

> **Geros prekės už mažesnę kainą – sąžiningai aprašytos, greitai pristatytos, be loterijos.**

| Dimensija | Vinted | Temu | Skelbiu.lt | **BigSale** |
|---|---|---|---|---|
| Pardavėjas | Daug privatčių | Platforma | Daug privatčių | **Vienas atsakingas** |
| Būklė | Pardavėjo žodis | Nežinoma | Pardavėjo žodis | **Standartizuota + įrodymai** |
| Krepšelis | Vienas pardavėjas | Viena platforma | Nebūna | **Skirtingos kategorijos kartu** |
| Pristatymas | Pardavėjo | Ilgas, muitas | Savarankiškai | **Vietinis, 1–3 d.** |
| Grąžinimas | Sunku | Sudėtinga | Dažnai ne | **Aiškus procesas** |

🟡 **„Pigiausia“ nėra strategija.** Prieš Vinted dėvėtų drabužių kaina nelaimėsime. Laimime stock'u, technika, pažeistomis pakuotėmis, patikimumu ir greičiu. Dėvėti drabužiai – srauto magnetas, bet marža greičiausiai ateis iš kitur. Tai reikia patikrinti su realia Eimanto asortimento struktūra.

### 4.1 Komercinė filosofija

✅ **BigSale – išparduotuvė, parduodanti prekes patraukliomis kainomis.** Nereikia aiškinti, „kodėl pigu“, ir neugdome pirkėjų įpročio laukti, kol prekė atpigs.

- Nėra viešos kainų istorijos, „kainos kelio“, „kodėl pigiau“ bloko ar „kainų kritimų“ srauto.
- Nuolatinis viešas kainų mažėjimas nesudaro įspūdžio, kad prekė nepaklausi.
- Akcijos ir nuolaidos – kampanijos, ne nuolatinė vieša kainodaros mechanika.
- **Vidinė automatinė kainodara ir vidinė kainų istorija išlieka** – auditui, teisei ir sprendimams. Jos nepublikojamos.
- Būklė, defektai, komplektacija ir patvirtinti testai rodomi sąžiningai, bet PDP pirmiausia yra prekė, kaina, aprašymas, savybės ir pirkimas.

## 5. Principai

1. **Mobile-first abiem pusėms** – pirkėjui ir darbuotojui.
2. **AI-first administravimas** – AI atlieka skaitmeninį darbą, žmogus – fizinį ir sprendimų reikalaujantį.
3. **Trust first** – sąžininga būklė, faktai, kaina ir grąžinimas yra branduolys.
4. **Discovery-led** – asortimentas yra turinys; parduotuvė kviečia naršyti.
5. **Vienas pardavėjas, vienas krepšelis, vienas grąžinimas.**
6. **Greitis yra funkcija** – ir svetainėje, ir administrave.
7. **Sąžininga komercija** – jokių netikrų laikmačių, išpūstų kainų, melagingų likučių.
8. **Reusable by design** – bendras branduolys, skirtingi verslo profiliai.
9. **Paprastumas** – kiekviena funkcija turi užsidirbti savo vietą.
10. **Malonumas** – parduotuvė turi būti velniškai patraukli, ne tik protinga.

## 6. Šešios kryptys

| Kryptis | Pažadas | Pagrindinė metrika |
|---|---|---|
| **Smart Shopping** | „Randi daugiau, nei tikėjaisi“ | Konversija, AOV, sugrįžimas |
| **Smart Administration** | „Fotografuoji – sistema padaro likusį darbą“ | Laikas prekei, auto-publish %, kritinės klaidos |
| **Smart Commerce** | „Kaina ir akcija dirba pačios“ | Marža, sell-through, partijos atsipirkimas |
| **Smart Operations** | „Sandėlis ir siuntos be chaoso“ | Paėmimo tikslumas, laikas užsakymui |
| **Trust Layer** | „Žinai, ką gauni“ | Grąžinimai dėl defektų, pretenzijos |
| **Reusable Commerce Core** | „Branduolys, pritaikomas kitam verslui“ | Laikas paleisti antrą parduotuvę |

## 7. AI autonomija

✅ LLM – išorinės API per adapterį. Self-hosted modelis – ne šiame etape.

### 7.1 Tikslas – L3

✅ Galutinis tikslas: sistema savarankiškai identifikuoja, tiria, aprašo, kategorizuoja, įkainoja ir publikuoja. Darbuotojas pateikia nuotraukas, etiketes, barkodus ir, kai būtina, fizinio patikrinimo informaciją.

✅ Eksploatacijoje **nuolatinio žmogaus patvirtinimo nėra**. Automatinės validacijos, saugos taisyklės ir išimčių valdymas – priimtini.

✅ **AI administravimas nėra antras etapas.** Tai pirmoji technologinė hipotezė, kurią tikriname prieš statydami visą parduotuvę (žr. ROADMAP).

### 7.2 Autonomijos vartai

AI publikuoja be žmogaus, jei praeina:

| Vartai | Tikrina |
|---|---|
| Identitetas | Barkodas / modelis / prekės ženklas su pakankamu pasitikėjimu |
| Faktai | Kiekviena specifikacija turi šaltinį arba „nežinoma“ |
| Sauga | Elektros, baterijų, vaikų, cheminių medžiagų vėliavos |
| Kaina | Politikos ribose |
| Kategorija | Leidžia autonominį publikavimą |
| Nuotraukos | Pakankama kokybė, defektų artiniai |
| Teisė | Prekė ne restricted |

### 7.3 Klaidų klasės

🟡 Vieno bendro „2 % klaidų“ rodiklio nepakanka. Skiriame:

| Klasė | Pavyzdžiai | Pasekmė |
|---|---|---|
| **Kritinė** | Neteisingas modelis, išgalvota specifikacija, pavojinga prekė, neteisinga būklė, kaina už politikos ribų | Blokuoja publikavimą / nedelsiant taisoma |
| **Nekritinė** | Aprašymo stilius, SEO formuluotė, trūkstamas neesminis atributas | Registruojama, taisoma periodiškai |

Metrikos skaičiuojamos atskirai. Kritinių klaidų tikslas – **0 tolerancijos**, ne 2 %.

### 7.4 Atsparumas

✅ Vienos prekės klaida nestabdo likusio srauto. Kiekviena prekė – atskiras darbas, retry tik laikinoms klaidoms, po to – išimtis žmogui.

### 7.5 Faktai vs. turinys

✅ Aprašymą generuoti galima. Faktų ir specifikacijų – ne. Nežinoma – `null` / „Nežinoma“, o ne išgalvota reikšmė. Kiekvienas faktas turi šaltinį.

### 7.6 Periodinis auditas

✅ Auditas – kokybės kontrolė, ne nuolatinė operacinė našta. Periodiškai (pvz., mėnesį), imtis pagal kategorijos riziką ir klaidų istoriją. Auditas neblokuoja publikavimo.

### 7.7 Pilotas

✅ Testavimo laikotarpiu žmogus vertina AI rezultatus. Tai kalibravimas, ne nuolatinė gamybinė peržiūra. Piloto apimtis ir kriterijai – `docs/tasks/BS-001-AI-INTAKE-LAB.md`.

### 7.8 Neparduodamos prekės

✅ Saugos abejonė = neparduodama. Žyma „dalims“ nesuteikia leidimo parduoti nesaugią prekę.

- **Įprastas gaminio saugos įspėjimas** (pvz., „smulkios detalės“, „10+“, „suaugusiojo priežiūra“) nėra saugos abejonė – jis rodomas pirkėjui ir netrukdo parduoti.
- Elektros sauga, baterijos, vaikų, cheminės prekės – vertinamos konkrečiai pagal prekę, ne pagal kategorijos draudimą.
- Sprendžia konkretus, pagrįstas saugos defektas + žmogus; jokių automatinių kategorijų išimčių.
- Prekė su galimu saugos defektu – nurašoma arba utilizuojama, ne „dalims“.
- Politika peržiūrima su teisininku prieš paleidžiant.

### 7.9 AI atmintis

✅ Administratorius turi vieną lauką „AI atmintis“, kuriame gali įrašyti nuolatinius nurodymus AI (tonas, frazės, ką pabrėžti). Tekstas saugomas PostgreSQL ir pridedamas prie kiekvienos prekės AI užklausos; pakeitimai įsigalioja iš karto.

- Tai vienas tekstas, ne atskira žinių bazė, ne vektoriai ir ne RAG.
- Atmintis yra administratoriaus atsakomybė; ji negali panaikinti publikavimo vartų ar saugos reikalavimų.
- Turinys nepatenka į pirkėjo kortelę.

## 8. Katalogas ir duomenų modelis (konceptualus)

### 8.1 Keturi įrašų tipai

✅ Katalogas neapsiriboja vienetinėmis prekėmis.

| Tipas | Pavyzdys | Likutis | Būklė |
|---|---|---|---|
| Unikalus daiktas | Konkreti striukė | 1 | Individuali |
| Pasikartojantis identiškas | 20 vienodų keptuvių | N | Bendra partijai |
| Variantinis | Marškinėliai S/M/L | Pagal variantą | Bendra modeliui |
| Rinkinys / partija | 25 kg maišas, įrankių rinkinys | 1 arba N | Bendra |

### 8.2 Partija, įrašas, vienetas

- **Partija** – pirkimo vienetas: tiekėjas, data, kiekis, savikaina, pakavimo sąrašas.
- **Įrašas** – pardavimo vienetas, kurį mato pirkėjas.
- **Vienetas** – fizinis daiktas su savo būkle, nuotraukomis ir vieta.

🟡 Modelio specifikacijos gali būti bendros 50 vienodų prekių, bet **fizinė būklė – individuali**. To negalima automatiškai kopijuoti.

### 8.3 Būklė ≠ priežastis

✅ Būklė apibūdina daiktą. Priežastis paaiškina, kodėl jis pigesnis.

**Būklės lygiai (siūlomi):** Nauja · Kaip nauja · Labai gera · Gera · Patenkinama · Su trūkumais · Dalys / neveikia.

**Priežastys:** sandėlio likutis · pažeista pakuotė · ankstesnė kolekcija · naudota · kosmetinis defektas · funkcinis defektas · nepilna komplektacija · grąžinta prekė.

**Taisyklė:** būklė ≤ tikrovė. Niekada nevertinti aukščiau, nei yra.

### 8.4 Adaptyvus priėmimas

🟡 Ne kiekvienai prekei reikia 4–8 nuotraukų, QR ir pilno būklės paso. Informacijos poreikis priklauso nuo kategorijos, būklės ir saugos:

| Prekė | Galimai pakankama informacija |
|---|---|
| Naujos supakuotos ausinės | Pakuotė ir barkodas |
| Nauja keptuvė | Bendra nuotrauka ir etiketė |
| Dėvėta striukė | Priekis, nugara, etiketė, defektai |
| Naudotas siurblys | Kelios nuotraukos, modelis, komplektacija, fizinis testas |
| 50 vienodų naujų prekių | Vieno pavyzdžio nuotraukos ir kiekis |

🟡 Identiškų pigių prekių grupė gali turėti **grupės identifikatorių ir bendrą vietą**, o ne atskirą QR kiekvienam vienetui.

### 8.5 Sandėliavimas prieš publikavimą

✅ Prekė turi būti identifikuota, turėti patvirtintą kiekį ir būti randama sandėlyje **dar prieš** tampant prieinama pirkėjui. Taip išvengiame „parduota, bet nerandama“.

## 9. Kainodara ir komercija

### 9.1 Savikaina

✅ Dažniausiai žinoma vidutinė partijos vieneto savikaina:

```
vieneto savikaina = (prekių įsigijimas + transportas + muitas + kitos išlaidos) / vienetų skaičius
```

Jei žinoma individuali – naudojama ji.

### 9.2 Rinkos vertė

🟡 Kaina nustatoma pagal rinkos vertę, ne pagal savikainą. Reikia kompų su šaltiniu, data, būkle ir pasitikėjimu; medianos iš 3–5 kompų; koregavimo pagal būklę; savininko ribų.

### 9.3 Politika

✅ Savininkas nustato taisykles, sistema jų laikosi. Siūlomi laukai: tikslinė nuolaida nuo medianos, minimali kaina, maksimali nuolaida, apvalinimas, amžiaus laiptai, leidimas parduoti žemiau savikainos, aukštos vertės slenkstis, nemokamo pristatymo slenkstis, kiekio ir krepšelio nuolaidos.

❓ Partijos pelningumo, pardavimo žemiau vidutinės savikainos ir konkrečių kainodaros apribojimų **nepatvirtiname** – juos deriname su savininku ir buhalterija.

### 9.4 Vidinė kainų istorija ir teisė

✅ Vidinė kainų istorija ir sprendimų atsekamumas nuo pradžių. Ji naudojama auditams, teisiniams reikalavimams ir kainodaros sprendimams, bet **nepublikojama pirkėjui**.

🟡 Teisinis niuansas: skelbiant kainos sumažinimą, „ankstesnė kaina“ turi būti **mažiausia paties pardavėjo kaina per paskutines 30 dienų** ([EUR-Lex](<https://eur-lex.europa.eu/legal-content/LT/TXT/PDF/?uri=CELEX:52021XC1229(06)>)). Tai nereiškia, kad reikia laukti 30 dienų – sumažinti galima bet kada, bet be 30 dienų istorijos negalima skelbti „sumažinimo“. Naujai prekei – „mūsų kaina“, ne „−40 %“. Ši istorija – vidinė, ne viešas kainų kelias.

### 9.5 Partijos ekonomika

🟡 Svarbiausia – ne atskiros prekės marža, o partijos atsipirkimas: savikaina, pajamos, padengimas, sell-through, likęs sandėlis, dienos iki atsipirkimo. Leisti kai kurias prekes parduoti žemiau savikainos, jei partija atsiperka – **su savininko patvirtinimu**.

### 9.6 Akcijos

✅ Kiekio ir krepšelio nuolaidos, teminės akcijos, nemokamo pristatymo slenksčiai, naujų prekių ir sezoninės kolekcijos.

🟡 Siūlomi mechanizmai: kiekio nuolaida, krepšelio nuolaida, nemokamas pristatymas, kategorijos/sezono akcija, kuponas, rinkinio kūrėjas. Nuolaidų kombinavimas – deterministinis, be dvigubų akcijų. **Nenaudojame kainos kritimo pranešimų** – jie skatina laukti, o ne pirkti dabar.

### 9.7 Mažos vertės ekonomika

🟡 Vienos 3 € prekės siuntimas, pakuotė, mokėjimo komisija ir darbas gali viršyti maržą. Todėl minimalus krepšelis arba pristatymo kaina, kiekio nuolaidos, rinkiniai ir suderintas nemokamo pristatymo slenkstis. Tai išgyvenimo sąlyga.

### 9.8 Būklės testai

✅ **„Patikrinta“ / „testuota“ – tik jei yra faktiškai atliktas fizinis testas.** Kiekvienas testas turi pavadinimą, rezultatą, datą ir atlikėją. Vizuali apžiūra – atskira kategorija, ne fizinis testas. Jei testų nėra, rodoma „Fiziniai testai neatlikti“.

✅ Reikšmingi defektai rodomi **virš pirkimo veiksmo**, ne tik suskleistoje būklės dalyje.

## 10. Administravimas ir operacijos

### 10.0 Admin kanalas

✅ Darbuotojas dirba **naršyklėje** telefone, planšetėje arba kompiuteryje:

1. Atidaro `/admin` ir prisijungia.
2. Spaudžia **„Pridėti prekę“**.
3. Fotografuoja arba pasirenka vieną ar kelias nuotraukas iš galerijos.
4. Prireikus įveda papildomą informaciją (barkodas, fizinio patikrinimo pastaba, savikaina).
5. Įkelia prekę.
6. Iškart gali pereiti prie kitos prekės.

Toliau fone dirba AI: identifikavimas, informacijos paieška, aprašymas, kategorija, atributai, kainodara ir publikavimas. **BS-001 eksperimento prekės nepublikuojamos.** Nuo BS-006 realios prekės, praėjusios publikavimo vartus, automatiškai atsiranda kataloge ir vitrinoje; administratorius jų kortelę gali koreguoti arba paslėpti. Krepšelis, mokėjimai ir pristatymas – vėlesni etapai.

### 10.1 Ideali eiga

1. **Priėmimas** – partija, kiekis, vidinis grupės ID.
2. **Fotografavimas** – admin UI: viena ar kelios nuotraukos (kamera / galerija), barkodas / etiketė, balso ar tekstinė pastaba.
3. **AI apdorojimas** – fone: identifikacija, faktai, aprašymas, kategorija, atributai, kaina.
4. **Išimtys** – tik tai, ko AI negali patikimai išspręsti.
5. **Sandėliavimas** – vieta ir QR / grupės ID.
6. **Publikavimas** – automatinis, jei praeiti vartai; BS-001 metu – neįjungtas.

### 10.2 Išimčių dėžė

🟡 Darbų sąrašas: „nerastas modelis“, „kaina už ribų“, „saugos vėliava“, „blogos nuotraukos“, „galimas dublikatas“, „trūksta komplektacijos“. Vienas aiškus veiksmas, rūšiavimas pagal poveikį pinigams.

### 10.3 Darbuotojo laikas

🟡 30 s vienai prekei – **hipotezė, ne įsipareigojimas**. Matuojame pagal kategoriją. Fotografavimas, fizinis patikrinimas, ženklinimas ir padėjimas į lentyną neišnyks net L3.

### 10.4 Aparatūra ir offline

🟡 Telefonas, trikojis, žiedinė lemputė, neutralus fonas, etikečių spausdintuvas, barkodų skaitytuvas, svarstyklės, pakavimo stotis. Prastas internetas – lokali eilė ir sinchronizavimas.

### 10.5 Vaidmenys

🟡 Owner, manager, photographer, packer, support. Veiksmai loguojami.

## 11. Pirkėjo patirtis

### 11.1 Keturi scenarijai

🟡 Pagal juos vertiname dizainą:

| Scenarijus | Ko reikia |
|---|---|
| **Tiesiog naršau** | Įdomios prekės, naujienos, kolekcijos, netikėtumai |
| **Ieškau konkrečiai** | Paieška, filtrai, tiksli informacija, palyginimas |
| **Ieškau pasiūlymų** | Savaitės akcijos, kiekio nuolaidos, biudžeto kolekcijos, „ką apsimoka pirkti kartu“ |
| **Noriu greitai pirkti** | Trumpas checkout, aiški suma, greitas pristatymas |

Neoptimizuojame visko vienam scenarijui. Pirmi trys gali būti pagrindinis pranašumas.

### 11.2 Atradimas

Naujienų srautas, savaitės akcijos, biudžeto kolekcijos („Iki 5 €“, „Iki 10 €“), prekės ženklai, sezoninės kolekcijos, panašūs daiktai. **Jokių viešų kainų kritimų ar kainų istorijos.** Mobiliajame pagrindiniame puslapyje – kompakčios kolekcijos prieš katalogą, o dideli reklaminiai blokai – įterpti į prekių srautą.

### 11.3 PDP

- Kelių nuotraukų galerija su pagrindine nuotrauka ir detalėmis.
- Prekė, kaina, trumpas aprašymas, savybės, pristatymas, „į krepšelį“.
- Būklė, defektai ir komplektacija – suskleisti žemiau pirkimo veiksmo; komplektacija rodoma **vieną kartą**.
- **Reikšmingi defektai – virš pirkimo veiksmo.**
- „Fiziniai testai“ rodomi tik su faktiniais testų įrašais; vizuali apžiūra – atskirai.
- Jokių „kodėl pigiau“ ir kainos kelio.

### 11.4 Krepšelis

Vienas krepšelis skirtingoms kategorijoms. Kiekio nuolaidos progresas, nemokamo pristatymo slenkstis, **išmanusis krepšelis** (pasiūlymas, kaip pasiekti slenkstį).

### 11.5 Checkout

Svečio checkout'as, 7–8 laukai, bankų nuorodos, kortelės, Apple/Google Pay, paštomatai, kurjeris, atsiėmimas, konkreti data.

## 12. Trust Layer

- Sąžininga būklė – būklė ≤ tikrovė.
- Faktai turi šaltinį.
- Defektai rodomi.
- Komplektacija aiški.
- Kaina aiški, be viešos kainų istorijos.
- Grąžinimas paprastas (14 d.).
- Jokių netikrų laikmačių, išpūstų kainų, melagingų likučių.
- `AggregateRating` – tik su tikrais atsiliepimais.

🟡 Būklės pasas ir kilmės kortelė pradžioje – **paprasti PDP informaciniai blokai**, ne atskiri moduliai.

## 13. Reusable Commerce Core

| Branduolys (bendras) | Profilis (konkretus verslas) |
|---|---|
| Katalogas, įrašai, variantai | Kategorijų medis |
| Krepšelis, checkout | Atributų schemos |
| Užsakymai, mokėjimai | Būklės schema |
| Klientai, adresai | Priėmimo šablonai |
| Nuolaidos, akcijos | Kainodaros politika |
| Administravimo karkasas | Pristatymo taisyklės |
| AI intake pipeline | Parduotuvės tema |
| Analitika, auditas | Turinys |

**Reuse testas:** ar antrą parduotuvę galima paleisti su nauju profiliu ir tema, nepakeitus branduolio kodo? Tai tikslas, ne MVP pažadas.

## 14. Metrikos (hipotezės)

| Sritis | Metrika | Hipotezė |
|---|---|---|
| Admin | Žmogaus laikas vienai prekei | ≤ 30 s (pagal kategoriją) |
| Admin | Auto-publish dalis (L3) | ≥ 90 % |
| Admin | Kritinės klaidos | 0 tolerancijos |
| Admin | AI kaštas vienai prekei | pagal kelią A–D, žr. AI-ECONOMICS |
| Komercija | AI kaštas vienai parduotai prekei | stebima, ne fiksuota |
| Komercija | Sell-through per 90 d. | ≥ 60 % |
| Komercija | Partijos atsipirkimas | ≤ 90 d. |
| Komercija | Konversija | ≥ 1,5 % |
| Komercija | Grąžinimai | ≤ 8 % |
| Patirtis | LCP / INP / CLS (p75 mobilus) | 2,0 s / 150 ms / 0,05 |
| Patirtis | Paieškos sėkmė | ≥ 85 % |

> Visi skaičiai – hipotezės. Patvirtiname eksperimentais ir pilotu, ne dokumentais.

## 15. Blokeriai ir atviri klausimai

| ID | Klausimas | Kodėl blokuoja |
|---|---|---|
| Q-001 | Ar Eimantas importuotojas? CE / WEEE / GPSR? | Sauga, kategorijos, teisinė atsakomybė |
| Q-002 | Koks PVM režimas naujoms ir naudotoms prekėms? | Finansinė logika |
| Q-003 | Koks LLM tiekėjas ir modelis? | BS-001 eksperimentas |
| Q-004 | Koks AI biudžetas vienai prekei ir mėnesiui? | Eksperimento apimtis |
| Q-005 | Kokios kategorijos startui? | Compliance ir asortimentas |
| Q-006 | Kokia pristatymo kaina ir nemokamo pristatymo slenkstis? | Vieneto ekonomika |
| Q-007 | Kas dirbs adminu, kokie telefonai, internetas? | Admin UX |
| Q-008 | Ar bus atskira vieta internetinėms prekėms? | Operacijos |

## 16. Sėkmės apibrėžimas

- Eimantas gali realiai prekiauti, ne demonstruoti.
- Pirkėjas patogiai apsiperka telefonu.
- Darbuotojai savarankiškai administruoja prekes ir užsakymus.
- Parduotuvė greita, patikima, techniškai tvarkinga, SEO paruošta.
- Dizainu nenusileidžiame geroms komercinėms parduotuvėms.
- Pritaikymas šokolado meistrams nereikalauja visko kurti iš naujo.
- Pats norėtum tokioje parduotuvėje apsipirkti.
