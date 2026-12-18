"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GameShell } from "./games/GameShell";
import s from "./cocktails/Cocktail.module.css";
import { useAgeGate } from "./AgeGate";
import { ShareButton } from "@/components/ShareButton";
import { EmailCapture } from "@/components/EmailCapture";
import { GuideQuickAnswer } from "@/components/seo";

const guideTargets: Record<string, string> = {
  buzz: "buzz-drinking-game-rules",
  waterfall: "waterfall-rules",
  "century-club": "century-club-rules",
  ...Object.fromEntries(
    [
      "movie-drinking-games",
      "tv-show-drinking-games",
      "video-game-drinking-games",
      "roxanne-drinking-game-rules",
      "thunderstruck-rules",
      "century-club-rules",
      "beerio-kart-rules",
      "office-drinking-game",
      "girls-night-drinking-games",
      "disney-drinking-game",
      "marvel-movie-drinking-game",
      "friends-tv-show-drinking-game",
      "barbie-movie-drinking-game",
    ].map((k) => [k, k]),
  ),
};
function destination(slug: string) {
  return guideTargets[slug]
    ? "/guides/" + guideTargets[slug]
    : "/games/" + slug;
}
interface RelatedGame {
  name: string;
  slug: string;
  description: string;
}

interface GuideLayoutProps {
  title: string;
  description: string;
  breadcrumb: string;
  children: React.ReactNode;
  primaryGame?: {
    name: string;
    slug: string;
  };
  relatedGames?: RelatedGame[];
}

export function GuideLayout({
  title,
  description,
  breadcrumb,
  children,
  primaryGame,
  relatedGames: suggestions = [],
}: GuideLayoutProps) {
  const { isVerified, requestVerification } = useAgeGate();
  const pathname = usePathname();
  const relatedGames = suggestions.filter(
    (g) =>
      !["shot-roulette", "mexicali", "cornhole"].includes(g.slug) &&
      destination(g.slug) !== pathname,
  );

  // Generate BreadcrumbList schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Games",
        item: "https://sipwiki.app/games",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Guides",
        item: "https://sipwiki.app/guides",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: breadcrumb,
        item: `https://sipwiki.app${pathname}`,
      },
    ],
  };

  return (
    <GameShell>
      {/* Breadcrumb Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {/* Breadcrumb */}
      <div className="max-w-4xl mx-auto px-4 pt-6">
        <nav className="flex items-center gap-2 text-sm text-gray-400">
          <Link
            href="/games"
            className="hover:text-white flex items-center gap-1"
          >
            Home
          </Link>
          <span>/</span>
          <Link
            href="/guides"
            className="hover:text-white flex items-center gap-1"
          >
            Guides
          </Link>
          <span>/</span>
          <span className="text-gray-300">{breadcrumb}</span>
        </nav>
      </div>

      {/* Main Content */}
      <article className="max-w-4xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-start justify-between gap-4">
            <h1 className={s.title}>{title}</h1>
            <ShareButton
              title={`${title} - SipWiki`}
              text={description.slice(0, 100)}
              url={`https://sipwiki.app${pathname}`}
              variant="compact"
            />
          </div>
          <p className="text-lg text-gray-300 leading-relaxed">{description}</p>
        </header>

        <GuideQuickAnswer pathname={pathname} />

        <div
          className="prose prose-invert prose-lg max-w-none
          prose-headings:text-white prose-headings:font-bold
          prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:border-b prose-h2:border-dark-600 prose-h2:pb-2
          prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3
          prose-p:text-gray-300 prose-p:leading-relaxed
          prose-li:text-gray-300
          prose-strong:text-white
          prose-a:text-neon-pink prose-a:no-underline hover:prose-a:underline
        "
        >
          {children}
        </div>

        {isVerified ? (
          <EmailCapture source="guide" />
        ) : (
          <button className={s.secondary} onClick={requestVerification}>
            Confirm age for email updates
          </button>
        )}

        {/* Inline CTA */}
        {primaryGame && (
          <div className={s.ingredients}>
            <h3 className="text-xl font-bold text-white mb-2">
              Ready to play {primaryGame.name}?
            </h3>
            <p className="text-gray-300 mb-4">
              Now that you know the rules, jump into a game on SipWiki!
            </p>
            <Link href={destination(primaryGame.slug)} className={s.button}>
              Play {primaryGame.name} Now
            </Link>
          </div>
        )}

        {/* Related Games */}
        {relatedGames.length > 0 && (
          <section className="mt-12 pt-8 border-t border-dark-600">
            <h2 className="text-2xl font-bold text-white mb-6">
              Related games and guides
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedGames.map((game) => (
                <Link
                  key={game.slug}
                  href={destination(game.slug)}
                  className="p-4 bg-dark-800 rounded-xl border border-dark-600 hover:border-neon-pink/50 transition-colors group"
                >
                  <h3 className="font-semibold text-white group-hover:text-neon-pink transition-colors">
                    {game.name}
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">
                    {game.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Browse All Games CTA */}
        <section className="mt-12 text-center">
          <p className="text-gray-400 mb-4">Looking for more games?</p>
          <Link
            href="/games"
            className="inline-flex items-center gap-2 text-neon-pink hover:text-neon-pink/80 font-semibold"
          >
            Browse All Drinking Games
          </Link>
        </section>
      </article>
    </GameShell>
  );
}
