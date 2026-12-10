# PRODUCT.md

> **BigSale – kanoninis produkto dokumentas**
> **Versija:** 1.1 (trišalė peržiūra, įtrauktos Današo pastabos)
> **Data:** 2026-12-09
> **Rengė:** Sakras, remdamasis Marijaus ir Današo diskusija (2026-12-09) ir pradine dokumentacija
> **Būsena:** laukia Mariaus ir Današo patvirtinimo
> **Viršenybė:** produkto klausimais šis dokumentas viršesnis už `docs/00–08`, kol jie bus suderinti.

**Žymėjimas:**
✅ **Patvirtinta** – Mariaus ir Današo sutarta kryptis.
🟡 **Siūloma** – Sakro pasiūlymas, reikia sprendimo.
❓ **Atviras klausimas** – reikia duomenų ar savininko sprendimo.
🔮 **Ateitis** – galimybė, ne įsipareigojimas.

**Skaitymo gidas (agentams ir žmonėms):**
- **Kanoninė dalis** – §1–§8, §10.3–10.8, §17, §20.1–20.2. Tiek pakanka prieš daugumą užduočių.
- **Idėjų katalogas** – §18–§19. Skaitoma tik planuojant funkcijas.
- **Priedai** – §21–§25. Metrikos, etapai, šaltiniai, dokumentų struktūra.

---

## 1. Esmė

**BigSale – vieno pardavėjo nebrangių radinių parduotuvė, kurioje darbuotojas tik nufotografuoja prekę, o sistema ją identifikuoja, aprašo, įkainoja ir paruošia publikavimui; pirkėjas gauna sąžiningai įvertintą daiktą už gerą kainą.**

Tai ne marketplace'as, ne universali platforma, ne madų outlet'as. Tai **radinių parduotuvė su AI administravimu**.

Produkto tezė, kurią siūlau laikyti šiaurės žvaigžde:

> BigSale nėra pigių daiktų sąrašas. Tai vieta, kur žmogus eina ieškoti, randa dažniau nei tikėjosi ir gali pasitikėti tuo, ką gauna.

## 2. Ko sąmoningai nekuriame

✅ Ne SaaS platforma, ne marketplace'as, ne universalus parduotuvių konstruktorius.
✅ Ne WooCommerce/Shopify kopija, ne šimtų nustatymų sistema.
✅ Ne ERP, WMS, POS, buhalterinė ar CRM sistema.
✅ Ne AI pokalbių robotas pirkėjams (bent jau ne pirmuose etapuose).
✅ Ne atsiliepimų, lojalumo ar daugiakalbystės sistema MVP.
✅ Ne savas mokėjimų ar siuntų tinklas – tik adapteriai prie pasirinktų teikėjų.

Universalamas turi būti **gero projektavimo pasekmė**, o ne pirmojo etapo tikslas.

### 2.1 Išoriniai servisai

✅ Naudosime išorines LLM API. Self-hosted LLM infrastruktūros šiame etape nekuriame.

Nuosavas commerce branduolys nereiškia, kad pačios turime realizuoti visas technologines paslaugas. Pasirenkame geriausią įrankį pagal kokybę, kainą ir patikimumą, o branduolį laikome savo rankose.

🟡 Konkretūs modeliai ir tiekėjai parenkami pagal praktinius bandymus. Siekiame išvengti lock-in: LLM adapteris leidžia keisti tiekėją neperrašant produkto.

## 3. Problema ir proga

### 3.1 Pirkėjo problema

Lietuvos pirkėjas, ieškantis nebrangių prekių, turi keletą blogų pasirinkimų:

- **Vinted** – gera pasiūla, bet tai žmonių tarpusavio prekyba: skirtinga kokybė, derybos, siuntimo patogumas tenka pardavėjui, sunku sujungti skirtingų pardavėjų prekes į vieną krepšelį.
- **Temu / AliExpress** – pigu, bet ilgas pristatymas, muito netikrumas, dažnai prasta kokybė ir beveik jokių realių garantijų.
- **Skelbiu.lt** – pigių daiktų daug, bet tai skelbimų lenta, ne parduotuvė: reikia derėtis, tikrintis, važiuoti.
- **Fizinė parduotuvė** – galima pačiupinėti, bet asortimentas ribotas vietos ir laiko.

Žmogus nori **pigaus, bet ne loterijos**. Jis nori žinoti, ką perka, kodėl pigu, ar veikia, kas yra dėžėje ir ką daryti, jei nepatiks.

### 3.2 Pardavėjo problema

Eimanto prekyba – mišrios partijos: buitinė technika, keptuvės, drabužiai, aksesuarai, sandėlio likučiai, prekės su pažeistomis pakuotėmis. Kiekviena partija – šimtai skirtingų prekių, dažnai po vieną vienetą.

Tradicinis kelias – kiekvieną prekę atskirai aprašyti, sugalvoti kategoriją, kainą, SEO – yra lėtas ir brangus. Būtent čia AI duoda ekonominę vertę, o ne gražus demo.

### 3.3 Proga rinkoje

✅ Nuo **2026-07-01** ES panaikino €150 muito lengvatą mažos vertės siuntoms ir įvedė **3 € muitą už kiekvieną prekę** siuntoje ([European Commission](https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1491)). Tai brangina smulkias siuntas iš Kinijos ir didina vietinio sandėlio vertę.

✅ Pirkėjai vis labiau pavargę nuo ilgo pristatymo, netikrų nuolaidų ir neaiškios kokybės. Sąžiningumas tampa konkurenciniu pranašumu, o ne moraline poza.

✅ Rinkoje gausu atskirų įrankių: AI skelbimų generatorių (MyShopRender, SellRaze, VintiDesk), kainų stebėjimo, nuotraukų apdorojimo. Bet mažai kas sujungia **priėmimą, aprašymą, kainodarą, publikavimą, sandėliavimą ir pardavimą** į vieną vieno pardavėjo sistemą. Mūsų pranašumas – ne modelis, o **darbo eiga + duomenys + pasitikėjimas**.

## 4. Auditorija

### 4.1 Pirkėjai

| Segmentas | Situacija | Ko ieško | Ko bijo |
|---|---|---|---|
| **Biudžeto šeima** | Įsikuria namus, augina vaikus | Namų reikmenų, virtuvės, smulkios technikos už mažą kainą | Kad daiktas neveiks ar bus sugadintas |
| **Studentas / jaunas žmogus** | Mažas biudžetas, daug norų | Drabužių, aksesuarų, dekoro, dovanų | Kad „pigus“ reiškia „vienkartinis“ |
| **Meistras / DIY** | Remontuoja, tvarko namus | Įrankių, dalių, priedų, technikos | Kad trūks detalių ar komplektacijos |
| **Medžiotojas** | Mėgsta rasti, lygina kainas | Netikėtų radinių, gerų kainų | Kad akcija netikra, o kaina išpūsta |
| **Mažo miesto pirkėjas** | Neturi didelių parduotuvių | Viską, ko nėra vietoje | Kad reikės važiuoti ar ilgai laukti |

**Pagrindinė auditorija** – mažmeniniai pirkėjai Lietuvoje, ieškantys nebrangių prekių ir gerų radinių. ✅

### 4.2 Administravimo naudotojas

Tai ne IT specialistas. Tai žmogus, kuris fiziškai dirba sandėlyje ar parduotuvėje: priima prekes, fotografuoja, pakuoja, siunčia, atsako klientams. Jis naudojasi telefonu, dažnai viena ranka, kartais su prastu internetu.

**Reikalavimas:** administravimas turi būti toks paprastas, kad nereikėtų mokymų kursų. Jei darbuotojas turi galvoti, „kur čia kas“, mes pralaimėjome.

## 5. Vertė ir pozicionavimas

### 5.1 Vertės pasiūlymas

> **Geri radiniai už mažesnę kainą – sąžiningai aprašyti, greitai pristatyti, be loterijos.**

Penki vertės stulpai:

1. **Radiniai** – asortimentas keičiasi, yra netikėtumų, ateini pasižiūrėti ir randi.
2. **Sąžininga būklė** – žinai, ką gauni: būklė, defektai, komplektacija, testai, nuotraukos.
3. **Patogumas** – vienas krepšelis, vienas pardavėjas, normalus pristatymas ir grąžinimas.
4. **Gera kaina** – ne „pigiausia pasaulyje“, o sąžininga rinkos atžvilgiu.
5. **Greitis** – svetainė greita, pristatymas vietinis, administravimas automatinis.

### 5.2 Kuo skiriamės

| Dimensija | Vinted | Temu | Skelbiu.lt | **BigSale** |
|---|---|---|---|---|
| Pardavėjas | Daug privatčių | Platforma / tiekėjai | Daug privatčių | **Vienas atsakingas** |
| Būklė | Pardavėjo žodis | Nežinoma | Pardavėjo žodis | **Standartizuota + įrodymai** |
| Krepšelis | Vienas pardavėjas | Viena platforma | Nebūna | **Skirtingos kategorijos kartu** |
| Pristatymas | Pardavėjo | Ilgas, muitas | Savarankiškai | **Vietinis, 1–3 d.** |
| Grąžinimas | Sunku | Sudėtinga | Dažnai ne | **Aiškus procesas** |
| Asortimentas | Drabužiai | Viskas, bet nauja | Viskas | **Nauja + naudota + stock + pažeistos pakuotės** |
| Patirtis | Funkcionali | Agresyvi | Skelbimų lenta | **Parduotuvė, kurią malonu naršyti** |

### 5.3 „Pigiausia“ nėra strategija

🟡 Prieš Vinted negalime laimėti vien kaina dėvėtų drabužių rinkoje: ten parduoda privatūs žmonės be antkainio. Mūsų pranašumas – **stock, sandėlio likučiai, pažeistos pakuotės, buitinė technika, kuruoti naudoti daiktai su garantija ir greitu pristatymu**. Dėvėti drabužiai – srauto magnetas, bet marža greičiausiai ateis iš kitur. Tai reikia patikrinti su realia Eimanto asortimento struktūra.

## 6. Produkto principai

✅ 1. **Mobile-first abiem pusėms** – ir pirkėjui, ir darbuotojui.
✅ 2. **AI-first administravimas** – AI atlieka įprastą skaitmeninį darbą, žmogus – fizinį ir sprendimų reikalaujantį.
✅ 3. **Trust first** – sąžininga būklė, faktai, kaina ir grąžinimas yra produkto branduolys, ne marketingo priedas.
✅ 4. **Discovery-led** – asortimentas yra turinys; parduotuvė turi kviesti naršyti, ne tik ieškoti pagal pavadinimą.
✅ 5. **Vienas pardavėjas, vienas krepšelis, vienas grąžinimas** – atsakomybė aiški.
✅ 6. **Greitis yra funkcija** – ir svetainėje, ir administrave.
✅ 7. **Sąžininga komercija** – jokių netikrų laikmačių, išpūstų kainų, melagingų likučių.
✅ 8. **Reusable by design** – bendras branduolys, skirtingi verslo profiliai; ne universalus konstruktorius.
✅ 9. **Paprastumas** – kiekviena funkcija turi užsidirbti savo vietą.
✅ 10. **Malonumas** – parduotuvė turi būti velniškai patraukli, ne tik protinga.

## 7. Produkto sistema: šešios kryptys

| Kryptis | Pažadas | Ką apima | Pagrindinė metrika |
|---|---|---|---|
| **Smart Shopping** | „Randi daugiau, nei tikėjaisi“ | Atradimas, paieška, kolekcijos, PDP, krepšelis, checkout | Konversija, AOV, pasikartojantys apsipirkimai |
| **Smart Administration** | „Fotografuoji – sistema padaro likusį darbą“ | Priėmimas, AI aprašymas, kategorijos, publikavimas, išimtys | Laikas vienai prekei, auto-publish %, klaidų % |
| **Smart Commerce** | „Kaina ir akcija dirba pačios“ | Kainodara, nuolaidos, akcijos, partijų ekonomika, kainų istorija | Marža, sell-through, partijos atsipirkimas |
| **Smart Operations** | „Sandėlis ir siuntos be chaoso“ | Priėmimas, vietos, paėmimas, pakavimas, siuntimas, grąžinimai | Paėmimo tikslumas, laikas užsakymui |
| **Trust Layer** | „Žinai, ką gauni“ | Būklė, testai, kilmė, kainų istorija, garantijos, grąžinimas | Grąžinimai dėl defektų, pretenzijos, NPS |
| **Reusable Commerce Core** | „Branduolys, kurį galima pritaikyti kitam verslui“ | Katalogas, krepšelis, užsakymai, mokėjimai, administravimas, AI pipeline | Laikas paleisti antrą parduotuvę |

### 7.1 Smart Shopping

Pirkėjo patirtis nuo pirmo įspūdžio iki grąžinimo. Prioritetas – **atradimo džiaugsmas**: nauji radiniai, kolekcijos pagal biudžetą, kainų kritimai, „panašūs daiktai“, situaciniai rinkiniai.

### 7.2 Smart Administration

Administratoriaus patirtis: kuo mažiau klaviatūros, kuo daugiau fotografavimo ir vieno paspaudimo. AI paruošia, sistema validuoja, žmogus sprendžia tik išimtis.

### 7.3 Smart Commerce

Kainodara ir akcijos kaip taisyklių sistema, ne rankinis darbas. Savininkas nustato politiką, sistema jos laikosi, o rezultatai matomi partijos lygmenyje.

### 7.4 Smart Operations

Fizinis sandėlio ir siuntų pasaulis: priėmimas, žymėjimas, vietos, paėmimas, pakavimas, etiketės, grąžinimai. Čia slypi didžiausias laiko ir klaidų šaltinis, todėl ši kryptis nėra antraeilis.

### 7.5 Trust Layer

Skersinis sluoksnis per visą produktą: būklės standartas, faktų šaltiniai, testų protokolai, kainų istorija, grąžinimo taisyklės, skaidrus bendravimas. **Be šio sluoksnio AI autonominė parduotuvė yra pavojinga.**

### 7.6 Reusable Commerce Core

Bendras prekybos branduolys, atskirtas nuo konkretaus verslo profilio. Tikslas – ne „platforma visiems“, o galimybė antrą parduotuvę (pvz., šokolado meistrams) paleisti be perrašymo nuo nulio.

## 8. AI autonomija

### 8.1 Tikslas: L3

✅ Galutinis produkto tikslas – **L3 autonomija**: sistema savarankiškai identifikuoja, tiria, aprašo, kategorizuoja, įkainoja ir publikuoja prekę. Darbuotojas pateikia nuotraukas, etiketes, barkodus ir, kai būtina, fizinio patikrinimo informaciją.

✅ Testavimo laikotarpiu žmogus vertina AI rezultatus. Eksploatacijos laikotarpiu **nuolatinis žmogaus patvirtinimas nėra numatytas**.

✅ Automatinės validacijos, saugos taisyklės ir išimtinių situacijų valdymas yra priimtini. **Nekuriame nuolatinės žmogaus peržiūros sistemos.**

### 8.2 Ką tai reiškia praktiškai

AI gali publikuoti be žmogaus, jei praeina **autonomijos vartus**:

| Vartai | Ką tikrina | Jei nepraeina |
|---|---|---|
| Identitetas | Barkodas, modelis, prekės ženklas, pakankamas pasitikėjimas | Išimtis: patikslinti modelį |
| Faktai | Ar specifikacijos turi šaltinį; ar nėra išgalvotų laukų | Išimtis: trūksta duomenų |
| Sauga | Elektros, baterijų, vaikų, cheminės saugos vėliavos | Blokuojama iki patikrinimo |
| Kaina | Ar siūloma kaina politikos ribose | Išimtis: kainos sprendimas |
| Kategorija | Ar kategorija leidžia autonominį publikavimą | Išimtis: kategorija |
| Nuotraukos | Ar pakankama kokybė, ar yra defektų nuotraukos | Išimtis: per fotografuoti |
| Teisė | Ar prekė ne restricted (pvz., alkoholis, vaistai) | Blokuojama |

### 8.3 Kategorijų rizikos lygiai

🟡 Siūlau ne vieną „L3 jungiklį“, o **kategorijų brandinimą**:

| Lygis | Pavyzdžiai | Autonomija |
|---|---|---|
| **Žalia** | Nauji sandėlio likučiai su barkodu, drabužiai be saugos rizikos, namų reikmenys | Auto-publish nuo pirmos dienos, periodinis auditas |
| **Geltona** | Naudota buitinė technika, žaislai, prekės be barkodo | Auto-publish su papildomais vartais, didesnė periodinio audito imtis |
| **Raudona** | Aukštos vertės, saugos rizikos, neaiškios kilmės, unikalūs daiktai be duomenų | Išimtis: žmogus sprendžia |

Tai nėra nuolatinė peržiūra. Tai **rizikos valdymas**, kaip bet kurioje parduotuvėje: kuo didesnė rizika, tuo daugiau kontrolės.

### 8.4 Faktai vs. generuojamas turinys

✅ Aprašymą galima generuoti. Faktų ir specifikacijų – ne.

| Laukas | Kas leidžiama | Kas draudžiama |
|---|---|---|
| Pavadinimas | AI generuoja | Keisti modelį ar gamintoją |
| Aprašymas | AI generuoja iš faktų | Išgalvoti savybes, kurių nėra |
| Specifikacijos | Tik iš šaltinio / etiketės / darbuotojo | „Panašu, kad 2000 W“ |
| Būklė | Žmogaus arba AI pasiūlyta, bet patvirtinta taisyklių | Nuslėpti defektą |
| Kaina | AI siūlo pagal kompus ir politiką | Savavališkai viršyti ribas |
| SEO | AI generuoja | Melagingi teiginiai |

**Taisyklė:** nežinoma – tai `null` ir „Nežinoma“, o ne išgalvota reikšmė. Kiekvienas faktas turi šaltinį arba aiškų „nepatikrinta“ statusą.

### 8.5 Periodinis auditas, ne nuolatinė našta

✅ Periodinis auditas leidžiamas kaip kokybės kontrolė, bet **ne kaip nuolatinė operacinė našta**.

🟡 Siūlomas modelis:
- Auditas atliekamas periodiškai (pvz., kartą per mėnesį), o ne kasdien.
- Imties dydis priklauso nuo kategorijos rizikos ir klaidų istorijos.
- Klaidų procentas – kategorijos lygio metrika.
- Jei klaidų daugiau nei slenkstis – griežtinami vartai tai kategorijai, o ne stabdomas visas srautas.
- Auditas neturi blokuoti publikavimo ar kurti atskiro „approval“ etapo.

### 8.6 Pilotas

✅ Testavimo laikotarpiu žmogus vertina AI rezultatus. Tai būtina ne dėl nepasitikėjimo, o dėl kalibravimo: reikia žinoti, kur AI klysta, kad galėtume nustatyti vartus.

**Piloto išėjimo kriterijai (siūlomi):**
- ≥ 98 % faktų tikslumas imtyje.
- ≤ 2 % klaidų, dėl kurių reikėtų taisyti publikaciją.
- ≤ 10 % išimčių standartinėms prekėms.
- Vidutinis žmogaus laikas ≤ 30 s vienai prekei.

### 8.7 Vienos prekės klaida nestabdo srauto

✅ Jei vienos prekės apdorojimas nepavyksta, ji patenka į išimčių dėžę, o likusios prekės apdorojamos toliau. Jokio „viso batch’o“ sustabdymo.

🟡 Reikalavimai:
- Kiekviena prekė – atskiras darbas su savo būsena.
- Klaida loguojama su priežastimi.
- Automatinis retry (pvz., 2 kartus) tik laikinoms klaidoms.
- Po retry – išimtis žmogui.
- Batch’o progresas matomas: kiek apdorota, kiek laukia, kiek klaidų.

### 8.8 AI ekonomika

✅ AI apdorojimo kaštai turi būti valdomi kaip produkto metrika, ne kaip „serverio sąskaita“.

🟡 Principas: **adaptyvus resursų naudojimas**. Lengvai identifikuojamai prekei (barkodas, žinomas modelis) naudojamas pigus kelias; sudėtingai ar brangiai – brangesnis, su didesniu biudžetu.

| Kelias | Kada | Apdorojimas | Orientacinis kaštas / prekei |
|---|---|---|---|
| A | Barkodas / žinomas modelis | 1 pigus vision + cache | ~$0,003–0,01 |
| B | Žinomas prekės ženklas, 1 paieška | pigus modelis + 1 search | ~$0,02–0,05 |
| C | Nežinoma prekė, kelios paieškos | vidutinis modelis + 3 search | ~$0,10–0,25 |
| D | Sudėtinga / aukštos vertės / sauga | premium modelis + daug search + žmogaus išimtis | ~$0,30–0,70 |

Išsamus modelis, prielaidos ir scenarijai – [docs/research/AI-ECONOMICS.md](docs/research/AI-ECONOMICS.md).

## 9. Katalogas ir prekių modelis

### 9.1 Keturi įrašų tipai

✅ Katalogas neturi apsiriboti vienetinėmis prekėmis.

| Tipas | Pavyzdys | Likutis | Būklė |
|---|---|---|---|
| **Unikalus daiktas** | Konkreti striukė, 1 vnt. | 1 | Individuali |
| **Pasikartojantis identiškas** | 20 vienodų keptuvių | N | Bendra partijai |
| **Variantinis** | Marškinėliai S/M/L, juoda/balta | Pagal variantą | Bendra modeliui |
| **Rinkinys / partija** | 25 kg drabužių maišas, 10 įrankių rinkinys | 1 arba N | Bendra |

### 9.2 Partija vs. įrašas

- **Partija** – pirkimo vienetas: tiekėjas, data, prekių kiekis, savikainos komponentai, pakavimo sąrašas.
- **Įrašas** – pardavimo vienetas: konkreti prekė ar jų grupė, kurią pirkėjas mato.
- Viena partija gali turėti šimtus įrašų. Vienas įrašas gali būti kelių vienetų.

### 9.3 Būklė ≠ priežastis, kodėl pigiau

✅ Tai viena stipriausių produkto idėjų. Būklė apibūdina daiktą. Priežastis paaiškina, kodėl jis pigesnis.

**Būklės lygiai (siūlomi):**

| Lygis | Reikšmė |
|---|---|
| **Nauja** | Nauja, sandėlio likutis, nenaudota |
| **Kaip nauja** | Nenaudota, atidaryta / pažeista pakuotė |
| **Labai gera** | Naudota, minimalūs naudojimo požymiai |
| **Gera** | Naudota, matomi požymiai, bet funkcionali |
| **Patenkinama** | Naudota, ryškūs požymiai, funkcionali |
| **Su trūkumais** | Yra funkcinių defektų arba trūksta dalių – aiškiai aprašyta |
| **Dalys / neveikia** | Skirta dalims arba remontui |

**Priežastys, kodėl pigiau (siūlomos):**

| Priežastis | Paaiškinimas |
|---|---|
| Sandėlio likutis | Nauja, bet senas likutis |
| Pažeista pakuotė | Prekė sveika, pakuotė pažeista |
| Ankstesnė kolekcija | Sezono pabaiga |
| Naudota | Ankstesnis savininkas |
| Kosmetinis defektas | Įbrėžimai, dėmės, spalvos skirtumai |
| Funkcinis defektas | Neveikia funkcija arba ji ribota |
| Nepilna komplektacija | Trūksta dalių / priedų |
| Grąžinta prekė | Grąžinta, patikrinta, vėl parduodama |

**Taisyklė:** **būklė ≤ tikrovė**. Niekada nevertinti aukščiau, nei yra. Geriau nurodyti prasčiau ir nustebinti teigiamai, nei atvirkščiai.

### 9.4 Būklės pasas

🟡 Siūlau kiekvienam įrašui privalomą „būklės pasą“:

- Būklės lygis ir priežastis.
- Kosmetiniai defektai (tekstas + nuotraukos).
- Funkcinis testas (pagal kategoriją).
- Komplektacija (kas yra dėžėje).
- Pakuotės būklė.
- Kilmė (partija, tiekėjas, data).
- Kainų istorija.
- Grąžinimo ir garantijos sąlygos.
- Vidinis QR / ID.

Tai tampa ir pirkėjo pasitikėjimo įrankiu, ir vidiniu kokybės standartu.

### 9.5 Testavimo protokolai

🟡 Kiekviena kategorija turi savo minimalų testą:

| Kategorija | Ką tikrinti |
|---|---|
| Elektronika | Įjungimas, funkcijos, kabeliai, baterija, vizuali sauga (perdegimai, kvapas) |
| Drabužiai | Išmatavimai, defektai, užtrauktukai, sagos, švara, kvapas |
| Virtuvės reikmenys | Danga, rankenos, vientisumas, suderinamumas |
| Žaislai | Sauga, smulkios dalys, amžiaus žymėjimas, komplektacija |
| Baldai | Stabilumas, surinkimas, trūkstamos dalys |
| Buitinė technika | Funkcijos, sauga, komplektacija, energijos klasė (jei žinoma) |

**Saugos taisyklė:** jei kyla abejonių dėl elektros saugos – prekė neperkama arba parduodama tik kaip „dalys“, aiškiai pažymėjus.

### 9.6 Atributai ir filtrai

🟡 Heterogeniškas katalogas negali turėti 50 skirtingų filtrų. Siūlau:

- **Bendri atributai:** kategorija, kaina, būklė, prekės ženklas, spalva, dydis, medžiaga.
- **Kategorijos šablonas:** kiekviena kategorija turi savo kelių atributų rinkinį (pvz., technikai – galia, talpa; drabužiams – dydis, sudėtis).
- **Laisvi atributai:** AI gali pridėti, bet jie nerodomi filtre, kol nepatvirtinti kaip naudingi.
- **Paieška pirmiau už filtrus:** žmogus dažnai neis „Buitinė technika → Siurbliai“, o ieškos „dulkių siurblys“.

### 9.7 Nuotraukos

🟡 Standartas:

- 4–8 nuotraukų vienam įrašui.
- Priekis, nugarėlė, etiketė / barkodas, defekto artinys, mastelio nuoroda, pakuotė.
- Vienodas fonas, natūrali šviesa, jokių filtrų.
- Tikroji prekė, ne gamintojo stock nuotrauka.
- 4:5, ilgiausia kraštinė ≥ 1600 px.
- Defektų nuotraukos privalomos, jei defektų yra.
- AI patikrina kokybę prieš publikavimą.

### 9.8 Vidinis QR

🟡 Kiekviena internetinė prekė gauna vidinį QR lipduką su ID. Jis naudojamas:

- susieti fizinį daiktą su įrašu;
- rasti sandėlyje;
- paimti užsakymui;
- grąžinimui;
- auditui.

Tai būtina, nes internetinės prekės bus fiziškai atskirtos nuo parduotuvės prekių. ✅

### 9.9 Pakavimo sąrašai

🔮 Kai kurios partijos turi pakavimo sąrašus su nuotraukomis. Ateityje – AI masinis importas iš PDF / nuotraukų į juodraščius. Tai nėra pirmo etapo reikalavimas. ✅

## 10. Kainodara ir komercija

### 10.1 Savikaina

✅ Eimantas dažniausiai žino vidutinę partijos vieneto savikainą:

```
vieneto savikaina = (prekių įsigijimas + transportas + muitas + kitos išlaidos) / vienetų skaičius
```

Jei žinoma individuali savikaina – naudojama ji. Jei ne – partijos vidurkis.

### 10.2 Rinkos vertė

🟡 Kaina nustatoma ne pagal savikainą, o pagal **rinkos vertę**, kuri gali skirtis dešimtis kartų. Reikia:

- kompų (palyginamų prekių) su šaltiniu, data, būkle ir pasitikėjimu;
- medianos iš 3–5 kompų;
- koregavimo pagal būklę;
- savininko nustatytų ribų.

**Kompų šaltiniai:** nuosava pardavimų istorija (geriausia), marketplace sąrašai, mažmeninės kainos naujoms prekėms, rankiniai savininko įrašai. Scraping'as – tik jei leidžia taisyklės; geriau API arba rankinis įvedimas.

### 10.3 Kainodaros politika

✅ Savininkas nustato taisykles, sistema jų laikosi. Siūlomi laukai:

| Taisyklė | Pavyzdys |
|---|---|
| Tikslinė nuolaida nuo rinkos medianos | 35 % naudotoms, 15 % stock |
| Minimali absoliuti kaina | 1,00 € |
| Maksimali nuolaida | 60 % |
| Apvalinimas | iki ,90 / ,99 |
| Amžiaus laiptai | 30 d. –10 %, 60 d. –20 %, 90 d. –30 % |
| Leisti parduoti žemiau vidutinės savikainos | Taip, jei partija atsiperka |
| Aukštos vertės slenkstis | > 150 € – išimtis |
| Nemokamo pristatymo slenkstis | 50 € |
| Kiekio nuolaida | 3 prekės –10 % |
| Krepšelio nuolaida | 50 € –5 € |

### 10.4 Autonomija kainodaroje

✅ AI gali savarankiškai nustatyti kainą, jei ji patenka į politikos ribas. Jei ne – išimtis.

🟡 Siūlau tris lygius:
- **P0:** AI siūlo, savininkas tvirtina (pilotas).
- **P1:** AI taiko savininko rėmuose, išimtys – žmogui.
- **P2:** automatinis markdown pagal taisykles, savininkas mato suvestinę.

### 10.5 Partijos ekonomika

🟡 Svarbiausia metrika – ne atskiros prekės marža, o **partijos atsipirkimas**:

- partijos savikaina;
- parduota pajamų;
- savikainos padengimas;
- sell-through;
- likęs sandėlis;
- dienos iki atsipirkimo.

Leisti kai kurias prekes parduoti žemiau savikainos, jei partija visumoje atsiperka. Priešingu atveju sandėlis kimšasi menkavertėmis prekėmis.

❓ Partijos pelningumo, pardavimo žemiau vidutinės savikainos ir konkrečių kainodaros apribojimų **dar negalima laikyti patvirtintais** – juos reikia suderinti su savininku. Dokumente tai – siūloma kryptis, ne galutinė taisyklė.

### 10.6 Akcijos

✅ Kiekio ir krepšelio nuolaidos, teminės akcijos, kainų mažinimas, nemokamo pristatymo slenksčiai, naujų prekių kolekcijos.

🟡 Siūlomi mechanizmai:
- Kiekio nuolaida („Pirk 3 – sutaupyk 10 %“).
- Krepšelio nuolaida („Nuo 50 € – 5 €“).
- Nemokamas pristatymas nuo slenksčio.
- Kategorijos / sezono akcija.
- Kuponas.
- Kainos kritimo pranešimas.
- Rinkinio kūrėjas.
- Pasiūlymo mechanizmas (atidėta, žr. §19.6).

### 10.7 Kainų istorija ir teisė

✅ Kainų istorija ir komercinių sprendimų atsekamumas svarbūs nuo pat pradžių.

🟡 Teisinis niuansas: skelbiant kainos sumažinimą, „ankstesnė kaina“ turi būti **mažiausia paties pardavėjo kaina per paskutines 30 dienų**, o ne rinkos kaina ([EUR-Lex](<https://eur-lex.europa.eu/legal-content/LT/TXT/PDF/?uri=CELEX:52021XC1229(06)>)).

Todėl:
- Naujai prekei negalime rodyti „−40 %“ nuo išgalvotos rinkos kainos.
- Galime rodyti „Mūsų kaina“ ir, po 30 dienų, tikrą sumažinimą.
- „Kainos kelias“ tampa sąžiningumo ženklu, ne marketingo triuku.

### 10.8 Mažos vertės ekonomika

🟡 Vienos 3 € prekės siuntimas, pakuotė, mokėjimo komisija ir darbas gali viršyti maržą. Todėl:

- minimalus krepšelis arba pristatymo kaina;
- kiekio nuolaidos ir rinkiniai;
- nemokamo pristatymo slenkstis, suderintas su marža;
- partijų / maišų pardavimas kaip didelės vertės variantas.

Tai ne augimo triukas, o išgyvenimo sąlyga.

## 11. Smart Administration

### 11.1 Ideali eiga

1. **Priėmimas** – darbuotojas pasirenka partiją, nuskaito ar įveda kiekį, pažymi prekes vidiniais QR.
2. **Fotografavimas** – 4–8 nuotraukos, barkodas / etiketė, balso pastaba apie defektus.
3. **AI apdorojimas** – fone: identifikacija, faktų paieška, aprašymas, kategorija, atributai, kaina.
4. **Išimtys** – tik tai, ko AI negali patikimai išspręsti, patenka į „išimčių dėžę“.
5. **Publikavimas** – automatinis, jei praeiti vartai; kitaip – po išimties sprendimo.
6. **Sandėliavimas** – prekė gauna vietą, QR susietas su vieta.

### 11.2 Išimčių dėžė

🟡 Tai ne nuolatinė peržiūra, o darbų sąrašas:

- „Nerastas modelis“.
- „Kaina už politikos ribų“.
- „Saugos vėliava“.
- „Blogos nuotraukos“.
- „Galimas dublikatas“.
- „Trūksta komplektacijos“.

Kiekviena išimtis turi vieną aiškų veiksmą ir paaiškinimą. Rūšiuojama pagal poveikį pinigams ir amžių.

### 11.3 Darbuotojo laikas

✅ Tikslas – ≤ 30 s vienai standartinei prekei. Tai pasiekiama, jei:

- fotografavimas ir įvedimas viename ekrane;
- AI atlieka likusį darbą fone;
- nereikia laukti;
- patvirtinimas – vienu paspaudimu, jei jo reikia.

### 11.4 Įrankiai ir aparatūra

🟡 Rekomenduoju:

- telefonas su gera kamera;
- trikojis arba laikiklis;
- žiedinė lemputė;
- neutralus fonas;
- etikečių spausdintuvas (QR);
- brūkšninių kodų skaitytuvas (arba telefonas);
- svarstyklės;
- pakavimo stotis.

### 11.5 Be interneto

🟡 Sandėlyje internetas gali būti prastas. Reikia:

- fotografuoti ir išsaugoti lokaliai;
- siųsti į eilę, kai atsiranda ryšys;
- nerodyti „viskas dingo“;
- aiškiai žymėti „laukia sinchronizavimo“.

### 11.6 Vaidmenys

🟡 Owner, manager, photographer, packer, support. Kiekvienas mato tik tai, ko reikia. Veiksmai loguojami.

## 12. Smart Shopping: pirkėjo patirtis

### 12.1 Namai

- „Šiandienos radiniai“ – naujausi įrašai.
- Kategorijų plytelės.
- Kolekcijos pagal biudžetą („Iki 5 €“, „Iki 10 €“, „Iki 20 €“).
- „Kaina krito“ – tikri kainų kritimai.
- Pasitikėjimo juosta: 14 d. grąžinimas, paštomatai, saugus mokėjimas.
- Sezoninė / teminė redakcija.

### 12.2 PLP

- Filtras: kategorija, kaina, būklė, prekės ženklas, dydis, spalva.
- Rūšiavimas: naujausi, kaina, būklė, „geriausia kaina“.
- Kortelėje: nuotrauka, būklės ženkliukas, pavadinimas, kaina, „1 vnt.“ (jei tiesa).
- Greitas „į krepšelį“ tik ten, kur nereikia variantų.

### 12.3 PDP

- Didelė galerija, defektų artiniai.
- Būklės pasas.
- „Kodėl pigiau“.
- „Ką patikrinome“.
- Kainos kelias.
- Pristatymo data ir kaina.
- „Į krepšelį“ / „Pasiūlyti kainą“ (jei įjungta).
- Panašūs daiktai.
- „Sudėk su kuo nors“.

### 12.4 Krepšelis

- Vienas krepšelis skirtingoms kategorijoms.
- Kiekio keitimas − / +.
- Kiekio nuolaidos progresas.
- Nemokamo pristatymo slenkstis.
- Aiški galutinė suma.

### 12.5 Checkout

- Svečio checkout'as.
- 7–8 privalomi laukai.
- Bankų nuorodos, kortelės, Apple/Google Pay.
- Paštomatai, kurjeris, atsiėmimas.
- Konkreti pristatymo data.
- Klaidos – tekstu, prie lauko.

### 12.6 Paskyra ir norai

- Užsakymų istorija.
- Adresai.
- Norų sąrašas.
- Kainos kritimo pranešimai (ateityje).
- Paskyros ištrynimas (GDPR).

### 12.7 Paieška

- Raktažodis + filtrai.
- „Ar turite…?“.
- 🔮 Natūralios kalbos paieška: „juoda vyriška striukė rudeniui iki 30 €“.

## 13. „Velniškai patraukli“ parduotuvė

✅ Svarbiausias kokybinis reikalavimas. Ką tai reiškia praktiškai:

### 13.1 Art direction

- **„Tvarkingas sandėlis, ne skelbimų portalas“.** Švaru, tvarkinga, bet ne sterilu.
- Šiltas popieriaus fonas, stipri tipografija, viena signalinė spalva.
- Nuotraukos – vienodo stiliaus, tarsi katalogo.
- Jokių stock nuotraukų, jokių filtrų, jokių netikrų gyvenimo scenarijų.

### 13.2 Editorial sluoksnis

- Kolekcijos su pavadinimais ir trumpais aprašymais.
- „Šios savaitės radiniai“.
- „Kambarys už 100 €“.
- „Virtuvė pradedantiesiems“.
- Sezoninės istorijos.

### 13.3 Parašas

🟡 Trys elementai, kuriuos pirkėjas atsimins:

1. **Būklės pasas** – aiškus, gražus, nuoseklus.
2. **Kainos kelias** – skaidri kainos istorija.
3. **„Rasta“ žymė** – diskretiškas ženklas, kad tai radinys.

### 13.4 Judesys ir detalės

- Greitos, tylios animacijos (120–240 ms).
- „Į krepšelį“ atsakas iškart.
- Galerija – swipe + rodyklės.
- Fokusas matomas, klaviatūra veikia.
- Jokių auto-sukamų karuselių, parallax, popup'ų.

### 13.5 Ko nedarome

- Netikrų laikmačių.
- Išpūstų pradinių kainų.
- Melagingų „liko 2 vnt.“.
- Agresyvių iššokančių langų.
- Sudėtingų nuolaidų, kurių nesupranti.
- Dark patterns.

Tyrimai rodo, kad tokie mechanizmai gali laikinai padidinti konversiją, bet ardyti pasitikėjimą ([CBC Marketplace, 2026](https://www.cbc.ca/lite/story/9.7425262)). Mūsų ilgalaikė vertė – priešingai.

## 14. Trust Layer

### 14.1 Principai

- **Sąžininga būklė** – būklė ≤ tikrovė.
- **Faktai turi šaltinį** – specifikacijos ne išgalvotos.
- **Defektai rodomi** – nuotrauka, tekstas, vieta.
- **Komplektacija aiški** – kas dėžėje.
- **Kaina skaidri** – istorija, ne fikcija.
- **Grąžinimas paprastas** – 14 dienų, aiški procedūra.

### 14.2 Ką mato pirkėjas

- Būklės lygis + paaiškinimas.
- „Kodėl pigiau“.
- Testų sąrašas.
- Defektų galerija.
- Kainos istorija.
- Pristatymo data.
- Grąžinimo taisyklės.
- Realūs įmonės duomenys.
- Atsiliepimai (ateityje).

### 14.3 Ko nedarome

- Nededame `AggregateRating` be tikrų atsiliepimų.
- Neskelbiame „akcijos“, kurios nėra.
- Nenaudojame „paskutinis vienetas“, jei tai netiesa.
- Neparduodame saugos rizikos prekių be aiškaus įspėjimo.

## 15. Smart Operations

### 15.1 Priėmimas

- Partijos sukūrimas: tiekėjas, data, savikaina, kiekis.
- Pakavimo sąrašas (jei yra).
- Prekių skaičiavimas.
- Vidinis QR kiekvienai prekei.
- Nuotraukos ir aprašymas per Smart Administration.

### 15.2 Sandėliavimas

- Kiekviena prekė turi vietą (zona / lentyna / dėžė).
- QR susietas su vieta.
- Paieška „kur yra ši prekė?“.
- Fizinė internetinių prekių zona atskirta nuo parduotuvės. ✅

### 15.3 Paėmimas ir pakavimas

- Užsakymas → paėmimo sąrašas pagal vietą.
- Nuskaitymas patvirtina, kad paimta teisinga prekė.
- Pakavimo stotis: dėžė, užpildas, etiketė.
- Svėrimas, jei reikia.
- Siuntos etiketė.

### 15.4 Siuntimas

- Paštomatai: Omniva, LP Express, DPD, Venipak.
- Kurjeris.
- Atsiėmimas.
- Sekimo numeris įvedamas automatiškai arba rankiniu būdu.

### 15.5 Grąžinimai

- Nuskaityti grąžinimą.
- Patikrinti būklę.
- Sprendimas: vėl publikuoti (pakoreguota būklė), nuolaida, nurašyti.
- Atnaujinti būklės istoriją.
- Grąžinti pinigus.

### 15.6 Metrikos

- Paėmimo tikslumas.
- Laikas užsakymui surinkti.
- Laikas grąžinimui apdoroti.
- Sandėlio tikslumas.
- Nuostoliai / nurašymai.

## 16. Reusable Commerce Core

### 16.1 Branduolys vs. profilis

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
| Trust primitives | Specialūs reikalavimai |

### 16.2 Šokolado profilio pavyzdys

- Variantai: skonis, svoris.
- Partijos ir galiojimas.
- Alergenai.
- Šaltos grandinės pristatymas.
- Išankstinis užsakymas.
- Dovanų pakavimas.

Tai parodo, kad bendras branduolys gali būti naudingas, bet **profiliams reikia skirtingų modelių**. Todėl nekuriama universali schema visiems.

### 16.3 Ribos

- Ne push'ų konstruktorius.
- Ne multi-tenant SaaS.
- Ne marketplace.
- Ne temų variklis.
- Ne „viskas visiems“ konfigūratorius.

**Reuse testas:** ar antrą parduotuvę galima paleisti su nauju profiliu ir tema, nepakeitus branduolio kodo? Tai tikslas, ne MVP pažadas.

## 17. Patvirtinti sprendimai

| ID | Sprendimas | Statusas |
|---|---|---|
| D-001 | BigSale – vieno pardavėjo įvairių kategorijų nebrangių prekių parduotuvė | ✅ |
| D-002 | Asortimentas: dėvėta, stock, likučiai, pažeistos pakuotės, buitinė technika, drabužiai, aksesuarai, namai | ✅ |
| D-003 | Auditorija – LT mažmeniniai pirkėjai, ieškantys nebrangių prekių | ✅ |
| D-004 | Temu ir Vinted – tyrimo objektai, ne kopijavimo šaltiniai | ✅ |
| D-005 | Galutinis AI autonomijos tikslas – L3 | ✅ |
| D-006 | Pilote žmogus vertina AI; eksploatacijoje nuolatinės peržiūros nėra | ✅ |
| D-007 | Aprašymą galima generuoti, faktų – ne | ✅ |
| D-008 | Internetinės prekės fiziškai atskirtos nuo parduotuvės | ✅ |
| D-009 | Katalogas: unikalūs, pasikartojantys, variantiniai, rinkiniai / partijos | ✅ |
| D-010 | Pakavimo sąrašų AI importas – ateitis, ne pirmas etapas | ✅ |
| D-011 | Savikaina – vidutinė partijos vieneto savikaina | ✅ |
| D-012 | Autonominė kainodara pagal rinkos tyrimą ir savininko taisykles | ✅ |
| D-013 | Akcijos: kiekio, krepšelio, teminės, kainų mažinimas, nemokamas pristatymas | ✅ |
| D-014 | Kainų istorija ir sprendimų atsekamumas nuo pradžių | ✅ |
| D-015 | 1+ darbuotojas; AI mažina skaitmeninį administravimą; admin UX = pirkėjo UX | ✅ |
| D-016 | Šešios kryptys: Shopping, Administration, Commerce, Operations, Trust, Reusable Core | ✅ |
| D-017 | Ne SaaS, ne marketplace, ne universalus konstruktorius | ✅ |
| D-018 | Bendras branduolys pritaikomas kitam verslui (pvz., šokoladui) | ✅ |
| D-019 | PRODUCT.md – kanoninis dokumentas; kiti docs neperrašomi iki sutarimo | ✅ |
| D-020 | „Velniškai patraukli“ – svarbiausias kokybinis reikalavimas | ✅ |
| D-021 | Išorinės LLM API; self-hosted LLM šiame etape atsisakytas | ✅ |
| D-022 | Periodinis auditas – kokybės kontrolė, ne nuolatinė operacinė našta | ✅ |
| D-023 | Vienos prekės klaida nestabdo likusio srauto | ✅ |
| D-024 | AI derybininkas atidėtas | ✅ |
| D-025 | Būklės pasas ir kilmės kortelė pradžioje – paprasti PDP blokai | ✅ |

## 18. Siūlomi funkcionalumai

| ID | Funkcija | Vertė | Sudėtingumas | Etapas |
|---|---|---|---|---|
| F-001 | Būklės pasas | Pasitikėjimas, mažiau grąžinimų | M | P0 |
| F-002 | Kainų istorija / kainos kelias | Sąžiningumas, teisė | M | P0 |
| F-003 | Vidinis QR ir vietos | Operacijos, paėmimas | M | P0 |
| F-004 | Išimčių dėžė | Admin efektyvumas | M | P0 |
| F-005 | AI draft + publikavimas | Pagrindinė vertė | L | P0/P1 |
| F-006 | Autonomijos vartai | Kokybė, sauga | L | P1 |
| F-007 | Kainodaros politikos variklis | Marža, nuoseklumas | L | P1 |
| F-008 | Partijos kokpitas | Sprendimai, atsipirkimas | M | P1 |
| F-009 | Nuolaidų / akcijų variklis | AOV, sell-through | L | P1 |
| F-010 | Biudžeto kolekcijos | Atradimas | S | P0 |
| F-011 | Dienos lašas | Įprotis, sugrįžimas | S | P1 |
| F-012 | Pasiūlymo mechanizmas | Sell-through | M | Atidėta |
| F-013 | Kainos kritimo pranešimai | Sugrįžimas | M | P2 |
| F-014 | Rinkinio kūrėjas | AOV | M | P2 |
| F-015 | Natūralios kalbos paieška | Atradimas | L | P3 |
| F-016 | Masinis importas iš pakavimo sąrašų | Admin efektyvumas | L | P3 |
| F-017 | Foto treneris | Nuotraukų kokybė | M | P1 |
| F-018 | Balso defektų pastabos | Admin efektyvumas | M | P1 |
| F-019 | Dublikatų detektorius | Duomenų kokybė | M | P1 |
| F-020 | Periodinis auditas | Kokybė be nuolatinės peržiūros | S | P1 |
| F-021 | Grąžinimo ratas | Vertės atgavimas | M | P1 |
| F-022 | Pirkėjo paieška pagal biudžetą | Atradimas | S | P0 |
| F-023 | Panašūs daiktai / „sudėk su“ | AOV | M | P1 |
| F-024 | Merchant Center feed | SEO / Shopping | M | P2 |
| F-025 | Šokolado profilio prototipas | Reuse | L | P3 |
| F-026 | Naujų prekių kolekcijos | Atradimas, sugrįžimas | S | P0 |

## 19. Kūrybiniai pasiūlymai, kurių dar neaptarėme

### 19.1 Būklės pasas (Condition Passport)

**Kas:** standartizuotas, vizualus kiekvienos prekės būklės dokumentas: lygis, priežastis, defektai, testai, komplektacija, kilmė, kainų istorija, QR.

**Kodėl:** Vinted būklė – pardavėjo žodis. Mes galime padaryti ją **įrodymu**. Tai sumažina grąžinimus, pretenzijas ir pirkėjo dvejones.

**Kaip:** vienas šablonas visoms kategorijoms + kategorijos testų sąrašas. 🟡 Pradžioje – kompaktiškas PDP informacinis blokas, ne atskiras modulis; pilnas pasas – vėliau.

**Rizika:** per daug laiko suvesti; sprendimas – AI pildo iš nuotraukų ir balso, žmogus tik patvirtina išimtis.

### 19.2 Kainos kelias (Price Path)

**Kas:** PDP rodoma kainos istorija: pradinė kaina, dabartinė, kritimai, datos. „Kaina krito 2 kartus“.

**Kodėl:** tai sąžininga urgency alternatyva Temu laikmačiams. Pirkėjas mato, kad nuolaida tikra. Be to, tai padeda atitikti 30 dienų taisyklę.

**Kaip:** append-only kainų istorija; grafikas tik po 30 dienų; naujai prekei – „pradinė kaina“.

**Rizika:** gali atskleisti, kad kaina nekrito – bet tai geriau nei meluoti.

### 19.3 Kilmės kortelė (Provenance Card)

**Kas:** „Iš kur atkeliavo“: partija, tiekėjas, gavimo data, „kodėl pigiau“, „ką patikrinome“.

**Kodėl:** paverčia „naudotą daiktą“ istorija. Pirkėjas supranta, kodėl kaina tokia, ir labiau pasitiki.

**Kaip:** partijos duomenys + būklės pasas. 🟡 Pradžioje – paprastas PDP informacinis blokas, ne atskiras modulis. Nerodome konfidencialių tiekėjo duomenų, tik tai, kas padeda pirkėjui.

**Rizika:** per daug informacijos gali kelti klausimų; reikia testuoti.

### 19.4 Biudžeto kolekcijos ir rinkinio kūrėjas

**Kas:** „Iki 5 €“, „Iki 10 €“, „Kambarys už 100 €“, „Virtuvė pradedantiesiems“; rinkinio kūrėjas – pasirenki 3 prekes ir gauni nuolaidą.

**Kodėl:** pirkėjas ne visada žino, ko nori, bet žino biudžetą. Tai padeda AOV ir atradimui.

**Kaip:** dinaminės kolekcijos pagal kainą / atributus; rinkinio kūrėjas kaip krepšelio akcija.

**Rizika:** per daug kolekcijų – chaosas; pradėti nuo 5–7.

### 19.5 Dienos lašas (Daily Drop)

**Kas:** kasdien fiksuotu laiku publikuojama nauja partija / rinkinys. „Šiandien įkelta 40 naujų radinių“.

**Kodėl:** kuria įprotį sugrįžti. Tai sąžininga „naujienų“ mechanika, ne netikras laikmatis.

**Kaip:** publikavimo eilė + laiko juosta; skaičius tikras.

**Rizika:** jei prekių nėra, lašas tuščias – geriau publikuoti nuolat, o „lašą“ daryti tik kai yra.

### 19.6 AI derybininkas (Offer) – atidėta

❓ **Atidėta.** Današo siūlymu AI derybininką atidedame: pirma reikia duomenų apie sell-through, pirkėjų elgesį ir kainodaros ribas. Grįšime P2/P3.

**Kas:** pirkėjas gali pasiūlyti kainą. AI priima, jei ji viršija savininko nustatytą grindį, arba kontrūsiūlo.

**Kodėl:** padidina sell-through senoms prekėms, sumažina rankinį derybų darbą. Vinted tai daro žmonės; mes galime automatiškai.

**Kaip:** taisyklės: minimali kaina, maksimali nuolaida, prekės amžius, likutis. AI atsako per kelias sekundes.

**Rizika:** pirkėjai gali „žvejoti“; riboti bandymus, nesuteikti per daug nuolaidų.

### 19.7 Foto treneris

**Kas:** realaus laiko patarimai fotografuojant: „Tolygus fonas“, „Arčiau etiketės“, „Nufotografuok defektą“, „Per tamsu“.

**Kodėl:** prasta nuotrauka – prasta parduotuvė. Tai taip pat mažina persifotografavimą.

**Kaip:** kamera + AI kokybės vertinimas; paprasti patarimai, ne techninė kalba.

**Rizika:** gali erzinti; turi būti greita ir išjungiama.

### 19.8 Balso defektas

**Kas:** darbuotojas laiko mygtuką ir sako: „Dešinėje pusėje įbrėžimas, dangtis užsidaro, bet rankena kliba“. AI tai paverčia struktūruotu būklės aprašu.

**Kodėl:** darbuotojui lengviau kalbėti, nei rašyti; lietuvių kalba natūrali.

**Kaip:** speech-to-text + LLM struktūrizavimas + žmogaus patvirtinimas išimtyse.

**Rizika:** triukšmas, akcentas, klaidos; reikia peržiūros, bet tik išimtyse.

### 19.9 Dublikatų detektorius

**Kas:** jei ta pati prekė jau įkelta, sistema pasiūlo sujungti arba kopijuoti būklę / kainą.

**Kodėl:** mišriose partijose pasitaiko identiškų daiktų. Dublikatai gadina paiešką ir kainodarą.

**Kaip:** barkodas + modelis + nuotraukų panašumas.

**Rizika:** klaidingi sujungimai; žmogus sprendžia išimtį.

### 19.10 Partijos kokpitas

**Kas:** savininko dashboard: partijos savikaina, parduota, padengimas, sell-through, likę, dienos iki atsipirkimo.

**Kodėl:** savininkas mąsto partijomis, ne atskiromis prekėmis. Tai padeda nuspręsti, kada mažinti kainas.

**Kaip:** partijos duomenys + užsakymų duomenys.

**Rizika:** per daug dashboardų; vienas ekranas, trys svarbiausios metrikos.

### 19.11 Periodinis auditas

**Kas:** periodiškai (ne kasdien) atsitiktinė auto-publikuotų prekių imtis patikrinama; klaidų procentas pagal kategoriją.

**Kodėl:** kokybė be nuolatinės peržiūros. Tai atitinka L3 tikslą ir nesukuria „approval“ biurokratijos.

**Kaip:** imtis pagal riziką ir klaidų istoriją; tai kokybės kontrolė, ne operacinis patvirtinimas.

**Rizika:** gali būti žaidžiama; mažinti imtį, kai kokybė gera.

### 19.12 Grąžinimo ratas

**Kas:** grąžinta prekė nuskaitoma, įvertinama iš naujo, publikuojama su pakoreguota būkle arba nurašoma.

**Kodėl:** grąžinimas – ne šiukšliadėžė, o vertės atgavimas. Be to, tai gerina būklės tikslumą.

**Kaip:** QR skenavimas + būklės pasas + sprendimo medis.

**Rizika:** laiko sąnaudos; reikia greito sprendimo šablono.

## 20. Neišspręsti klausimai

### 20.1 Blokuoja architektūrą

| ID | Klausimas | Kodėl svarbu |
|---|---|---|
| Q-001 | Kokie reikalavimai LLM adapteriui (kokybė, kaina, duomenų tvarka, lock-in)? | Kad tiekėją būtų galima pakeisti neperrašant produkto |
| Q-002 | Koks biudžetas vienai prekei AI apdoroti? | Nuo jo priklauso modelio pasirinkimas ir apimtis |
| Q-003 | Ar Eimantas yra importuotojas? Kokie CE / WEEE / GPSR įsipareigojimai? | Sauga ir teisinė atsakomybė. Jokių prielaidų – kol nežinoma, kategorijos ribojamos |
| Q-004 | Kaip skaičiuojama savikaina, jei individuali nežinoma? | Kainodaros pagrindas |
| Q-005 | Kokie kompų šaltiniai ir ar jų naudojimas legalus? | Kainodara ir teisė |

### 20.2 Blokuoja pilotą

| ID | Klausimas | Kodėl svarbu |
|---|---|---|
| Q-006 | Kiek darbuotojų, kokie telefonai, koks internetas? | Admin UX ir offline strategija |
| Q-007 | Kokios kategorijos startui? Ar elektronika įtraukiama iš karto? | Compliance ir sauga |
| Q-008 | Kokia pristatymo kaina, nemokamo pristatymo slenkstis, pakuotė? | Vieneto ekonomika |
| Q-009 | Kokia grąžinimo politika ir kas moka už grąžinimą? | Trust ir kaštai |
| Q-010 | Ar bus fizinė vieta internetinėms prekėms? | Operacijos ir double-sell |
| Q-011 | Koks foto studijos sprendimas? | Nuotraukų kokybė |
| Q-013 | Ar atsiliepimai bus? Kada? | Trust ir SEO |
| Q-021 | Kurį LLM tiekėją ir modelį pasirinksime pagal bandymus? | Kokybė ir kaštas |
| Q-022 | Koks AI biudžetas vienai prekei ir mėnesiui? | Adaptyvaus maršrutizavimo ribos |
| Q-023 | Kokie kainodaros apribojimai ir ar leidžiame parduoti žemiau vidutinės savikainos? | Su savininku; be to negalima skaičiuoti maržos |

**Q-012 (pasiūlymai) atidėtas** – žr. D-024.

### 20.3 Vėliau

| ID | Klausimas |
|---|---|
| Q-014 | Kada EN kalba? |
| Q-015 | Kada Aitvaras / POS integracija? |
| Q-016 | Kada B2B partijų portalas? |
| Q-017 | Kada šokolado profilio pilotas? |
| Q-018 | Kokia AI taisymų duomenų politika? |
| Q-019 | Kokia nuotraukų ir asmens duomenų saugojimo trukmė? |
| Q-020 | Ar naudosime UCP / agentinę prekybą? |

## 21. Būsimos galimybės

🔮 Masinis importas iš pakavimo sąrašų (PDF / nuotraukos).
🔮 Natūralios kalbos paieška.
🔮 AI merchandising: automatinės kolekcijos pagal sezoną, atributus, kainą.
🔮 Kainos kritimo pranešimai ir personalizuoti pasiūlymai.
🔮 B2B partijų pardavimas perpardavėjams.
🔮 Šokolado meistrų profilis.
🔮 Aitvaro / POS integracija.
🔮 Merchant Center feed ir UCP / agentinė prekyba.
🔮 EN kalba.
🔮 Mobilioji programėlė / PWA.
🔮 Live shopping / video.
🔮 Lojalumo programa.
🔮 Dovanų kuponai.
🔮 Atsiliepimai ir reitingai.
🔮 AI derybininkas / pasiūlymų mechanizmas (atidėta, grįšime turėdami duomenų).

## 22. Metrikos

### 22.1 Admin

| Metrika | Tikslas |
|---|---|
| Žmogaus laikas vienai prekei | ≤ 30 s |
| Auto-publish dalis (L3) | ≥ 90 % |
| Išimčių dalis | ≤ 10 % |
| Faktų klaidos (auditas) | ≤ 2 % |
| Publikavimo vėlavimas | ≤ 2 min. |
| AI kaštas vienai prekei | $0,01–0,10 (pagal kelią A–D) |
| AI kaštas / mėn. | biudžeto ribose |

### 22.2 Katalogas ir komercija

| Metrika | Tikslas |
|---|---|
| Sell-through per 90 d. | ≥ 60 % |
| Partijos atsipirkimas | ≤ 90 d. |
| AOV | ≥ 25 € |
| Konversija | ≥ 1,5 % |
| Grąžinimai | ≤ 8 % |
| Pretenzijos dėl būklės | ≤ 2 % |
| Pasikartojantys pirkėjai (6 mėn.) | ≥ 20 % |

### 22.3 Patirtis

| Metrika | Tikslas |
|---|---|
| LCP (p75, mobilus) | ≤ 2,0 s |
| INP (p75, mobilus) | ≤ 150 ms |
| CLS (p75, mobilus) | ≤ 0,05 |
| Paieškos sėkmė | ≥ 85 % |
| NPS | ≥ 50 |

> Visi skaičiai – hipotezės, kurias reikia patvirtinti pilotu.

## 23. Etapai

| Etapas | Tikslas | Išėjimo kriterijai |
|---|---|---|
| **P0 – Parduodanti parduotuvė** | Eimantas gali realiai prekiauti | Katalogas, krepšelis, checkout, admin, užsakymai, būklė, kainų istorija |
| **P1 – Autonominis intake** | AI publikavo daugumą prekių | L3 vartai, išimčių dėžė, kainodaros variklis, partijų kokpitas, akcijos |
| **P2 – Atradimas ir augimas** | Pirkėjas sugrįžta | Dienos lašas, kainos kelias, biudžeto kolekcijos, naujų prekių kolekcijos, pranešimai |
| **P3 – Reuse** | Antras verslas be perrašymo | Profilio atskyrimas, šokolado pilotas, B2B, EN |

## 24. Sąsaja su kitais dokumentais

Šis dokumentas keičia šias pradinės dokumentacijos dalis:

- `docs/00-PROJECT.md` – niša, auditorija, vertė, KPI.
- `docs/01-PRD.md` – katalogas, admin, AI, kainodara, akcijos.
- `docs/02-ARCHITECTURE.md` – AI pipeline, eilės, autonominiai vartai, QR, partijos.
- `docs/03-DESIGN-SYSTEM.md` – atradimo feed, būklės pasas, admin capture UX.
- `docs/04-QUALITY.md` – AI kokybės metrikos, auditas.
- `docs/05-ROADMAP.md` – P0–P3 eiliškumas.
- `docs/06-DECISIONS.md` – nauji ADR.
- `docs/07-GLOSSARY.md` – partija, įrašas, būklės lygis, autonomijos vartai.
- `docs/08-RESEARCH.md` – papildyti tyrimais.

**Nekeiskite jų iki trišalio PRODUCT.md patvirtinimo.** ✅

### 24.1 Dokumentų struktūra po patvirtinimo

🟡 Siūloma atskirti, kad agentai neturėtų skaityti 1 000 eilučių prieš kiekvieną užduotį:

- `PRODUCT.md` – glaustas kanoninis produktas (vizija, principai, kryptys, L3, sprendimai, metrikos, blokeriai).
- `docs/product/IDEAS.md` – idėjų katalogas ir ateities galimybės.
- `docs/product/BACKLOG.md` – prioritizuotas funkcionalumų sąrašas.
- `docs/research/` – tyrimai (AI ekonomika, compliance, rinka).
- `docs/specs/` – vykdomosios specifikacijos pagal funkciją.

**Taisyklė:** informacija gyvena vienoje vietoje; kiti dokumentai tik nuorodos, ne kopijos.

## 25. Šaltiniai

- European Commission – 3 € muito įvedimas nuo 2026-07-01: <https://ec.europa.eu/commission/presscorner/detail/en/ip_26_1491>
- EUR-Lex – kainų mažinimo 30 dienų taisyklė: <https://eur-lex.europa.eu/legal-content/LT/TXT/PDF/?uri=CELEX:52021XC1229(06)>
- Management Science (2026) – „The Joy of Shopping: Thrill of the Treasure Hunt“: <https://pubsonline.informs.org/doi/abs/10.1287/mnsc.2024.08105>
- CBC Marketplace (2026) – dark patterns elektroninėje prekyboje: <https://www.cbc.ca/lite/story/9.7425262>
- n8n – AI produktų aprašymų iš nuotraukų workflow pavyzdys: <https://n8n.io/workflows/18861-generate-shopify-product-listings-from-images-with-claude-and-serpapi/>
- MyShopRender – AI skelbimų generatorius Vinted / eBay / Shopify: <https://addons.mozilla.org/zh-CN/firefox/addon/myshoprender/>
- SellRaze – AI listing / pricing app: <https://apps.appfollow.io/ios/sellraze-list-sell-earn/6455042085>
- AI repricing – grindų / lubų logika: <https://nventory.io/blog/ai-reprices-every-15-minutes-beating-monthly>
- AppMaster – barkodų skenavimo UX ir offline eilė: <https://appmaster.io/zh/blog/nfc-yu-tiao-ma-sao-miao-ye-wu-ying-yong-shi-yong-shu-ju-liu>
- Gemini modelių kainos: <https://cloud.google.com/model-garden/pricing>
- GPT-6.2 Sol kaina: <https://www.respan.ai/models/gpt-6.2-sol>
- Claude kainos: <https://platform.claude.com/docs/en/about-claude/pricing>
- SerpAPI kainos: <https://serpapi.com/pricing>

## 26. Changelog

- **1.0 (2026-12-09):** pirmoji kanoninė versija trišalei peržiūrai. Atskirta patvirtinta, siūloma, atvira ir ateitis. Pridėti 12 kūrybinių pasiūlymų, metrikos, etapai.
- **1.1 (2026-12-09):** įtraukta Današo peržiūra: išorinės LLM API, periodinis auditas vietoj nuolatinės peržiūros, atsparumas vienos prekės klaidai, AI ekonomikos modelis, AI derybininkas atidėtas, būklės pasas ir kilmės kortelė – paprasti PDP blokai, kainodaros ribos – su savininku, dokumentų skaidymo planas.
