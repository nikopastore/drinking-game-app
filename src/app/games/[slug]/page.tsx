import { GamesIndexClient } from "../GamesIndexClient";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGameBySlug, games } from "@/config/gameData";
import {
  getCategoryBySlug,
  getGamesForCategory,
  getAllCategorySlugs,
} from "@/config/categoryData";

import { GameDetailClient } from "@/app/game/[slug]/GameDetailClient";

import { formatPlayerCount } from "@/lib/utils";
import { getGameMetadataTitle } from "@/lib/seoTitles";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Generate static paths for all categories and games
export async function generateStaticParams() {
  const slugs = new Set<string>();
  getAllCategorySlugs().forEach((slug) => slugs.add(slug));
  games.forEach((game) => slugs.add(game.slug));

  return Array.from(slugs).map((slug) => ({
    slug,
  }));
}

// Generate metadata for SEO
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const categoryData = getCategoryBySlug(slug);

  if (categoryData) {
    return {
      title: categoryData.title,
      description: categoryData.description,
      alternates: {
        canonical: `https://sipwiki.app/games/${categoryData.slug}`,
      },
      openGraph: {
        title: categoryData.title,
        description: categoryData.description,
        type: "website",
        url: `https://sipwiki.app/games/${categoryData.slug}`,
      },
    };
  }

  const game = getGameBySlug(slug);

  if (!game) {
    return {
      title: "Page Not Found - SipWiki",
    };
  }

  const seoTitle = getGameMetadataTitle(game.name);
  const playerInfo = formatPlayerCount(game.min_players, game.max_players);
  const materialsInfo =
    game.materials[0] === "no prop"
      ? "Materials needed: none"
      : `Materials needed: ${game.materials.join(", ")}`;
  const seoDescription = `How to play ${game.name} with ${playerInfo}. ${materialsInfo}. Read setup, house rules and the full turn sequence.`;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: [
      `${game.name.toLowerCase()} rules`,
      `how to play ${game.name.toLowerCase()}`,
      `${game.name.toLowerCase()} drinking game`,
      `${game.name.toLowerCase()} game rules`,
      "drinking game rules",
      "party games",
    ],
    openGraph: {
      title: `${game.name} Rules - How to Play`,
      description: seoDescription,
      type: "article",
      url: `https://sipwiki.app/games/${game.slug}`,
      images: game.image
        ? [{ url: game.image, alt: `${game.name} drinking game` }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${game.name} Rules - How to Play`,
      description: `Learn how to play ${game.name}. Perfect for ${playerInfo}.`,
    },
    alternates: {
      canonical: `https://sipwiki.app/games/${game.slug}`,
    },
  };
}

export default async function GamesSlugPage({ params }: PageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (category)
    return (
      <GamesIndexClient
        title={category.heading}
        description={category.subheading}
        collection={getGamesForCategory(slug)}
      />
    );
  const game = getGameBySlug(slug);
  if (!game) notFound();
  const url = "https://sipwiki.app/games/" + slug;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Game",
        name: game.name,
        url,
        description: game.description,
        image: "https://sipwiki.app" + game.image,
        numberOfPlayers: {
          "@type": "QuantitativeValue",
          minValue: game.min_players,
          maxValue: game.max_players ?? undefined,
        },
        gameItem: game.materials.filter((m) => m !== "no prop"),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: ["Games", game.name].map((name, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: i ? url : "https://sipwiki.app/games",
        })),
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <GameDetailClient game={game} />
    </>
  );
}
