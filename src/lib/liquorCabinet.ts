import { useState, useEffect, useCallback, useRef } from "react";
import { cocktails } from "@/config/cocktailData";
import { drinks } from "@/config/drinkData";
import {
  ingredientKey,
  normalizeIngredient,
} from "@/config/cabinetIngredients";
import type { Cocktail } from "@/types";
import { createClient } from "@/lib/supabase/client";

export interface LiquorCabinet {
  items: string[];
  customItems: string[];
  updatedAt: string;
}
export interface CocktailMatch {
  path: string;
  cocktail: Cocktail;
  haveIngredients: string[];
  missingIngredients: string[];
  canMake: boolean;
  missingCount: number;
}
const emptyCabinet = (): LiquorCabinet => ({
  items: [],
  customItems: [],
  updatedAt: "1970-01-01T00:00:00.000Z",
});
const storageKey = (userId?: string | null) =>
  userId ? `sipwiki-liquor-cabinet:user:${userId}` : "sipwiki-liquor-cabinet";

export function parseCabinet(value: unknown): LiquorCabinet | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const list = (items: unknown) =>
    Array.isArray(items) && items.every((i) => typeof i === "string")
      ? [...new Set(items.map((i) => i.trim()).filter(Boolean))]
      : null;
  const items = list(v.items);
  const customItems = list(v.customItems);
  if (
    !items ||
    !customItems ||
    typeof v.updatedAt !== "string" ||
    !Number.isFinite(Date.parse(v.updatedAt))
  )
    return null;
  return { items, customItems, updatedAt: v.updatedAt };
}

export function useLiquorCabinet(userId?: string | null, enabled = true) {
  const owner = userId || "guest";
  const [state, setState] = useState<{
    owner: string;
    cabinet: LiquorCabinet;
    loaded: boolean;
  }>({ owner: "", cabinet: emptyCabinet(), loaded: false });
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [storageError, setStorageError] = useState("");
  const [guestCount, setGuestCount] = useState(0);
  const generation = useRef(0);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const remoteReady = useRef(false);
  const persist = useCallback(
    (cabinet: LiquorCabinet, id: number) => {
      if (generation.current !== id) return;
      try {
        localStorage.setItem(storageKey(userId), JSON.stringify(cabinet));
        setStorageError("");
      } catch {
        setStorageError(
          "Browser storage is unavailable. Keep this tab open to retain changes for this session.",
        );
      }
      if (!userId || !remoteReady.current) return;
      setIsSyncing(true);
      queue.current = queue.current
        .catch(() => {})
        .then(async () => {
          if (generation.current !== id) return;
          const { error } = await createClient().from("user_cabinets").upsert(
            {
              user_id: userId,
              items: cabinet.items,
              custom_items: cabinet.customItems,
              updated_at: cabinet.updatedAt,
            },
            { onConflict: "user_id" },
          );
          if (error) throw error;
          if (generation.current === id) setSyncError("");
        })
        .catch(() => {
          if (generation.current === id)
            setSyncError(
              "Account sync is unavailable. Your changes are saved on this device when browser storage is available. Reload to retry.",
            );
        })
        .finally(() => {
          if (generation.current === id) setIsSyncing(false);
        });
    },
    [userId],
  );

  useEffect(() => {
    const generationRef = generation;
    const id = ++generation.current;
    remoteReady.current = false;
    if (!enabled) return;
    setState({ owner, cabinet: emptyCabinet(), loaded: false });
    setSyncError("");
    setStorageError("");
    setGuestCount(0);
    let local = emptyCabinet();
    try {
      const raw = localStorage.getItem(storageKey(userId));
      if (raw) local = parseCabinet(JSON.parse(raw)) ?? emptyCabinet();
      if (userId) {
        const guestRaw = localStorage.getItem(storageKey());
        const guest = guestRaw ? parseCabinet(JSON.parse(guestRaw)) : null;
        setGuestCount(
          guest ? guest.items.length + guest.customItems.length : 0,
        );
      }
    } catch {
      setStorageError(
        "Could not read this device’s saved bar cart. Existing storage has not been overwritten.",
      );
    }
    async function load() {
      let chosen = local;
      if (userId) {
        setIsSyncing(true);
        try {
          const { data, error } = await createClient()
            .from("user_cabinets")
            .select("items, custom_items, updated_at")
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          const remote = data
            ? parseCabinet({
                items: data.items,
                customItems: data.custom_items,
                updatedAt: data.updated_at,
              })
            : null;
          if (data && !remote) throw new Error("Invalid account inventory");
          if (
            remote &&
            Date.parse(remote.updatedAt) >= Date.parse(local.updatedAt)
          )
            chosen = remote;
          if (generation.current !== id) return;
          remoteReady.current = true;
          // Resolve the remote read before writing, and never copy another account's storage.
          if (chosen === local && Date.parse(local.updatedAt) > 0)
            persist(local, id);
          else if (remote) {
            try {
              localStorage.setItem(storageKey(userId), JSON.stringify(chosen));
            } catch {
              setStorageError(
                "Account cart loaded; browser storage is unavailable.",
              );
            }
          }
        } catch {
          if (generation.current === id)
            setSyncError(
              "Could not load your account cart. Showing this device’s saved cart; account writes are paused to protect your inventory. Reload to retry.",
            );
        }
      }
      if (generation.current === id) {
        setState({ owner, cabinet: chosen, loaded: true });
        setIsSyncing(false);
      }
    }
    void load();
    return () => {
      if (generationRef.current === id) ++generationRef.current;
    };
  }, [owner, userId, enabled, persist]);

  const cabinet =
    state.owner === owner && enabled ? state.cabinet : emptyCabinet();
  const isLoaded = enabled && state.owner === owner && state.loaded;
  // Side effects happen in the event, never inside a React state updater.
  const current = useRef(state);
  useEffect(() => {
    current.current = state;
  }, [state]);
  const change = useCallback(
    (update: (c: LiquorCabinet) => LiquorCabinet) => {
      const previous = current.current;
      if (!enabled || previous.owner !== owner || !previous.loaded) return;
      const next = {
        ...update(previous.cabinet),
        updatedAt: new Date().toISOString(),
      };
      const newState = { ...previous, cabinet: next };
      current.current = newState;
      setState(newState);
      persist(next, generation.current);
    },
    [enabled, owner, persist],
  );
  const addItem = (item: string) =>
    change((c) => ({ ...c, items: [...new Set([...c.items, item])] }));
  const removeItem = (item: string) =>
    change((c) => ({ ...c, items: c.items.filter((i) => i !== item) }));
  const toggleItem = (item: string) =>
    change((c) => ({
      ...c,
      items: c.items.includes(item)
        ? c.items.filter((i) => i !== item)
        : [...c.items, item],
    }));
  const addCustomItem = (item: string) => {
    const name = item.trim();
    if (name && name.length <= 100)
      change((c) => ({
        ...c,
        customItems: [...new Set([...c.customItems, name])],
      }));
  };
  const removeCustomItem = (item: string) =>
    change((c) => ({
      ...c,
      customItems: c.customItems.filter((i) => i !== item),
    }));
  const allItems = [...cabinet.items, ...cabinet.customItems];
  const importGuestCart = () => {
    if (!userId) return;
    try {
      const raw = localStorage.getItem(storageKey());
      const guest = raw ? parseCabinet(JSON.parse(raw)) : null;
      if (guest)
        change((c) => ({
          ...c,
          items: [...new Set([...c.items, ...guest.items])],
          customItems: [...new Set([...c.customItems, ...guest.customItems])],
        }));
      if (guest) setGuestCount(0);
    } catch {
      setStorageError(
        "Could not read the guest cart. It has not been changed.",
      );
    }
  };
  return {
    guestCount,
    importGuestCart,
    cabinet,
    isLoaded,
    isSyncing,
    syncError,
    storageError,
    items: cabinet.items,
    customItems: cabinet.customItems,
    allItems,
    addItem,
    removeItem,
    toggleItem,
    addCustomItem,
    removeCustomItem,
    clearCabinet: () => change(emptyCabinet),
    hasItem: (item: string) => allItems.includes(item),
  };
}

const canonical = (name: string) =>
  ingredientKey(normalizeIngredient(name) ?? name);
export function matchCocktails(cabinetItems: string[]) {
  const owned = new Set(cabinetItems.map(canonical));
  const primarySlugs = new Set(cocktails.map((c) => c.slug));
  const collection = [
    ...cocktails.map((cocktail) => ({
      cocktail,
      path: `/cocktails/${cocktail.slug}`,
    })),
    ...drinks
      .filter((c) => !primarySlugs.has(c.slug))
      .map((cocktail) => ({ cocktail, path: `/drinks/${cocktail.slug}` })),
  ];
  const matches: CocktailMatch[] = collection
    .map(({ cocktail, path }) => {
      const haveIngredients: string[] = [],
        missingIngredients: string[] = [];
      for (const ingredient of cocktail.ingredients) {
        if (/optional/i.test(ingredient.unit ?? "")) continue;
        (owned.has(canonical(ingredient.name))
          ? haveIngredients
          : missingIngredients
        ).push(ingredient.name);
      }
      return {
        path,
        cocktail,
        haveIngredients,
        missingIngredients,
        missingCount: missingIngredients.length,
        canMake: !missingIngredients.length,
      };
    })
    .sort(
      (a, b) =>
        a.missingCount - b.missingCount ||
        a.cocktail.name.localeCompare(b.cocktail.name),
    );
  return {
    canMake: matches.filter((m) => m.canMake),
    almostThere: matches.filter((m) => m.missingCount === 1),
    needMore: matches.filter((m) => m.missingCount > 1),
  };
}
export function filterMatchesBySpirit(
  matches: CocktailMatch[],
  spirit: string | null,
) {
  return spirit
    ? matches.filter((m) => m.cocktail.baseSpirit === spirit)
    : matches;
}
