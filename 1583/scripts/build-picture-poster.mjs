import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const W = 1800;
const H = 2400;

const MID = "\u00B7"; // middle dot, not asterisk

function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const rnd = seeded(1583);
const grass = [];
for (let i = 0; i < 380; i++) {
  const x = rnd() * W;
  const y = 1180 + rnd() * 580;
  const h = 14 + rnd() * 32;
  const b = (rnd() - 0.5) * 16;
  grass.push(
    `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${b.toFixed(1)} ${(-h).toFixed(1)} ${(b * 1.3).toFixed(1)} ${(-h * 0.35).toFixed(1)}" stroke="#2f5a3c" stroke-width="${(1 + rnd() * 1.5).toFixed(1)}" fill="none" opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`,
  );
}

const flowers = [];
for (let i = 0; i < 90; i++) {
  const x = rnd() * W;
  const y = 1200 + rnd() * 580;
  const r = 3 + rnd() * 5;
  const c = ["#f4a5b8", "#ffd27d", "#a8e6cf", "#e85d4c", "#cdb4ff"][Math.floor(rnd() * 5)];
  flowers.push(
    `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${c}" opacity="0.9"/>`,
  );
}

const stars = [];
for (let i = 0; i < 70; i++) {
  stars.push(
    `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 620).toFixed(0)}" r="${(0.6 + rnd() * 2).toFixed(1)}" fill="#fff6e8" opacity="${(0.25 + rnd() * 0.75).toFixed(2)}"/>`,
  );
}

const charRaw = readFileSync(join(root, "design", "character.svg"), "utf8");
const charDefs = (charRaw.match(/<defs>([\s\S]*?)<\/defs>/)?.[1] ?? "").trim();
const characterInner = charRaw
  .replace(/<svg[^>]*>/, "")
  .replace(/<defs>[\s\S]*?<\/defs>/, "")
  .replace(/<\/svg>\s*$/, "")
  .trim();

const stones = [
  { x: 680, y: 1535, rot: -5, word: "Look", path: "M-58 -18 L52 -28 L68 8 L38 32 L-45 26 Z" },
  { x: 920, y: 1465, rot: 3, word: "Try", path: "M-62 -12 L48 -32 L72 4 L42 30 L-50 22 Z" },
  { x: 1155, y: 1395, rot: -2, word: "Say", path: "M-55 -20 L55 -24 L70 12 L35 34 L-48 24 Z" },
  { x: 1385, y: 1335, rot: 4, word: "Now", path: "M-60 -14 L50 -30 L74 6 L40 28 L-52 20 Z" },
];

const stoneMarkup = stones
  .map(
    (s) => `
  <g transform="translate(${s.x} ${s.y}) rotate(${s.rot})">
    <path d="${s.path}" fill="#b39a7a" stroke="#6b5340" stroke-width="2.5"/>
    <path d="${s.path}" fill="#000" opacity="0.06"/>
    <text class="stone" text-anchor="middle" y="8">${s.word}</text>
  </g>`,
  )
  .join("");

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
    const x = 120 + col * 880;
    const y = 1965 + row * 52;
    return lines
      .map(
        (line, j) =>
          `<text class="caption" x="${x}" y="${y + j * 30}">${line}</text>`,
      )
      .join("\n    ");
  })
  .join("\n    ");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.15" y2="1">
      <stop offset="0%" stop-color="#0f1a32"/>
      <stop offset="35%" stop-color="#294868"/>
      <stop offset="58%" stop-color="#8d5448"/>
      <stop offset="78%" stop-color="#d9955e"/>
      <stop offset="100%" stop-color="#e8c998"/>
    </linearGradient>
    <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4a6a7a"/>
      <stop offset="100%" stop-color="#2e4538"/>
    </linearGradient>
    <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4f8a62"/>
      <stop offset="100%" stop-color="#2e5a40"/>
    </linearGradient>
    <linearGradient id="hillNear" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6fb17a"/>
      <stop offset="100%" stop-color="#3f7a52"/>
    </linearGradient>
    <linearGradient id="path" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#a88858"/>
      <stop offset="100%" stop-color="#dcc49a"/>
    </linearGradient>
    <radialGradient id="moon" cx="0.4" cy="0.4" r="0.6">
      <stop offset="0%" stop-color="#fff8e6"/>
      <stop offset="100%" stop-color="#fff8e6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lanternPool" cx="0.45" cy="0.5" r="0.55">
      <stop offset="0%" stop-color="#fff6cc" stop-opacity="0.9"/>
      <stop offset="45%" stop-color="#ffc95e" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#ff7a18" stop-opacity="0"/>
    </radialGradient>
    <filter id="softBlur"><feGaussianBlur stdDeviation="18"/></filter>
    ${charDefs}
    <clipPath id="meadowClip">
      <rect x="0" y="0" width="${W}" height="1788"/>
    </clipPath>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" result="n"/>
      <feColorMatrix values="0 0 0 0 0.92  0 0 0 0 0.9  0 0 0 0 0.86  0 0 0 0.055 0" in="n"/>
      <feBlend in="SourceGraphic" mode="multiply"/>
    </filter>
    <style>
      .title { font-family: "Fraunces", Georgia, serif; font-weight: 700; fill: #fff6e8; }
      .sub { font-family: "Nunito", sans-serif; font-weight: 600; fill: #ffeecd; letter-spacing: 0.02em; }
      .stone { font-family: "Fraunces", Georgia, serif; font-weight: 700; fill: #342214; font-size: 27px; }
      .caption { font-family: "Nunito", sans-serif; font-weight: 700; fill: #f9f3e6; font-size: 23px; }
      .credit { font-family: "Nunito", sans-serif; font-size: 15px; fill: #cfe0d0; }
      .skyCap { font-family: "Nunito", sans-serif; font-weight: 700; fill: #ffe9c2; font-size: 26px; }
    </style>
  </defs>

  <g filter="url(#grain)">
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    ${stars.join("\n    ")}

    <!-- Clouds -->
    <g opacity="0.4" fill="#fff5ea">
      <ellipse cx="380" cy="480" rx="130" ry="42"/><ellipse cx="470" cy="465" rx="95" ry="34"/><ellipse cx="300" cy="468" rx="80" ry="30"/>
      <ellipse cx="1320" cy="440" rx="120" ry="38"/><ellipse cx="1410" cy="428" rx="88" ry="32"/>
    </g>

    <!-- Moon -->
    <circle cx="1540" cy="300" r="130" fill="url(#moon)" opacity="0.35"/>
    <circle cx="1575" cy="275" r="68" fill="#fff4da"/>

    <!-- Title in open sky only -->
    <text class="title" font-size="128" x="900" y="195" text-anchor="middle">You Steer the Story</text>
    <text class="sub" font-size="34" x="900" y="252" text-anchor="middle">think clearly ${MID} try bravely ${MID} speak kindly ${MID} right now</text>

    <!-- Kite -->
    <g transform="translate(1080, 360) rotate(-10)">
      <path d="M0 10 L138 -28 L88 135 L-38 98 Z" fill="#de4f42" stroke="#8b2820" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M28 38 L105 18 L72 102 Z" fill="#f3b562" opacity="0.9"/>
      <path d="M20 55 L72 45 L48 95 Z" fill="#fff6e8" opacity="0.35"/>
      <circle cx="58" cy="58" r="10" fill="#fff6e8"/><circle cx="55" cy="56" r="4" fill="#243b55"/>
      <path d="M52 135 L54 400" stroke="#efe4d4" stroke-width="2.5" fill="none"/>
      <path d="M54 170 C95 210 25 260 54 305 C98 350 30 392 54 435" stroke="#ff6b9d" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M54 195 C18 228 88 268 54 308 C12 348 82 385 54 420" stroke="#62c4e8" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M54 220 C78 255 45 285 54 320 C88 350 42 385 54 410" stroke="#ffe566" stroke-width="11" fill="none" stroke-linecap="round"/>
    </g>
    <text class="skyCap" x="1235" y="560" text-anchor="middle">You hold the string</text>

    <g clip-path="url(#meadowClip)">
    <!-- Hills — illustration only, no labels on ridges -->
    <path d="M-40 880 C280 760 520 840 780 780 S1200 820 1500 760 S1760 800 1840 780 L1840 1180 L-40 1180 Z" fill="url(#hillFar)"/>
    <path d="M-40 1080 C360 960 680 1080 960 980 S1340 920 1840 1000 L1840 1360 L-40 1360 Z" fill="url(#hillMid)"/>
    <path d="M-40 1280 C480 1180 860 1320 1180 1240 S1520 1180 1840 1260 L1840 1840 L-40 1840 Z" fill="url(#hillNear)"/>
    <path d="M-40 1280 C480 1180 860 1320 1180 1240 S1520 1180 1840 1260" fill="none" stroke="#8fd4a0" stroke-width="2" opacity="0.25"/>

    ${Array.from({ length: 28 }, (_, i) => {
      const x = 60 + rnd() * (W - 120);
      const y = 1180 + rnd() * 180;
      return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.5" fill="#fff3b0" opacity="0.55"/>`;
    }).join("\n    ")}

    <!-- Path -->
    <path d="M-30 1610 C220 1540 420 1460 640 1390 S980 1300 1220 1240 S1520 1180 1840 1140"
      fill="none" stroke="url(#path)" stroke-width="34" stroke-linecap="round" opacity="0.55"/>
    <path d="M-30 1630 C240 1560 440 1480 660 1410 S1000 1320 1240 1260 S1540 1200 1840 1160"
      fill="none" stroke="#efe2c8" stroke-width="8" stroke-linecap="round" opacity="0.45" stroke-dasharray="2 16"/>

    ${stoneMarkup}

    <!-- Trees & bushes -->
    <g>
      <ellipse cx="240" cy="1380" rx="70" ry="45" fill="#3f6848"/>
      <ellipse cx="210" cy="1360" rx="48" ry="38" fill="#528a5c"/>
      <rect x="232" y="1380" width="16" height="55" fill="#5c4033"/>
      <ellipse cx="1580" cy="1340" rx="75" ry="48" fill="#3f6848"/>
      <ellipse cx="1610" cy="1320" rx="50" ry="40" fill="#56a068"/>
      <rect x="1598" y="1340" width="16" height="58" fill="#6b4423"/>
      <path d="M350 1500 L378 1420 L406 1500 Z" fill="#3d6348"/><rect x="372" y="1500" width="12" height="42" fill="#5c4033"/>
      <path d="M1450 1480 L1485 1385 L1520 1480 Z" fill="#447a52"/><rect x="1478" y="1480" width="14" height="48" fill="#6b4423"/>
    </g>

    ${grass.join("\n    ")}
    ${flowers.join("\n    ")}

    <!-- Creek with banks -->
    <path d="M-20 1810 Q280 1765 520 1825 T940 1790 T1380 1845 T1840 1805"
      fill="none" stroke="#3a7a98" stroke-width="32" opacity="0.45" stroke-linecap="round"/>
    <path d="M-20 1810 Q280 1765 520 1825 T940 1790 T1380 1845 T1840 1805"
      fill="none" stroke="#9ed8f0" stroke-width="12" opacity="0.7" stroke-linecap="round"/>

    <!-- Lantern light pool (under character) -->
    <ellipse cx="560" cy="1520" rx="240" ry="170" fill="url(#lanternPool)" opacity="0.75"/>

    <!-- Child -->
    <g transform="translate(285, 1210) scale(0.92)">
      ${characterInner}
    </g>
    </g>

    <!-- Meadow caption band — all essay + escape copy, fully legible -->
    <path d="M0 1800 Q420 1760 900 1790 T1800 1775 L1800 ${H - 55} L0 ${H - 55} Z" fill="#1b3428"/>
    <path d="M0 1800 Q420 1760 900 1790 T1800 1775" fill="none" stroke="#6fb17a" stroke-width="3" opacity="0.45"/>

    ${captionMarkup}

    <text class="credit" x="900" y="${H - 18}" text-anchor="middle">Inspired by George Mack · highagency.com · Free to print · 18×24″ · poidh #1583</text>
  </g>
</svg>`;

writeFileSync(join(root, "design", "poster-source.svg"), svg.trim() + "\n", "utf8");
console.log("Wrote poster-source.svg (v4 character + clip)");