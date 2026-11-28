#!/usr/bin/env node
// Create a new post file with today's date.
//   node scripts/new-post.mjs "When in Rome…"            -> src/posts/2026/2026-10-27-when-in-rome.md
//   node scripts/new-post.mjs "When in Rome…" 2026-10-09  -> a specific date
import fs from "node:fs";
import path from "node:path";

const [title, dateArg] = process.argv.slice(2);
if (!title) { console.error('usage: node scripts/new-post.mjs "Post title" [YYYY-MM-DD]'); process.exit(1); }
const date = dateArg || new Date().toISOString().slice(0, 10);
const slug = title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").split("-").slice(0, 6).join("-") || "post";
const file = path.join("src", "posts", date.slice(0, 4), `${date}-${slug}.md`);
if (fs.existsSync(file)) { console.error(`${file} already exists`); process.exit(1); }
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, `---\ntitle: "${title.replace(/"/g, '\\"')}"\n---\n\nWrite the post here. Each photo goes on its own line, for example:\n\n<!-- ![A caption for the photo](/images/${date.slice(0, 4)}/${slug}/01-photo.jpg) -->\n`);
console.log(`created ${file}\nphotos go in src/images/${date.slice(0, 4)}/${slug}/`);
