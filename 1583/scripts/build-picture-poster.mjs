import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import rough from "roughjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const W = 1800;
const H = 2400;

const dom = new JSDOM(`<!DOCTYPE html><svg xmlns="http://www.w3.org/2000/svg" id="root"></svg>`);
const document = dom.window.document;
const svg = document.getElementById("root");
svg.setAttribute("width", String(W));
svg.setAttribute("height", String(H));
svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
defs.innerHTML = `
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#101c33"/>
    <stop offset="32%" stop-color="#2a4a6e"/>
    <stop offset="58%" stop-color="#9a5548"/>
    <stop offset="78%" stop-color="#dda066"/>
    <stop offset="100%" stop-color="#efd2a8"/>
  </linearGradient>
  <radialGradient id="lantern" cx="0.35" cy="0.4" r="0.65">
    <stop offset="0%" stop-color="#fff7d6" stop-opacity="0.95"/>
    <stop offset="45%" stop-color="#ffc857" stop-opacity="0.55"/>
    <stop offset="100%" stop-color="#ff6b35" stop-opacity="0"/>
  </radialGradient>
  <filter id="grain">
    <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" result="n"/>
    <feColorMatrix values="0 0 0 0 0.9  0 0 0 0 0.88  0 0 0 0 0.85  0 0 0 0.07 0" in="n"/>
    <feBlend in="SourceGraphic" mode="multiply"/>
  </filter>
  <style>
    .title { font-family: "Fraunces", Georgia, serif; font-weight: 700; fill: #fff6e8; }
    .sub { font-family: "Nunito", sans-serif; font-weight: 600; fill: #ffe8c8; }
    .cap { font-family: "Fraunces", Georgia, serif; font-weight: 600; fill: #1e3226; }
    .hint { font-family: "Nunito", sans-serif; font-weight: 700; fill: #fff9ee; }
    .stone { font-family: "Fraunces", Georgia, serif; font-weight: 700; fill: #3a2814; font-size: 30px; }
    .credit { font-family: "Nunito", sans-serif; font-size: 15px; fill: #1a2a1e; opacity: 0.85; }
  </style>`;
svg.appendChild(defs);

const frame = document.createElementNS("http://www.w3.org/2000/svg", "g");
frame.setAttribute("filter", "url(#grain)");
svg.appendChild(frame);

const bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
bg.setAttribute("width", String(W));
bg.setAttribute("height", String(H));
bg.setAttribute("fill", "url(#sky)");
frame.appendChild(bg);

const rc = rough.svg(svg);

function appendRough(node) {
  frame.appendChild(node);
}

const opts = {
  roughness: 1.15,
  bowing: 1.2,
  strokeWidth: 2,
};

// Moon + stars (clean circles)
for (let i = 0; i < 55; i++) {
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  c.setAttribute("cx", String(80 + Math.random() * (W - 160)));
  c.setAttribute("cy", String(40 + Math.random() * 650));
  c.setAttribute("r", String(0.8 + Math.random() * 2.2));
  c.setAttribute("fill", "#fff6e8");
  c.setAttribute("opacity", String(0.3 + Math.random() * 0.7));
  frame.appendChild(c);
}
const moon = document.createElementNS("http://www.w3.org/2000/svg", "circle");
moon.setAttribute("cx", "1510");
moon.setAttribute("cy", "310");
moon.setAttribute("r", "58");
moon.setAttribute("fill", "#fff4d8");
frame.appendChild(moon);

// Clouds sketch
appendRough(
  rc.path("M280 500 Q360 450 420 490 Q490 430 560 480 Q620 455 680 490", {
    ...opts,
    stroke: "#f5ebe0",
    strokeWidth: 3,
    fill: "rgba(255,245,232,0.35)",
  }),
);
appendRough(
  rc.path("M1120 460 Q1200 420 1280 455 Q1360 430 1420 468", {
    ...opts,
    stroke: "#f0e6d8",
    strokeWidth: 2.5,
    fill: "rgba(255,240,225,0.3)",
  }),
);

// Distant + near hills (hand-drawn fills)
appendRough(
  rc.polygon(
    [
      [-30, 1020],
      [280, 900],
      [580, 980],
      [900, 900],
      [1200, 960],
      [1500, 880],
      [1840, 920],
      [1840, 1280],
      [-30, 1280],
    ],
    { ...opts, roughness: 1.4, fill: "#3f5f50", fillStyle: "solid", stroke: "#2a4034" },
  ),
);
appendRough(
  rc.polygon(
    [
      [-30, 1220],
      [420, 1120],
      [760, 1240],
      [1080, 1160],
      [1420, 1260],
      [1840, 1180],
      [1840, 1520],
      [-30, 1520],
    ],
    { ...opts, roughness: 1.35, fill: "#4d7a58", fillStyle: "solid", stroke: "#2f4f38" },
  ),
);
appendRough(
  rc.polygon(
    [
      [-30, 1480],
      [500, 1400],
      [920, 1540],
      [1280, 1440],
      [1840, 1500],
      [1840, H],
      [-30, H],
    ],
    { ...opts, roughness: 1.3, fill: "#5f9968", fillStyle: "solid", stroke: "#3a5c42" },
  ),
);

// Winding path
appendRough(
  rc.linearPath(
    [
      [0, 1760],
      [260, 1680],
      [480, 1580],
      [720, 1500],
      [960, 1420],
      [1220, 1340],
      [1500, 1280],
      [1800, 1240],
    ],
    { ...opts, stroke: "#c9a86a", strokeWidth: 22, roughness: 0.9 },
  ),
);

// Trees
for (const [x, y, s] of [
  [200, 1520, 1],
  [340, 1450, 0.85],
  [1560, 1490, 1.1],
  [1680, 1580, 0.9],
]) {
  appendRough(
    rc.polygon(
      [
        [x, y - 120 * s],
        [x - 45 * s, y],
        [x + 45 * s, y],
      ],
      { ...opts, fill: "#355c42", fillStyle: "solid", stroke: "#243a2c" },
  ),
  );
  appendRough(
    rc.line(x, y, x, y + 45 * s, {
      ...opts,
      stroke: "#5c4033",
      strokeWidth: 5,
    }),
  );
}

// Kite
appendRough(
  rc.polygon(
    [
      [1080, 340],
      [1220, 300],
      [1160, 470],
      [1020, 430],
    ],
    { ...opts, fill: "#d94f3d", fillStyle: "solid", stroke: "#8b2a22", roughness: 0.85 },
  ),
);
appendRough(
  rc.path("M1140 470 L1140 780", { ...opts, stroke: "#efe2d0", strokeWidth: 2.5 }),
);
for (const [d, col, w] of [
  ["M1140 520 C1180 560 1100 600 1140 640 C1185 680 1110 720 1140 760", "#ff6b9d", 16],
  ["M1140 550 C1105 585 1175 620 1140 655 C1100 690 1170 725 1140 755", "#5ec8e8", 12],
  ["M1140 580 C1165 610 1125 635 1140 665", "#ffe066", 10],
]) {
  appendRough(rc.path(d, { ...opts, stroke: col, strokeWidth: w, fill: "none" }));
}

// Child + lantern (sketched character)
const cx = 620;
const cy = 1720;
const glow = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
glow.setAttribute("cx", String(cx - 10));
glow.setAttribute("cy", String(cy - 40));
glow.setAttribute("rx", "200");
glow.setAttribute("ry", "170");
glow.setAttribute("fill", "url(#lantern)");
frame.appendChild(glow);
appendRough(
  rc.line(cx + 40, cy - 120, cx + 380, cy - 320, { stroke: "#f5ebe0", strokeWidth: 2, roughness: 0.6 }),
);
// boots + legs
appendRough(rc.line(cx - 15, cy + 30, cx - 22, cy + 85, { stroke: "#2a3d50", strokeWidth: 12, roughness: 0.5 }));
appendRough(rc.line(cx + 35, cy + 28, cx + 28, cy + 85, { stroke: "#2a3d50", strokeWidth: 12, roughness: 0.5 }));
appendRough(
  rc.polygon(
    [
      [cx - 35, cy + 85],
      [cx - 8, cy + 85],
      [cx - 2, cy + 95],
      [cx - 32, cy + 95],
    ],
    { fill: "#3a2618", fillStyle: "solid", stroke: "#2a1810" },
  ),
);
appendRough(
  rc.polygon(
    [
      [cx + 12, cy + 85],
      [cx + 40, cy + 85],
      [cx + 45, cy + 95],
      [cx + 18, cy + 95],
    ],
    { fill: "#3a2618", fillStyle: "solid", stroke: "#2a1810" },
  ),
);
// coat
appendRough(
  rc.polygon(
    [
      [cx - 55, cy + 5],
      [cx + 65, cy - 10],
      [cx + 75, cy + 55],
      [cx - 45, cy + 70],
    ],
    { fill: "#2a6868", fillStyle: "solid", stroke: "#184848", roughness: 1.1 },
  ),
);
// scarf
appendRough(
  rc.polygon(
    [
      [cx + 5, cy - 25],
      [cx + 45, cy + 15],
      [cx + 70, cy + 55],
      [cx + 40, cy + 65],
      [cx + 10, cy + 20],
    ],
    { fill: "#d94f3d", fillStyle: "solid", stroke: "#a83d32" },
  ),
);
// arms
appendRough(rc.line(cx - 50, cy + 15, cx - 85, cy - 20, { stroke: "#e8b898", strokeWidth: 13, roughness: 0.7 }));
appendRough(rc.line(cx + 70, cy + 12, cx + 105, cy + 45, { stroke: "#e8b898", strokeWidth: 13, roughness: 0.7 }));
// lantern
appendRough(
  rc.rectangle(cx - 95, cy - 55, 48, 58, {
    fill: "#2b3d55",
    fillStyle: "solid",
    stroke: "#1a2838",
    roughness: 0.8,
  }),
);
appendRough(
  rc.rectangle(cx - 87, cy - 46, 32, 40, {
    fill: "#fff0b0",
    fillStyle: "solid",
    stroke: "#d4a050",
    roughness: 0.6,
  }),
);
// head
appendRough(
  rc.circle(cx + 10, cy - 65, 52, {
    fill: "#e8b898",
    fillStyle: "solid",
    stroke: "#c89878",
    roughness: 0.95,
  }),
);
appendRough(
  rc.path(`M${cx - 25} ${cy - 88} Q${cx + 10} ${cy - 118} ${cx + 48} ${cy - 82}`, {
    fill: "#362218",
    fillStyle: "solid",
    stroke: "#241810",
    roughness: 1.05,
  }),
);
for (const [ex, ey] of [
  [cx - 2, cy - 72],
  [cx + 22, cy - 72],
]) {
  const eye = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
  eye.setAttribute("cx", String(ex));
  eye.setAttribute("cy", String(ey));
  eye.setAttribute("rx", "5");
  eye.setAttribute("ry", "7");
  eye.setAttribute("fill", "#243b55");
  frame.appendChild(eye);
  const shine = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  shine.setAttribute("cx", String(ex - 1.5));
  shine.setAttribute("cy", String(ey - 2));
  shine.setAttribute("r", "2");
  shine.setAttribute("fill", "#fff");
  frame.appendChild(shine);
}
const smile = document.createElementNS("http://www.w3.org/2000/svg", "path");
smile.setAttribute(
  "d",
  `M${cx - 8} ${cy - 52} Q${cx + 10} ${cy - 42} ${cx + 28} ${cy - 52}`,
);
smile.setAttribute("fill", "none");
smile.setAttribute("stroke", "#c97b5d");
smile.setAttribute("stroke-width", "2.8");
smile.setAttribute("stroke-linecap", "round");
frame.appendChild(smile);

// Creek
appendRough(
  rc.path("M0 2120 Q350 2060 650 2140 T1100 2080 T1500 2150 T1800 2100", {
    stroke: "#6aafd4",
    strokeWidth: 26,
    roughness: 1.05,
    fill: "none",
  }),
);

// Carved stones
for (const [x, y, word] of [
  [500, 1620, "Look"],
  [780, 1530, "Try"],
  [1060, 1460, "Say"],
  [1340, 1390, "Now"],
]) {
  appendRough(
    rc.ellipse(x, y, 130, 62, {
      fill: "#b9a88a",
      fillStyle: "solid",
      stroke: "#6b5340",
      roughness: 0.9,
    }),
  );
  const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
  t.setAttribute("class", "stone");
  t.setAttribute("x", String(x));
  t.setAttribute("y", String(y + 10));
  t.setAttribute("text-anchor", "middle");
  t.textContent = word;
  frame.appendChild(t);
}

// Wildflowers (rough circles)
for (let i = 0; i < 55; i++) {
  const x = 60 + Math.random() * (W - 120);
  const y = 1620 + Math.random() * 760;
  appendRough(
    rc.circle(x, y, 5 + Math.random() * 7, {
      fill: ["#f4a5b8", "#ffd27d", "#9ed8f0", "#e85d4c"][Math.floor(Math.random() * 4)],
      fillStyle: "solid",
      stroke: "none",
      roughness: 0.7,
    }),
  );
}

// Story captions in scene
// Curved copy woven into landscape (no card UI)
const pathDefs = [
  ["arcNW", "M60 860 Q200 820 340 880", "No secret map — everyone learns"],
  ["arcNE", "M1460 820 Q1580 780 1720 860", "Think kindly · disagree with care"],
  ["arcW", "M40 1180 Q180 1140 320 1200", "Happen to your day — begin brave"],
  ["arcE", "M1480 1140 Q1620 1100 1760 1160", "Physics is the fence · wonder past it"],
  ["creek1", "M80 2110 Q280 2060 480 2125", "Fog? One clear sentence."],
  ["creek2", "M520 2135 Q720 2090 920 2120", "Giant puzzle? One tiny step."],
  ["creek3", "M980 2105 Q1180 2075 1380 2130", "Spinning head? Build · draw · walk."],
  ["creek4", "M1420 2125 Q1620 2095 1780 2115", "Perfect can wait — this minute counts."],
];

for (const [id, d, label] of pathDefs) {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("id", id);
  p.setAttribute("d", d);
  p.setAttribute("fill", "none");
  defs.appendChild(p);
  const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
  t.setAttribute("class", id.startsWith("creek") ? "hint" : "cap");
  t.setAttribute("font-size", id.startsWith("creek") ? "21" : "24");
  const tp = document.createElementNS("http://www.w3.org/2000/svg", "textPath");
  tp.setAttributeNS("http://www.w3.org/1999/xlink", "href", `#${id}`);
  tp.setAttribute("startOffset", "4%");
  tp.textContent = label;
  t.appendChild(tp);
  frame.appendChild(t);
}

// Title
const titleGlow = document.createElementNS("http://www.w3.org/2000/svg", "text");
titleGlow.setAttribute("class", "title");
titleGlow.setAttribute("font-size", "142");
titleGlow.setAttribute("x", "900");
titleGlow.setAttribute("y", "230");
titleGlow.setAttribute("text-anchor", "middle");
titleGlow.setAttribute("opacity", "0.35");
titleGlow.textContent = "You Steer the Story";
frame.appendChild(titleGlow);

const title = document.createElementNS("http://www.w3.org/2000/svg", "text");
title.setAttribute("class", "title");
title.setAttribute("font-size", "142");
title.setAttribute("x", "900");
title.setAttribute("y", "230");
title.setAttribute("text-anchor", "middle");
title.textContent = "You Steer the Story";
frame.appendChild(title);

const sub = document.createElementNS("http://www.w3.org/2000/svg", "text");
sub.setAttribute("class", "sub");
sub.setAttribute("font-size", "36");
sub.setAttribute("x", "900");
sub.setAttribute("y", "288");
sub.setAttribute("text-anchor", "middle");
sub.textContent = "think clearly · try bravely · speak kindly · right now";
frame.appendChild(sub);

const kiteCap = document.createElementNS("http://www.w3.org/2000/svg", "text");
kiteCap.setAttribute("class", "sub");
kiteCap.setAttribute("font-size", "28");
kiteCap.setAttribute("x", "1240");
kiteCap.setAttribute("y", "560");
kiteCap.textContent = "you hold the string";
frame.appendChild(kiteCap);

const credit = document.createElementNS("http://www.w3.org/2000/svg", "text");
credit.setAttribute("class", "credit");
credit.setAttribute("x", "900");
credit.setAttribute("y", "2355");
credit.setAttribute("text-anchor", "middle");
credit.textContent =
  "Inspired by George Mack · highagency.com · Free to print · 18×24″ · poidh #1583";
frame.appendChild(credit);

writeFileSync(join(root, "design", "poster-source.svg"), svg.outerHTML + "\n", "utf8");
console.log("Wrote hand-drawn picture-book poster-source.svg");