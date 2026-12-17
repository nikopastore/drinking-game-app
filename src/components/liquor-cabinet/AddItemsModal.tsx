"use client";
import { useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  ingredientCategories,
  normalizeIngredient,
} from "@/config/cabinetIngredients";
import { cocktails } from "@/config/cocktailData";
import { drinks } from "@/config/drinkData";
import s from "@/components/cocktails/Cocktail.module.css";
type Props = {
  isOpen: boolean;
  onClose: () => void;
  selectedItems: string[];
  customItems: string[];
  onToggleItem: (item: string) => void;
  onAddCustomItem: (item: string) => void;
  onRemoveCustomItem: (item: string) => void;
};
const knownItems = new Set(ingredientCategories.flatMap((c) => c.items));
const additional = [
  ...new Set(
    [...cocktails, ...drinks].flatMap((c) =>
      c.ingredients.map((i) => normalizeIngredient(i.name) ?? i.name),
    ),
  ),
]
  .filter((i) => !knownItems.has(i))
  .sort();
const categories = [
  ...ingredientCategories,
  { name: "More recipe ingredients", items: additional },
];
export function AddItemsModal(p: Props) {
  const [search, setSearch] = useState("");
  const [custom, setCustom] = useState("");
  const filtered = useMemo(
    () =>
      categories
        .map((c) => ({
          ...c,
          items: c.items.filter((i) =>
            i.toLowerCase().includes(search.trim().toLowerCase()),
          ),
        }))
        .filter((c) => c.items.length),
    [search],
  );
  return (
    <Modal
      isOpen={p.isOpen}
      onClose={p.onClose}
      title="Stock your bar cart"
      size="lg"
      className={s.dialog}
    >
      <div className={s.dialogBody}>
        <label className={s.field}>
          Find an ingredient
          <input
            className={s.input}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search spirits, mixers, citrus…"
          />
        </label>
        <p className={s.note}>Select what you have. Changes save as you go.</p>
        {filtered.map((c) => (
          <section key={c.name} className={s.dialogGroup}>
            <h3>{c.name}</h3>
            <div className={s.dialogOptions}>
              {c.items.map((item) => (
                <label key={item}>
                  <input
                    type="checkbox"
                    checked={p.selectedItems.includes(item)}
                    onChange={() => p.onToggleItem(item)}
                  />
                  {item}
                </label>
              ))}
            </div>
          </section>
        ))}
        {!filtered.length && (
          <p className={s.note}>
            No catalogue ingredients match. Add a custom ingredient below.
          </p>
        )}
        <form
          className={s.dialogCustom}
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim()) {
              p.onAddCustomItem(custom);
              setCustom("");
            }
          }}
        >
          <label className={s.field}>
            Custom ingredient
            <input
              className={s.input}
              maxLength={100}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="Ingredient name"
            />
          </label>
          <button className={s.secondary} disabled={!custom.trim()}>
            Add
          </button>
        </form>
        {p.customItems.length > 0 && (
          <div className={s.inventory}>
            {p.customItems.map((item) => (
              <button
                key={item}
                aria-label={`Remove custom ingredient ${item}`}
                onClick={() => p.onRemoveCustomItem(item)}
              >
                {item}
                <span aria-hidden>×</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={s.actions}>
        <button className={s.button} onClick={p.onClose}>
          Done · {p.selectedItems.length + p.customItems.length} ingredients
        </button>
      </div>
    </Modal>
  );
}
