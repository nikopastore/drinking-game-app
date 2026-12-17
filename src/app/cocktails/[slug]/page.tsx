import { notFound } from "next/navigation";
import { cocktails, getCocktailBySlug } from "@/config/cocktailData";
import { CocktailDetailClient } from "./CocktailDetailClient";
import { recipeJsonLd } from "@/lib/cocktailRecipes";
import type { Metadata } from "next";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return cocktails.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCocktailBySlug(slug);
  if (!c) return { title: "Recipe not found" };
  return {
    title: `${c.name} Recipe – Ingredients & Instructions`,
    description: c.description,
    alternates: {
      canonical: `/cocktails/${slug}`,
      types: { "application/json": `/api/catalog/cocktails/${slug}` },
    },
    openGraph: {
      title: `${c.name} Recipe`,
      description: c.description,
      url: `https://sipwiki.app/cocktails/${slug}`,
      type: "article",
      images: c.image ? [{ url: c.image, alt: c.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${c.name} Recipe`,
      description: c.description,
      images: c.image ? [c.image] : undefined,
    },
  };
}
export default async function CocktailPage({ params }: Props) {
  const { slug } = await params;
  const c = getCocktailBySlug(slug);
  if (!c) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(recipeJsonLd(c)).replace(/</g, "\\u003c"),
        }}
      />
      <CocktailDetailClient key={c.slug} cocktail={c} />
    </>
  );
}
