import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
const base = process.argv[2];
async function get(path) {
  const res = await fetch(new URL(path, base), {
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(res.status, 200, path);
  return res;
}
async function page(path) {
  const dom = new JSDOM(await (await get(path)).text());
  return dom.window.document;
}
const { games } = await (await get("/api/catalog/games.json")).json();
const home = await page("/games"),
  map = await (await get("/sitemap.xml")).text();
assert.ok(games.length >= 58);
let links = 0;
for (const game of games) {
  const path = "/games/" + game.slug;
  assert.ok(home.querySelector('a[href="' + path + '"]'), path);
  assert.ok(map.includes("<loc>" + game.url + "</loc>"), path);
  const d = await page(path);
  assert.equal(d.querySelector("link[rel=canonical]")?.href, game.url);
  const body = d.querySelector("main");
  assert.ok(body.querySelector("h1").textContent.includes(game.name));
  for (const line of game.rules_text.split("\n").filter(Boolean))
    assert.ok(
      body.textContent.includes(line.replaceAll("**", "").trim()),
      path,
    );
  const schema = [...d.querySelectorAll('script[type="application/ld+json"]')]
    .flatMap((n) => JSON.parse(n.textContent)["@graph"] || [])
    .find((s) => s["@type"] === "Game");
  assert.equal(schema.url, game.url);
  assert.equal(schema.image, game.image);
  assert.match(game.image, /^https:\/\/sipwiki.app\/tabletop\//);
  assert.match(
    (await get(new URL(game.image).pathname)).headers.get("content-type"),
    /^image\//,
  );
  const gear = body.querySelectorAll('a[href*="amazon.com"]');
  if (game.materials.includes("no prop")) assert.equal(gear.length, 0);
  if (game.slug === "beer-pong") assert.ok(gear.length >= 2);
  for (const a of gear) {
    assert.equal(new URL(a.href).searchParams.get("tag"), "sipwiki-20");
    assert.ok(a.rel.includes("sponsored"));
    assert.match(body.textContent, /Amazon Associate/);
    links++;
  }
  d.defaultView.close();
}
for (const path of [
  "/tv-games",
  "/games/for-2-people",
  "/games/card-games",
  "/guides",
  "/guides/kings-cup-rules",
  "/shop",
  "/cocktails",
])
  assert.ok((await page(path)).querySelector("main h1"), path);
assert.ok(!(await page("/play/beer-pong")).querySelector("main"));
console.log({ games: games.length, links });
