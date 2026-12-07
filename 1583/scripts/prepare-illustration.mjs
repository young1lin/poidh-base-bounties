import { mkdirSync, readFileSync, writeFileSync, existsSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const design = join(root, "design");

const PRINT_W = 5400;
const PRINT_H = 7200;
const LOGICAL_W = 1800;
const LOGICAL_H = 2400;

const sources = [
  join(root, "design", "illustration-source.jpg"),
  join(root, "design", "illustration-source.png"),
  "/opt/cursor/artifacts/assets/1583-illustration-base.jpg",
];

export async function prepareIllustration() {
  mkdirSync(design, { recursive: true });
  const src = sources.find((p) => existsSync(p));
  if (!src) {
    throw new Error(
      "Missing illustration-source: add design/illustration-source.jpg",
    );
  }

  if (src.includes("artifacts")) {
    copyFileSync(src, join(design, "illustration-source.jpg"));
  }

  const input = join(design, "illustration-source.jpg");
  const printPng = join(design, "illustration-print.png");
  const logicalPng = join(design, "illustration-logical.png");
  const characterPng = join(design, "character-reference.png");

  await sharp(input)
    .resize(PRINT_W, PRINT_H, { fit: "cover", kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.8, m1: 0.5, m2: 0.35 })
    .png({ compressionLevel: 6 })
    .toFile(printPng);

  await sharp(printPng)
    .resize(LOGICAL_W, LOGICAL_H, { kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 6 })
    .toFile(logicalPng);

  // Character reference crop (~child figure for design/character.svg)
  await sharp(printPng)
    .extract({ left: 700, top: 3100, width: 2200, height: 3200 })
    .resize(800, 1160, { kernel: sharp.kernel.lanczos3 })
    .png()
    .toFile(characterPng);

  return { printPng, logicalPng, characterPng };
}

if (process.argv[1]?.endsWith("prepare-illustration.mjs")) {
  prepareIllustration()
    .then((paths) => {
      console.log("Prepared illustration:", paths);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}