import { ingredientCategories } from "@/config/cabinetIngredients";
import s from "@/components/cocktails/Cocktail.module.css";
export function CabinetVisual({ items }: { items: string[] }) {
  const bottled = new Set(
    ingredientCategories.slice(0, 2).flatMap((c) => c.items),
  );
  const display = items.filter((i) => bottled.has(i)).slice(0, 4);
  return (
    <div className={s.cabinetStage} aria-hidden="true">
      <div className={s.bottles}>
        {(display.length ? display : ["Your", "next", "pour"]).map(
          (name, index) => (
            <div className={s.bottle} key={`${name}-${index}`}>
              <span>{name}</span>
            </div>
          ),
        )}
      </div>
      <p className={s.shelfNote}>
        {display.length
          ? "A little shelf inspiration. Your full inventory is below."
          : "An illustrated shelf. Add your own ingredients to get started."}
      </p>
    </div>
  );
}
