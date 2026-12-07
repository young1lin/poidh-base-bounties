# poidh #1583 — You Steer the Story

Kids bedroom poster adapting ideas from [George Mack’s High Agency](https://www.highagency.com/).

**Live site:** https://young1lin.github.io/poidh-base-bounties/1583/

## Print files

| File | Description |
|------|-------------|
| `poster.png` | 5400×7200 px (18×24″ @ 300 dpi) |
| `poster.pdf` | Print PDF, 18×24″ |
| `poster-bleed.pdf` | Same with 0.125″ bleed margin |
| `og-image.png` | 1200×630 Open Graph image |

## Design source

- `design/poster-source.svg` — editable vector master (1800×2400 user units = 18×24″ at 100 px/in)
- `design/character.svg` — picture-book child + lantern (composed into the poster)
- `design/og-source.svg` — Open Graph artwork
- `scripts/build-picture-poster.mjs` — regenerates hand-drawn `poster-source.svg` (Rough.js)
- `scripts/export-assets.mjs` — renders PNG/PDF via `@resvg/resvg-js`

## Fonts (SIL Open Font License)

- [Fraunces](https://fonts.google.com/specimen/Fraunces) — `assets/fonts/Fraunces-Variable.ttf`
- [Nunito](https://fonts.google.com/specimen/Nunito) — `assets/fonts/Nunito-Variable.ttf`

## Rebuild

```bash
cd 1583
npm install
npm run build:poster
```

## Bounty

https://poidh.xyz/base/bounty/1583