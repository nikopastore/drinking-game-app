import { GamesIndexClient } from "../games/GamesIndexClient";
export default function Search() {
  return (
    <GamesIndexClient
      title="Search drinking games"
      description="Filter by group size, supplies or name."
    />
  );
}
