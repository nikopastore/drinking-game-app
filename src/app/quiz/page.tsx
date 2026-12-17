import { Metadata } from "next";
import Link from "next/link";
import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";

export const metadata: Metadata = {
  alternates: { canonical: "/quiz" },
  title: "Drinking Quizzes - Fun Party Personality Tests",
  description:
    "Take our fun drinking quizzes to discover your party personality, find your perfect cocktail, and get matched with drinking games you'll love.",
  keywords: [
    "drinking quiz",
    "drinking game quiz",
    "party quiz",
    "alcohol quiz",
    "cocktail quiz",
    "what drink are you quiz",
    "drinking personality quiz",
    "party personality test",
  ],
  openGraph: {
    title: "Drinking Quizzes - Fun Party Personality Tests",
    description:
      "Take our fun drinking quizzes to discover your party personality and find games you'll love.",
    type: "website",
    url: "https://sipwiki.app/quiz",
  },
};

const quizzes = [
  {
    slug: "what-drinking-game-are-you",
    title: "What Drinking Game Are You?",
    description:
      "Answer 7 questions to discover which drinking game matches your personality perfectly.",

    duration: "2 min",
  },
  {
    slug: "what-cocktail-are-you",
    title: "Find your cocktail",
    description: "Choose a flavor, difficulty and zero-proof preference.",

    duration: "2 min",
  },
];

export default function Quiz() {
  return (
    <GameShell>
      <h1 className={s.title}>Party quizzes</h1>
      {quizzes.map((q) => (
        <Link key={q.slug} href={"/quiz/" + q.slug} className={s.tool}>
          <div>
            <h2 className={s.heading}>{q.title}</h2>
            <p className={s.intro}>{q.description}</p>
          </div>
          <span>Start ↗</span>
        </Link>
      ))}
    </GameShell>
  );
}
