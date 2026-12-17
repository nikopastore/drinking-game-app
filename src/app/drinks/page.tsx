import type { Metadata } from "next";
import { drinks } from "@/config/drinkData";
import { CocktailLibrary } from "@/components/cocktails/CocktailLibrary";
export const metadata: Metadata = {
  title: "More Drink Recipes & Variations",
  description:
    "Explore cocktail variations, punches, shots and mocktails with full recipes.",
  alternates: { canonical: "/drinks" },
};
export default function DrinksPage() {
  return (
    <CocktailLibrary
      cocktails={drinks}
      title="More to mix."
      description="Explore recipe variations, party punches, shots, and zero-proof drinks from the wider SipWiki collection."
      pathPrefix="/drinks"
    />
  );
}
