"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useAuthContext } from "@/components/auth/AuthProvider";
import { useLiquorCabinet, matchCocktails } from "@/lib/liquorCabinet";
import { CocktailShell } from "@/components/cocktails/CocktailShell";
import { CocktailCard } from "@/components/cocktails/CocktailCard";
import { AddItemsModal } from "@/components/liquor-cabinet/AddItemsModal";
import { CabinetVisual } from "./CabinetVisual";
import { spiritLabel } from "@/lib/cocktailRecipes";
import s from "@/components/cocktails/Cocktail.module.css";
export function LiquorCabinetClient() {
  const { user, loading, requireAuth } = useAuthContext();
  const cabinet = useLiquorCabinet(user?.id, !loading);
  const [adding, setAdding] = useState(false);
  const [tab, setTab] = useState<"canMake" | "almostThere" | "needMore">(
    "canMake",
  );
  const [spirit, setSpirit] = useState("");
  const matches = useMemo(
    () => matchCocktails(cabinet.allItems),
    [cabinet.allItems],
  );
  const filtered = matches[tab].filter(
    (m) => !spirit || m.cocktail.baseSpirit === spirit,
  );
  return (
    <CocktailShell>
      <section className={s.cabinetHero}>
        <div>
          <p className={s.eyebrow}>Your ingredients. Your possibilities.</p>
          <h1 className={s.title}>
            Meet your
            <br />
            bar cart.
          </h1>
          <p className={s.intro}>
            Tell us what you have. We’ll find the drinks you can make and the
            ingredients that unlock your next favorite.
          </p>
          <div className={s.actions}>
            <button
              className={s.button}
              disabled={!cabinet.isLoaded}
              onClick={() => setAdding(true)}
            >
              Add ingredients +
            </button>
            <Link className={s.secondary} href="/cocktails">
              Browse all recipes
            </Link>
          </div>
          <p className={s.note}>
            {user
              ? "Your account cart has its own inventory. Guest inventory stays on this device."
              : "Saved on this browser. Account carts are stored separately."}{" "}
            {!user && (
              <button onClick={requireAuth} className={s.textLink}>
                Sign in for your account cart ↗
              </button>
            )}
          </p>
        </div>
        <CabinetVisual items={cabinet.items} />
      </section>
      {!cabinet.isLoaded ? (
        <p className={s.count} role="status">
          Loading your bar cart…
        </p>
      ) : (
        <>
          {user && cabinet.guestCount > 0 && (
            <aside className={s.banner}>
              <div>
                <h2 className={s.heading}>Bring your guest cart along.</h2>
                <p>
                  {cabinet.guestCount} ingredients are saved in this browser’s
                  guest cart. Add them to this account without replacing your
                  existing inventory.
                </p>
              </div>
              <button className={s.secondary} onClick={cabinet.importGuestCart}>
                Add guest ingredients
              </button>
            </aside>
          )}
          <section aria-labelledby="inventory-title">
            <div className={s.sectionHead}>
              <div>
                <h2 id="inventory-title">On your cart</h2>
                <p>
                  {cabinet.allItems.length} ingredients · select an item to
                  remove it
                </p>
              </div>
              <button className={s.secondary} onClick={() => setAdding(true)}>
                Edit ingredients
              </button>
            </div>
            {cabinet.allItems.length ? (
              <div className={s.inventory}>
                {cabinet.items.map((item) => (
                  <button
                    key={item}
                    onClick={() => cabinet.removeItem(item)}
                    aria-label={`Remove ${item}`}
                  >
                    {item}
                    <span aria-hidden>×</span>
                  </button>
                ))}
                {cabinet.customItems.map((item) => (
                  <button
                    key={`custom-${item}`}
                    onClick={() => cabinet.removeCustomItem(item)}
                    aria-label={`Remove ${item}`}
                  >
                    {item}
                    <span aria-hidden>×</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className={s.empty}>
                <h3>A good drink starts here.</h3>
                <p>
                  Add a spirit, a mixer, and any citrus or extras you have.
                  We’ll match them against our recipe collection.
                </p>
                <button className={s.secondary} onClick={() => setAdding(true)}>
                  Stock my cart
                </button>
              </div>
            )}
          </section>
          {(cabinet.syncError || cabinet.storageError) && (
            <p role="alert" className={s.note}>
              {cabinet.syncError} {cabinet.storageError}
            </p>
          )}
          <p role="status" className={s.count}>
            {cabinet.isSyncing ? "Syncing your account cart…" : ""}
          </p>
          <section className={s.section} aria-labelledby="matches-title">
            <div className={s.sectionHead}>
              <div>
                <p className={s.eyebrow}>Made for your shelf</p>
                <h2 id="matches-title">What are we making?</h2>
              </div>
            </div>
            <div className={s.chips}>
              {(
                [
                  { key: "canMake", label: "Ready to make" },
                  { key: "almostThere", label: "One away" },
                  { key: "needMore", label: "More to explore" },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  className={s.chip}
                  aria-pressed={tab === t.key}
                  onClick={() => setTab(t.key)}
                >
                  {t.label} · {matches[t.key].length}
                </button>
              ))}
            </div>
            <label className={s.field} style={{ maxWidth: 240 }}>
              Filter by spirit
              <select
                className={s.input}
                value={spirit}
                onChange={(e) => setSpirit(e.target.value)}
              >
                <option value="">All spirits</option>
                {[
                  "vodka",
                  "gin",
                  "rum",
                  "tequila",
                  "whiskey",
                  "brandy",
                  "various",
                  "none",
                ].map((v) => (
                  <option key={v} value={v}>
                    {spiritLabel(v)}
                  </option>
                ))}
              </select>
            </label>
            <p className={s.note}>
              Matches check required recipe ingredients, including bitters and
              mixers. Optional ingredients and garnishes are excluded; keep ice
              and suitable glassware ready. Ingredient quantities are not
              tracked.
            </p>
            <p className={s.count} role="status">
              {filtered.length} matching recipes
            </p>
            {filtered.length ? (
              <div className={s.grid}>
                {filtered.map((m) => (
                  <CocktailCard
                    key={m.cocktail.slug}
                    cocktail={m.cocktail}
                    pathPrefix={
                      m.path.startsWith("/drinks/") ? "/drinks" : "/cocktails"
                    }
                    match={
                      m.canMake
                        ? "All required ingredients on your cart"
                        : `${m.missingCount} ${m.missingCount === 1 ? "ingredient" : "ingredients"} to add`
                    }
                    missing={m.canMake ? undefined : m.missingIngredients}
                  />
                ))}
              </div>
            ) : (
              <div className={s.empty}>
                <h3>
                  {tab === "canMake"
                    ? "Your next drink is a few ingredients away."
                    : "No recipes in this view yet."}
                </h3>
                <p>Add more ingredients or explore what you’re missing.</p>
                <button
                  className={s.secondary}
                  onClick={() =>
                    setTab(tab === "needMore" ? "canMake" : "needMore")
                  }
                >
                  Explore another view
                </button>
              </div>
            )}
          </section>
        </>
      )}
      <AddItemsModal
        isOpen={adding && cabinet.isLoaded}
        onClose={() => setAdding(false)}
        selectedItems={cabinet.items}
        customItems={cabinet.customItems}
        onToggleItem={cabinet.toggleItem}
        onAddCustomItem={cabinet.addCustomItem}
        onRemoveCustomItem={cabinet.removeCustomItem}
      />
    </CocktailShell>
  );
}
