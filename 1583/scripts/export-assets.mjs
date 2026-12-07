import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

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

async function renderPosterPng(width) {
  const height = Math.round((width * 4) / 3);
  const overlaySvg = join(designDir, "poster-overlay.svg");
  const art = await sharp(join(designDir, "illustration-print.png"))
    .resize(width, height)
    .png()
    .toBuffer();
  const overlay = renderSvg(overlaySvg, width);
  return sharp(art)
    .composite([{ input: overlay, blend: "over" }])
    .png()
    .toBuffer();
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
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#121f38"/>
      <stop offset="55%" stop-color="#a65d4e"/>
      <stop offset="100%" stop-color="#447a52"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <text x="48" y="72" fill="#ffd27d" font-family="Georgia, serif" font-size="22" font-weight="700">poidh #1583 · Base</text>
  <text x="48" y="148" fill="#fff6e8" font-family="Georgia, serif" font-size="52" font-weight="700">You Steer the Story</text>
  <text x="48" y="198" fill="#ffe8c8" font-family="Segoe UI, sans-serif" font-size="22">Picture-book poster · George Mack / High Agency · free download</text>
  <circle cx="340" cy="420" r="8" fill="#ffd27d" opacity="0.8"/>
  <ellipse cx="900" cy="380" rx="220" ry="120" fill="#fff0b8" opacity="0.12"/>
  <text x="48" y="560" fill="#d4e4f0" font-size="17">young1lin.github.io/poidh-base-bounties/1583/</text>
</svg>`;
  writeFileSync(ogPath, svg);
  return ogPath;
}

async function main() {
  mkdirSync(designDir, { recursive: true });

  const png = await renderPosterPng(5400);
  writeFileSync(join(outDir, "poster.png"), png);
  writeFileSync(join(outDir, "poster-preview.png"), await renderPosterPng(900));

  writeFileSync(join(outDir, "poster-bleed.png"), png);

  await pngToPdf(png, 18, 24, join(outDir, "poster.pdf"));
  await pngToPdf(png, 18, 24, join(outDir, "poster-bleed.pdf"), 0.125);

  const ogPath = buildOgSvg();
  writeFileSync(join(outDir, "og-image.png"), renderSvg(ogPath, 1200));

  // OG preview from finished poster top
  try {
    const { default: sharp } = await import("sharp");
    await sharp(join(outDir, "poster.png"))
      .extract({ left: 0, top: 0, width: 5400, height: 2820 })
      .resize(1200, 630, { fit: "cover", position: "top" })
      .png()
      .toFile(join(outDir, "og-image.png"));
  } catch {
    /* keep vector OG fallback */
  }

  console.log(
    "Exported poster.png (5400×7200), poster.pdf, poster-bleed.pdf, og-image.png (1200×630)",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});