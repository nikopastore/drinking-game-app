import type { MetadataRoute } from "next";
import { guideSlugs } from "@/lib/guideDirectory";
import { games } from "@/config/gameData";
import { getAllCategorySlugs } from "@/config/categoryData";
import { cocktails } from "@/config/cocktailData";
import { drinks, drinkCategories } from "@/config/drinkData";
import { tvGames } from "@/config/tvGameData";
export const dynamic = "force-static";
const origin = "https://sipwiki.app";
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, image?: string) => ({
    url: origin + path,
    ...(image ? { images: [origin + image] } : {}),
  });
  const primary = new Set(cocktails.map((c) => c.slug));
  return [
    page("/games", "/tabletop/feature.webp"),
    page("/cocktails", "/cocktails/negroni.jpg"),
    page("/drinks"),
    page("/tv-games"),
    page("/guides"),
    page("/shop"),
    ...[
      ...getAllCategorySlugs(),
      "for-2-people",
      "for-3-people",
      "for-4-people",
      "for-5-plus",
      "for-large-groups",
    ].map((k) => page("/games/" + k)),
    ...games.map((g) => page("/games/" + g.slug, g.image)),
    ...tvGames.map((g) => page("/tv-games/" + g.slug)),
    ...[
      "vodka",
      "gin",
      "rum",
      "tequila",
      "whiskey",
      "brandy",
      "wine",
      "beer",
      "shooters",
      "party",
      "mocktails",
    ].map((k) => page("/cocktails/" + k)),
    ...cocktails.map((c) => page("/cocktails/" + c.slug, c.image)),
    ...drinkCategories.map((c) => page("/drinks/" + c.slug)),
    ...drinks
      .filter((d) => !primary.has(d.slug))
      .map((d) => page("/drinks/" + d.slug, d.image)),
    ...guideSlugs().map((k) => page("/guides/" + k)),
  ];
}
