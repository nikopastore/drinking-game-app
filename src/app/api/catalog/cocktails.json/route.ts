import { cocktails } from "@/config/cocktailData";
import { catalogRecipe } from "@/lib/cocktailRecipes";
export const dynamic = "force-static";
export function GET() {
  return Response.json(
    {
      version: 1,
      name: "SipWiki cocktail catalogue",
      url: "https://sipwiki.app/cocktails",
      count: cocktails.length,
      additionalCatalog: "https://sipwiki.app/api/catalog/drinks.json",
      recipes: cocktails.map(catalogRecipe),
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
