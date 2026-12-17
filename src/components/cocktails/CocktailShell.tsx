"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandWordmark } from "@/components/BrandWordmark";
import { ModeToggle } from "@/components/ModeToggle";
import s from "./Cocktail.module.css";

export function CocktailShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  return (
    <div className={s.shell}>
      <header className={s.nav}>
        <Link
          href="/cocktails"
          className={s.brand}
          aria-label="SipWiki cocktails"
        >
          <BrandWordmark />
        </Link>
        <ModeToggle />
        <nav aria-label="Cocktail navigation" className={s.navLinks}>
          <Link
            href="/cocktails"
            aria-current={path.startsWith("/cocktails") ? "page" : undefined}
          >
            Discover drinks
          </Link>
          <Link
            href="/liquor-cabinet"
            aria-current={path === "/liquor-cabinet" ? "page" : undefined}
          >
            My bar cart
          </Link>
          <Link href="/party-planner">Party planner</Link>
          <Link href="/account">Account</Link>
        </nav>
      </header>
      <main id="main-content" className={s.main}>
        {children}
      </main>
      <footer className={s.footer}>
        <p>
          Good drinks. Your pace. Alcohol is optional. Never drink and drive.
        </p>
        <div>
          <Link href="/privacy">Privacy</Link> ·{" "}
          <Link href="/terms">Terms</Link> ·{" "}
          <Link href="/quiz/what-cocktail-are-you">Find your drink</Link> ·{" "}
          <Link href="/drinks">More recipes</Link> ·{" "}
          <Link href="/api/catalog/cocktails.json">Recipe data</Link>
        </div>
      </footer>
    </div>
  );
}
