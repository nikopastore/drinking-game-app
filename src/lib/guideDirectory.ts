import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { isThinCityGuideSlug } from "./cityGuides";

// Called during static generation only. One directory supplies both the sitemap and public index.
export function guideSlugs() {
  const root = join(process.cwd(), "src", "app", "guides");
  return readdirSync(root, { withFileTypes: true })
    .filter(
      (d) =>
        d.isDirectory() &&
        /^[a-z0-9-]+$/.test(d.name) &&
        !isThinCityGuideSlug(d.name) &&
        d.name !== "kings-cup-vs-ride-the-bus" &&
        existsSync(join(root, d.name, "page.tsx")),
    )
    .map((d) => d.name)
    .sort();
}
