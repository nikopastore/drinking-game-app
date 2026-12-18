import { Metadata } from "next";
import { GamesIndexClient } from "./GamesIndexClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "/games",
    types: { "application/json": "/api/catalog/games.json" },
  },
  title: "All Drinking Games - Complete Rules & How to Play",
  description:
    "Filter 58 drinking games by players and supplies. Read setup, turn order and scoring for Beer Pong, King’s Cup, dice games and no-prop games.",
  openGraph: {
    type: "website",
    url: "https://sipwiki.app/games",
    title: "Drinking game rules by group size and supplies",
    images: ["/tabletop/feature.webp"],
  },
  keywords: [
    "drinking games",
    "drinking game rules",
    "party games",
    "beer pong rules",
    "kings cup rules",
    "flip cup rules",
    "card drinking games",
  ],
};

export default function GamesIndexPage() {
  return <GamesIndexClient />;
}
