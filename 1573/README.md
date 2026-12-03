# Snake Type Battle

A browser-based **rail-shooter typing game** for kids who are just learning to type. Friendly snakes slither toward you—type the letters and words on each snake to defeat them before they cross the danger line.

Built as an open-source entry for **[poidh bounty #1573](https://poidh.xyz/base/bounty/1573)** on Base.

**Live demo:** https://young1lin.github.io/poidh-base-bounties/1573/

## Play locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (default port **43123**).

## Build

```bash
npm run build
npm run preview
```

## Game design

- **Progressive difficulty:** single letters → short words → longer words → boss phrases every 5 waves.
- **Kid-safe:** cartoon visuals, no violence beyond silly snakes retreating.
- **Accessible UI:** large type previews, combo scoring, 5 lives, pause with Escape.

## Open Graph

`public/og-image.png` and `public/og-image.svg` clearly reference **poidh bounty #1573** and the bounty URL.

## License

MIT — see [LICENSE](./LICENSE).