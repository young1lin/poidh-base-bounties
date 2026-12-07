import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { prepareIllustration } from "./prepare-illustration.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const W = 1800;
const H = 2400;
const MID = "\u00B7";

const captionLines = [
  ["Happen to your day — you can start before anyone says go."],
  ["Physics is the fence — wonder can live past what science rules out."],
  ["No secret grown-up map — everyone is still learning."],
  ["Kind disagreeing — think for yourself, speak with care."],
  ["Foggy worry? Whisper the problem in one clear sentence."],
  ["Giant puzzle? Climb one tiny step you can do today."],
  ["Spinning thoughts? Busy hands help — build, draw, walk, try."],
  ["Waiting for perfect? This minute is the adventure — start messy."],
];

const captionMarkup = captionLines
  .map((lines, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 118 + col * 882;
    const y = 1962 + row * 52;
    return lines
      .map(
        (line, j) =>
          `<text class="caption" x="${x}" y="${y + j * 30}">${line}</text>`,
      )
      .join("\n    ");
  })
  .join("\n    ");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <style>
      .title {
        font-family: "Fraunces", Georgia, serif;
        font-size: 74px;
        font-weight: 700;
        fill: #fff8ef;
        letter-spacing: 0.5px;
      }
      .subtitle {
        font-family: "Nunito", "Segoe UI", sans-serif;
        font-size: 26px;
        font-weight: 600;
        fill: #ffe8c8;
        letter-spacing: 0.2px;
      }
      .skyCap {
        font-family: "Nunito", sans-serif;
        font-size: 21px;
        font-weight: 600;
        fill: #fff3d6;
      }
      .caption {
        font-family: "Nunito", "Segoe UI", sans-serif;
        font-size: 23px;
        font-weight: 600;
        fill: #f5fff8;
        letter-spacing: 0.15px;
      }
      .credit {
        font-family: "Nunito", sans-serif;
        font-size: 15px;
        fill: #a8c4b0;
      }
    </style>
    <linearGradient id="titleScrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0c1428" stop-opacity="0.55"/>
      <stop offset="70%" stop-color="#0c1428" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0c1428" stop-opacity="0"/>
    </linearGradient>
    <filter id="titleGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#0a1020" flood-opacity="0.65"/>
    </filter>
  </defs>

  <image xlink:href="illustration-logical.png" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>

  <!-- Title legibility on painted sky -->
  <rect x="0" y="0" width="${W}" height="310" fill="url(#titleScrim)"/>
  <g filter="url(#titleGlow)">
    <text class="title" x="900" y="152" text-anchor="middle">You Steer the Story</text>
    <text class="subtitle" x="900" y="202" text-anchor="middle">think clearly ${MID} try bravely ${MID} speak kindly ${MID} right now</text>
  </g>
  <text class="skyCap" x="1465" y="355" text-anchor="middle">You hold the string</text>

  <!-- Caption band: opaque, wavy top -->
  <path d="M0 1778 Q430 1740 900 1768 T1800 1758 L1800 ${H - 52} L0 ${H - 52} Z" fill="#1b3428"/>
  <path d="M0 1778 Q430 1740 900 1768 T1800 1758" fill="none" stroke="#6fb17a" stroke-width="3" opacity="0.4"/>

  ${captionMarkup}

  <text class="credit" x="900" y="${H - 16}" text-anchor="middle">Inspired by George Mack ${MID} highagency.com ${MID} Free to print ${MID} 18×24″ ${MID} poidh #1583</text>
</svg>`;

const overlaySvg = svg.replace(/<image[^>]*\/>/, "");

async function main() {
  await prepareIllustration();
  writeFileSync(join(root, "design", "poster-source.svg"), svg.trim() + "\n", "utf8");
  writeFileSync(join(root, "design", "poster-overlay.svg"), overlaySvg.trim() + "\n", "utf8");

  const characterSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="800" height="1160" viewBox="0 0 800 1160">
  <title>Character reference — painterly poster child (poidh #1583)</title>
  <desc>Raster character study extracted from illustration-print.png for edits and tracing.</desc>
  <image xlink:href="character-reference.png" width="800" height="1160"/>
</svg>
`;
  writeFileSync(join(root, "design", "character.svg"), characterSvg, "utf8");
  console.log("Wrote poster-source.svg (picture-book raster + vector type)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});