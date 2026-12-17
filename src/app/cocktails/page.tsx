import { cocktails } from "@/config/cocktailData";
import { CocktailLibrary } from "@/components/cocktails/CocktailLibrary";
export default function CocktailsPage() {
  return (
    <CocktailLibrary
      cocktails={cocktails}
      title="Cocktail recipes"
      description="Find your next favorite drink."
      discovery
    />
  );
}
