"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Cocktail } from "@/types";
import { cocktails } from "@/config/cocktailData";
import {
  ingredientQuantity,
  isBatchRecipe,
  spiritLabel,
} from "@/lib/cocktailRecipes";
import { CocktailShell } from "@/components/cocktails/CocktailShell";
import { CocktailCard } from "@/components/cocktails/CocktailCard";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { affiliateLinks } from "@/config/monetizationConfig";
import { trackEvent } from "@/lib/analytics";
import s from "@/components/cocktails/Cocktail.module.css";

export function CocktailDetailClient({
  cocktail: c,
  canonicalPath = `/cocktails/${c.slug}`,
  servingSize,
  proTips,
}: {
  cocktail: Cocktail;
  canonicalPath?: string;
  servingSize?: string;
  proTips?: string[];
}) {
  const [servings, setServings] = useState(1);
  const [units, setUnits] = useState<"oz" | "ml">("oz");
  const [checked, setChecked] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const related = cocktails
    .filter((r) => r.slug !== c.slug && r.baseSpirit === c.baseSpirit)
    .slice(0, 4);
  const batch =
    isBatchRecipe(c) ||
    (servingSize ? /^[2-9]|^[1-9]\d|batch/i.test(servingSize) : false);
  const toolKeys = [
    "jigger",
    ...(c.instructions.some((step) => /shak/i.test(step))
      ? ["cocktail shaker"]
      : []),
  ];
  async function share() {
    try {
      if (navigator.share)
        await navigator.share({
          title: `${c.name} recipe`,
          url: `https://sipwiki.app${canonicalPath}`,
        });
      else {
        await navigator.clipboard.writeText(
          `https://sipwiki.app${canonicalPath}`,
        );
        setMessage("Recipe link copied.");
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError"))
        setMessage("Could not share. Copy the address from your browser.");
    }
  }
  return (
    <CocktailShell>
      <div className={s.breadcrumbs}>
        <Link href="/cocktails">Cocktails</Link>
        <span>/</span>
        <span>{c.name}</span>
      </div>
      <article>
        <header
          className={`${s.recipeHero} ${!c.image ? s.recipeHeroText : ""}`}
        >
          <div>
            <p className={s.eyebrow}>
              {spiritLabel(c.baseSpirit)} · {c.category.replaceAll("-", " ")}
            </p>
            <h1 className={s.title}>{c.name}</h1>
            <p className={s.intro}>{c.description}</p>
            <dl className={s.facts}>
              <div>
                <dt>Difficulty</dt>
                <dd>
                  {["Easy", "Intermediate", "Advanced"][c.difficulty - 1]}
                </dd>
              </div>
              <div>
                <dt>Serve in</dt>
                <dd>{c.glass}</dd>
              </div>
              <div>
                <dt>Recipe makes</dt>
                <dd>{servingSize ?? (batch ? "1 batch" : "1 drink")}</dd>
              </div>
            </dl>
            <div className={s.actions}>
              <a href="#recipe" className={s.button}>
                Make this drink ↓
              </a>
              <FavoriteButton
                type="cocktail"
                slug={c.slug}
                name={c.name}
                variant="button"
              />
              <button className={s.secondary} onClick={() => void share()}>
                Share
              </button>
              <button className={s.secondary} onClick={() => window.print()}>
                Print
              </button>
            </div>
            <p role="status" className={s.status}>
              {message}
            </p>
          </div>
          {c.image && (
            <Image
              src={c.image}
              alt={`${c.name} served in a ${c.glass.toLowerCase()}`}
              width={800}
              height={800}
              sizes="(max-width: 700px) 90vw, 45vw"
              preload
              className={s.recipeImage}
            />
          )}
        </header>
        <div id="recipe" className={s.recipeBody}>
          <section
            className={s.ingredients}
            aria-labelledby="ingredients-heading"
          >
            <h2 id="ingredients-heading" className={s.heading}>
              Ingredients
            </h2>
            <div className={s.controls}>
              <div className={s.counter}>
                <button
                  aria-label={`Fewer ${batch ? "batches" : "drinks"}`}
                  disabled={servings === 1}
                  onClick={() => setServings((v) => v - 1)}
                >
                  −
                </button>
                <span aria-live="polite">
                  {servings}{" "}
                  {batch
                    ? servings === 1
                      ? "batch"
                      : "batches"
                    : servings === 1
                      ? "drink"
                      : "drinks"}
                </span>
                <button
                  aria-label={`More ${batch ? "batches" : "drinks"}`}
                  disabled={servings === 12}
                  onClick={() => setServings((v) => v + 1)}
                >
                  +
                </button>
              </div>
              <div className={s.unitButtons} aria-label="Measurement units">
                {(["oz", "ml"] as const).map((u) => (
                  <button
                    key={u}
                    aria-pressed={units === u}
                    onClick={() => setUnits(u)}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <ul className={s.ingredientList}>
              {c.ingredients.map((i, index) => (
                <li key={`${i.name}-${index}`}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked.includes(i.name)}
                      onChange={() =>
                        setChecked((prev) =>
                          prev.includes(i.name)
                            ? prev.filter((n) => n !== i.name)
                            : [...prev, i.name],
                        )
                      }
                    />
                    <span className={s.quantity}>
                      {ingredientQuantity(i, servings, units)}
                    </span>
                    <span>{i.name}</span>
                  </label>
                </li>
              ))}
            </ul>
            {c.garnish && (
              <p className={s.note}>
                Garnish: {c.garnish}. Have ice ready when called for in the
                method.
              </p>
            )}
            <p className={s.note}>
              Quantities scale the written recipe.{" "}
              {units === "ml"
                ? "US fluid ounces convert at 29.5735 ml; displayed values are rounded."
                : "oz means US fluid ounces."}{" "}
              For multiple drinks, mix in portions that fit your equipment. Add
              carbonated ingredients just before serving.
            </p>
            <Link href="/liquor-cabinet" className={s.textLink}>
              Check what’s on my bar cart ↗
            </Link>
          </section>
          <section aria-labelledby="method-heading">
            <p className={s.eyebrow}>The method</p>
            <h2 id="method-heading" className={s.heading}>
              Let’s make it.
            </h2>
            <ol className={s.steps}>
              {c.instructions.map((step, i) => (
                <li key={i}>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {proTips && proTips.length > 0 && (
              <aside className={s.ingredients}>
                <h3 className={s.heading}>Make it yours.</h3>
                {proTips.map((tip) => (
                  <p key={tip} className={s.note}>
                    {tip}
                  </p>
                ))}
              </aside>
            )}
            {c.ingredients.some((i) => /egg/i.test(i.name)) && (
              <p className={s.note}>
                This recipe includes egg. Use pasteurized egg products if
                serving uncooked; omit optional egg if preferred.
              </p>
            )}
            <aside className={s.tools}>
              <h3 className={s.heading}>Useful at the bar</h3>
              <p className={s.note}>
                As an Amazon Associate, SipWiki earns from qualifying purchases.
                These links are optional; use equipment you already own.
              </p>
              {toolKeys.map((key) => (
                <a
                  key={key}
                  className={s.tool}
                  href={affiliateLinks[key].url}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                  onClick={() =>
                    trackEvent(
                      "affiliate_click",
                      `cocktail-${c.slug}-${key.replaceAll(" ", "-")}`,
                    )
                  }
                >
                  <div>
                    <strong>{affiliateLinks[key].label}</strong>
                    <small>
                      {key === "jigger"
                        ? "Measure ingredients consistently."
                        : "For the shaken method in this recipe."}
                    </small>
                  </div>
                  <span>View on Amazon ↗</span>
                </a>
              ))}
            </aside>
          </section>
        </div>
      </article>
      <nav className={s.chips} aria-label="Recipe collections">
        <Link className={s.chip} href="/guides/cocktails">
          Cocktail techniques
        </Link>
        {["gin", "rum", "vodka", "brandy", "whiskey", "tequila"].includes(
          c.baseSpirit,
        ) && (
          <Link className={s.chip} href={"/cocktails/" + c.baseSpirit}>
            {spiritLabel(c.baseSpirit)} recipes
          </Link>
        )}
        {c.category === "mocktail" && (
          <Link className={s.chip} href="/drinks/mocktails">
            More zero-proof drinks
          </Link>
        )}
        {batch && (
          <Link className={s.chip} href="/drinks/punches">
            Punch recipes
          </Link>
        )}
        {c.category === "shooter" && (
          <Link className={s.chip} href="/drinks/shots">
            Shot recipes
          </Link>
        )}
      </nav>
      {related.length > 0 && (
        <section className={s.section}>
          <div className={s.sectionHead}>
            <h2>Keep exploring.</h2>
            <Link href="/cocktails" className={s.textLink}>
              All recipes ↗
            </Link>
          </div>
          <div className={s.grid}>
            {related.map((r) => (
              <CocktailCard key={r.slug} cocktail={r} />
            ))}
          </div>
        </section>
      )}
    </CocktailShell>
  );
}
