# Administratoriaus tapatybės suvienodinimas – 2026-12-14

## Tikslas

DEV ir PILOT administratorius – tas pats savininkas `marijus@alfasis.lt`, su tuo pačiu Mariaus pasirinktu slaptažodžiu.

## Kas pakeista

| Aplinka | Prieš | Po |
|---|---|---|
| DEV | `admin@bigsale.local` | `marijus@alfasis.lt` |
| DEV slaptažodis | Mariaus pasirinktas (pakeistas 2026-12-14) | **nepakeistas** |
| PILOT | `marijus@alfasis.lt` | `marijus@alfasis.lt` |
| PILOT slaptažodis | senas | **tas pats kaip DEV** (Argon2 hash nukopijuotas) |

- DEV pakeistas tik `email`; `id`, `admin_sessions`, `intake_items`, `exp_items`, `products`, `audit_log` ryšiai nepaliesti.
- PILOT pakeistas tik `password_hash`; `email`, `id`, sesijos ir duomenys nepaliesti.
- Slaptažodis nebuvo žinomas, nespausdintas ir nekeistas tekstu; perkeltas tik Argon2id hash.
- `seed:admin` nepaleistas; `SESSION_SECRET` nekeistas.

## Patikra

Abiejose aplinkose:

```text
email       = marijus@alfasis.lt
hash_md5    = 547a52f6abb6ec7f2de9fb61062595dc
hash_len    = 97
admin_users = 1
```

Kadangi hash identiškas, abi aplinkos priima tą patį slaptažodį. Slaptažodžio tekstas nebuvo testuojamas ir neatskleistas.

## Duomenys po pakeitimo

| Duomenys | DEV | PILOT |
|---|---:|---:|
| intake_items | 9 | 7 |
| intake_photos | 13 | 11 |
| admin_users | 1 | 1 |
| admin_sessions | 2 | 2 |
| products | 5 | 0 |
| exp_items | 5 | 0 |

Duomenys atitinka buvusią būseną; jokių įrašų neištrinta ir nesukurta.

## Atsarginės kopijos

- DEV: `.tmp/bigsale-dev-before-admin-unify.dump` (lokali, necommitinta)
- PILOT: `/var/backups/bigsale/20261214-131500/` – DB, uploads, env, override, `SHA256SUMS` (OK)

## Auditas

Abiejose aplinkose įrašytas `auth.admin_identity_unified` su `requestId=admin-identity-unify-2026-12-14`:

- DEV: `password=unchanged`, `from=admin@bigsale.local`, `to=marijus@alfasis.lt`
- PILOT: `password=hash copied from DEV; chosen password unchanged`

## Pastaba

`initial-admin.txt` yra istorinis pirmo diegimo failas; jo slaptažodis nebenaudojamas ir nebuvo naudojamas resetui. Savininko slaptažodžio keitimas – tik per `/admin/account` arba sąmoningai perkeliant hash (D-050).
