import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn() }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({
        eq: (column: string, id: string) => ({
          maybeSingle: () => db.read(id),
        }),
      }),
      upsert: db.write,
    }),
  }),
}));
import { useLiquorCabinet } from "./liquorCabinet";
let storage: Map<string, string>;
const record = (items: string[], date = "2026-12-16T12:00:00Z") => ({
  items,
  custom_items: [],
  updated_at: date,
});
beforeEach(() => {
  storage = new Map();
  vi.mocked(localStorage.getItem).mockImplementation(
    (key) => storage.get(key) ?? null,
  );
  vi.mocked(localStorage.setItem).mockImplementation((key, value) => {
    storage.set(key, value);
  });
  db.read.mockReset();
  db.write.mockReset().mockResolvedValue({ error: null });
});
afterEach(() => cleanup());
describe("inventory lifecycle", () => {
  it("imports guest ingredients only on request, merging without replacing either cart", async () => {
    storage.set(
      "sipwiki-liquor-cabinet",
      JSON.stringify({
        items: ["Vodka"],
        customItems: ["Yuzu"],
        updatedAt: "2026-12-17T00:00:00Z",
      }),
    );
    db.read.mockResolvedValue({ data: record(["Gin"]), error: null });
    const { result } = renderHook(() => useLiquorCabinet("alice"));
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.items).toEqual(["Gin"]);
    expect(db.write).not.toHaveBeenCalled();
    act(() => result.current.importGuestCart());
    expect(result.current.items).toEqual(["Gin", "Vodka"]);
    expect(result.current.customItems).toEqual(["Yuzu"]);
    expect(JSON.parse(storage.get("sipwiki-liquor-cabinet")!).items).toEqual([
      "Vodka",
    ]);
    await waitFor(() => expect(db.write).toHaveBeenCalled());
  });
  it("waits for the account read before allowing edits and never uploads an empty hydration state", async () => {
    let resolve!: (value: unknown) => void;
    db.read.mockReturnValue(
      new Promise((r) => {
        resolve = r;
      }),
    );
    const { result } = renderHook(() => useLiquorCabinet("alice"));
    expect(result.current.isLoaded).toBe(false);
    act(() => result.current.addItem("Gin"));
    expect(db.write).not.toHaveBeenCalled();
    await act(async () => resolve({ data: record(["Vodka"]), error: null }));
    expect(result.current.items).toEqual(["Vodka"]);
    expect(db.write).not.toHaveBeenCalled();
    act(() => result.current.addItem("Ginger Beer"));
    await waitFor(() =>
      expect(db.write).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: "alice",
          items: ["Vodka", "Ginger Beer"],
        }),
        { onConflict: "user_id" },
      ),
    );
  });
  it("isolates accounts and ignores a late response from the previous account", async () => {
    let resolveAlice!: (value: unknown) => void;
    db.read.mockImplementation((id) =>
      id === "alice"
        ? new Promise((r) => {
            resolveAlice = r;
          })
        : Promise.resolve({ data: record(["Gin"]), error: null }),
    );
    const { result, rerender } = renderHook(({ id }) => useLiquorCabinet(id), {
      initialProps: { id: "alice" },
    });
    rerender({ id: "bob" });
    await waitFor(() => expect(result.current.items).toEqual(["Gin"]));
    await act(async () =>
      resolveAlice({ data: record(["Vodka"]), error: null }),
    );
    expect(result.current.items).toEqual(["Gin"]);
    expect(db.write).not.toHaveBeenCalled();
    expect(storage.has("sipwiki-liquor-cabinet:user:alice")).toBe(false);
  });
  it("preserves the guest cart and pauses account writes after a failed remote load", async () => {
    storage.set(
      "sipwiki-liquor-cabinet",
      JSON.stringify({
        items: ["Vodka"],
        customItems: ["Yuzu"],
        updatedAt: "2026-12-17T00:00:00Z",
      }),
    );
    db.read.mockResolvedValue({ data: null, error: { message: "offline" } });
    const { result, rerender } = renderHook(
      ({ id }: { id: string | null }) => useLiquorCabinet(id),
      { initialProps: { id: null as string | null } },
    );
    await waitFor(() => expect(result.current.items).toEqual(["Vodka"]));
    rerender({ id: "alice" });
    await waitFor(() =>
      expect(result.current.syncError).toContain("writes are paused"),
    );
    expect(result.current.items).toEqual([]);
    act(() => result.current.addItem("Gin"));
    expect(db.write).not.toHaveBeenCalled();
    expect(
      JSON.parse(storage.get("sipwiki-liquor-cabinet")!).customItems,
    ).toEqual(["Yuzu"]);
  });
});
