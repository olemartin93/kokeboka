# Kokeboka

Kokebok som PWA: https://olemartin93.github.io/kokeboka/

Mengdene kan justeres etter antall, eller regnes ut fra hvor mye du har av én ingrediens.

## Legge til en oppskrift

Lag mappen `oppskrifter/<kategori>/<navn>/` med filen `oppskrift.json`. Kategorimappen blir kategorien i appen.
Bruk [pizzadeigen](oppskrifter/bakst/pizzadeig/oppskrift.json) som mal.

En ingrediens kan ha:

- fast mengde: `{ "name": "olivenolje", "amount": 1, "unit": "ss", "food": "08.019" }`
- fra–til: `{ "name": "salt", "min": 10, "max": 15, "unit": "g", "food": "12.022" }`
- ingen mengde: `{ "name": "pepper", "note": "etter smak" }`

Enheter: `g`, `kg`, `ml`, `dl`, `l`, `ts`, `ss`, `stk`, `knivsodd`. `yield.amount` er antallet mengdene gjelder for.
`tags` er stikkord man kan filtrere på. `source` er en valgfri kilde: `{ "name": "Godt.no", "url": "https://…" }`.

Bilder legges i samme mappe. `image` er toppbildet, og hvert steg kan ha `images`:
`{ "file": "bilde.webp", "alt": "Hva bildet viser", "caption": "Valgfri bildetekst" }`.
Skaler dem til ca. 2000 px og fjern metadata først, siden repoet er offentlig og bildene lagres på telefonen.

### Næringsinnhold

Alle ingredienser med mengde må ha `food`, som er ID-en i `src/data/matvarer.json`. Da får oppskriften
næringsinnhold automatisk. Vekten av `dl`, `ss`, `ts` og `stk` hentes fra Matvaretabellen, og kan
overstyres med `gramsPerUnit`. `knivsodd` må alltid ha `gramsPerUnit`. `nutritionNote` er et valgfritt forbehold.

Dataene er fra [Matvaretabellen 2026](https://www.matvaretabellen.no), Mattilsynet, lisensiert under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.no). Et utvalg av næringsstoffene er brukt.
Tabellen oppdateres i januar: `node scripts/matvarer.mjs <årstall>`.

### Kostholdsdagbok

Dagboken og egne måltider lagres bare i nettleseren på enheten, aldri i repoet.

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
