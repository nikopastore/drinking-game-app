"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAgeGate } from "./AgeGate";
import s from "./cocktails/Cocktail.module.css";
import { games } from "@/config/gameData";
import { findCatalogMatches, GameFinderResult } from "@/lib/gameFinder";
import { GameCard } from "@/components/GameCard";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";

const quickPrompts = [
  "6 people / no props / quick",
  "2 players / chill / cards",
  "big group / high energy",
  "beer game / 20 minutes",
];

export function GameFinder() {
  const { isVerified, requestVerification } = useAgeGate();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<GameFinderResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const matchedGames = useMemo(
    () =>
      result?.recommendations.flatMap((recommendation) => {
        const game = games.find(
          (candidate) => candidate.slug === recommendation.slug,
        );
        return game ? [{ game, recommendation }] : [];
      }) ?? [],
    [result],
  );

  async function search(searchQuery: string) {
    const cleaned = searchQuery.trim();
    if (cleaned.length < 3) {
      setError("Tell us a little more - group size, supplies, mood, or time.");
      return;
    }

    if (!isVerified) {
      requestVerification();
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/game-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: cleaned }),
      });
      if (response.status === 428) {
        window.dispatchEvent(new Event("sipwiki-age-consent-expired"));
        setResult(null);
        return;
      }
      if (!response.ok) throw new Error("Search request failed");
      const data = (await response.json()) as GameFinderResult;
      setResult(data);
      trackEvent("game_finder_search", data.source);
      if (data.source !== "gemini")
        trackEvent("game_finder_fallback", data.source);
    } catch {
      const catalogResult = findCatalogMatches(cleaned, games);
      setResult(catalogResult);
      trackEvent("game_finder_fallback", "catalog");
      setError(
        "The AI is taking a breather, so we matched these directly from the SipWiki catalog.",
      );
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void search(query);
  }

  return (
    <section aria-labelledby="game-finder-title">
      <h2 id="game-finder-title" className={s.heading}>
        What’s on the table?
      </h2>
      <p className={s.intro}>
        Tell the AI finder your group size, supplies and time. Age confirmation
        required.
      </p>
      <form onSubmit={submit} className={s.filters}>
        <div className="flex flex-wrap gap-3 w-full">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. 6 people, no cards, something funny under 20 minutes"
            maxLength={300}
            className={s.input + " !w-auto min-w-0 flex-1"}
            aria-label="Describe the game you want"
          />
          <button type="submit" disabled={loading} className={s.button}>
            {loading ? "Finding…" : "Find games"}
          </button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Quick searches">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => {
              setQuery(prompt);
              void search(prompt);
            }}
            disabled={loading}
            className={s.chip}
          >
            {prompt}
          </button>
        ))}
      </div>

      {(error || result?.notice) && (
        <p
          className={cn(
            "mt-4 rounded-xl border px-4 py-3 text-sm",
            error
              ? "border-neon-yellow/25 bg-neon-yellow/8 text-neon-yellow"
              : "border-white/8 bg-white/[.025] text-muted",
          )}
        >
          {error || result?.notice}
        </p>
      )}

      {result && (
        <div className="mt-8" aria-live="polite">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mt-1 text-sm text-gray-300">{result.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="text-xs font-bold text-muted hover:text-white"
            >
              Clear results
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {matchedGames.map(({ game, recommendation }, index) => (
              <div
                key={game.slug}
                className={cn(index === 0 && "sm:-translate-y-2")}
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-xs font-bold uppercase tracking-[.13em] text-[#e9b48a]">
                    {index === 0 ? "Best match" : "Also great"}
                  </span>
                </div>
                <GameCard game={game} priority={index === 0} />
                <p className="mt-3 px-1 text-sm leading-5 text-muted">
                  {recommendation.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
