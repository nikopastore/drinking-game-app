"use client";
import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";

import { useState } from "react";
import { games } from "@/config/gameData";
import { GameCard } from "@/components/GameCard";
interface Question {
  id: number;
  question: string;
  answers: {
    text: string;
    traits: string[];
  }[];
}

interface GamePersonality {
  id: string;
  name: string;
  emoji: string;
  description: string;
  traits: string[];
  games: string[]; // game slugs
  color: string;
}

const questions: Question[] = [
  {
    id: 1,
    question: "It's Friday night. What's your ideal vibe?",
    answers: [
      { text: "Chill hangout with close friends", traits: ["chill", "social"] },
      {
        text: "Wild party with tons of people",
        traits: ["wild", "competitive"],
      },
      { text: "Game night with snacks", traits: ["strategic", "social"] },
      { text: "Pre-gaming before going out", traits: ["fast", "wild"] },
    ],
  },
  {
    id: 2,
    question: "How competitive are you?",
    answers: [
      { text: "I play to win, always", traits: ["competitive", "strategic"] },
      {
        text: "I like winning but it's about the fun",
        traits: ["social", "competitive"],
      },
      { text: "Competition stresses me out", traits: ["chill", "social"] },
      { text: "I'll sabotage myself for laughs", traits: ["wild", "chaos"] },
    ],
  },
  {
    id: 3,
    question: "Pick your drink of choice:",
    answers: [
      { text: "Beer - classic and reliable", traits: ["chill", "social"] },
      {
        text: "Shots - let's get this party started",
        traits: ["wild", "fast"],
      },
      {
        text: "Mixed drinks - I like variety",
        traits: ["strategic", "social"],
      },
      { text: "Whatever's strongest", traits: ["wild", "chaos"] },
    ],
  },
  {
    id: 4,
    question: "How do you feel about rules?",
    answers: [
      {
        text: "Rules are rules, follow them",
        traits: ["strategic", "competitive"],
      },
      { text: "Guidelines, really", traits: ["chill", "social"] },
      { text: "I make up rules as I go", traits: ["chaos", "wild"] },
      {
        text: "The more complicated the better",
        traits: ["strategic", "competitive"],
      },
    ],
  },
  {
    id: 5,
    question: "Your friend spills their drink. Your reaction?",
    answers: [
      { text: "Help clean it up immediately", traits: ["social", "chill"] },
      { text: "CHUG CHUG CHUG!", traits: ["wild", "chaos"] },
      { text: "Take a picture for the group chat", traits: ["social", "wild"] },
      {
        text: "That's a penalty drink for them",
        traits: ["competitive", "strategic"],
      },
    ],
  },
  {
    id: 6,
    question: "What's your party role?",
    answers: [
      {
        text: "The host - I organize everything",
        traits: ["strategic", "social"],
      },
      {
        text: "The hype person - I bring energy",
        traits: ["wild", "competitive"],
      },
      { text: "The floater - I vibe everywhere", traits: ["chill", "social"] },
      { text: "The wildcard - chaos follows me", traits: ["chaos", "wild"] },
    ],
  },
  {
    id: 7,
    question: "How long should a drinking game last?",
    answers: [
      { text: "Quick rounds - keep it moving", traits: ["fast", "wild"] },
      { text: "Long enough to get a good buzz", traits: ["chill", "social"] },
      { text: "All night if it's good", traits: ["strategic", "competitive"] },
      { text: "Until someone quits", traits: ["competitive", "chaos"] },
    ],
  },
];

const personalities: GamePersonality[] = [
  {
    id: "kings-cup-royalty",
    name: "Kings Cup Royalty",
    emoji: "👑",
    description:
      "You're the life of the party with a talent for making rules everyone remembers. Social, strategic, and always ready to crown the next victim.",
    traits: ["social", "strategic"],
    games: ["kings-cup", "irish-poker", "horse-race"],
    color: "from-yellow-500 to-orange-500",
  },
  {
    id: "beer-pong-champion",
    name: "Beer Pong Champion",
    emoji: "🏆",
    description:
      "Competitive to your core, you live for the clutch shot. You've probably got a signature bounce and a winning streak to protect.",
    traits: ["competitive", "strategic"],
    games: ["beer-pong", "flip-cup", "rage-cage"],
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "never-have-i-ever-legend",
    name: "Never Have I Ever Legend",
    emoji: "🤫",
    description:
      "You know everyone's secrets and you're not afraid to expose them. Social gatherings are your domain, and you always have the best stories.",
    traits: ["social", "chill"],
    games: ["never-have-i-ever", "most-likely-to", "truth-or-drink"],
    color: "from-pink-500 to-purple-500",
  },
  {
    id: "flip-cup-fanatic",
    name: "Flip Cup Fanatic",
    emoji: "⚡",
    description:
      "Fast, loud, and always ready to race. You bring the energy and turn any gathering into a competition.",
    traits: ["fast", "competitive"],
    games: ["flip-cup", "slap-cup", "rage-cage"],
    color: "from-green-500 to-emerald-500",
  },
  {
    id: "chaos-agent",
    name: "Chaos Agent",
    emoji: "🔥",
    description:
      "Rules? What rules? You're here for the unpredictable moments and making memories no one will remember. Legendary status.",
    traits: ["chaos", "wild"],
    games: ["ride-the-bus", "drunk-jenga", "power-hour"],
    color: "from-red-500 to-orange-500",
  },
  {
    id: "chill-sipper",
    name: "Chill Sipper",
    emoji: "😎",
    description:
      "No rush, no stress. You're here for good vibes and good company. The party doesn't need to be wild to be fun.",
    traits: ["chill", "social"],
    games: ["paranoia", "truth-or-drink", "movie-drinking-game"],
    color: "from-indigo-500 to-purple-500",
  },
];

export default function DrinkingGameQuizPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<GamePersonality | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (answerIndex: number) => {
    const newAnswers = [...answers, answerIndex];
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calculate result
      calculateResult(newAnswers);
    }
  };

  const calculateResult = (finalAnswers: number[]) => {
    // Count traits from all answers
    const traitCounts: Record<string, number> = {};

    finalAnswers.forEach((answerIndex, questionIndex) => {
      const traits = questions[questionIndex].answers[answerIndex].traits;
      traits.forEach((trait) => {
        traitCounts[trait] = (traitCounts[trait] || 0) + 1;
      });
    });

    // Find best matching personality
    let bestMatch = personalities[0];
    let bestScore = 0;

    personalities.forEach((personality) => {
      const score = personality.traits.reduce((sum, trait) => {
        return sum + (traitCounts[trait] || 0);
      }, 0);

      if (score > bestScore) {
        bestScore = score;
        bestMatch = personality;
      }
    });

    setResult(bestMatch);
    setShowResult(true);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers([]);
    setResult(null);
    setShowResult(false);
  };

  const handleShare = async () => {
    if (!result) return;

    const text = `I got "${result.name}" on the SipWiki drinking game quiz! What's your party personality?`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Drinking Game Personality",
          text,
          url: window.location.href,
        });
      } catch {
        // User cancelled
      }
    } else {
      navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      alert("Result copied to clipboard!");
    }
  };

  const matchingGames = result
    ? games.filter((game) => result.games.includes(game.slug))
    : [];

  return (
    <GameShell>
      <p className={s.eyebrow}>Game night quiz</p>
      <h1 className={s.title}>What drinking game are you?</h1>
      <div aria-live="polite">
        {showResult && result ? (
          <>
            <h2 className={s.heading}>{result.name}</h2>
            <p className={s.intro}>{result.description}</p>
            <div className={s.grid}>
              {matchingGames.map((game) => (
                <GameCard key={game.slug} game={game} />
              ))}
            </div>
            <div className={s.actions}>
              <button className={s.button} onClick={resetQuiz}>
                Try again
              </button>
              <button className={s.secondary} onClick={handleShare}>
                Share result
              </button>
            </div>
          </>
        ) : (
          <>
            <p className={s.eyebrow}>
              Question {currentQuestion + 1} of {questions.length}
            </p>
            <h2 className={s.heading}>{questions[currentQuestion].question}</h2>
            <div className="grid gap-3 max-w-xl my-6">
              {questions[currentQuestion].answers.map((ans, i) => (
                <button
                  className={s.secondary}
                  key={ans.text}
                  onClick={() => handleAnswer(i)}
                >
                  {ans.text}
                </button>
              ))}
            </div>
            {currentQuestion > 0 && (
              <button
                onClick={() => {
                  setAnswers(answers.slice(0, -1));
                  setCurrentQuestion(currentQuestion - 1);
                }}
              >
                ← Previous question
              </button>
            )}
          </>
        )}
      </div>
    </GameShell>
  );
}
