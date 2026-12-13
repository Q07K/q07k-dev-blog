import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import site from "../src/_data/site.js";

const script = readFileSync("_site/assets/analytics.js", "utf8");
function visit(href) {
  const tags = [], events = {};
  const window = { getSelection: () => ({ rangeCount: 1, getRangeAt: () => ({ intersectsNode: () => true }) }) };
  const article = {
    addEventListener(name, handler) { events[name] = handler; },
    querySelectorAll: () => [{}]
  };
  const document = {
    currentScript: { dataset: { site: site.url, id: "G-TEST123456" } },
    createElement: () => ({}),
    head: { append: tag => tags.push(tag.src) },
    querySelector: () => article
  };
  runInNewContext(script, { window, location: { href }, URL, document });
  return { tags, events, window };
}

test("로컬, 다른 Pages 프로젝트와 댓글 로그인 복귀 시 Google 태그 제외", () => {
  for (const url of ["http://localhost:8080/q07k-dev-blog/", "https://q07k.github.io/other/",
    site.url + "posts/demo/?utm_source=x&giscus=example"]) {
    const { tags, window } = visit(url);
    assert.equal(tags.length, 0);
    assert.equal(window.dataLayer, undefined);
  }
});

test("코드 복사와 다른 본문 글 클릭만 기록하고 링크의 쿼리와 해시 제외", () => {
  const url = site.url + "posts/demo/";
  const { tags, events, window } = visit(url);
  assert.deepEqual(tags, ["https://www.googletagmanager.com/gtm.js?id=G-TEST123456"]);
  events.copy();
  for (const href of [url + "#section", "https://github.com/Q07K", site.url + "posts/next/?foo=bar#section"]) {
    events.click({ target: { closest: () => ({ href }) } });
  }
  const tracked = Array.from(window.dataLayer).filter(args => args[0] === "event");
  assert.deepEqual(tracked.map(args => args[1]), ["code_copy", "related_post_click"]);
  assert.equal(tracked[0].length, 2);
  assert.equal(tracked[1][2].post_path, new URL(site.url).pathname + "posts/next/");
});
