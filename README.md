# Kokeboka

Kokebok som PWA: https://olemartin93.github.io/kokeboka/

Mengdene kan justeres etter antall, eller regnes ut fra hvor mye du har av én ingrediens.

## Legge til en oppskrift

Lag mappen `oppskrifter/<kategori>/<navn>/` med filen `oppskrift.json`. Kategorimappen blir kategorien i appen.
Bruk [pizzadeigen](oppskrifter/bakst/pizzadeig/oppskrift.json) som mal.

En ingrediens kan ha:

- fast mengde: `{ "name": "olivenolje", "amount": 1, "unit": "ss" }`
- fra–til: `{ "name": "salt", "min": 10, "max": 15, "unit": "g" }`
- ingen mengde: `{ "name": "pepper", "note": "etter smak" }`

Enheter: `g`, `kg`, `ml`, `dl`, `l`, `ts`, `ss`, `stk`. `yield.amount` er antallet mengdene gjelder for.
`tags` er stikkord man kan filtrere på. `source` er en valgfri kilde: `{ "name": "Godt.no", "url": "https://…" }`.

Bilder legges i samme mappe. `image` er toppbildet, og hvert steg kan ha `images`:
`{ "file": "bilde.webp", "alt": "Hva bildet viser", "caption": "Valgfri bildetekst" }`.
Skaler dem til ca. 2000 px og fjern metadata først, siden repoet er offentlig og bildene lagres på telefonen.

`npm test` sier fra hvis en fil har feil format eller et bilde mangler.

## Utvikling

```sh
npm install
npm run dev
npm test
npm run build
```

Alt som merges til `main` publiseres til GitHub Pages av `.github/workflows/deploy.yml`.
Ikonene lages fra `scripts/icons.mjs`.
