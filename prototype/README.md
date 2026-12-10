# BigSale – antrasis vizualinis prototipas (Modern Pop)

Antroji BigSale interpretacija, paremta fizinės parduotuvės Pop Art / Comic Book identitetu. Tai **ne produkcinė parduotuvė**: nėra backend'o, mokėjimų, duomenų bazės ar autentifikacijos.

**Pirmasis prototipas išsaugotas palyginimui:** [`../prototype-v1/index.html`](../prototype-v1/index.html).

## Kaip atidaryti

Atidarykite `index.html` naršyklėje. Visi failai lokalūs.

Arba paleiskite serverį iš repo šaknies:

```bash
python -m http.server 4173 --directory .
# http://127.0.0.1:4173/prototype/
```

## Ką galima išbandyti

- **Paieška:** matomas laukas header'yje; filtras veikia iš karto.
- **Atradimas:** kompaktiškas hero, kategorijų chips, pasiūlymų chips, 36 demo prekės.
- **Prekė:** būklės pasas, kainos kelias, pristatymas, „į krepšelį“.
- **Krepšelis:** kiekiai, demo nemokamo pristatymo progresas, demo kiekio nuolaida.
- **Norai:** širdis prie prekės.
- **Filtrai:** kategorija, būklė, kaina.
- **Checkout:** „Apmokėti · demo“ rodo pranešimą, kad mokėjimai neveikia.

## Vizualinė kryptis

- **Modern Pop:** #FAF9F6 fonas, #171717 juoda, #F5D840 geltona, #CE2857 raudonai rožinė, #1599DC mėlyna.
- Oficialus BigSale logotipas naudojamas be pakeitimų.
- Komiksų elementai – tik promo blokuose (geltona kortelė, starburst, halftone), ne kataloge.
- Prekių tankis: 5 kolonos desktop, 3 planšetėje, 2 telefone.
- Prekių nuotraukos įrėmintos neutralioje foto zonoje, kad atsiskirtų nuo puslapio fono.

## Demo duomenys

- 36 prekės, 6 kategorijos, įvairios kainos ir būklės.
- Visos nuotraukos – tik demonstracinės; šaltiniai ir licencijos: [`assets/products/CREDITS.md`](assets/products/CREDITS.md).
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
│  └─ products/          # 36 demo nuotraukos + CREDITS.md
├─ preview-mobile.png
└─ preview-desktop.png
```

## Apribojimai

- Nėra backend'o, krepšelio išsaugojimo, mokėjimų.
- Nėra admin sąsajos ir AI intake.
- Nuotraukos – demo, ne realus BigSale asortimentas.
- BS-001 eksperimento kontraktas nekeistas.
