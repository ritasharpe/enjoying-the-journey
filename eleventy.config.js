// Eleventy configuration for "Enjoying the journey".
// Plain, dependency-light, and commented so it stays easy to maintain.
import fs from "node:fs";
import path from "node:path";
import markdownIt from "markdown-it";

const SRC = "src";

// ---------------------------------------------------------------- helpers
const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];

// Posts are named  YYYY-MM-DD-slug.md ; the date in the file name is THE post date.
function dateFromFileName(inputPath = "") {
  const m = path.basename(inputPath, ".md").match(/^(\d{4})-(\d{2})-(\d{2})-(.+)$/);
  if (!m) return null;
  return { iso: `${m[1]}-${m[2]}-${m[3]}`, year: m[1], month: m[2], day: m[3], slug: m[4] };
}

function readableDate(iso) {           // "2026-10-21" -> "October 21, 2026"
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

// Read width/height straight from the file headers (JPEG or PNG) — no dependencies.
const dimCache = new Map();
function imageSize(srcPath) {
  if (dimCache.has(srcPath)) return dimCache.get(srcPath);
  let dims = null;
  try {
    const file = path.join(SRC, srcPath.replace(/^\//, ""));
    const buf = fs.readFileSync(file);
    if (buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") {
      dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const marker = buf[i + 1];
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          dims = { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
          break;
        }
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }
  } catch (e) { /* missing file: leave dims null and let the build go on */ }
  dimCache.set(srcPath, dims);
  return dims;
}

function escapeHtml(s = "") {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function stripHtml(html = "") {
  return html.replace(/<figure[\s\S]*?<\/figure>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

// ---------------------------------------------------------------- markdown
const md = markdownIt({ html: true, breaks: true, linkify: true, typographer: false });

// A Markdown image  ![caption](/images/...)  becomes a <figure> with a lightbox link.
// The text in the square brackets is shown under the photo as a caption.
md.renderer.rules.image = (tokens, idx) => {
  const t = tokens[idx];
  const src = t.attrGet("src") || "";
  const caption = t.content || "";
  const dims = imageSize(src);
  const sizeAttrs = dims ? ` width="${dims.width}" height="${dims.height}"` : "";
  const alt = caption || "Photo";
  return `<figure class="photo"><a href="${escapeHtml(src)}" class="lightbox" data-caption="${escapeHtml(caption)}">` +
    `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"${sizeAttrs}></a>` +
    (caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : "") + `</figure>`;
};

// ---------------------------------------------------------------- config
export default function (eleventyConfig) {
  eleventyConfig.setLibrary("md", md);

  // Files copied straight to the output
  eleventyConfig.addPassthroughCopy({ [`${SRC}/images`]: "images" });
  eleventyConfig.addPassthroughCopy({ [`${SRC}/static`]: "/" });

  // Only rebuild when these change in --serve mode
  eleventyConfig.setServerOptions({ showAllHosts: false });
  eleventyConfig.setWatchThrottleWaitTime(100);

  // ---- filters
  eleventyConfig.addFilter("readableDate", readableDate);
  eleventyConfig.addFilter("shortDate", (iso = "") => {      // "2026-10-21" -> "Oct 21"
    const [, m, d] = iso.split("-").map(Number);
    return iso ? `${MONTHS[m - 1].slice(0, 3)} ${d}` : "";
  });
  eleventyConfig.addFilter("isoDate", (d) => (d instanceof Date ? d.toISOString() : String(d)));
  eleventyConfig.addFilter("rfcDate", (iso) => new Date(`${iso}T12:00:00Z`).toUTCString());
  eleventyConfig.addFilter("excerpt", (html, words = 42) => {
    const text = stripHtml(html);
    const parts = text.split(" ");
    return parts.length > words ? parts.slice(0, words).join(" ") + "…" : text;
  });
  eleventyConfig.addFilter("firstImage", (html = "") => {
    const m = html.match(/<img[^>]+src="([^"]+)"/);
    return m ? m[1] : null;
  });
  eleventyConfig.addFilter("absoluteUrl", (url, base) => new URL(url, base).toString());
  eleventyConfig.addFilter("year", (iso = "") => iso.slice(0, 4));
  eleventyConfig.addFilter("stripHtml", stripHtml);
  eleventyConfig.addFilter("plainText", (md_ = "") => stripHtml(md.render(md_)));
  eleventyConfig.addFilter("limit", (arr, n) => arr.slice(0, n));
  eleventyConfig.addFilter("markdown", (s = "") => md.render(s));
  eleventyConfig.addFilter("inlineMarkdown", (s = "") => md.renderInline(s));

  // ---- collections
  // All posts, newest first. Each gets .data.postDate (from the file name) and .data.journey.
  eleventyConfig.addCollection("posts", (api) => {
    const journeys = JSON.parse(fs.readFileSync(`${SRC}/_data/journeys.json`, "utf8"));
    const posts = api.getFilteredByGlob(`${SRC}/posts/**/*.md`).map((p) => {
      const d = dateFromFileName(p.inputPath);
      p.data.postDate = d ? d.iso : "";
      p.data.journey = journeys.find((j) => p.data.postDate >= j.from && p.data.postDate <= j.to) || null;
      return p;
    });
    posts.sort((a, b) => (a.data.postDate < b.data.postDate ? 1 : a.data.postDate > b.data.postDate ? -1 : b.date - a.date));
    posts.forEach((p, i) => {
      p.data.newerPost = posts[i - 1] || null;   // the list is newest-first
      p.data.olderPost = posts[i + 1] || null;
    });
    return posts;
  });

  // Journeys (trips), newest first, each with its posts oldest-first (so a trip reads in order).
  eleventyConfig.addCollection("journeys", (api) => {
    const journeys = JSON.parse(fs.readFileSync(`${SRC}/_data/journeys.json`, "utf8"));
    const posts = api.getFilteredByGlob(`${SRC}/posts/**/*.md`).map((p) => {
      const d = dateFromFileName(p.inputPath);
      p.data.postDate = d ? d.iso : "";
      return p;
    });
    const groups = journeys.map((j, i) => ({
      ...j,
      id: `j${j.from.replace(/-/g, "")}`,
      posts: posts.filter((p) => p.data.postDate >= j.from && p.data.postDate <= j.to)
        .sort((a, b) => (a.data.postDate < b.data.postDate ? -1 : a.data.postDate > b.data.postDate ? 1 : a.date - b.date)),
    }));
    // Any post that falls outside every journey gets its own group, so nothing is ever hidden.
    const covered = new Set(groups.flatMap((g) => g.posts.map((p) => p.inputPath)));
    for (const p of posts) {
      if (!covered.has(p.inputPath)) {
        groups.push({ from: p.data.postDate, to: p.data.postDate, title: readableDate(p.data.postDate), id: `p${p.data.postDate.replace(/-/g, "")}`, posts: [p] });
      }
    }
    return groups.filter((g) => g.posts.length).sort((a, b) => (a.from < b.from ? 1 : -1));
  });

  // Convert the Markdown  <p><figure>  wrapper that markdown-it produces into a clean figure.
  eleventyConfig.addTransform("unwrapFigures", (content, outputPath) => {
    if (outputPath && outputPath.endsWith(".html")) {
      return content.replace(/<p>(\s*<figure[\s\S]*?<\/figure>\s*)<\/p>/g, "$1");
    }
    return content;
  });

  return {
    dir: { input: SRC, output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
