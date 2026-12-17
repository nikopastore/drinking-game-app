import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";
import Link from "next/link";
import type { Metadata } from "next";
import { tvGames } from "@/config/tvGameData";
export const metadata: Metadata = {
  title: "TV & Movie Drinking Games",
  description:
    "Browse complete drinking games for popular TV shows and movies, with drink rules, shot rules, and episode recommendations.",
  alternates: { canonical: "/tv-games" },
};

export default function TvGamesPage() {
  return (
    <GameShell>
      <p className={s.eyebrow}>Watch together</p>
      <h1 className={s.title}>TV drinking games</h1>
      <p className={s.intro}>
        Choose a show for episode picks and scenes to watch for.
      </p>
      <div className={s.section}>
        {tvGames.map((t) => (
          <Link key={t.slug} className={s.tool} href={"/tv-games/" + t.slug}>
            <strong>{t.name}</strong>
            <span>{t.drinkRules.length + t.shotRules.length} cues ↗</span>
          </Link>
        ))}
      </div>
    </GameShell>
  );
}
