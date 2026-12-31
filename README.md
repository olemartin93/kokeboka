# Kokeboka

Kokebok som PWA: https://olemartin93.github.io/kokeboka/

Mengdene kan justeres etter antall, eller regnes ut fra hvor mye du har av én ingrediens.

## Legge til en oppskrift

Lag en JSON-fil i `oppskrifter/<kategori>/<navn>.json`. Mappenavnet blir kategorien i appen.
Bruk [`pizzadeig.json`](oppskrifter/bakst/pizzadeig.json) som mal.

En ingrediens kan ha:

- fast mengde: `{ "name": "olivenolje", "amount": 1, "unit": "ss" }`
- fra–til: `{ "name": "salt", "min": 10, "max": 15, "unit": "g" }`
- ingen mengde: `{ "name": "pepper", "note": "etter smak" }`

Enheter: `g`, `kg`, `ml`, `dl`, `l`, `ts`, `ss`, `stk`. `yield.amount` er antallet mengdene gjelder for.
`npm test` sier fra hvis en fil har feil format.

## Utvikling

```sh
npm install
npm run dev
npm test
npm run build
```

Alt som merges til `main` publiseres til GitHub Pages av `.github/workflows/deploy.yml`.
Ikonene lages fra `scripts/icons.mjs`.
