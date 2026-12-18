import markdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import { iconPaths } from "./icons.js";
import site from "./src/_data/site.js";

const base = new URL(site.url);
const absolute = path => new URL(path.replace(/^\//, ""), base).href;
const day = value => new Date(value).toISOString().slice(0, 10);

export default function (config) {
  config.addPassthroughCopy("src/assets");
  config.addPassthroughCopy({ "node_modules/lucide-static/LICENSE": "licenses/lucide.txt" });
  config.addFilter("iconPaths", iconPaths);
  const fonts = "node_modules/pretendard/dist";
  config.addPassthroughCopy({
    [`${fonts}/web/variable/pretendardvariable-dynamic-subset.css`]: "fonts/pretendard.css",
    [`${fonts}/web/variable/woff2-dynamic-subset`]: "fonts/woff2-dynamic-subset",
    [`${fonts}/LICENSE.txt`]: "fonts/LICENSE.txt"
  });

  const md = markdownIt().use(anchor, {
    level: [2, 3],
    slugify: text => text.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, ""),
    permalink: anchor.permalink.linkInsideHeader({
      symbol: "#", placement: "after", renderAttrs: () => ({ "aria-label": "이 절의 고유 링크" })
    })
  });
  // Resolve site-relative Markdown links under the Pages project path.
  for (const [rule, attr] of [["link_open", "href"], ["image", "src"]]) {
    const render = md.renderer.rules[rule] ?? ((tokens, i, opts, env, self) => self.renderToken(tokens, i, opts));
    md.renderer.rules[rule] = (tokens, i, ...args) => {
      const url = tokens[i].attrGet(attr);
      if (/^\/(?!\/)/.test(url)) tokens[i].attrSet(attr, base.pathname + url.slice(1));
      return render(tokens, i, ...args);
    };
  }
  config.setLibrary("md", md);

  config.addFilter("absolute", absolute);
  config.addFilter("day", day);
  config.addFilter("tagId", topic => topic.trim().replace(/\s+/g, "-"));
  config.addFilter("displayDate", value => day(value).replaceAll("-", ". "));
  config.addFilter("rssDate", value => new Date(value).toUTCString());
  config.addFilter("minutes", text => Math.max(1, Math.ceil(text.replace(/\s/g, "").length / 450)));
  config.addFilter("byTopic", posts => {
    const topics = new Map();
    for (const post of posts) {
      for (const name of post.data.topics) {
        if (!topics.has(name)) topics.set(name, []);
        topics.get(name).push(post);
      }
    }
    return Array.from(topics, ([name, articles]) => ({ name, articles }));
  });
  config.addFilter("schema", ({ page, title, description, topics, updated, image }) => {
    const author = { "@type": "Person", name: site.author, url: site.profile };
    const url = absolute(page.url);
    const data = {
      "@context": "https://schema.org",
      "@type": topics ? "BlogPosting" : page.url === "/" ? "Blog" : "WebPage",
      name: title, description, url, inLanguage: "ko-KR", author,
      image: absolute("/assets/" + image)
    };
    if (topics) Object.assign(data, {
      headline: title, mainEntityOfPage: url, keywords: topics,
      datePublished: day(page.date), dateModified: day(updated || page.date),
      isPartOf: { "@type": "Blog", name: site.title, url: site.url }
    });
    return JSON.stringify(data).replaceAll("<", "\\u003c");
  });
  config.addCollection("articles", api => api.getFilteredByTag("post")
    .sort((a, b) => b.date - a.date || a.url.localeCompare(b.url)));
  return { pathPrefix: base.pathname, markdownTemplateEngine: false, dir: { input: "src", output: "_site" } };
}
