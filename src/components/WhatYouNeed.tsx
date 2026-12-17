"use client";
import type { Game } from "@/types";
import { getAffiliateLink } from "@/config/monetizationConfig";
import { withAssociateTag } from "@/lib/affiliateUrl";
import { trackEvent } from "@/lib/analytics";
import g from "./games/Games.module.css";
export function WhatYouNeed({ game }: { game: Game }) {
  const materials = game.materials.filter((m) => m !== "no prop");
  const items = materials.flatMap((m) => {
    const p = getAffiliateLink(m);
    return p ? [{ ...p, m }] : [];
  });
  return (
    <section className={g.gear}>
      <h2 className="font-serif text-3xl">What you need</h2>
      {materials.length ? (
        <ul>
          {materials.map((m) => (
            <li className="capitalize" key={m}>
              {m}
            </li>
          ))}
        </ul>
      ) : (
        <p>No props needed.</p>
      )}
      {game.slug === "beer-pong" && (
        <p>
          For two racks, set out 20 cups and two balls. Fill the cups with water
          and keep drinks separate.
        </p>
      )}
      {items.length > 0 && (
        <>
          <h3 className="font-serif text-xl">Missing supplies?</h3>
          <small>
            As an Amazon Associate, SipWiki earns from qualifying purchases.
          </small>
          {items.map((p) => (
            <a
              key={p.m}
              href={withAssociateTag(p.url)}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() =>
                trackEvent(
                  "affiliate_click",
                  "gear-" + p.m.replaceAll(" ", "-"),
                )
              }
            >
              {p.label}
              <span className="block text-sm">Check price on Amazon ↗</span>
            </a>
          ))}
        </>
      )}
    </section>
  );
}
