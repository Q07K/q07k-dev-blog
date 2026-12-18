import { readFileSync, existsSync, readdirSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import site from "../src/_data/site.js";
import { iconPaths } from "../icons.js";

const base = new URL(site.url);
const xml = file => load(readFileSync("_site/" + file, "utf8"), { xml: true });
const sitemap = xml("sitemap.xml");
const rss = xml("feed.xml");
const pages = sitemap("loc").toArray().map(el => sitemap(el).text());
const articles = rss("item guid").toArray().map(el => rss(el).text());

test("범용 아이콘은 같은 SVG 틀을 쓰고 GitHub 로고는 채움을 유지", () => {
  for (const name of ["search", "moon", "sun", "rss", "list", "grid", "clock", "close", "back"]) {
    const paths = load(iconPaths(name), { xml: true });
    assert.ok(paths("path, circle, rect").length, name);
    assert.equal(paths("svg, [stroke-width], [stroke], [fill]").length, 0, name);
  }
  assert.throws(() => iconPaths("unknown"), /Unknown icon/);
  const home = load(readFileSync("_site/index.html", "utf8"));
  assert.equal(home("#search svg.ui-icon[aria-hidden=true] path").length, 1);
  assert.equal(home(".social path[fill=currentColor][stroke=none]").length, 1);
  assert.ok(existsSync("_site/licenses/lucide.txt"));
});

test("발행한 원고 수에 맞게 홈, 검색, 태그와 RSS를 표시", () => {
  const count = readdirSync("src/posts").filter(name => name.endsWith(".md")).length;
  const home = load(readFileSync("_site/index.html", "utf8"));
  const tags = load(readFileSync("_site/tags/index.html", "utf8"));
  assert.equal(articles.length, count);
  assert.equal(home("#posts .entry").length, count);
  assert.equal(home(".results a").length, count);
  assert.equal(home("#posts .empty").length, count ? 0 : 1);
  assert.equal(home(".views").length, count ? 1 : 0);
  assert.equal(tags("main .empty").length, count ? 0 : 1);
  if (!count) assert.equal(tags(".group").length, 0);
});

function file(url) {
  assert.ok(url.href.startsWith(site.url), "프로젝트 경로 이탈 " + url);
  return "_site/" + decodeURIComponent(url.pathname.slice(base.pathname.length))
    + (url.pathname.endsWith("/") ? "index.html" : "");
}

test("사이트맵과 피드, 텍스트 색인에 공개 글을 한 번씩 포함", () => {
  const index = readFileSync("_site/llms.txt", "utf8");
  for (const url of articles) assert.equal(index.split("(" + url + ")").length, 2);
  assert.ok(pages.includes(site.url));
  assert.ok(!pages.includes(site.url + "404.html"));
  assert.equal(new Set(pages).size, pages.length);
  assert.deepEqual(articles.toSorted(), pages.filter(url => url.startsWith(site.url + "posts/")).toSorted());
  assert.equal(rss("item").length, articles.length);
});

for (const href of [...pages, site.url + "404.html"]) {
  test(href, () => {
    const $ = load(readFileSync(file(new URL(href)), "utf8"));
    assert.equal($("h1").length, 1);
    const analytics = $("script[src$='/analytics.js']");
    const measured = site.measurementId && !["404.html", "posts/test/"].includes(href.slice(site.url.length));
    assert.equal(analytics.length, measured ? 1 : 0);
    if (measured) {
      assert.equal(analytics.attr("data-id"), site.measurementId);
      assert.equal(analytics.attr("data-site"), site.url);
    }
    assert.equal($(".comments[hidden] .giscus").length, site.comments && articles.includes(href) ? 1 : 0);
    assert.equal($("head meta[name='google-site-verification'][content]").length, href === site.url ? 1 : 0);
    assert.equal($(".brand").text().trim().replace(/\s+/g, " "), site.title);
    assert.equal($(".brand").attr("href"), base.pathname);
    assert.ok($("title").text().endsWith(site.title));
    if (href === site.url) {
      assert.equal($("title").text(), site.title);
      assert.equal(rss("channel > title").text(), site.title);
      assert.equal($("meta[property='og:site_name']").attr("content"), site.title);
    }
    assert.ok($("title").text() && $("meta[name=description]").attr("content"));
    if (href.endsWith("404.html")) {
      assert.equal($("meta[name=robots]").attr("content"), "noindex");
    } else {
      const data = JSON.parse($("script[type='application/ld+json']").text());
      assert.equal(data.url, href);
      assert.equal($("link[rel=canonical]").attr("href"), href);
      assert.equal($("meta[property='og:url']").attr("content"), href);
      assert.ok(existsSync(file(new URL(data.image))));
      if (articles.includes(href)) {
        assert.equal(data["@type"], "BlogPosting");
        assert.equal(data.headline, $("h1").text());
        assert.equal(data.description, $(".summary").text());
        assert.equal(data.datePublished, $("time").first().attr("datetime"));
        assert.ok(data.dateModified >= data.datePublished);
        assert.ok(data.keywords.length && $(".prose").text().trim());
      }
    }
    for (const el of $("a[href], link[href], [src]").toArray()) {
      const target = new URL(el.attribs.href ?? el.attribs.src, href);
      if (target.origin !== base.origin) continue;
      const path = file(target);
      assert.ok(existsSync(path), "없는 파일 " + target);
      if (target.hash && path.endsWith(".html")) {
        const dest = load(readFileSync(path, "utf8"));
        assert.ok(dest("[id]").toArray().some(node => node.attribs.id === decodeURIComponent(target.hash.slice(1))), "없는 위치 " + target);
      }
    }
  });
}
