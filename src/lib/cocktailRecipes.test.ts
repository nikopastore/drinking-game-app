import { describe, expect, it } from "vitest";
import { cocktails } from "@/config/cocktailData";
import {
  ingredientQuantity,
  isBatchRecipe,
  recipeJsonLd,
} from "./cocktailRecipes";
import { matchCocktails, parseCabinet } from "./liquorCabinet";
import { normalizeIngredient } from "@/config/cabinetIngredients";
import { GET } from "@/app/api/catalog/cocktails.json/route";
import { GET as recipeGET } from "@/app/api/catalog/cocktails/[slug]/route";

describe("recipe quantities and public data", () => {
  it("scales quantities and ranges without scaling free text", () => {
    expect(
      ingredientQuantity({ name: "Gin", amount: "1.5", unit: "oz" }, 2),
    ).toBe("3 oz");
    expect(
      ingredientQuantity({ name: "Mint", amount: "8-10", unit: "leaves" }, 2),
    ).toBe("16–20 leaves");
    expect(ingredientQuantity({ name: "Salt", amount: "to taste" }, 5)).toBe(
      "to taste",
    );
    expect(
      ingredientQuantity({ name: "Gin", amount: "2", unit: "oz" }, 1, "ml"),
    ).toBe("59.1 ml");
    expect(
      ingredientQuantity({ name: "Rum", amount: "750", unit: "ml" }, 1, "oz"),
    ).toBe("25.36 oz");
  });
  it("publishes matching visible recipe data without invented diet, time or ratings", async () => {
    const response = await GET();
    const body = await response.json();
    expect(body.count).toBe(cocktails.length);
    for (const c of cocktails) {
      const schema = recipeJsonLd(c);
      expect(schema.recipeInstructions.map((i) => i.text)).toEqual(
        c.instructions,
      );
      expect(schema.recipeIngredient).toHaveLength(c.ingredients.length);
      expect(schema).not.toHaveProperty("suitableForDiet");
      expect(schema).not.toHaveProperty("aggregateRating");
      expect(schema.recipeYield).toBe(isBatchRecipe(c) ? "1 batch" : "1 drink");
    }
    expect(
      cocktails
        .filter((c) => c.baseSpirit === "none")
        .every((c) => c.category === "mocktail"),
    ).toBe(true);
    const single = await recipeGET(new Request("https://sipwiki.app"), {
      params: Promise.resolve({ slug: "negroni" }),
    });
    expect((await single.json()).url).toBe(
      "https://sipwiki.app/cocktails/negroni",
    );
    expect(
      (
        await recipeGET(new Request("https://sipwiki.app"), {
          params: Promise.resolve({ slug: "not-a-recipe" }),
        })
      ).status,
    ).toBe(404);
  });
});
describe("bar-cart matching and storage validation", () => {
  it("matches aliases on both sides and ignores casing/accents", () => {
    const result = matchCocktails([
      "vodka",
      " GINGER BEER ",
      "fresh lime juice",
    ]);
    expect(result.canMake.some((m) => m.cocktail.slug === "moscow-mule")).toBe(
      true,
    );
  });
  it("does not confuse citrus, unknown ingredients or optional egg", () => {
    expect(normalizeIngredient("Lime Juice")).not.toBe(
      normalizeIngredient("Lemon Juice"),
    );
    expect(normalizeIngredient("Gin and unknown mixer")).toBeNull();
    const missingLime = matchCocktails(["Vodka", "Ginger Beer", "Lemon Juice"]);
    expect(
      missingLime.canMake.some((m) => m.cocktail.slug === "moscow-mule"),
    ).toBe(false);
    const sour = matchCocktails([
      "Amaretto",
      "Bourbon",
      "Lemon Juice",
      "Simple Syrup",
    ]);
    expect(sour.canMake.some((m) => m.cocktail.slug === "amaretto-sour")).toBe(
      true,
    );
    expect(matchCocktails([]).canMake).toHaveLength(0);
  });
  it("validates stored data before using it and preserves custom items", () => {
    expect(
      parseCabinet({ items: "Vodka", customItems: [], updatedAt: "bad" }),
    ).toBeNull();
    expect(
      parseCabinet({ items: [42], customItems: [], updatedAt: "2026-12-17" }),
    ).toBeNull();
    expect(
      parseCabinet({
        items: [" Vodka ", "Vodka"],
        customItems: ["Yuzu"],
        updatedAt: "2026-12-17",
      })?.items,
    ).toEqual(["Vodka"]);
  });
});
