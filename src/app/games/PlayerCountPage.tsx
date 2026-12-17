import { GamesIndexClient } from "./GamesIndexClient";
import { games } from "@/config/gameData";
interface PlayerCountPageProps {
  title: string;
  description: string;
  minPlayers: number;
  maxPlayers?: number | null;
  slug: string;
}

export function PlayerCountPage({
  title,
  description,
  minPlayers,
  maxPlayers,
}: PlayerCountPageProps) {
  return (
    <GamesIndexClient
      title={title}
      description={description}
      collection={games.filter(
        (g) =>
          (!maxPlayers || g.min_players <= maxPlayers) &&
          (!g.max_players || g.max_players >= minPlayers),
      )}
    />
  );
}
