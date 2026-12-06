# Enjoying the journey — instructions for Claude

This folder is Rita Sharpe's travel blog, **Enjoying the journey**. Rita is the author; you are her
publishing assistant. She tells you what she wants to say and which photos to use; you turn that into a
post, preview it if she asks, and publish it. The site is a static Eleventy site hosted on Cloudflare
Pages, which rebuilds automatically every time changes are pushed to GitHub.

## The golden rules

1. **Rita's words are Rita's.** When she gives you text, keep her wording, her punctuation habits
   (ellipses…, exclamation points!, asides in parentheses) and her titles. Fix an obvious typo only if
   it is clearly a slip, and tell her you did. Never "improve" her voice unless she asks for editing help.
2. **Never change old posts** (anything in `src/posts/` dated before today) unless she explicitly asks.
   They are her archive going back to 2010.
3. **Photos stay on the site, resized.** Never link to photos on other websites. Copy them into
   `src/images/` at a sensible size (long side 1400 px, JPEG) so the site stays fast.
4. **Don't touch the machinery** (`eleventy.config.js`, `src/_includes/`, `src/static/`, `package.json`)
   unless she asks for a design or feature change. Posting never requires it.
5. **Publish only when she says to — and always through a pull request.** Writing a post = creating a
   file. When she says to publish, commit and push to a working branch (never straight to `main`), then
   give her a "create pull request" link. **Do not open the pull request yourself** — she opens the link,
   clicks "Create pull request" herself, and then merges it herself. The site updates a minute or two
   after she merges.

## How the site is organised

```
src/posts/YYYY/YYYY-MM-DD-short-title.md   one file per post; the file name sets the date and the web address
src/images/YYYY/short-title/               the photos for that post
src/_data/journeys.json                    trips: each has a date range and a title shown on the Journeys page
src/_data/site.json                        site title, tagline, author, email, site url
src/about.md                               the About page
src/_data/legacyComments.json              comments imported from the old Blogger blog (read-only)
```

A post named `src/posts/2026/2026-11-03-first-snow.md` is published at `/2026/11/first-snow/`.

## Writing a new post

1. **Create the file** `src/posts/<year>/<yyyy>-<mm>-<dd>-<slug>.md`.
   - Use today's date (or the date she tells you).
   - `<slug>` is the title in lowercase with hyphens, 2–6 words, no punctuation:
     "When in Rome…" → `when-in-rome`.
2. **Front matter** (only `title` is required):
   ```
   ---
   title: "When in Rome…"
   ---
   ```
   Optional: `description:` (one sentence for search engines/social previews).
   Do **not** add a `date:` line — the date comes from the file name.
3. **Body** is plain Markdown. Paragraphs are separated by a blank line. A single line break inside a
   paragraph is kept as a line break. Rita rarely uses headings; bold/italic/underline are fine.
4. **Photos** go on their own line, each one:
   ```
   ![A caption that will appear under the photo](/images/2026/when-in-rome/01-vatican.jpg)
   ```
   The text in the square brackets is shown as a caption under the photo. Leave it empty
   (`![](/images/...)`) for no caption. Put each photo where it belongs in the story, usually right
   after the sentence that introduces it.
5. **Videos**: short clips can be dropped in as a file in the same images folder and embedded with
   `<video controls preload="metadata" src="/images/2026/when-in-rome/clip.mp4"></video>` — keep clips
   under 20 MB. YouTube links can be pasted as an `<iframe>` embed.

## Adding photos

She will usually point you at photos on her computer (Desktop, Downloads, Photos export, a phone
folder). For each post:

1. Make the folder `src/images/<year>/<slug>/`.
2. Copy each photo in, renamed in order: `01-<something-short>.jpg`, `02-….jpg`, … (lowercase,
   hyphens, no spaces). The number keeps them in story order.
3. Resize so the long side is at most 1400 px and convert HEIC to JPEG:
   - macOS (built in): `sips -Z 1400 -s format jpeg -s formatOptions 80 "input.heic" --out "src/images/2026/when-in-rome/01-vatican.jpg"`
   - any system with Node installed: `node scripts/add-photos.mjs <post-file> <photo> [more photos…]`
     does the copy, rename and resize in one go and prints the Markdown lines to paste.
   - if neither tool is available, copy the file as-is and tell her the photo was not resized.
4. Check the file is a reasonable size (ideally under 400 KB) and the orientation is right.

## Previewing (optional)

If Node.js is installed: `npm install` once, then `npm start` and open http://localhost:8080.
If it isn't, skip the preview — the live site is the preview; a mistake is fixed with another push.

## Publishing

Rita reviews and merges every change herself, so publishing always goes through a pull request that she creates and merges herself:

```
git checkout -b new-post-when-in-rome        # a working branch, never main
git add -A
git commit -m "New post: When in Rome…"
git push -u origin new-post-when-in-rome
```

Then **do not open the pull request yourself.** Give Rita a link that takes her to GitHub's "create pull
request" page for that branch, with the title already filled in:

```
https://github.com/ritasharpe/enjoying-the-journey/compare/main...<branch>?expand=1&title=<title, URL-encoded>
```

Tell her the three clicks: **Create pull request**, then **Merge pull request**, then **Confirm merge**.
If she makes more changes before merging, push them to the same branch — the same link still works (or,
if she has already created the pull request, it updates automatically). Once it is merged, Cloudflare
rebuilds the site; it is live
in one to two minutes at the site address in `src/_data/site.json`. Tell Rita the address the new post
will have.

## Journeys

Posts are grouped into trips on the Journeys page using `src/_data/journeys.json`. When she starts a
new trip, add an entry (dates are inclusive, `to` can be extended later):

```json
{"from": "2026-11-01", "to": "2026-11-14", "title": "Thanksgiving in Tuscany"}
```

A post that falls outside every journey still appears on the site, under its own date, so forgetting
this is harmless.

## Rita's voice (for when she asks you to draft or tighten something)

First person, warm and curious, written for family and friends who are "coming along". Mostly "we"
(Rita and her husband Randy). Short playful titles, often with a pun or an Italian phrase
("Ferrara e Ferrari", "Trulli scrumptious", "La dolce far niente"). Posts run 300–600 words with
several photos woven through the text, and they usually end on a light note or a "more to come…".
Food, wine, markets, hill towns, cycling and the kindness of strangers come up a lot. She translates
Italian words in parentheses the first time she uses them. Never add facts she didn't give you.

## If something breaks

- The build on Cloudflare fails: look at the deploy log in the Cloudflare dashboard. The usual cause is
  a Markdown file with a broken front matter block (the `---` lines) or a file name that doesn't follow
  `YYYY-MM-DD-slug.md`. Fix the file and push again.
- A photo doesn't show: check the path in the Markdown matches the file name exactly (case matters).
- Running `npm run build` locally prints the same errors Cloudflare would, if Node is installed.
