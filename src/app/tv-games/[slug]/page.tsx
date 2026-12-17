import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getTvGameBySlug, tvGames } from "@/config/tvGameData";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return tvGames.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = getTvGameBySlug(slug);

  if (!game) {
    return { title: "TV Game Not Found - SipWiki" };
  }

  const description = `Play the ${game.name} drinking game with ${game.drinkRules.length} drink rules, ${game.shotRules.length} bonus cues, and episode recommendations.`;

  return {
    title: game.title,
    description,
    alternates: { canonical: `/tv-games/${game.slug}` },
    openGraph: {
      title: game.title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: game.title,
      description,
    },
  };
}

export default async function Page({ params }: PageProps) {
  const t = getTvGameBySlug((await params).slug);
  if (!t) notFound();
  return (
    <GameShell>
      <Link href="/tv-games" className={s.textLink}>
        ← TV games
      </Link>
      <h1 className={s.title}>{t.name} drinking game</h1>
      <p className={s.intro}>
        Pick a few cues before the episode. Score a point each time you spot
        one, with two points for a bonus cue. Drinks are optional.
      </p>
      {[t.drinkRules, t.shotRules, t.episodeRecommendations].map((items, i) => (
        <section key={i} className={s.section}>
          <h2 className={s.heading}>
            {["Watch for", "Bonus cues", "Episodes to try"][i]}
          </h2>
          <ul>
            {items.map((item) => (
              <li className={s.tool} key={item}>
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </GameShell>
  );
}
