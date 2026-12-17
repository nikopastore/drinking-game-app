import Image from "next/image";
import Link from "next/link";
import type { Game } from "@/types";
import { formatPlayerCount } from "@/lib/utils";
import g from "./games/Games.module.css";
interface GameCardProps {
  game: Game;
  size?: "small" | "medium" | "large";
  showSipFactor?: boolean;
  className?: string;
  priority?: boolean;
}

export function GameCard({
  game,
  className = "",
  priority,
  showSipFactor,
  size,
}: GameCardProps) {
  return (
    <Link
      className={g.entry + " " + className}
      data-size={size}
      href={"/games/" + game.slug}
      aria-label={"View " + game.name + " rules"}
    >
      {game.image && (
        <div className={g.cover}>
          <Image
            src={game.image}
            alt={game.name}
            width={960}
            height={720}
            sizes="(max-width:700px) 65vw, 25vw"
            loading={priority ? "eager" : "lazy"}
          />
        </div>
      )}
      <h3>{game.name}</h3>
      <small>
        {formatPlayerCount(game.min_players, game.max_players)} ·{" "}
        {game.materials[0] === "no prop" ? "No props" : game.materials[0]}
      </small>
      <p>{game.description}</p>
      {showSipFactor && (
        <small
          aria-label={"Sip factor " + game.drunkenness_level + " out of 5"}
        >
          Sip factor {game.drunkenness_level}/5
        </small>
      )}
    </Link>
  );
}
