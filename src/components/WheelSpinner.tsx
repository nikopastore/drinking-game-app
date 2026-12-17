"use client";
import { useEffect, useRef, useState } from "react";
import type { Game } from "@/types";
import s from "./cocktails/Cocktail.module.css";
export function WheelSpinner({
  games,
  onResult,
}: {
  games: Game[];
  onResult: (g: Game) => void;
}) {
  const [angle, set] = useState(0),
    [busy, spin] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const step = 360 / games.length;
  function draw() {
    const index = Math.floor(Math.random() * games.length);
    const instant = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    spin(true);
    set((a) => a - (a % 360) + 1440 - step * (index + 0.5));
    timer.current = setTimeout(
      () => {
        spin(false);
        onResult(games[index]);
      },
      instant ? 0 : 1500,
    );
  }
  return (
    <div className="relative mx-auto max-w-96 text-center">
      <div
        aria-hidden
        className="absolute z-10 left-1/2 -translate-x-1/2 border-x-[12px] border-x-transparent border-t-[24px] border-[#efba89]"
      />
      <div
        aria-hidden
        className="aspect-square rounded-full border-8 border-[#a87951] shadow-xl motion-safe:transition-transform duration-[1500ms] ease-out"
        style={{
          transform: "rotate(" + angle + "deg)",
          background:
            "conic-gradient(" +
            games
              .map(
                (_, i) =>
                  ["#915043", "#23483f", "#c59c70", "#513b49"][i % 4] +
                  " " +
                  i * step +
                  "deg " +
                  (i + 1) * step +
                  "deg",
              )
              .join(",") +
            ")",
        }}
      >
        {games.map((game, i) => (
          <div
            className="absolute inset-0 pt-4 text-xs text-white"
            style={{ transform: "rotate(" + step * (i + 0.5) + "deg)" }}
            key={game.slug}
          >
            {i + 1}
          </div>
        ))}
      </div>
      <button
        disabled={busy || !games.length}
        className={
          s.button +
          " absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        }
        onClick={draw}
      >
        {busy ? "Spinning…" : "Spin"}
      </button>
    </div>
  );
}
