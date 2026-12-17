import { cocktails } from "@/config/cocktailData";
import { CategoryPageClient } from "../(category)/CategoryPageClient";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Beer Cocktail Recipes",
  description:
    "Micheladas, Shandies and more beer cocktails with quantities and instructions.",
  alternates: { canonical: "/cocktails/beer" },
};
export default function BeerPage() {
  return (
    <CategoryPageClient
      cocktails={cocktails.filter((c) => c.category === "beer-cocktail")}
      title="Beer cocktails"
      description="Bright citrus, savory spice, and easy-going refreshers. Give your favorite beer a new direction."
    />
  );
}
