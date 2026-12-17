import type { Cocktail } from "@/types";

export function spiritLabel(spirit: string) {
  return spirit === "none"
    ? "Zero proof"
    : spirit === "various"
      ? "Mixed bases"
      : spirit.charAt(0).toUpperCase() + spirit.slice(1);
}

export function isBatchRecipe(recipe: Cocktail) {
  return recipe.ingredients.some(
    (i) =>
      /gallon|handle|packet/.test(i.unit ?? "") ||
      (i.unit === "ml" && Number(i.amount) >= 750),
  );
}

/** Quantities scale the written recipe; batch recipes deliberately retain their base batch. */
export function ingredientQuantity(
  ingredient: Cocktail["ingredients"][number],
  multiplier = 1,
  units: "oz" | "ml" = "oz",
) {
  const scale = Math.min(
    12,
    Math.max(1, Number.isFinite(multiplier) ? multiplier : 1),
  );
  let unit = ingredient.unit ?? "";
  const factor =
    units === "ml" && unit === "oz"
      ? 29.5735
      : units === "oz" && unit === "ml"
        ? 1 / 29.5735
        : 1;
  if (factor !== 1) unit = units;
  const format = (n: number) =>
    new Intl.NumberFormat("en-US", {
      maximumFractionDigits: factor !== 1 && units === "ml" ? 1 : 2,
    }).format(n * scale * factor);
  const amount = ingredient.amount.trim();
  const range = amount.match(/^(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)$/);
  const numeric = /^\d+(?:\.\d+)?$/.test(amount);
  const quantity = range
    ? `${format(Number(range[1]))}–${format(Number(range[2]))}`
    : numeric
      ? format(Number(amount))
      : amount;
  return `${quantity}${unit ? ` ${unit}` : ""}`;
}

export function recipeJsonLd(
  cocktail: Cocktail,
  path = `/cocktails/${cocktail.slug}`,
  servingSize?: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    "@id": `https://sipwiki.app${path}#recipe`,
    name: cocktail.name,
    description: cocktail.description,
    url: `https://sipwiki.app${path}`,
    ...(cocktail.image
      ? { image: `https://sipwiki.app${cocktail.image}` }
      : {}),
    author: {
      "@type": "Organization",
      name: "SipWiki",
      url: "https://sipwiki.app",
    },
    recipeCategory: cocktail.category === "mocktail" ? "Mocktail" : "Cocktail",
    recipeYield:
      servingSize ?? (isBatchRecipe(cocktail) ? "1 batch" : "1 drink"),
    recipeIngredient: cocktail.ingredients.map(
      (i) => `${i.amount}${i.unit ? ` ${i.unit}` : ""} ${i.name}`,
    ),
    recipeInstructions: cocktail.instructions.map((text, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      text,
    })),
    keywords: cocktail.tags.join(", "),
  };
}

export function catalogRecipe(cocktail: Cocktail) {
  return {
    ...cocktail,
    url: `https://sipwiki.app/cocktails/${cocktail.slug}`,
    yield: isBatchRecipe(cocktail) ? "1 batch" : "1 drink",
    schema: recipeJsonLd(cocktail),
  };
}
