import type { Cocktail } from "@/types";
import type { ReactNode } from "react";
import { CocktailLibrary } from "@/components/cocktails/CocktailLibrary";
export function CategoryPageClient({
  cocktails,
  title,
  description,
}: {
  cocktails: Cocktail[];
  title: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <CocktailLibrary
      cocktails={cocktails}
      title={title}
      description={description}
    />
  );
}
