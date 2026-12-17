import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Find Your Cocktail – Flavor & Ingredient Suggestions",
  description:
    "Find cocktail recipes by flavor, difficulty and zero-proof preference. Explore real recipes from SipWiki's collection.",
  alternates: { canonical: "/quiz/what-cocktail-are-you" },
};

export default function CocktailQuizLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
