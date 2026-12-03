# Cowboys Misery Index

Creative web app for [poidh bounty #1571](https://poidh.xyz/base/bounty/1571): quantifying how miserable it has been to be a **Dallas Cowboys** fan since 2000 using real NFL data.

## Live app

(durable public URL pending — do not use expired or region-blocked Vercel preview links)

## Metrics

**Aggregate Misery Units (AMU)** combine painful losses, favorite-collapse tax, Thanksgiving trauma, playoff heartbreak, and false-hope seasons (see in-app methodology).

## Data sources

- [nflverse games.csv](https://github.com/nflverse/nfldata/blob/master/data/games.csv)
- [Pro-Football-Reference Cowboys](https://www.pro-football-reference.com/teams/dal/index.htm)

## Develop

```bash
npm install
npm run data:generate
npm run dev
```

MIT License.
