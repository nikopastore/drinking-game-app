"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Cocktail } from "@/types";
import { CocktailShell } from "./CocktailShell";
import { CocktailCard } from "./CocktailCard";
import { CocktailRail } from "./CocktailRail";
import { spiritLabel } from "@/lib/cocktailRecipes";
import { ingredientKey } from "@/config/cabinetIngredients";
import s from "./Cocktail.module.css";

export function CocktailLibrary({
  cocktails,
  title,
  description,
  discovery = false,
  pathPrefix = "/cocktails",
}: {
  cocktails: Cocktail[];
  title: string;
  description: string;
  discovery?: boolean;
  pathPrefix?: string;
}) {
  const [search, setSearch] = useState("");
  const [spirit, setSpirit] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [sort, setSort] = useState("featured");
  const filtered = useMemo(() => {
    const query = ingredientKey(search).split(/\s+/).filter(Boolean);
    const list = cocktails.filter(
      (c) =>
        (!spirit || c.baseSpirit === spirit) &&
        (!difficulty || c.difficulty === Number(difficulty)) &&
        (!query.length ||
          query.every((word) =>
            ingredientKey(
              [
                c.name,
                c.description,
                ...c.tags,
                ...c.ingredients.map((i) => i.name),
              ].join(" "),
            ).includes(word),
          )),
    );
    return sort === "name"
      ? [...list].sort((a, b) => a.name.localeCompare(b.name))
      : sort === "fewest"
        ? [...list].sort((a, b) => a.ingredients.length - b.ingredients.length)
        : list;
  }, [cocktails, search, spirit, difficulty, sort]);
  const featured = cocktails.find((c) => c.slug === "negroni") ?? cocktails[0];
  const browsing = discovery && !search && !spirit && !difficulty;
  const rails = [
    {
      title: "The classics, for a reason",
      description: "Familiar favorites worth knowing by heart.",
      items: cocktails.filter((c) =>
        [
          "negroni",
          "margarita",
          "old-fashioned",
          "espresso-martini",
          "moscow-mule",
          "mojito",
        ].includes(c.slug),
      ),
    },
    {
      title: "All the ritual. Zero proof.",
      description: "Something good for everyone at the table.",
      items: cocktails.filter((c) => c.baseSpirit === "none"),
    },
  ];
  return (
    <CocktailShell>
      {discovery && featured ? (
        <section className={s.hero} aria-labelledby="library-title">
          <div>
            <p className={s.eyebrow}>The SipWiki cocktail collection</p>
            <h1 id="library-title" className={s.title}>
              Your next
              <br />
              great pour.
            </h1>
            <p className={s.intro}>
              Classics, new favorites, and zero-proof drinks. Find a recipe you
              love, or start with what’s on your bar cart.
            </p>
            <div className={s.actions}>
              <a href="#library" className={s.button}>
                Explore the recipes <span aria-hidden>↘</span>
              </a>
              <Link href="/liquor-cabinet" className={s.secondary}>
                What can I make?
              </Link>
            </div>
          </div>
          <Link href={`/cocktails/${featured.slug}`} className={s.heroPhoto}>
            <Image
              src={featured.image ?? "/cocktails/negroni.jpg"}
              alt={`${featured.name} cocktail`}
              width={960}
              height={768}
              sizes="(max-width: 700px) 90vw, 48vw"
              preload
            />
            <span className={s.caption}>
              In focus · {featured.name} <span aria-hidden>↗</span>
            </span>
          </Link>
        </section>
      ) : (
        <>
          <div className={s.breadcrumbs}>
            <Link href="/cocktails">All cocktails</Link>
            <span>/</span>
            <span>{title}</span>
          </div>
          <p className={s.eyebrow}>Find your favorite</p>
          <h1 className={s.title}>{title}</h1>
          <p className={s.intro}>{description}</p>
        </>
      )}
      {browsing &&
        rails.map(
          (rail) =>
            rail.items.length > 0 && (
              <CocktailRail
                key={rail.title}
                title={rail.title}
                description={rail.description}
              >
                {rail.items.map((c) => (
                  <CocktailCard key={c.slug} cocktail={c} />
                ))}
              </CocktailRail>
            ),
        )}
      {discovery && (
        <aside className={s.banner}>
          <div>
            <p className={s.eyebrow}>Less guessing. More making.</p>
            <h2 className={s.heading}>A bar cart that knows your recipes.</h2>
            <p>
              Add your spirits and mixers. See what’s ready to make, and what’s
              one ingredient away.
            </p>
          </div>
          <Link href="/liquor-cabinet" className={s.secondary}>
            Build my bar cart ↗
          </Link>
        </aside>
      )}
      <section id="library" className={s.section} aria-labelledby="all-recipes">
        <div className={s.sectionHead}>
          <h2 id="all-recipes">
            {discovery ? "Every drink, your way." : "Browse the recipes"}
          </h2>
        </div>
        <div className={s.filters}>
          <label className={s.field}>
            Search recipes or ingredients
            <input
              type="search"
              className={s.input}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Try gin, citrus, or Negroni"
            />
          </label>
          <label className={s.field}>
            Base spirit
            <select
              className={s.input}
              value={spirit}
              onChange={(e) => setSpirit(e.target.value)}
            >
              <option value="">All spirits</option>
              {Array.from(new Set(cocktails.map((c) => c.baseSpirit))).map(
                (value) => (
                  <option value={value} key={value}>
                    {spiritLabel(value)}
                  </option>
                ),
              )}
            </select>
          </label>
          <label className={s.field}>
            Difficulty
            <select
              className={s.input}
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="">Any level</option>
              <option value="1">Easy</option>
              <option value="2">Intermediate</option>
              <option value="3">Advanced</option>
            </select>
          </label>
          <label className={s.field}>
            Order by
            <select
              className={s.input}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">Collection order</option>
              <option value="name">Name A–Z</option>
              <option value="fewest">Fewest ingredients</option>
            </select>
          </label>
        </div>
        <p className={s.count} role="status">
          {filtered.length} {filtered.length === 1 ? "recipe" : "recipes"}
          {search && ` matching “${search}”`}
        </p>
        {filtered.length ? (
          <div className={s.grid}>
            {filtered.map((c) => (
              <CocktailCard key={c.slug} cocktail={c} pathPrefix={pathPrefix} />
            ))}
          </div>
        ) : (
          <div className={s.empty}>
            <h3>No recipes found</h3>
            <p>Try a different ingredient or clear the filters.</p>
            <button
              className={s.secondary}
              onClick={() => {
                setSearch("");
                setSpirit("");
                setDifficulty("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
      <section className={s.section}>
        <h2 className={s.heading}>Find your collection</h2>
        <div className={s.chips}>
          {Object.entries({
            "/guides/cocktails": "Mixing techniques",
            "/drinks/cocktails": "Cocktail variations",
            "/drinks/punches": "Party punches",
            "/drinks/shots": "Shots",
            "/drinks/mocktails": "More mocktails",
          }).map(([path, label]) => (
            <Link key={path} href={path} className={s.chip}>
              {label}
            </Link>
          ))}
        </div>
        <div className={s.chips}>
          {[
            "vodka",
            "gin",
            "rum",
            "tequila",
            "whiskey",
            "brandy",
            "wine",
            "beer",
            "shooters",
            "party",
            "mocktails",
          ].map((value) => (
            <Link className={s.chip} key={value} href={`/cocktails/${value}`}>
              {value === "mocktails" ? "Zero proof" : spiritLabel(value)}
            </Link>
          ))}
        </div>
      </section>
    </CocktailShell>
  );
}
