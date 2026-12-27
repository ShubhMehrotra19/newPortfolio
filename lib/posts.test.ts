import assert from "node:assert/strict";
import { test } from "node:test";
import { getPosts, parseFeed, savedPosts } from "./posts.ts";

const item = (title: string, link: string, date = "Fri, 13 Mar 2026 12:14:28 GMT") =>
  `<item><title>${title}</title><link>${link}</link><pubDate>${date}</pubDate></item>`;

test("reads title, clean link and date", () => {
  assert.deepEqual(parseFeed(`<rss><title>Feed</title>${item("<![CDATA[Ruby & PDFs]]>", "https://medium.com/@a/b?source=rss")}</rss>`), [
    { title: "Ruby & PDFs", url: "https://medium.com/@a/b", date: "2026-03-13", summary: "" },
  ]);
});

test("decodes entities outside CDATA", () => {
  assert.equal(parseFeed(item("Ruby &amp; PDFs", "https://medium.com/x"))[0].title, "Ruby & PDFs");
});

test("takes the opening paragraph as a plain summary", () => {
  const post = (html: string) =>
    parseFeed(item("A", "https://medium.com/a").replace("</item>", `<content:encoded><![CDATA[${html}]]></content:encoded></item>`))[0].summary;
  assert.equal(post('<figure><img src="x"></figure><p><em>Ruby &amp; <a href="y">PDFs</a>.</em></p><p>Next.</p>'), "Ruby & PDFs.");
  assert.match(post(`<p>${"word ".repeat(60)}</p>`), /^(word ){10,}word…$/);
});

test("skips broken items and links that leave Medium", () => {
  assert.deepEqual(parseFeed(item("A", "javascript:alert(1)") + item("B", "https://medium.com/b", "soon") + item("", "https://medium.com/c")), []);
});

test("falls back to the saved post when Medium fails", async (t) => {
  t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
  assert.deepEqual(await getPosts(), savedPosts);
  t.mock.method(globalThis, "fetch", async () => new Response("no", { status: 503 }));
  assert.deepEqual(await getPosts(), savedPosts);
});
