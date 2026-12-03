import { cpSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dist = join(root, "dist");
const keep = new Set([
  "src",
  "dist",
  "node_modules",
  "scripts",
  "package.json",
  "package-lock.json",
  "vite.config.ts",
  "tsconfig.json",
  "tsconfig.node.json",
  "README.md",
  "LICENSE",
  "index.source.html",
  "public",
  ".gitignore",
]);

for (const name of readdirSync(root)) {
  if (keep.has(name)) continue;
  const path = join(root, name);
  rmSync(path, { recursive: true, force: true });
}

for (const name of readdirSync(dist)) {
  const src = join(dist, name);
  const dest = join(root, name);
  if (statSync(src).isDirectory()) {
    cpSync(src, dest, { recursive: true });
  } else {
    cpSync(src, dest);
  }
}
