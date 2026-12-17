"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { cocktails } from "@/config/cocktailData";
import { CocktailShell } from "@/components/cocktails/CocktailShell";
import { CocktailCard } from "@/components/cocktails/CocktailCard";
import s from "@/components/cocktails/Cocktail.module.css";
const profiles = [
  {
    label: "Citrus & refreshing",
    tags: ["citrus", "refreshing", "lime", "lemon"],
  },
  {
    label: "Fruit & tropical",
    tags: ["tropical", "fruit", "pineapple", "sweet"],
  },
  {
    label: "Rich & spirit-forward",
    tags: ["strong", "classic", "coffee", "complex"],
  },
  { label: "Surprise me", tags: [] },
];
export default function CocktailFinder() {
  const [proof, setProof] = useState("all");
  const [profile, setProfile] = useState(0);
  const [effort, setEffort] = useState("any");
  const [show, setShow] = useState(false);
  const results = useMemo(
    () =>
      cocktails
        .filter(
          (c) =>
            (proof !== "zero" || c.baseSpirit === "none") &&
            (effort !== "easy" || c.difficulty === 1),
        )
        .map((c) => ({
          cocktail: c,
          score: profiles[profile].tags.filter((tag) =>
            `${c.description} ${c.tags.join(" ")}`.toLowerCase().includes(tag),
          ).length,
        }))
        .sort(
          (a, b) =>
            b.score - a.score || a.cocktail.name.localeCompare(b.cocktail.name),
        )
        .slice(0, 6),
    [proof, effort, profile],
  );
  return (
    <CocktailShell>
      <p className={s.eyebrow}>A little inspiration</p>
      <h1 className={s.title}>
        Find your kind
        <br />
        of cocktail.
      </h1>
      <p className={s.intro}>
        Tell us what sounds good. We’ll suggest real recipes from our
        collection, based on their ingredients and flavor tags.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShow(true);
        }}
        className={s.section}
      >
        <fieldset className={s.finderField}>
          <legend>01 · What’s your pace?</legend>
          <div className={s.chips}>
            {[
              { value: "all", label: "Open to anything" },
              { value: "zero", label: "Zero proof only" },
            ].map((o) => (
              <label className={s.choice} key={o.value}>
                <input
                  type="radio"
                  name="proof"
                  value={o.value}
                  checked={proof === o.value}
                  onChange={() => {
                    setProof(o.value);
                    setShow(false);
                  }}
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className={s.finderField}>
          <legend>02 · Pick a flavor direction</legend>
          <div className={s.chips}>
            {profiles.map((p, i) => (
              <label className={s.choice} key={p.label}>
                <input
                  type="radio"
                  name="profile"
                  checked={profile === i}
                  onChange={() => {
                    setProfile(i);
                    setShow(false);
                  }}
                />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className={s.finderField}>
          <legend>03 · How much mixing?</legend>
          <div className={s.chips}>
            {[
              { value: "any", label: "Any difficulty" },
              { value: "easy", label: "Keep it easy" },
            ].map((o) => (
              <label className={s.choice} key={o.value}>
                <input
                  type="radio"
                  name="effort"
                  checked={effort === o.value}
                  onChange={() => {
                    setEffort(o.value);
                    setShow(false);
                  }}
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <button className={s.button}>Find my recipes ↘</button>
      </form>
      {show && (
        <section className={s.section} aria-labelledby="suggestions">
          <div className={s.sectionHead}>
            <div>
              <h2 id="suggestions">Your next pour.</h2>
              <p role="status">
                {results.length} suggestions ·{" "}
                {profiles[profile].label.toLowerCase()}
                {proof === "zero" ? " · zero proof" : ""}
              </p>
            </div>
          </div>
          <div className={s.grid}>
            {results.map((r) => (
              <CocktailCard key={r.cocktail.slug} cocktail={r.cocktail} />
            ))}
          </div>
          <p className={s.note}>
            Suggestions use simple flavor matching. They are inspiration, not a
            personality assessment.
          </p>
        </section>
      )}
      <aside className={s.banner}>
        <div>
          <h2 className={s.heading}>Start with what you have.</h2>
          <p>Your bar cart matches recipes to your actual ingredients.</p>
        </div>
        <Link href="/liquor-cabinet" className={s.secondary}>
          Open my bar cart ↗
        </Link>
      </aside>
    </CocktailShell>
  );
}
