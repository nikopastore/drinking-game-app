import { games } from "@/config/gameData";
export const dynamic = "force-static";
export function GET() {
  return Response.json(
    {
      count: games.length,
      games: games.map(
        ({
          name,
          slug,
          description,
          materials,
          min_players,
          max_players,
          rules_text,
          image,
        }) => ({
          name,
          slug,
          description,
          materials,
          min_players,
          max_players,
          rules_text,
          url: "https://sipwiki.app/games/" + slug,
          image: "https://sipwiki.app" + image,
        }),
      ),
    },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
