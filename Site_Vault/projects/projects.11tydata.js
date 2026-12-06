// `published: false` in a project's properties hides the page (no URL, not listed). Missing or true = shown.
export default {
  eleventyComputed: {
    permalink: (data) => (data.published === false ? false : data.permalink),
  },
};
