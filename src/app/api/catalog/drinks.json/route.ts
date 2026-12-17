import { drinks } from "@/config/drinkData";
import { getCocktailBySlug } from "@/config/cocktailData";
import { recipeJsonLd } from "@/lib/cocktailRecipes";
export const dynamic = "force-static";
export function GET() {
  return Response.json(
    {
      version: 1,
      name: "SipWiki additional recipes and variations",
      count: drinks.length,
      recipes: drinks.map((c) => ({
        ...c,
        url: `https://sipwiki.app/drinks/${c.slug}`,
        canonicalUrl: `https://sipwiki.app/${getCocktailBySlug(c.slug) ? "cocktails" : "drinks"}/${c.slug}`,
        schema: recipeJsonLd(c, `/drinks/${c.slug}`, c.servingSize),
      })),
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
