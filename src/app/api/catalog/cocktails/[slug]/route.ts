import { cocktails, getCocktailBySlug } from "@/config/cocktailData";
import { catalogRecipe } from "@/lib/cocktailRecipes";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return cocktails.map((c) => ({ slug: c.slug }));
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const recipe = getCocktailBySlug(slug);
  return recipe
    ? Response.json(catalogRecipe(recipe), {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=3600",
          "X-Content-Type-Options": "nosniff",
        },
      })
    : Response.json({ error: "Recipe not found" }, { status: 404 });
}
