# BigSale – Modern Pop prototipas (po verslo patikslinimų)

Modern Pop BigSale interpretacija, paremta fizinės parduotuvės Pop Art / Comic Book identitetu. Tai **ne produkcinė parduotuvė**: nėra backend'o, mokėjimų, duomenų bazės ar autentifikacijos.

Pirmasis prototipas pašalintas iš aktyvaus repo; jis lieka Git istorijoje.

**Etapas:** priimtas 2026-12-10. Prototipas nebeplėtojamas be atskiro sprendimo; kitas etapas – BS-001 2A.

## Kaip atidaryti

Atidarykite `index.html` naršyklėje. Visi failai lokalūs.

Arba paleiskite serverį iš repo šaknies:

```bash
python -m http.server 4173 --directory .
# http://127.0.0.1:4173/prototype/
```

## Ką galima išbandyti

- **Paieška:** matomas laukas header'yje; filtras veikia iš karto.
- **Atradimas:** kompaktiškas hero, kategorijų chips, biudžeto chips, 36 demo prekės. Mobiliajame – kompakčios kolekcijos prieš katalogą, todėl prekės pasirodo anksti; dideli promo blokai – prekių sraute.
- **Kolekcijos:** savaitės akcijos, iki 10 €, naujausios, prekės ženklai.
- **Prekė:** kelių nuotraukų galerija; prekė → kaina → aprašymas → savybės → pirkimas. Svarbūs defektai – virš pirkimo veiksmo. Būklė, komplektacija ir testai – suskleisti. **Nėra** kainos kelio, „kodėl pigiau“ ar viešos kainų istorijos.
- **Testai:** „Fiziniai testai“ rodomi tik su demo testų įrašais; kitaip – „Vizuali apžiūra“.
- **Krepšelis:** kiekiai, demo nemokamo pristatymo progresas, demo kiekio nuolaida.
- **Mėgstamos:** širdis prie prekės.
- **Filtrai:** kategorija, būklė, kaina, prekės ženklas.
- **Checkout:** „Apmokėti · demo“ rodo pranešimą, kad mokėjimai neveikia.

## Vizualinė kryptis

- **Modern Pop:** #FAF9F6 fonas, #171717 juoda, #F5D840 geltona, #CE2857 raudonai rožinė, #1599DC mėlyna.
- Oficialus BigSale logotipas naudojamas be pakeitimų.
- Komiksų elementai – tik promo blokuose (geltona kortelė, starburst, halftone), ne kataloge.
- Prekių tankis: 5 kolonos desktop, 3 planšetėje, 2 telefone.
- Prekių nuotraukos įrėmintos neutralioje foto zonoje, kad atsiskirtų nuo puslapio fono.

## Demo duomenys

- 36 prekės, 6 kategorijos, įvairios kainos ir būklės.
- Visos nuotraukos – tik demonstracinės; šaltiniai ir licencijos: [`assets/products/CREDITS.md`](assets/products/CREDITS.md). Užsakovo iliustracija `big-sale-girls.webp` naudojama promo bloke.
- Demo galerija naudoja tos pačios nuotraukos iškirptas detales; realiame kataloge bus skirtingos nuotraukos.
- Testų įrašai demo; realiame kataloge rodomi tik faktiškai atlikti fiziniai testai.
- Demonstracinių nuotraukų ir pavadinimų atitikimas patikrintas; netikslios iliustracijos pakeistos atitinkamais pavadinimais (kabykla, sportbačiai, ausinės, keptuvė, virdulys).
- Prekės, kainos, akcijos ir pristatymo taisyklės – iliustracinės. Jos nėra patvirtintos BigSale verslo taisyklės.
- Realus BigSale asortimentas bus atskirtas nuo demo katalogo.

## Failai

```
prototype/
├─ index.html
├─ styles.css
├─ app.js
├─ assets/
│  ├─ bigsale-logo.webp
│  ├─ big-sale-girls.webp
│  └─ products/          # 36 demo nuotraukos + CREDITS.md
├─ preview-mobile.png
├─ preview-desktop.png
├─ preview-pdp.png
└─ preview-feed-promo.png
```

## Apribojimai

- Nėra backend'o, krepšelio išsaugojimo, mokėjimų.
- Nėra admin sąsajos ir AI intake.
- Nuotraukos – demo, ne realus BigSale asortimentas.
- BS-001 eksperimento kontraktas nekeistas.
