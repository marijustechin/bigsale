# BigSale – vizualinis prototipas

Pirmoji BigSale vizualinė interpretacija. Tai **ne produkcinė parduotuvė**: nėra backend'o, mokėjimų, duomenų bazės ar autentifikacijos. Tikslas – pamatyti ir įvertinti pirkėjo patirtį telefone.

## Kaip atidaryti

Tiesiog atidarykite `index.html` naršyklėje. Visi failai lokalūs, interneto nereikia.

Arba paleiskite lokalų serverį:

```bash
python -m http.server 4173 --directory prototype
# http://127.0.0.1:4173/
```

## Ką galima išbandyti

- **Atradimas:** naujienų srautas, biudžeto chips, kategorijos, „Kaina krito“.
- **Prekė:** spauskite kortelę – atsidarys būklės pasas, kainos kelias, pristatymas.
- **Krepšelis:** įdėkite prekę, keiskite kiekį, stebėkite nemokamo pristatymo progresą ir kiekio nuolaidą.
- **Norai:** širdis prie prekės; norų skaičius atsinaujina.
- **Paieška:** header / bottom nav; „dulkių siurblys“, „keptuvė“, „striukė“.
- **Filtrai:** kategorija, būklė, kaina.
- **Checkout:** mygtukas „Apmokėti · demo“ rodo pranešimą, kad mokėjimai neveikia.

## Dizaino kryptis

- Šiltas popierius, juoda tipografija, signalinė raudona, acid lime akcentas.
- Prekė, kaina ir būklė dominuoja; dizainas padeda atrasti.
- Mobile-first; admin ekranai dar nekurti.
- Jokių netikrų laikmačių ar išpūstų kainų – tik iliustraciniai duomenys.

## Failai

```
prototype/
├─ index.html
├─ styles.css
├─ app.js
├─ assets/          # lokalūs SVG produktų iliustracijos
├─ preview-mobile.png
└─ preview-desktop.png
```

## Apribojimai

- Prekės, kainos, būklė – iliustracinės.
- Nėra realių nuotraukų; naudojamos SVG iliustracijos.
- Nėra backend'o, krepšelio išsaugojimo, mokėjimų.
- Admin sąsaja ir AI intake – kiti etapai.
