import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { PDFDocument } from "pdf-lib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const designDir = join(root, "design");
const outDir = root;

const fontFiles = [
  join(root, "assets/fonts/Fraunces-Variable.ttf"),
  join(root, "assets/fonts/Nunito-Variable.ttf"),
];

function renderSvg(svgPath, width, options = {}) {
  const svg = readFileSync(svgPath, "utf8");
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: {
      fontFiles,
      defaultFontFamily: "Nunito",
      sansSerifFamily: "Nunito",
      serifFamily: "Fraunces",
    },
    ...options,
  });
  return resvg.render().asPng();
}

async function pngToPdf(pngBytes, widthIn, heightIn, outPath, bleedIn = 0) {
  const pdf = await PDFDocument.create();
  const wPt = (widthIn + bleedIn * 2) * 72;
  const hPt = (heightIn + bleedIn * 2) * 72;
  const page = pdf.addPage([wPt, hPt]);
  const img = await pdf.embedPng(pngBytes);
  const scale = Math.min(
    (widthIn * 72) / img.width,
    (heightIn * 72) / img.height,
  );
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const x = bleedIn * 72 + (widthIn * 72 - drawW) / 2;
  const y = bleedIn * 72 + (heightIn * 72 - drawH) / 2;
  page.drawImage(img, { x, y, width: drawW, height: drawH });
  writeFileSync(outPath, await pdf.save());
}

function buildOgSvg() {
  const ogPath = join(designDir, "og-source.svg");
  const preview = join(root, "poster-preview.png");
  const hasPreview = (() => {
    try {
      readFileSync(preview);
      return true;
    } catch {
      return false;
    }
  })();

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1a2744"/>
      <stop offset="100%" stop-color="#4a6b8a"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="980" cy="120" r="90" fill="#ffc857" opacity="0.25"/>
  <circle cx="200" cy="500" r="120" fill="#7ee8c9" opacity="0.2"/>
  <text x="64" y="120" fill="#ffe9a8" font-family="Georgia, serif" font-size="28" font-weight="700">poidh bounty #1583 · Base</text>
  <text x="64" y="200" fill="#fff9f0" font-family="Georgia, serif" font-size="56" font-weight="700">You Steer the Story</text>
  <text x="64" y="262" fill="#d4e4f0" font-family="Segoe UI, sans-serif" font-size="26">Kids poster · High Agency · free PDF &amp; PNG download</text>
  <rect x="64" y="300" width="520" height="280" rx="12" fill="#f5ebe0" stroke="#d4c4b0" stroke-width="3"/>
  <text x="92" y="360" fill="#c45c3e" font-family="Segoe UI, sans-serif" font-size="22" font-weight="700">THINK · TRY · SAY · NOW</text>
  <text x="92" y="410" fill="#3d4f61" font-family="Segoe UI, sans-serif" font-size="20">A print-ready bedroom poster for brave young navigators.</text>
  <text x="92" y="470" fill="#5c6b7a" font-family="Segoe UI, sans-serif" font-size="18">Inspired by George Mack · highagency.com</text>
  <text x="92" y="530" fill="#1a2744" font-family="Segoe UI, sans-serif" font-size="16">young1lin.github.io/poidh-base-bounties/1583/</text>
</svg>`;
  writeFileSync(ogPath, svg);
  return ogPath;
}

async function main() {
  mkdirSync(designDir, { recursive: true });

  const posterSvg = join(designDir, "poster-source.svg");
  const png = renderSvg(posterSvg, 5400);
  writeFileSync(join(outDir, "poster.png"), png);
  writeFileSync(join(outDir, "poster-preview.png"), renderSvg(posterSvg, 900));

  writeFileSync(join(outDir, "poster-bleed.png"), png);

  await pngToPdf(png, 18, 24, join(outDir, "poster.pdf"));
  await pngToPdf(png, 18, 24, join(outDir, "poster-bleed.pdf"), 0.125);

  const ogPath = buildOgSvg();
  writeFileSync(join(outDir, "og-image.png"), renderSvg(ogPath, 1200));

  console.log(
    "Exported poster.png (5400×7200), poster.pdf, poster-bleed.pdf, og-image.png (1200×630)",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});