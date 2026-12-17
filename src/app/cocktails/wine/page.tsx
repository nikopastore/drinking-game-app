import { cocktails } from "@/config/cocktailData";
import { CategoryPageClient } from "../(category)/CategoryPageClient";
import { Grape } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/cocktails/wine" },
  title: "Wine Cocktails - SipWiki",
  description:
    "Wine and sparkling-wine cocktail recipes, including the Aperol Spritz, French 75 and Black Velvet.",
};

export default function WineCocktailsPage() {
  const wineCocktails = cocktails.filter((c) =>
    c.ingredients.some((i) =>
      /champagne|prosecco|red wine|white wine|sparkling wine/i.test(i.name),
    ),
  );

  return (
    <CategoryPageClient
      cocktails={wineCocktails}
      title="Wine Cocktails"
      description="Elegant, fruity, and refreshing. Discover wine-based cocktails and spritzers."
      icon={<Grape className="h-10 w-10 text-purple-400" />}
    />
  );
}
