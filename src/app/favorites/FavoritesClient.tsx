"use client";
import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";
import Link from "next/link";

import { useFavoritesContext } from "@/components/favorites";
import { useAuthContext } from "@/components/auth";
import { GameCard } from "@/components/GameCard";
import { CocktailCard } from "@/components/cocktails/CocktailCard";
import { getGameBySlug } from "@/config/gameData";
import { getCocktailBySlug } from "@/config/cocktailData";
import { getDrinkBySlug } from "@/config/drinkData";
export function FavoritesClient() {
  const { gameFavorites, cocktailFavorites, loading } = useFavoritesContext();
  const auth = useAuthContext();
  return (
    <GameShell>
      <h1 className={s.title}>Favorites</h1>
      {auth.loading || loading ? (
        <p role="status">Loading favorites…</p>
      ) : !auth.isAuthenticated ? (
        <button className={s.button} onClick={() => auth.requireAuth()}>
          Sign in to see favorites
        </button>
      ) : (
        <>
          <h2 className={s.heading}>Games</h2>
          <div className={s.grid}>
            {gameFavorites.map((f) => {
              const game = getGameBySlug(f.item_slug);
              return game && <GameCard key={game.slug} game={game} />;
            })}
          </div>
          <Link href="/games" className={s.textLink}>
            Browse games ↗
          </Link>
          <h2 className={s.heading}>Drinks</h2>
          <div className={s.grid}>
            {cocktailFavorites.map((f) => {
              const main = getCocktailBySlug(f.item_slug),
                c = main ?? getDrinkBySlug(f.item_slug);
              return (
                c && (
                  <CocktailCard
                    key={c.slug}
                    cocktail={c}
                    pathPrefix={main ? "/cocktails" : "/drinks"}
                  />
                )
              );
            })}
          </div>
          <Link href="/cocktails" className={s.textLink}>
            Browse drinks ↗
          </Link>
        </>
      )}
    </GameShell>
  );
}
