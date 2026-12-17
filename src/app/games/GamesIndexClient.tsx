"use client";
import { useState, useEffect } from "react";
import { games } from "@/config/gameData";
import { gameCategories, getGamesForCategory } from "@/config/categoryData";
import { GameShell } from "@/components/games/GameShell";
import { GameCard } from "@/components/GameCard";
import { GameFinder } from "@/components/GameFinder";
import { CocktailRail as Rail } from "@/components/cocktails/CocktailRail";
import s from "@/components/cocktails/Cocktail.module.css";
import Link from "next/link";
import Image from "next/image";
import type { Game } from "@/types";
import { getClassicGames } from "@/lib/classicGames";
const rows = [
  {
    title: "Table classics",
    description: "A deck, a few cups or a pair of dice.",
    items: [
      ...getClassicGames(),
      ...games.filter((g) =>
        ["three-man", "ride-the-bus", "quarters"].includes(g.slug),
      ),
    ],
  },
  {
    title: "No props needed",
    description: "Start with a question or a word.",
    items: games.filter((g) => g.materials.includes("no prop")),
  },
];
export function GamesIndexClient({
  collection = games,
  title,
  description,
}: {
  collection?: Game[];
  title?: string;
  description?: string;
}) {
  const [query, setQuery] = useState(""),
    [count, setCount] = useState(""),
    [category, setCategory] = useState("");
  useEffect(() => {
    const term = new URLSearchParams(window.location.search).get("search");
    if (term) {
      setQuery(term);
      document.getElementById("library")?.scrollIntoView();
    }
  }, []);
  const allowed = new Set(
    category ? getGamesForCategory(category).map((g) => g.slug) : [],
  );
  const filtered = collection.filter(
    (g) =>
      (!count ||
        (g.min_players <= Number(count) &&
          (!g.max_players || g.max_players >= Number(count)))) &&
      (!category || allowed.has(g.slug)) &&
      query
        .toLowerCase()
        .replaceAll("'", "")
        .trim()
        .split(/\s+/)
        .every((word) =>
          [g.name, g.description, ...g.materials]
            .join(" ")
            .toLowerCase()
            .replaceAll("'", "")
            .includes(word),
        ),
  );
  return (
    <GameShell>
      {title ? (
        <>
          <Link className={s.textLink} href="/games">
            ← All games
          </Link>
          <h1 className={s.title}>{title}</h1>
          <p className={s.intro}>{description}</p>
        </>
      ) : (
        <>
          <section className={s.hero}>
            <div>
              <p className={s.eyebrow}>SipWiki · Drinking games</p>
              <h1 className={s.title}>
                Your table.
                <br />
                Your rules.
              </h1>
              <p className={s.intro}>
                Find a game for the people here and the gear you have. Read the
                rules, pick a host and play for points or sips.
              </p>
              <div className={s.actions}>
                <a className={s.button} href="#library">
                  Browse {games.length} games ↓
                </a>
                <a href="#find-a-game" className={s.secondary}>
                  Find my game
                </a>
              </div>
            </div>
            <Link href="/games/beer-pong" className={s.heroPhoto}>
              <Image
                src="/tabletop/feature.webp"
                width={1536}
                height={1024}
                sizes="(max-width:700px) 90vw, 48vw"
                preload
                alt="Ping pong ball above a triangle of cups"
              />
              <span className={s.caption}>Beer Pong · Read rules ↗</span>
            </Link>
          </section>
          {rows.map((r) => (
            <Rail key={r.title} title={r.title} description={r.description}>
              {r.items.map((game) => (
                <GameCard game={game} key={game.slug} />
              ))}
            </Rail>
          ))}
          <section className={s.section} id="find-a-game">
            <GameFinder />
          </section>
        </>
      )}
      <section id="library" className={s.section}>
        <h2 className={s.heading}>
          {title ? "Choose a game" : "Drinking game rules"}
        </h2>
        <div className={s.filters}>
          <label className={s.field}>
            Search games or supplies
            <input
              type="search"
              className={s.input}
              placeholder="King’s Cup, dice, cards…"
              value={query}
              onChange={(e) => setQuery(e.target.value.replaceAll("’", "'"))}
            />
          </label>
          <label className={s.field}>
            Players
            <input
              className={s.input}
              type="number"
              min="1"
              placeholder="Any"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
          </label>
          <label className={s.field}>
            Collection
            <select
              className={s.input}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All types</option>
              {gameCategories.map((c) => (
                <option value={c.slug} key={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <button
            className={s.secondary}
            onClick={() => {
              setQuery("");
              setCategory("");
              setCount("");
            }}
          >
            Reset
          </button>
        </div>
        <p role="status" className={s.count}>
          {filtered.length
            ? filtered.length + (filtered.length === 1 ? " game" : " games")
            : "No matches. Try fewer filters."}
        </p>
        <div className={s.grid}>
          {filtered.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>More ways to play</h2>
        <div className={s.chips}>
          {gameCategories.map((c) => (
            <Link className={s.chip} key={c.slug} href={"/games/" + c.slug}>
              {c.name}
            </Link>
          ))}
          {["2-people", "3-people", "4-people", "5-plus", "large-groups"].map(
            (p) => (
              <Link className={s.chip} key={p} href={"/games/for-" + p}>
                For {p.replace("-", " ")}
              </Link>
            ),
          )}
        </div>
        <div className={s.actions}>
          <Link href="/tv-games">TV games ↗</Link>
          <Link href="/quiz/what-drinking-game-are-you">Game quiz ↗</Link>
          <Link href="/guides">Guides ↗</Link>
          <Link href="/party-planner">Party planner ↗</Link>
        </div>
      </section>
    </GameShell>
  );
}
