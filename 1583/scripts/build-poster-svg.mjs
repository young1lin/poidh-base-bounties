import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outPath = join(root, "design", "poster-source.svg");

// 18×24" artboard at 100 px/in → 1800×2400 (export at 3× for 300 dpi)
const W = 1800;
const H = 2400;

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="#1a2744"/>
      <stop offset="45%" stop-color="#2d4a6f"/>
      <stop offset="100%" stop-color="#4a6b8a"/>
    </linearGradient>
    <linearGradient id="dusk" x1="0" y1="0.55" x2="0" y2="1">
      <stop offset="0%" stop-color="#e8a87c" stop-opacity="0"/>
      <stop offset="100%" stop-color="#f4c9a8" stop-opacity="0.55"/>
    </linearGradient>
    <radialGradient id="lantern-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#fff4d6" stop-opacity="1"/>
      <stop offset="55%" stop-color="#ffc857" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#ff9f43" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="path-glow" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#7ee8c9" stop-opacity="0.2"/>
      <stop offset="50%" stop-color="#b8f2e6" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#7ee8c9" stop-opacity="0.35"/>
    </linearGradient>
    <linearGradient id="frame-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fff9f0"/>
      <stop offset="100%" stop-color="#f5ebe0"/>
    </linearGradient>
    <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#1a2744" flood-opacity="0.18"/>
    </filter>
    <filter id="paper-texture">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch" result="noise"/>
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.04 0" in="noise" result="grain"/>
      <feBlend in="SourceGraphic" in2="grain" mode="multiply"/>
    </filter>
    <pattern id="stars" width="120" height="120" patternUnits="userSpaceOnUse">
      <circle cx="14" cy="22" r="1.2" fill="#fff" opacity="0.7"/>
      <circle cx="88" cy="45" r="0.9" fill="#fff" opacity="0.5"/>
      <circle cx="52" cy="98" r="1.4" fill="#fff" opacity="0.65"/>
      <circle cx="102" cy="12" r="0.7" fill="#fff" opacity="0.45"/>
    </pattern>
    <style>
      .title { font-family: "Fraunces", Georgia, serif; font-weight: 700; fill: #1a2744; }
      .display { font-family: "Fraunces", Georgia, serif; font-weight: 600; fill: #243b55; }
      .body { font-family: "Nunito", "Segoe UI", sans-serif; fill: #3d4f61; }
      .label { font-family: "Nunito", sans-serif; font-weight: 700; fill: #c45c3e; letter-spacing: 0.06em; text-transform: uppercase; }
      .small { font-family: "Nunito", sans-serif; font-size: 22px; fill: #5c6b7a; }
      .stone { font-family: "Nunito", sans-serif; font-weight: 800; fill: #1a2744; }
    </style>
  </defs>

  <!-- Sky backdrop (full bleed area) -->
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <rect width="${W}" height="${H}" fill="url(#dusk)"/>
  <rect width="${W}" height="${H}" fill="url(#stars)" opacity="0.85"/>

  <!-- Big friendly constellation: compass rose made of connected stars -->
  <g opacity="0.35" fill="none" stroke="#fff4d6" stroke-width="2">
    <path d="M900 380 L900 220 M900 380 L780 310 M900 380 L1020 310 M900 380 L820 460 M900 380 L980 460"/>
    <circle cx="900" cy="220" r="6" fill="#ffe9a8" stroke="none"/>
    <circle cx="780" cy="310" r="5" fill="#ffe9a8" stroke="none"/>
    <circle cx="1020" cy="310" r="5" fill="#ffe9a8" stroke="none"/>
    <circle cx="820" cy="460" r="4" fill="#ffe9a8" stroke="none"/>
    <circle cx="980" cy="460" r="4" fill="#ffe9a8" stroke="none"/>
    <circle cx="900" cy="380" r="8" fill="#ffc857" stroke="none"/>
  </g>

  <!-- Inner poster frame (trim / safe area ~0.25in margin at 100px/in) -->
  <rect x="72" y="72" width="${W - 144}" height="${H - 144}" rx="28" fill="url(#frame-fill)" filter="url(#paper-texture)"/>
  <rect x="72" y="72" width="${W - 144}" height="${H - 144}" rx="28" fill="none" stroke="#d4c4b0" stroke-width="3"/>
  <rect x="96" y="96" width="${W - 192}" height="${H - 192}" rx="20" fill="none" stroke="#e8ddd0" stroke-width="2" stroke-dasharray="6 10"/>

  <!-- Header -->
  <text class="label" font-size="26" x="900" y="168" text-anchor="middle">High agency · for curious kids</text>
  <text class="title" font-size="118" x="900" y="298" text-anchor="middle">You Steer the Story</text>
  <text class="body" font-size="32" x="900" y="352" text-anchor="middle">Think clearly · try bravely · speak kindly · live in <tspan font-weight="700" fill="#c45c3e">right now</tspan></text>

  <!-- Soft stars on header area -->
  <g fill="#d4c4b0" opacity="0.45">
    <circle cx="220" cy="420" r="2"/><circle cx="380" cy="480" r="1.5"/><circle cx="1450" cy="440" r="2"/>
    <circle cx="1580" cy="520" r="1.5"/><circle cx="1320" cy="390" r="1.8"/>
  </g>

  <!-- Main scene: lantern path over hills -->
  <g transform="translate(0, 40)">
    <!-- Rolling hills -->
    <path d="M120 1180 C 380 1020, 520 1220, 720 1100 S 1080 980, 1320 1080 S 1620 1140, 1680 1060 L 1680 1280 L 120 1280 Z" fill="#6b9b7a" opacity="0.35"/>
    <path d="M96 1260 C 420 1120, 600 1320, 860 1180 S 1180 1080, 1460 1200 S 1704 1250, 1704 1180 L 1704 1380 L 96 1380 Z" fill="#5a8f6e" opacity="0.5"/>
    <path d="M96 1340 C 300 1280, 480 1380, 700 1300 S 1100 1240, 1350 1320 S 1650 1360, 1704 1310 L 1704 1450 L 96 1450 Z" fill="#4a7d5f"/>

    <!-- Trees & wildflowers -->
    <g opacity="0.85">
      <path d="M1080 1320 L1090 1260 L1100 1320 Z" fill="#3d5c48"/>
      <rect x="1086" y="1320" width="8" height="22" fill="#5c4033"/>
      <path d="M1480 1280 L1495 1210 L1510 1280 Z" fill="#4a7d5f"/>
      <rect x="1491" y="1280" width="8" height="28" fill="#5c4033"/>
      <circle cx="420" cy="1345" r="6" fill="#f7c6d9"/><circle cx="440" cy="1355" r="5" fill="#ffe9a8"/>
      <circle cx="1180" cy="1360" r="5" fill="#d4e4bc"/><circle cx="900" cy="1385" r="6" fill="#f7c6d9"/>
    </g>

    <!-- Glowing stepping path -->
    <path d="M280 1420 C 420 1380, 500 1280, 620 1240 S 820 1180, 900 1140 S 1040 1120, 1150 1080 S 1280 1020, 1520 980"
      fill="none" stroke="url(#path-glow)" stroke-width="28" stroke-linecap="round" opacity="0.9"/>
    <path d="M280 1420 C 420 1380, 500 1280, 620 1240 S 820 1180, 900 1140 S 1040 1120, 1150 1080 S 1280 1020, 1520 980"
      fill="none" stroke="#a8e6cf" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 18" opacity="0.7"/>

    <!-- Stepping stones -->
    <g filter="url(#soft-shadow)">
      <ellipse cx="340" cy="1395" rx="52" ry="28" fill="#f0e6d8" stroke="#c9b8a5" stroke-width="2"/>
      <text class="stone" font-size="22" x="340" y="1402" text-anchor="middle">Look</text>
      <ellipse cx="560" cy="1275" rx="52" ry="28" fill="#f0e6d8" stroke="#c9b8a5" stroke-width="2"/>
      <text class="stone" font-size="22" x="560" y="1282" text-anchor="middle">Try</text>
      <ellipse cx="780" cy="1205" rx="52" ry="28" fill="#f0e6d8" stroke="#c9b8a5" stroke-width="2"/>
      <text class="stone" font-size="22" x="780" y="1212" text-anchor="middle">Say</text>
      <ellipse cx="1020" cy="1135" rx="52" ry="28" fill="#f0e6d8" stroke="#c9b8a5" stroke-width="2"/>
      <text class="stone" font-size="22" x="1020" y="1142" text-anchor="middle">Now</text>
    </g>

    <!-- Child with lantern (vector character) -->
    <g transform="translate(240, 1288)">
      <!-- glow -->
      <ellipse cx="48" cy="-95" rx="120" ry="100" fill="url(#lantern-glow)"/>
      <!-- legs -->
      <path d="M20 0 L10 55 L28 58 L38 8 Z" fill="#3d4f61"/>
      <path d="M70 0 L82 55 L64 58 L54 8 Z" fill="#3d4f61"/>
      <!-- coat -->
      <path d="M12 5 Q45 -15 88 5 L82 48 Q45 62 18 48 Z" fill="#c45c3e"/>
      <path d="M45 8 L45 42" stroke="#a34a32" stroke-width="2"/>
      <!-- head -->
      <circle cx="50" cy="-28" r="32" fill="#f5d0b5"/>
      <path d="M22 -32 Q50 -62 78 -32" fill="#3d2914"/>
      <circle cx="38" cy="-32" r="4" fill="#2d3748"/>
      <circle cx="62" cy="-32" r="4" fill="#2d3748"/>
      <path d="M42 -18 Q50 -12 58 -18" fill="none" stroke="#c97b5d" stroke-width="2" stroke-linecap="round"/>
      <!-- arm + lantern -->
      <path d="M82 12 Q110 0 95 -35" fill="none" stroke="#f5d0b5" stroke-width="12" stroke-linecap="round"/>
      <rect x="88" y="-75" width="36" height="44" rx="6" fill="#ffd27d" stroke="#e8a84a" stroke-width="2"/>
      <rect x="94" y="-68" width="24" height="28" rx="4" fill="#fff8e7" opacity="0.9"/>
      <path d="M96 95 L104 95" stroke="#5c4a32" stroke-width="3"/>
    </g>

    <!-- Dragon-shaped kite in sky (playful metaphor: you hold the string) -->
    <g transform="translate(1240, 520)" opacity="0.92">
      <path d="M0 0 Q80 -40 160 10 Q120 80 60 120 Q20 70 0 0 Z" fill="#7eb8da" stroke="#3d6a8a" stroke-width="3"/>
      <path d="M30 40 Q50 20 70 45" fill="none" stroke="#fff" stroke-width="2" opacity="0.6"/>
      <circle cx="45" cy="35" r="6" fill="#1a2744"/>
      <circle cx="43" cy="34" r="2" fill="#fff"/>
      <path d="M80 100 L200 280" fill="none" stroke="#f0e6d8" stroke-width="2.5" stroke-dasharray="4 6"/>
      <text class="body" font-size="24" x="210" y="290" fill="#fff9f0" font-weight="700">You hold the string</text>
    </g>
  </g>

  <!-- Four idea cards (2×2) -->
  <g transform="translate(128, 1480)">
    <!-- Card 1 -->
    <g>
      <rect width="748" height="200" rx="16" fill="#ffffff" stroke="#e0d5c8" stroke-width="2" filter="url(#soft-shadow)"/>
      <circle cx="48" cy="48" r="28" fill="#b8e0f0"/>
      <path d="M38 52 L48 38 L58 52 Z" fill="none" stroke="#1a2744" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="48" cy="46" r="4" fill="#1a2744"/>
      <text class="display" font-size="34" x="92" y="58">Happen to your day</text>
      <text class="body" font-size="26" x="92" y="98">
        <tspan x="92" dy="0">You don’t have to wait for permission to begin.</tspan>
        <tspan x="92" dy="34">Small brave starts count.</tspan>
      </text>
    </g>
    <!-- Card 2 -->
    <g transform="translate(796, 0)">
      <rect width="748" height="200" rx="16" fill="#ffffff" stroke="#e0d5c8" stroke-width="2" filter="url(#soft-shadow)"/>
      <circle cx="48" cy="48" r="28" fill="#ffd6a5"/>
      <path d="M36 50 L48 36 L60 50 L60 58 L36 58 Z" fill="#c45c3e" opacity="0.85"/>
      <text class="display" font-size="34" x="92" y="58">Physics is the fence</text>
      <text class="body" font-size="26" x="92" y="98">
        <tspan x="92" dy="0">If it isn’t impossible in science, people can</tspan>
        <tspan x="92" dy="34">puzzle toward clever paths.</tspan>
      </text>
    </g>
    <!-- Card 3 -->
    <g transform="translate(0, 228)">
      <rect width="748" height="200" rx="16" fill="#ffffff" stroke="#e0d5c8" stroke-width="2" filter="url(#soft-shadow)"/>
      <circle cx="48" cy="48" r="28" fill="#d4e4bc"/>
      <path d="M40 55 Q48 40 56 55" fill="none" stroke="#4a7d5f" stroke-width="2.5"/>
      <circle cx="42" cy="50" r="3" fill="#4a7d5f"/><circle cx="54" cy="50" r="3" fill="#4a7d5f"/>
      <text class="display" font-size="34" x="92" y="58">No secret grown-up map</text>
      <text class="body" font-size="26" x="92" y="98">
        <tspan x="92" dy="0">Everyone’s still learning. “Normal” is just</tspan>
        <tspan x="92" dy="34">what lots of people got used to.</tspan>
      </text>
    </g>
    <!-- Card 4 -->
    <g transform="translate(796, 228)">
      <rect width="748" height="200" rx="16" fill="#ffffff" stroke="#e0d5c8" stroke-width="2" filter="url(#soft-shadow)"/>
      <circle cx="48" cy="48" r="28" fill="#f7c6d9"/>
      <path d="M38 48 Q48 58 58 48" fill="none" stroke="#c45c3e" stroke-width="2.5"/>
      <path d="M48 38 L48 50" stroke="#c45c3e" stroke-width="2"/>
      <text class="display" font-size="34" x="92" y="58">Kind disagreeing</text>
      <text class="body" font-size="26" x="92" y="98">
        <tspan x="92" dy="0">Your ideas matter. Thinking differently is brave</tspan>
        <tspan x="92" dy="34">when you share with care.</tspan>
      </text>
    </g>
  </g>

  <!-- Trap escape band -->
  <g transform="translate(128, 1940)">
    <rect width="1544" height="320" rx="20" fill="#243b55" opacity="0.06"/>
    <text class="label" font-size="24" x="772" y="42" text-anchor="middle" fill="#c45c3e">When you feel stuck — try an escape hatch</text>

    <g transform="translate(24, 68)">
      <rect width="360" height="220" rx="14" fill="#fff" stroke="#d4c4b0" stroke-width="2"/>
      <text class="display" font-size="26" x="24" y="44" fill="#c45c3e">Foggy problem</text>
      <text class="body" font-size="23" x="24" y="82"><tspan x="24">Draw or write it in</tspan><tspan x="24" dy="30">one clear sentence.</tspan></text>
      <path d="M280 160 Q300 120 320 160 T360 160" fill="none" stroke="#9ab" stroke-width="3" opacity="0.5"/>
    </g>
    <g transform="translate(404, 68)">
      <rect width="360" height="220" rx="14" fill="#fff" stroke="#d4c4b0" stroke-width="2"/>
      <text class="display" font-size="26" x="24" y="44" fill="#c45c3e">Giant puzzle</text>
      <text class="body" font-size="23" x="24" y="82"><tspan x="24">Shrink it: one tiny</tspan><tspan x="24" dy="30">step you can do today.</tspan></text>
      <rect x="270" y="150" width="70" height="50" rx="6" fill="#b8e0f0" opacity="0.6"/>
      <rect x="285" y="135" width="40" height="35" rx="4" fill="#7eb8da" opacity="0.7"/>
    </g>
    <g transform="translate(784, 68)">
      <rect width="360" height="220" rx="14" fill="#fff" stroke="#d4c4b0" stroke-width="2"/>
      <text class="display" font-size="26" x="24" y="44" fill="#c45c3e">Spinning thoughts</text>
      <text class="body" font-size="23" x="24" y="82"><tspan x="24">Move your hands:</tspan><tspan x="24" dy="30">build, draw, walk, try.</tspan></text>
      <path d="M280 170 A40 40 0 1 1 280 169" fill="none" stroke="#c45c3e" stroke-width="3" opacity="0.4"/>
    </g>
    <g transform="translate(1164, 68)">
      <rect width="360" height="220" rx="14" fill="#fff" stroke="#d4c4b0" stroke-width="2"/>
      <text class="display" font-size="26" x="24" y="44" fill="#c45c3e">Waiting for perfect</text>
      <text class="body" font-size="23" x="24" y="82"><tspan x="24">This minute is the</tspan><tspan x="24" dy="30">adventure. Start messy.</tspan></text>
      <circle cx="310" cy="175" r="28" fill="none" stroke="#ffc857" stroke-width="4" stroke-dasharray="8 6"/>
    </g>
  </g>

  <!-- Footer credits -->
  <text class="small" x="900" y="2320" text-anchor="middle">
    Inspired by George Mack’s <tspan font-weight="700">High Agency</tspan> · Free to print at home · Trim: 18×24″ · young1lin / poidh #1583
  </text>
  <text class="small" font-size="20" x="900" y="2358" text-anchor="middle" fill="#8a9aab">
    highagency.com — not affiliated; a fan adaptation for kids
  </text>

  <!-- Crop marks (trim at inner frame) -->
  <g stroke="#9aa8b5" stroke-width="1.5" opacity="0.5">
    <path d="M72 200 V72 M200 72 H72"/>
    <path d="M${W - 72} 200 V72 M${W - 200} 72 H${W - 72}"/>
    <path d="M72 ${H - 200} V${H - 72} M200 ${H - 72} H72"/>
    <path d="M${W - 72} ${H - 200} V${H - 72} M${W - 200} ${H - 72} H${W - 72}"/>
  </g>
</svg>`;

writeFileSync(outPath, svg.trim() + "\n", "utf8");
console.log("Wrote", outPath);