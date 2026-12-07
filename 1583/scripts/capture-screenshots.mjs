import { chromium } from "playwright";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const artifacts = "/opt/cursor/artifacts";

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto(`file://${join(root, "index.html")}`, { waitUntil: "domcontentloaded" });
await page.screenshot({ path: join(artifacts, "1583-landing-page.png"), fullPage: true });
await browser.close();
console.log("Landing screenshot saved");