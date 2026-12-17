"use client";
import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";
import Link from "next/link";

import { useState } from "react";
import { games } from "@/config/gameData";
import { GameCard } from "@/components/GameCard";
import { WheelSpinner } from "@/components/WheelSpinner";
export default function Spin() {
  const [count, set] = useState(4),
    [gear, change] = useState(""),
    [level, rate] = useState(""),
    [drink, choose] = useState(""),
    [slug, pick] = useState("");
  const options = games.filter(
    (g) =>
      g.min_players <= count &&
      (!g.max_players || g.max_players >= count) &&
      (!gear || g.materials.some((m) => m.includes(gear))) &&
      (!level || g.drunkenness_level === Number(level)) &&
      (!drink || g.alcohol_type === "any" || g.alcohol_type === drink),
  );
  const winner = options.find((g) => g.slug === slug);
  return (
    <GameShell>
      <p className={s.eyebrow}>Random game picker</p>
      <h1 className={s.title}>Spin for a game</h1>
      <div className={s.filters} onChange={() => pick("")}>
        <label className={s.field}>
          Players
          <input
            type="number"
            min={1}
            value={count || ""}
            onChange={(e) => set(Number(e.target.value))}
            className={s.input}
          />
        </label>
        <label className={s.field}>
          Equipment
          <select
            className={s.input}
            value={gear}
            onChange={(e) => change(e.target.value)}
          >
            <option value="">Any</option>
            {["cards", "cups", "dice", "ping pong balls", "no prop"].map(
              (m) => (
                <option key={m}>{m}</option>
              ),
            )}
          </select>
        </label>
        <label className={s.field}>
          Sip factor
          <select
            className={s.input}
            value={level}
            onChange={(e) => rate(e.target.value)}
          >
            <option value="">Any</option>
            {[1, 2, 3, 4, 5].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className={s.field}>
          Drink
          <select
            className={s.input}
            value={drink}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Any</option>
            <option value="beer">Beer</option>
            <option value="liquor">Liquor</option>
          </select>
        </label>
      </div>
      <div className={s.hero}>
        <div>
          {options.length ? (
            <WheelSpinner
              key={[count, gear, level, drink].join("-")}
              games={options}
              onResult={(game) => pick(game.slug)}
            />
          ) : (
            <p>No matches. Try changing a filter.</p>
          )}
        </div>
        <div aria-live="polite">
          {winner ? (
            <>
              <GameCard game={winner} />
              <Link className={s.button} href={"/play/" + slug}>
                Play {winner.name}
              </Link>
            </>
          ) : (
            <h2 className={s.heading}>{options.length} games in the draw</h2>
          )}
        </div>
      </div>
    </GameShell>
  );
}
