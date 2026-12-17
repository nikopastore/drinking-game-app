"use client";
import { useState } from "react";
import { categories, products } from "@/config/marketplaceData";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { GameShell } from "@/components/games/GameShell";
import s from "@/components/cocktails/Cocktail.module.css";

export default function Shop() {
  const [category, set] = useState("");
  const list = products.filter((p) => !category || p.category === category);
  return (
    <GameShell>
      <p className={s.eyebrow}>The supply list</p>
      <h1 className={s.title}>Game night gear</h1>
      <p className={s.intro}>
        Start with what you already own. Check pack sizes and current prices on
        Amazon before ordering.
      </p>
      <div className={s.chips}>
        {[
          { id: "", name: "All gear" },
          ...categories.filter((c) =>
            products.some((p) => p.category === c.id),
          ),
        ].map((c) => (
          <button
            key={c.id}
            aria-pressed={category === c.id}
            className={s.chip}
            onClick={() => set(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>
      <p className={s.count} role="status">
        {list.length} products · As an Amazon Associate, SipWiki earns from
        qualifying purchases.
      </p>
      <div className={s.grid}>
        {list.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </GameShell>
  );
}
