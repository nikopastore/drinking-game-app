import { cocktails } from "@/config/cocktailData";
import { CategoryPageClient } from "../(category)/CategoryPageClient";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Brandy & Pisco Cocktail Recipes",
  description:
    "Explore brandy, cognac and pisco cocktails with ingredients and step-by-step methods.",
  alternates: { canonical: "/cocktails/brandy" },
};
export default function BrandyPage() {
  return (
    <CategoryPageClient
      cocktails={cocktails.filter((c) => c.baseSpirit === "brandy")}
      title="Brandy & pisco"
      description="From a citrusy Sidecar to a creamy Alexander. Explore brandy, cognac, and pisco recipes."
    />
  );
}
