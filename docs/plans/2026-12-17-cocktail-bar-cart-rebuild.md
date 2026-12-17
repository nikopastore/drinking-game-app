# Cocktail and bar-cart rebuild

Requested 2026-12-17. Existing Next.js/Vercel/Supabase project; no hosting migration.

## Goal

Replace the cocktail library, category pages, recipe experience and liquor cabinet with an image-led, streaming-inspired interface. Keep familiar browsing rails, but preserve a searchable library and direct links; motion and restrained CSS depth must not obstruct recipes, accessibility or mobile performance. Preserve user inventories, favorites, routes, and privileged API/consent checks.

## Research and constraints

- Existing cocktail photographs are usable; the glossy game-poster asset style is not the direction for this module.
- Streaming rails suit browsing, but they cannot be the only way to find recipes. Provide search, spirit/zero-proof filters, explicit counts and a full grid.
- Use transforms/opacity and respect reduced-motion preferences; no scroll hijacking, mandatory WebGL, or autoplay audio. [Motion guidance](https://web.dev/articles/prefers-reduced-motion).
- Public recipe content needs accurate visible ingredients/instructions, canonical URLs and matching Recipe markup. Agent interfaces complement, not replace, normal SEO. No first-ranking guarantees. [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
- User reports zero affiliate sales. No measured revenue uplift can be claimed. GSC Wizard access is subscription-blocked; HYPD is connected but requires property selection by the user.
- Current dependency audit flags four production package entries (cross-spawn, DOMPurify, semver, ws); compatibility-preserving updates require regression verification.

## Work packages

1. Establish coherent cocktail-specific tokens, navigation, cards and horizontal rails.
2. Rebuild library and category routes with real catalogue data and effective search/filters.
3. Rebuild recipe pages: batch quantity controls, oz/ml display, ingredient checklist, practical instructions, sharing/printing, favorites and relevant bar tools.
4. Rebuild cabinet: restrained dimensional bottle display, clear ingredient controls, accurate ready/almost-ready matches, local persistence and safe existing account sync.
5. Expose read-only, canonical catalogue/recipe JSON and clear machine-readable discovery; remove inaccurate dietary/equipment claims from Recipe markup.
6. Repair crawl-resource rules and validate scope-appropriate SEO without weakening private inventory or privileged APIs.
7. Verify unit/integration tests, inventory lifecycle, browser flows, phone layouts, reduced-motion behavior, web/mobile builds and production dependency audit.
8. Stage and test production, merge only the verified tree, promote, verify live paths and report residual limitations.

## Remaining wider-site audit findings

- Game poster images contain baked-in labels/buttons and are cropped into incompatible landscape cards. Replace in a separate games pass.
- Affiliate CTA visibility depends on hover in marketplace cards; several in-guide affiliate placements are not tracked.
- Product prices and popularity badges are hard-coded. Review current Associates pricing rules and evidence for merchandising claims.
- Buying-guide testing claims and hard-coded review counts need evidence or removal.
- Checked-in SQL/RPC allowlists omit finder telemetry names that the frontend emits; validate the live schema before trusting analytics.
- Placeholder ads precede useful guide content. Remove empty blocks rather than monetize hypothetical inventory.
- FAQ rich results are no longer shown in Google Search; do not sell FAQ markup as a ranking strategy. [Current Google documentation updates](https://developers.google.com/search/updates).

## Revenue experiments (not forecasts)

Prioritize context-specific equipment recommendations and measurable outbound clicks before more catalogue products. Test a one-time downloadable host kit before subscriptions; occasional party usage may not sustain recurring billing. Later test venue licensing/sponsorship with real demand, clear disclosure, and no fabricated endorsements. Commission revenue depends on eligible traffic, outbound CTR, merchant conversion, order value and category rate—not visual polish alone.
