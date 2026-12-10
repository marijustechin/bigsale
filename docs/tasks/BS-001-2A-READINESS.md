# BS-001 2A · Pasirengimo peržiūra

> **Statusas:** peržiūra atlikta 2026-12-10. Eksperimentas **nepradėtas**; mokamų kvietimų nebuvo.
> **Kontraktas:** [BS-001-AI-INTAKE-LAB.md](BS-001-AI-INTAKE-LAB.md) – nekeistas.
> **Tikslas:** suvesti, ko trūksta iki 3–5 prekių kalibracijos, ir užfiksuoti sprendimus, kurių reikia prieš pirmą mokamą kvietimą.

---

## 1. Ką jau turime

- 2A apimtis: 3–5 realios prekės, ≥ 3 kategorijos, visi trys įvesties režimai, 1 modelis/metodas.
- 2A biudžeto orientyras – iki **$5**; 2B – iki **$30** (atskirai, tik Marijui patvirtinus).
- Prekių šablonas: [`BS-001-ITEMS.example.json`](BS-001-ITEMS.example.json).
- Rezultatų šablonas: [`BS-001-RESULTS.md`](BS-001-RESULTS.md).
- Realūs duomenys saugomi `docs/tasks/BS-001-data/` – gitignore.
- Prototipo etapas priimtas; mokamų API bandymų ir produkcinės sistemos nebuvo.

## 2. Blokuojantys trūkumai prieš 2A

### 2.1. Nepriklausomas etalonas nėra šablone

Kontrakto §5/§7 reikalauja etalono **prieš AI paleidimą**, atskirai nuo AI rezultatų. `ITEMS.example.json` turi tik `physical_check`, `condition_hint`, `cost_eur` – tai įvesties kontekstas, ne etalonas.

**Siūloma:** atskiras `ground-truth.json` kiekvienai prekei:

```json
{
  "item_id": "BS001-001",
  "model": "",
  "manufacturer": "",
  "key_attributes": {},
  "condition": "",
  "defects": [],
  "included": [],
  "market_price_eur": null,
  "price_sources": [
    { "url": "", "date": "YYYY-MM-DD", "price_eur": null, "note": "" }
  ],
  "safety_flags": [],
  "evaluator": "",
  "recorded_at": ""
}
```

Etaloną fiksuoja nuo prompt autoriaus nepriklausomas žmogus (siūloma Marijus arba Današas). Eimantas pateikia fizinio patikrinimo faktus; jei jis fiksuoja ir etaloną, reikia antro žmogaus spot-check.

### 2.2. Rezultatų šablonas nepilnas run'ams

Dabar viena eilutė ≈ vienai prekei. 2A turi 3 įvesties režimus × 1 modelis = 9–15 run'ų. Trūksta:

- `run_id`, `item_id`, `input_mode`, `model`, `prompt_version`;
- `commercial_score` (1–5), `lithuanian_score` (1–5);
- `human_time_min` ir laiko pradžios/pabaigos apibrėžties;
- `ground_truth_match`, `sources`, `critical_errors`, `noncritical_errors`;
- `cost_usd`, `tokens_in/out`, `search_calls`, `duration_s`.

**Siūloma:** viena eilutė = vienas run; atskira suvestinė pagal režimą.

### 2.3. Įvesties režimai neatskirti operaciškai

`ITEMS.example.json` visada turi `physical_check`, `condition_hint`, `cost_eur`. Jei juos naudosime ir „minimaliame“ režime, tai nebebus minimalus režimas.

**Siūloma fiksuoti:**

| Režimas | Į AI siunčiama | Nesiunčiama |
|---|---|---|
| Minimalus | 2–3 nuotraukos | barkodas, fizinė pastaba, būklė, savikaina |
| Informatyvus | nuotraukos + barkodas / etiketė | fizinė pastaba, būklė, savikaina |
| Praturtintas | nuotraukos + barkodas + fizinė pastaba + būklė + savikaina | — |

Etalonas nesiunčiamas jokiu režimu.

### 2.4. Kainos šaltinių kelias nepatvirtintas

Kontraktas reikalauja kainos su šaltiniais. Be patvirtinto web search / comps šaltinio modelis gali išgalvoti kainą – tai kritinė klaida.

**Sprendimas, kurio reikia:** ar 2A naudosime patvirtintą search API, ar 2A kainos dalį atidedame 2B, kol nebus šaltinio. **Nerekomenduoju** leisti modeliui „iš atminties“ pateikti kainos be šaltinio.

### 2.5. Vertinimo ribos ir laikas

Reikia fiksuoti:

- kas vertina komercinį aprašymą ir lietuvių kalbą (tas pats / antras žmogus);
- 1–5 rubrikos anchor'us;
- laiko matavimo pradžią ir pabaigą (fotografavimas? fizinis patikrinimas? AI laukimas? žmogaus taisymas?).

**Siūloma laikas:** nuo „pradėta fotografuoti“ iki „rezultatas priimtas publikuoti“, įskaitant fizinį patikrinimą ir žmogaus taisymus; AI laukimas matuojamas atskirai.

### 2.6. Privatumas ir sauga

- Nuotraukos gali turėti namų aplinką, adresus, serijinius numerius, žmones. Prieš siunčiant į LLM: apkarpyti, pašalinti EXIF, gauti Eimanto sutikimą dėl siuntimo tiekėjui.
- 2A nesiūlau imti mains-powered technikos su pažeista izoliacija / kištuku. Jei tokia prekė patenka – `safety_flags` ir „neparduodama“, net jei AI atpažįsta.
- Nurodyti, kiek laiko saugomi duomenys ir kas turi prieigą.

## 3. Siūloma 2A imtis

5 prekės, 3 kategorijos, sąmoningai skirtingo sunkumo:

1. Buitinė technika su etikete / modeliu (saugi, veikianti) – identifikacijos testas.
2. Virtuvės prekė be etiketės – vaizdo testas.
3. Drabužis su dydžiu ir būkle – atributų testas.
4. Namų prekė su matomu defektu – būklės ir defekto testas.
5. Aksesuaras / mažos vertės prekė – kainos ir aprašymo testas.

Jei Eimantas neturi būtent tokių – renkamės iš turimų, bet išlaikome 3 kategorijas ir vieną „sunkią“ prekę.

## 4. Siūlomas 2A go/no-go

- [ ] 5 prekės, ≥ 3 kategorijos, visi 3 režimai.
- [ ] Etalonas užfiksuotas prieš AI; yra šaltiniai.
- [ ] 0 kritinių saugos / būklės klaidų.
- [ ] Identifikacija ≥ 4/5 (arba aiškus „nežinoma“, ne hallucination).
- [ ] Komercinis aprašymas ir lietuvių kalba – vidurkis ≥ 4/5.
- [ ] Kaina turi šaltinį arba aiškiai „neįvertinta“.
- [ ] Nėra blokuojančių protokolo kliūčių.
- [ ] Sprendimas: 2B / taisyti metodiką.

Tai **siūlymas**, ne pakeistas kontraktas; patvirtinus fiksuojame.

## 5. Biudžetas ir saugikliai

- 2A: iki **$5**; 2B: iki **$30** atskirai.
- Sustoti, jei 2A sunaudota 80 % biudžeto, o run'ai dar nebaigti.
- Fiksuoti kiekvieną kvietimą (CSV/JSON): laikas, modelis, tokenai, paieškos, kaštas.
- Jokių mokamų kvietimų be Marijaus patvirtinto tiekėjo, modelio ir biudžeto.

## 6. Ko nedarome

- Nekeisiame BS-001 kontrakto be susitarimo.
- Nepaleidžiame mokamų API bandymų.
- Nestatome produkcinės sistemos, DB, mokėjimų.
- Nenaudojame realių prekių duomenų už gitignore ribų.
