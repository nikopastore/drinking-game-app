import { cocktails } from "@/config/cocktailData";
import { CocktailLibrary } from "@/components/cocktails/CocktailLibrary";
export default function CocktailsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Cocktail recipes",
            itemListElement: cocktails.map(({ slug }, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: "https://sipwiki.app/cocktails/" + slug,
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <CocktailLibrary
        cocktails={cocktails}
        title="Cocktail recipes"
        description="Find your next favorite drink."
        discovery
      />
    </>
  );
}
