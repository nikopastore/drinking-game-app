import { readFileSync, existsSync } from "node:fs";
import { strict as assert } from "node:assert";
import { JSDOM } from "jsdom";
const root = ".next/server/app",
  origin = "https://sipwiki.app";
const read = (path) => readFileSync(root + "/" + path, "utf8");
const xml = new JSDOM(read("sitemap.xml.body"), { contentType: "text/xml" })
  .window.document;
const urls = [...xml.querySelectorAll("url > loc")].map(
  (node) => node.textContent,
);
const paths = new Set(urls.map((url) => new URL(url).pathname));
assert.equal(paths.size, urls.length);
const graph = new Map(),
  errors = [],
  titles = new Map();
for (const path of paths) {
  const html = read(path.slice(1) + ".html");
  const dom = new JSDOM(html, { url: origin + path }),
    doc = dom.window.document;
  const fail = (why) => errors.push(path + " " + why);
  if (doc.querySelector("link[rel=canonical]")?.href !== origin + path)
    fail("canonical");
  if (doc.querySelector("meta[name=robots]")?.content.includes("noindex"))
    fail("noindex");
  if (
    !doc.querySelector("main h1") ||
    doc.querySelector("main")?.textContent.trim().length < 100
  )
    fail("missing content");
  if (titles.has(doc.title)) fail("duplicate title " + titles.get(doc.title));
  titles.set(doc.title, path);
  const links = new Set();
  for (const a of doc.querySelectorAll("a[href]")) {
    const u = new URL(a.href);
    if (
      u.origin !== origin ||
      u.pathname.startsWith("/api/") ||
      u.pathname === "/"
    )
      continue;
    links.add(u.pathname);
    if (!existsSync(root + decodeURIComponent(u.pathname) + ".html"))
      fail("broken " + u.pathname);
  }
  graph.set(path, links);
  dom.window.close();
}
const seen = new Set(["/games"]);
for (const path of seen)
  for (const dest of graph.get(path) ?? []) if (paths.has(dest)) seen.add(dest);
for (const path of paths)
  if (!seen.has(path)) errors.push("unreachable " + path);
console.log({
  urls: paths.size,
  reachable: seen.size,
  images: xml.getElementsByTagName("image:loc").length,
  errors: errors.length,
  examples: errors.slice(0, 25),
});
assert.equal(errors.length, 0);
