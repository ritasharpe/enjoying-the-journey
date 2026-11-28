// Settings shared by every post in src/posts/.
// A post file is named  YYYY-MM-DD-short-title.md  and its web address becomes  /YYYY/MM/short-title/
export default {
  layout: "post.njk",
  tags: ["post"],
  eleventyComputed: {
    permalink: (data) => {
      const m = data.page.inputPath.match(/(\d{4})-(\d{2})-(\d{2})-([^/]+)\.md$/);
      if (!m) return data.permalink;
      return `/${m[1]}/${m[2]}/${m[4]}/`;
    },
  },
};
