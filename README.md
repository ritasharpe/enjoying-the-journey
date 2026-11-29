# Enjoying the journey

Rita Sharpe's travel journal — 188 posts and 1,362 photos going back to 2010, moved off Blogger and
rebuilt as a fast, simple website that she publishes herself with Claude.

- **Built with** [Eleventy](https://www.11ty.dev/) (one dependency, no database, no plugins).
- **Hosted on** Cloudflare Pages, which rebuilds the site automatically whenever this folder is pushed
  to GitHub.
- **Written in** plain Markdown files: one file per post in `src/posts/`, photos in `src/images/`.

| I want to… | Read |
| --- | --- |
| Put the site online for the first time (GitHub + Cloudflare + domain) | `SETUP-GUIDE.md` |
| Write and publish a post | `HOW-TO-POST.md` (for Rita) and `CLAUDE.md` (for Claude) |
| Change the look, the tagline, the About page | the notes below |

## How changes go live

The `main` branch is protected: changes are proposed on a separate branch as a pull request on GitHub,
reviewed, and then merged. Cloudflare rebuilds the site once a pull request is merged into `main`.

## Folder map

```
src/posts/YYYY/YYYY-MM-DD-slug.md   posts (the file name sets the date and the web address /YYYY/MM/slug/)
src/images/YYYY/slug/               photos for each post, already resized for the web
src/about.md                        the About page
src/_data/site.json                 title, tagline, author, email, site address
src/_data/journeys.json             trips shown on the Journeys page (date range + title)
src/_data/legacyComments.json       comments imported from Blogger, shown read-only under each post
src/_includes/                      page templates (base, post, page)
src/static/                         style.css, lightbox.js, favicon, _redirects, robots.txt
eleventy.config.js                  build settings (Markdown → HTML, figures, collections)
scripts/new-post.mjs                creates a dated post file
scripts/add-photos.mjs              copies, renames and resizes photos for a post
```

## Working locally (optional)

You don't need to run anything on your computer to publish — Cloudflare builds the site. But to preview:

```
npm install        # once
npm start          # then open http://localhost:8080
npm run build      # writes the finished site to _site/
```

Requires Node.js 20 or newer.

## Common tweaks

- **Site address, tagline, email**: `src/_data/site.json`. Set `url` to the real domain once it is live
  (it is used for the RSS feed and link previews) and `email` to show a "Reply to Rita by email" link.
- **Colors and type**: the variables at the top of `src/static/style.css`.
- **The bookshelf stripe** at the top of every page: the `.spines` rule in `style.css`.
- **Posts per page** on the home page: `size:` in `src/index.njk`.
- **Journey names**: `src/_data/journeys.json` — the titles were written during the migration and are
  meant to be edited.

## What was carried over from Blogger

- Every post (2010–2026) with its original publish date and text, cleaned of Blogger's markup.
- Every photo Blogger still had (1,362), re-saved at 1,400 px on the long side.
- All 94 reader comments, shown under the posts they belong to.
- Old Blogger-style addresses (`/2026/10/slug.html`) redirect to the new ones (`src/static/_redirects`).
- Three short videos still play from Blogger's player (they were not downloadable); 129 photos from the
  2012 Italy trip were hosted by a photo app that has since shut down and could not be recovered — those
  posts show a one-line note. The full report is in `../archive/README.md`.
