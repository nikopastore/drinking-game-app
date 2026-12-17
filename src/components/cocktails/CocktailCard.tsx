import Link from "next/link";
import Image from "next/image";
import type { Cocktail } from "@/types";
import { spiritLabel, isBatchRecipe } from "@/lib/cocktailRecipes";
import s from "./Cocktail.module.css";

export function CocktailCard({
  cocktail,
  match,
  missing,
  pathPrefix = "/cocktails",
}: {
  cocktail: Cocktail;
  match?: string;
  missing?: string[];
  pathPrefix?: string;
}) {
  return (
    <Link href={`${pathPrefix}/${cocktail.slug}`} className={s.card}>
      <div className={s.cardPhoto}>
        {cocktail.image ? (
          <Image
            src={cocktail.image}
            alt=""
            width={600}
            height={450}
            sizes="(max-width: 700px) 65vw, (max-width: 1000px) 30vw, 23vw"
            loading="lazy"
          />
        ) : (
          <div className={s.recipeCover} aria-hidden="true">
            <small>THE SIPWIKI RECIPE COLLECTION</small>
            <span>{cocktail.name}</span>
            <small>{spiritLabel(cocktail.baseSpirit)}</small>
          </div>
        )}
      </div>
      <h3>{cocktail.name}</h3>
      <div className={s.cardMeta}>
        {spiritLabel(cocktail.baseSpirit)} · {cocktail.ingredients.length}{" "}
        ingredients ·{" "}
        {isBatchRecipe(cocktail)
          ? "Batch recipe"
          : ["Easy", "Intermediate", "Advanced"][cocktail.difficulty - 1]}
      </div>
      {match && <span className={s.match}>{match}</span>}
      {missing?.length ? <p>Missing: {missing.join(", ")}</p> : null}
    </Link>
  );
}
