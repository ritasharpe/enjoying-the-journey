# How to write a post (for Rita)

You don't have to touch any code. You talk to Claude; Claude does the typing.

## Once, when you first set things up

1. Keep this whole folder somewhere permanent, for example `Documents/enjoying-the-journey`.
   Don't rename or move things inside it.
2. Open Claude on your computer and add that folder so Claude can see it:
   - **Claude desktop app (Cowork)**: start a new task, click **Add folder**, choose the folder.
   - **Claude Code**: open a terminal in the folder and type `claude`.
   Claude reads the `CLAUDE.md` file in the folder, which tells it exactly how this blog works.

## Every time you want to post

Tell Claude, in your own words, something like:

> New post called "Thanksgiving in Tuscany". Here's the text: … (paste or dictate your post) …
> The photos are on my Desktop in a folder called Tuscany — use them in this order: the market, the
> olive press, Randy with the dog.

Claude will:

1. create the post file with today's date,
2. copy the photos in, resize them for the web, and place them where you said,
3. show you the result (and run a preview if you ask), and
4. ask before publishing. When you say yes, it publishes. The site updates itself a minute or two later.

Useful things to say:

- "Add a caption under the second photo: *Market day in Montepulciano*."
- "Move the olive-press photo up, right after the first paragraph."
- "Start a new journey called *Thanksgiving in Tuscany* for this trip" (groups the posts on the Journeys page).
- "Fix the typo in yesterday's post — it should say *Montalcino*, not *Montalcini*."
- "Show me what the post looks like before we publish."
- "Change the tagline under the blog title to …"

## Things worth knowing

- Your posts are plain text files in `src/posts/`; your photos are in `src/images/`. Nothing is locked
  inside a company's system any more — you can open those files with any program, forever.
- Everything is also saved on GitHub every time Claude publishes, so there is always a backup.
- The old Blogger site can stay up as long as you like; it isn't connected to the new one.
- If something looks wrong on the site, tell Claude what you see. The fix is almost always a one-line
  change and another publish.
