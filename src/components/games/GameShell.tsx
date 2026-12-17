import Link from "next/link";
import { BrandWordmark } from "../BrandWordmark";
import { ModeToggle } from "../ModeToggle";
import s from "../cocktails/Cocktail.module.css";
import g from "./Games.module.css";
export function GameShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={s.shell + " " + g.games}>
      <header className={s.nav}>
        <Link href="/games" aria-label="SipWiki games">
          <BrandWordmark />
        </Link>
        <ModeToggle />
        <nav aria-label="Game navigation" className={s.navLinks}>
          <Link href="/games#library">All games</Link>
          <Link href="/spin">Spin</Link>
          <Link href="/shop">Gear</Link>
          <Link href="/favorites">Favorites</Link>
          <Link href="/account">Account</Link>
        </nav>
      </header>
      <main className={s.main} id="main-content">
        {children}
      </main>
      <footer className={s.footer}>
        <p>
          Alcohol is optional. Play for points, take breaks and let anyone pass.
        </p>
        <nav className={g.links} aria-label="More from SipWiki">
          {Object.entries({
            "/games": "Games",
            "/tv-games": "TV games",
            "/guides": "Guides",
            "/party-planner": "Party planner",
            "/recent": "Recent",
            "/search": "Search",
            "/submit": "Submit a game",
            "/privacy": "Privacy",
            "/terms": "Terms",
            "/api/catalog/games.json": "Game data",
          }).map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
