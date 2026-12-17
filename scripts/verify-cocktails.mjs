import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
const origin = process.argv[2];
if (!origin || !/^https?:\/\//.test(origin))
  throw new Error(
    "Usage: node scripts/verify-cocktails.mjs https://deployment-host",
  );
async function get(path) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 200, `${path} status`);
  return response;
}
const catalogue = await (await get("/api/catalog/cocktails.json")).json();
assert.equal(catalogue.count, catalogue.recipes.length);
assert.ok(catalogue.count >= 50);
const extra = await (await get("/api/catalog/drinks.json")).json();
assert.equal(extra.count, extra.recipes.length);
for (const recipe of [...catalogue.recipes, ...extra.recipes]) {
  const path = new URL(recipe.url).pathname;
  const document = new JSDOM(await (await get(path)).text()).window.document;
  assert.equal(
    document.querySelector("main h1")?.textContent,
    recipe.name,
    `${path}: server-rendered heading`,
  );
  assert.equal(
    document.querySelector('link[rel="canonical"]')?.href,
    recipe.canonicalUrl ?? recipe.url,
    `${path}: canonical`,
  );
  const schemas = [
    ...document.querySelectorAll('script[type="application/ld+json"]'),
  ].map((s) => JSON.parse(s.textContent));
  const schema = schemas.find((s) => s["@type"] === "Recipe");
  assert.ok(schema, `${path}: Recipe schema`);
  assert.deepEqual(schema.recipeIngredient, recipe.schema.recipeIngredient);
  const visible = document.querySelector("main")?.textContent;
  for (const ingredient of recipe.ingredients)
    assert.ok(
      visible.includes(ingredient.name),
      `${path}: visible ${ingredient.name}`,
    );
  for (const step of recipe.instructions)
    assert.ok(visible.includes(step), `${path}: visible instructions`);
  assert.ok(
    !visible.includes("Confirm your legal drinking age"),
    `${path}: public reading`,
  );
  assert.ok(
    !schema.suitableForDiet && !schema.aggregateRating,
    `${path}: no unsupported claims`,
  );
}
for (const path of [
  "/cocktails",
  "/cocktails/wine",
  "/cocktails/brandy",
  "/cocktails/beer",
  "/cocktails/mocktails",
  "/drinks",
  "/drinks/frozen-margarita",
]) {
  const document = new JSDOM(await (await get(path)).text()).window.document;
  assert.ok(
    document.querySelector("main h1"),
    `${path}: public server-rendered content`,
  );
}
const robots = await (await get("/robots.txt")).text();
assert.ok(!robots.includes("Disallow: /_next/static/"));
const unknown = await fetch(
  new URL("/api/catalog/cocktails/not-a-real-recipe", origin),
);
assert.equal(unknown.status, 404);
console.log(
  `Verified ${catalogue.count} main recipes and ${extra.count} additional recipes/variations, quantities/instructions, schema, canonicals, collections, unknown slugs and crawl resources.`,
);
