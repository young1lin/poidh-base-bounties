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

- `design/illustration-source.jpg` — original painterly illustration (regenerate via build)
- `design/illustration-logical.png` — 1800×2400 art plate for SVG preview
- `design/poster-source.svg` — art plate + vector typography (title, captions, credit)
- `design/poster-overlay.svg` — type/caption layer only (used at export)
- `design/character.svg` — character reference plate (`character-reference.png`)
- `scripts/prepare-illustration.mjs` — upscale art to print resolution
- `scripts/build-picture-poster.mjs` — assembles SVG + character reference
- `scripts/export-assets.mjs` — composites raster art with sharp type overlay → PNG/PDF

## Fonts (SIL Open Font License)

- [Fraunces](https://fonts.google.com/specimen/Fraunces) — title
- [Nunito](https://fonts.google.com/specimen/Nunito) — captions & UI

## Rebuild

```bash
cd 1583
npm install
npm run build:poster
```

Replace `design/illustration-source.jpg` to swap the painting; typography and captions stay in SVG.

## Bounty

https://poidh.xyz/base/bounty/1583