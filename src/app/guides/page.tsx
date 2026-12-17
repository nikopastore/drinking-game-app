import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";
import sitemap from "../sitemap";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Drinking Game Guides & Rules",
  description:
    "Complete guides and house rules for all popular drinking games. Learn how to play Kings Cup, Beer Pong, and more with step-by-step instructions.",
  keywords: [
    "drinking game rules",
    "how to play drinking games",
    "drinking game guides",
    "party game rules",
    "kings cup rules",
    "beer pong rules",
  ],
  openGraph: {
    title: "Drinking Game Guides & Rules",
    description:
      "Complete guides and house rules for all popular drinking games.",
    type: "website",
    url: "https://sipwiki.app/guides",
  },
  alternates: {
    canonical: "https://sipwiki.app/guides",
  },
};

const guides = [
  {
    slug: "kings-cup-rules",
    title: "Kings Cup Rules",
    description:
      "Complete guide to Kings Cup card meanings, rules, and variations. Learn what each card means and how to play.",

    category: "Game Rules",
  },
  {
    slug: "beer-pong-rules",
    title: "Beer Pong Rules",
    description:
      "Official beer pong rules including re-racks, bouncing, and house rules. Everything you need to dominate the table.",

    category: "Game Rules",
  },
  {
    slug: "drinking-games-for-2",
    title: "Best Drinking Games for 2 People",
    description:
      "The ultimate list of fun drinking games perfect for couples or two friends. No large group needed!",

    category: "Game Lists",
  },
  {
    slug: "drinking-games-without-cards",
    title: "Drinking Games Without Cards",
    description:
      "No deck? No problem! These drinking games require no cards, no props - just drinks and friends.",

    category: "Game Lists",
  },
  {
    slug: "drinking-games-for-large-groups",
    title: "Drinking Games for Large Groups",
    description:
      "The best drinking games for big parties of 10+ people. Keep everyone entertained and involved.",

    category: "Game Lists",
  },
  {
    slug: "never-have-i-ever-questions",
    title: "Never Have I Ever Questions",
    description:
      "Clean, funny, and spicy questions with rules and hosting tips.",

    category: "Question Lists",
  },
  {
    slug: "guys-night-drinking-games",
    title: "Guys Night Drinking Games",
    description:
      "Competitive and social games for poker nights and sports watch parties.",

    category: "Party Themes",
  },
];

export default function GuidesPage() {
  const paths = Array.from(
    new Set(
      sitemap()
        .map((p) => new URL(p.url).pathname)
        .filter((p) => p.startsWith("/guides/")),
    ),
  ).sort();
  return (
    <GameShell>
      <h1 className={s.title}>Drinking game guides</h1>
      {guides.map((g) => (
        <Link key={g.slug} href={"/guides/" + g.slug} className={s.tool}>
          <div>
            <h2 className={s.heading}>{g.title}</h2>
            <p className={s.intro}>{g.description}</p>
          </div>
          <span>Read ↗</span>
        </Link>
      ))}
      <section className={s.section}>
        <h2 className={s.heading}>Guide directory</h2>
        <div className="grid md:grid-cols-3 gap-3 mt-6">
          {paths.map((path) => (
            <Link
              className="capitalize py-2 hover:underline"
              key={path}
              href={path}
            >
              {path.slice(8).replaceAll("-", " ")}
            </Link>
          ))}
        </div>
      </section>
    </GameShell>
  );
}
