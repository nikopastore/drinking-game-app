import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { drinks, getDrinkBySlug } from "@/config/drinkData";
import { getCocktailBySlug } from "@/config/cocktailData";
import { CocktailDetailClient } from "@/app/cocktails/[slug]/CocktailDetailClient";
import { recipeJsonLd } from "@/lib/cocktailRecipes";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return drinks.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getDrinkBySlug(slug);
  if (!d) return { title: "Recipe not found" };
  return {
    title: `${d.name} Recipe & Instructions`,
    description: d.description,
    alternates: {
      types: { "application/json": "/api/catalog/drinks.json" },
      canonical: getCocktailBySlug(slug)
        ? `/cocktails/${slug}`
        : `/drinks/${slug}`,
    },
    openGraph: { title: `${d.name} Recipe`, description: d.description },
  };
}
export default async function DrinkPage({ params }: Props) {
  const { slug } = await params;
  const d = getDrinkBySlug(slug);
  if (!d) notFound();
  const path = `/drinks/${slug}`;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(recipeJsonLd(d, path, d.servingSize)).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />
      <CocktailDetailClient
        key={d.slug}
        cocktail={d}
        canonicalPath={path}
        servingSize={d.servingSize}
        proTips={d.proTips}
      />
    </>
  );
}
