"use client";
import { useRef, type ReactNode } from "react";
import s from "./Cocktail.module.css";
export function CocktailRail({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    track.current?.scrollBy({
      left: direction * track.current.clientWidth * 0.8,
      behavior: reduced ? "instant" : "smooth",
    });
  }
  return (
    <section className={s.section}>
      <div className={s.sectionHead}>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className={s.unitButtons}>
          <button
            aria-label={`Scroll ${title} backward`}
            onClick={() => move(-1)}
          >
            ←
          </button>
          <button
            aria-label={`Scroll ${title} forward`}
            onClick={() => move(1)}
          >
            →
          </button>
        </div>
      </div>
      <div
        ref={track}
        className={s.rail}
        tabIndex={0}
        role="region"
        aria-label={`${title}, scroll to browse`}
      >
        {children}
      </div>
    </section>
  );
}
