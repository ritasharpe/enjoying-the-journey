#!/usr/bin/env node
// Copy photos into the right images folder for a post, renamed in order and resized
// (long side 1400 px, JPEG). Prints the Markdown lines to paste into the post.
//
//   node scripts/add-photos.mjs src/posts/2026/2026-11-03-first-snow.md ~/Desktop/IMG_1.heic ~/Desktop/IMG_2.jpg
//
// Resizing uses macOS `sips` or ImageMagick (`magick` / `convert`) if one is installed;
// otherwise the file is copied unchanged and a warning is printed.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [postFile, ...photos] = process.argv.slice(2);
if (!postFile || !photos.length) {
  console.error("usage: node scripts/add-photos.mjs <post .md file> <photo> [more photos...]");
  process.exit(1);
}
const m = path.basename(postFile).match(/^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/);
if (!m) { console.error("The post file must be named YYYY-MM-DD-slug.md"); process.exit(1); }
const [, year, , , slug] = m;
const dir = path.join("src", "images", year, slug);
fs.mkdirSync(dir, { recursive: true });

function has(cmd) {
  try { execFileSync(process.platform === "win32" ? "where" : "which", [cmd], { stdio: "ignore" }); return true; } catch { return false; }
}
const tool = has("sips") ? "sips" : has("magick") ? "magick" : has("convert") ? "convert" : null;

const existing = fs.readdirSync(dir).filter((f) => /^\d{2}-/.test(f)).length;
const lines = [];
photos.forEach((src, i) => {
  const n = String(existing + i + 1).padStart(2, "0");
  const base = path.basename(src, path.extname(src)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "photo";
  const out = path.join(dir, `${n}-${base}.jpg`);
  try {
    if (tool === "sips") {
      execFileSync("sips", ["-Z", "1400", "-s", "format", "jpeg", "-s", "formatOptions", "80", src, "--out", out], { stdio: "ignore" });
    } else if (tool) {
      execFileSync(tool, [src + "[0]", "-auto-orient", "-resize", "1400x1400>", "-strip", "-quality", "80", out], { stdio: "ignore" });
    } else {
      fs.copyFileSync(src, out);
      console.warn(`warning: no image tool found, copied ${src} without resizing`);
    }
    const kb = Math.round(fs.statSync(out).size / 1024);
    console.log(`${out}  (${kb} KB)`);
    lines.push(`![](/images/${year}/${slug}/${path.basename(out)})`);
  } catch (e) {
    console.error(`could not process ${src}: ${e.message}`);
  }
});
console.log("\nPaste these where the photos belong in the post (add a caption inside the [ ] if you like):\n");
console.log(lines.join("\n\n"));
