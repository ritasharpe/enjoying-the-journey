# Setup guide: putting *Enjoying the journey* on her own domain

This is the one-time setup. It takes about 30–45 minutes, needs no terminal, and ends with the blog
live at her domain and set up so that every future change she publishes with Claude goes live
automatically. Do it on the computer she will post from.

**You will need**

- This folder (`enjoying-the-journey`) copied to a permanent place on that computer, e.g.
  `Documents/enjoying-the-journey`.
- A **GitHub** account (free). It stores the site's files and is what Cloudflare watches for changes.
  Create it in her name if you can — the blog should live in her accounts, not yours — and keep the
  password somewhere she can find it.
- The **Cloudflare** account that holds her domain (where its DNS is managed). Pages hosting is free.
- **GitHub Desktop** (free app, github.com/apps/desktop) — the easiest way to put the folder on GitHub
  and the easiest way for Claude to publish later without any login prompts.

---

## Step 1 — Put the folder on GitHub

1. Install GitHub Desktop and sign in with the GitHub account.
2. **File → Add Local Repository…**, choose the `enjoying-the-journey` folder. GitHub Desktop will say
   the folder isn't a repository yet and offer **create a repository** — accept, leaving the defaults
   (name `enjoying-the-journey`, no README, Git ignore "None" — a `.gitignore` is already included).
3. On the left you'll see every file listed as a change. In the "Summary" box type `First commit` and
   press **Commit to main**. This takes a minute: there are about 1,600 files (330 MB of photos).
4. Press **Publish repository**. Tick **Keep this code private** (recommended — the site itself is
   public either way; this only hides the source folder). Press **Publish**. The upload takes a few
   minutes on a normal connection.

That's it: the folder is now on GitHub at `github.com/<account>/enjoying-the-journey`.

*Alternative without GitHub Desktop:* Claude Code can do the same with the `gh` command-line tool
(`gh auth login`, then `gh repo create enjoying-the-journey --private --source=. --push`).

## Step 2 — Connect Cloudflare Pages to it

1. Log in to the Cloudflare dashboard, open **Workers & Pages** in the left menu, press **Create**,
   then choose the **Pages** tab and **Import an existing Git repository** (Cloudflare calls it
   "Connect to Git" in some layouts).
2. Press **Connect GitHub**, authorise Cloudflare for the account, and allow access to the
   `enjoying-the-journey` repository. Select it and press **Begin setup**.
3. Build settings:
   - **Project name**: `enjoying-the-journey` (this becomes the free preview address
     `enjoying-the-journey.pages.dev`)
   - **Production branch**: `main`
   - **Framework preset**: `Eleventy`
   - **Build command**: `npx @11ty/eleventy`
   - **Build output directory**: `_site`
   - Leave everything else alone. (The folder contains a `.node-version` file so the build uses a
     current Node.js; no environment variables are needed.)
4. Press **Save and Deploy**. The first build takes two to three minutes. When it finishes, open the
   `…pages.dev` link and check that the home page, a post, and the Journeys page all look right.

From now on, every push to GitHub rebuilds and republishes the site automatically.

## Step 3 — Attach her domain

1. In the Pages project, open the **Custom domains** tab and press **Set up a custom domain**.
2. Type the domain (for example `ritasharpe.com`) and press **Continue**. Because the domain is
   already in this Cloudflare account, Cloudflare adds the DNS record for you — press **Activate
   domain**. It is usually live within a few minutes.
3. Repeat for `www.ritasharpe.com` so both addresses work. Cloudflare redirects one to the other
   automatically.
4. If the domain's DNS is **not** on Cloudflare yet: in the dashboard press **Add a domain**, follow the
   steps to change the nameservers at the registrar, wait for Cloudflare to confirm (up to a day), then
   do steps 1–3.

## Step 4 — Final touches (five minutes)

1. Open `src/_data/site.json` in any text editor (or ask Claude) and set:
   - `"url"` to the real address, e.g. `"https://ritasharpe.com"` (used by the RSS feed, the sitemap and
     link previews when a post is shared);
   - `"email"` to her email address if she wants a "Reply to Rita by email" link under each post
     (leave it `""` for no link).
2. Read `src/about.md` and `src/_data/journeys.json` and fix anything she'd phrase differently — both
   were drafted during the migration.
3. Publish the change: in GitHub Desktop, write a summary, **Commit to main**, then **Push origin**.
   Two minutes later the live site reflects it.
4. Open `https://<her domain>/feed.xml` once to confirm the feed works for anyone subscribed with a
   feed reader.

## Step 5 — Set up Claude for day-to-day posting

Either of these works; the first is simplest for her.

- **Claude desktop app (Cowork)**: start a new task, press **Add folder**, choose the
  `enjoying-the-journey` folder. Claude reads `CLAUDE.md` and knows the routine. For publishing, Claude
  runs `git push` in that folder; because GitHub Desktop is signed in on this computer, the push goes
  through without a password prompt. (If it ever does prompt, open GitHub Desktop and press
  **Push origin** instead.)
- **Claude Code**: open Terminal, `cd Documents/enjoying-the-journey`, run `claude`. Same `CLAUDE.md`,
  same routine, and Claude Code can also run the local preview (`npm start`) if Node.js is installed.

Hand her `HOW-TO-POST.md` — it's written for her.

## Step 6 — Tell readers (optional)

The old blog at ritasharpe.blogspot.com keeps working and isn't affected by any of this. If she wants
to point people to the new site, the simplest way is one last Blogger post titled something like
"We've moved!" with a link. Old-style links copied from Blogger (`/2026/10/when-in-rome.html`) also
work on the new domain thanks to the redirect rules in `src/static/_redirects`.

If she later wants to retire the Blogger site, Blogger's **Settings → Remove your blog** does that;
everything it contained is already in this folder and in `../archive/`.

---

## If Cloudflare only offers "Workers", not "Pages"

Cloudflare has been steering new projects to Workers. The same site deploys there just as well:

1. In **Workers & Pages → Create**, choose **Import a repository** under Workers and select the repo.
2. Build settings: **Build command** `npx @11ty/eleventy`; **Deploy command** `npx wrangler deploy`.
3. Add a file named `wrangler.jsonc` to the top of the folder with this content, commit and push:

```jsonc
{
  "name": "enjoying-the-journey",
  "compatibility_date": "2026-10-27",
  "assets": { "directory": "./_site", "not_found_handling": "404-page" }
}
```

Custom domains for Workers are under the Worker's **Settings → Domains & Routes**.

## Troubleshooting

- **The build fails**: open the deployment in Cloudflare and read the log. Nine times out of ten it's a
  post file whose front matter (`---` lines) is broken or a file name that isn't `YYYY-MM-DD-slug.md`.
- **Photos missing on one post**: the path in the Markdown doesn't match the file name exactly
  (capital letters count).
- **"Updated 2 minutes ago" but the site hasn't changed**: hard-refresh the page (Cmd-Shift-R), or wait
  a minute — Cloudflare's cache clears itself shortly after each deploy.
- **Git asks for a password when Claude pushes**: open GitHub Desktop once and push from there; it
  refreshes the saved login for the command line too.
