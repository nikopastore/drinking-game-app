import {
  getDrinksByCategory,
  drinkCategories,
  type DrinkCategorySlug,
} from "@/config/drinkData";
import { CocktailLibrary } from "@/components/cocktails/CocktailLibrary";
export function DrinksCategoryPage({
  category,
}: {
  category: DrinkCategorySlug;
}) {
  const info = drinkCategories.find((c) => c.slug === category)!;
  return (
    <CocktailLibrary
      cocktails={getDrinksByCategory(category)}
      title={info.name}
      description={info.description}
      pathPrefix="/drinks"
    />
  );
}
