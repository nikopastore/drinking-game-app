"use client";
import type { Game } from "@/types";
import Link from "next/link";
import Image from "next/image";
import { GameShell } from "@/components/games/GameShell";
import { Rules } from "@/components/games/Rules";
import { GameCard } from "@/components/GameCard";
import { WhatYouNeed } from "@/components/WhatYouNeed";
import { CommentSection } from "@/components/CommentSection";
import { FavoriteButton } from "@/components/favorites";
import { ShareButton } from "@/components/ShareButton";
import { useAgeGate } from "@/components/AgeGate";
import { useAuthContext } from "@/components/auth";
import {
  getCategoriesForGame,
  getGamesForCategory,
} from "@/config/categoryData";
import { formatPlayerCount } from "@/lib/utils";
import s from "@/components/cocktails/Cocktail.module.css";
import g from "@/components/games/Games.module.css";
const furtherReading: Record<string, [string, string]> = {
  "beer-pong": ["beer-pong-rules", "Re-rack diagrams and redemption rules"],
  "kings-cup": ["kings-cup-rules", "Card meanings and house rules"],
  "ride-the-bus": ["ride-the-bus-rules", "Round-by-round examples"],
  "flip-cup": ["flip-cup-rules", "Relay setup and variations"],
  "rage-cage": ["rage-cage-vs-slap-cup", "Rage Cage or Slap Cup?"],
  "never-have-i-ever": [
    "never-have-i-ever-questions",
    "Questions for the first round",
  ],
  "most-likely-to": ["most-likely-to-questions", "Prompts to read aloud"],
  "three-man": ["three-man-vs-7-11-doubles", "Compare two dice games"],
  "7-11-doubles": ["7-11-doubles-rules", "Dice combinations and turns"],
  quarters: ["quarters-rules", "Bouncing rules and variations"],
  thunderstruck: ["thunderstruck-rules", "Music cues and timing"],
  roxanne: ["roxanne-drinking-game-rules", "Split the room into teams"],
};
export function GameDetailClient({ game }: { game: Game }) {
  const guide = furtherReading[game.slug];
  const categories = getCategoriesForGame(game),
    related = getGamesForCategory(categories[0]?.slug ?? "quick-easy")
      .filter((c) => c.slug !== game.slug)
      .slice(0, 4);
  const { isVerified } = useAgeGate(),
    { isAuthenticated } = useAuthContext();
  return (
    <GameShell>
      <nav className={s.breadcrumbs}>
        <Link href="/games">All games</Link>
        {categories.slice(0, 2).map((c) => (
          <Link key={c.slug} href={"/games/" + c.slug}>
            / {c.name}
          </Link>
        ))}
      </nav>
      <article>
        <div className={s.hero}>
          <div>
            <p className={s.eyebrow}>
              {formatPlayerCount(game.min_players, game.max_players)} · Sip
              factor {game.drunkenness_level}/5
            </p>
            <h1 className={s.title}>{game.name} rules</h1>
            <p className={s.intro}>{game.description}</p>
            <div className={s.actions}>
              <a className={s.button} href="#rules">
                How to play ↓
              </a>
              <Link className={s.secondary} href={"/play/" + game.slug}>
                Start live game
              </Link>
              <FavoriteButton
                type="game"
                slug={game.slug}
                name={game.name}
                variant="button"
              />
              <ShareButton
                title={game.name + " rules"}
                text={game.description}
                url={"https://sipwiki.app/games/" + game.slug}
                gameName={game.name}
              />
            </div>
          </div>
          {game.image && (
            <div className={s.heroPhoto}>
              <Image
                src={
                  game.slug === "beer-pong"
                    ? "/tabletop/feature.webp"
                    : game.image
                }
                alt=""
                width={960}
                height={720}
                sizes="(max-width:700px) 90vw,45vw"
                preload
              />
            </div>
          )}
        </div>
        <div className={g.cols} id="rules">
          <div>
            <h2 className={s.heading}>How to play {game.name}</h2>
            <p className={s.intro}>
              Agree on house rules first. Swap drinking penalties for points and
              let everyone skip a turn.
            </p>
            <Rules text={game.rules_text} />
            {guide && (
              <Link href={"/guides/" + guide[0]} className={s.tool}>
                {guide[1]} ↗
              </Link>
            )}
          </div>
          <aside>
            <WhatYouNeed game={game} />
            <div className={s.actions}>
              {game.video_url && (
                <a
                  href={game.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Watch on YouTube ↗
                </a>
              )}
              <Link href="/party-planner">Plan supplies ↗</Link>
              <Link href="/cocktails/mocktails">Zero-proof recipes ↗</Link>
              <button onClick={() => window.print()}>Print rules</button>
            </div>
          </aside>
        </div>
      </article>
      {related.length > 0 && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <h2>Next round</h2>
            <Link href="/spin">Spin for a game ↗</Link>
          </div>
          <div className={s.grid}>
            {related.map((c) => (
              <GameCard key={c.slug} game={c} />
            ))}
          </div>
        </section>
      )}
      {isVerified && isAuthenticated && <CommentSection gameSlug={game.slug} />}
    </GameShell>
  );
}
