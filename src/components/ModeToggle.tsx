"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMode } from "@/contexts/ModeContext";
import s from "./SectionSwitch.module.css";
export function ModeToggle() {
  const path = usePathname();
  const { mode, setMode } = useMode();
  const active =
    path.startsWith("/cocktails") ||
    path.startsWith("/drinks") ||
    path === "/quiz/what-cocktail-are-you" ||
    path === "/liquor-cabinet"
      ? "cocktails"
      : path.startsWith("/games")
        ? "games"
        : mode;
  return (
    <nav className={s.switch} aria-label="SipWiki sections">
      <Link
        href="/games"
        aria-current={active === "games" ? "page" : undefined}
        onClick={() => setMode("games")}
      >
        Games
      </Link>
      <Link
        href="/cocktails"
        aria-current={active === "cocktails" ? "page" : undefined}
        onClick={() => setMode("cocktails")}
      >
        Cocktails
      </Link>
    </nav>
  );
}
export function ModeToggleCompact() {
  return <ModeToggle />;
}
