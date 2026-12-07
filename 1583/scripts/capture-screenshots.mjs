import { chromium } from "playwright";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const artifacts = "/opt/cursor/artifacts";

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });

await page.setViewportSize({ width: 1280, height: 900 });
await page.goto(`file://${join(root, "index.html")}`, { waitUntil: "networkidle" });
await page.screenshot({ path: join(artifacts, "1583-landing-page.png"), fullPage: true });

await page.goto(`file://${join(root, "poster-preview.png")}`);
await page.setViewportSize({ width: 900, height: 1200 });
await page.screenshot({ path: join(artifacts, "1583-poster-glance.png") });

// Detail crop from full poster - use img element
await page.setContent(`
  <style>body{margin:0;background:#111} img{width:100%;height:auto;display:block}</style>
  <img src="file://${join(root, "poster-preview.png")}" />
`);
await page.evaluate(() => window.scrollTo(0, 420));
await page.screenshot({
  path: join(artifacts, "1583-poster-detail.png"),
  clip: { x: 80, y: 200, width: 740, height: 520 },
});

await browser.close();
console.log("Screenshots saved to", artifacts);