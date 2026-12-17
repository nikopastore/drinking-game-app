"use client";

import { useEffect, useState } from "react";
import { Game } from "@/types";

import { useAppStore } from "@/lib/store";
import { formatElapsedTime } from "@/lib/utils";

import Link from "next/link";
import { AIChatFAB } from "@/components/AIChatFAB";
import { trackEvent } from "@/lib/analytics";

interface LiveModeClientProps {
  game: Game;
}

export function LiveModeClient({ game }: LiveModeClientProps) {
  const { session, startSession, endSession } = useAppStore();
  const [elapsedTime, setElapsedTime] = useState("0s");
  const [ending, setEnding] = useState(false);

  // Start session on mount if not already active
  useEffect(() => {
    if (!ending && (!session || session.gameSlug !== game.slug)) {
      startSession(game.slug, game.name);
      trackEvent("play_started", game.slug);
    }
  }, [game.slug, game.name, session, startSession, ending]);

  // Update elapsed time every second
  useEffect(() => {
    if (!session) return;

    const interval = setInterval(() => {
      setElapsedTime(formatElapsedTime(session.startedAt));
    }, 1000);

    return () => clearInterval(interval);
  }, [session]);

  const handleEndGame = () => {
    setEnding(true);
    endSession();
  };

  return (
    <GameShell>
      <div className="max-w-3xl mx-auto pb-28">
        <div className="flex gap-4 items-center justify-between sticky top-0 py-4 bg-[#121614] z-20">
          <Link href={"/games/" + game.slug}>← Exit game</Link>
          <span role="timer">{elapsedTime}</span>
          <button className={s.secondary} onClick={handleEndGame}>
            End Game
          </button>
        </div>
        <h1 className={s.title}>{game.name}</h1>
        <p className={s.intro}>
          Play for points or use a drink of your choice. Anyone can pass.
        </p>
        <Rules text={game.rules_text} />
      </div>
      <AIChatFAB game={game} />
    </GameShell>
  );
}
import { Rules } from "@/components/games/Rules";
import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";
