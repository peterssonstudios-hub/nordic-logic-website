"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { NAV_H, setNavDark } from "./navDark";

/**
 * A full-bleed dark section.
 *
 * The rule this establishes: DARK CHAPTERS RUN EDGE TO EDGE. It is what makes
 * "When a carrier says no" legible as a hierarchy rather than a repeat — two
 * full-bleed dark chapters, one of which opens up around you. The motion stays
 * reserved for the bigger moment instead of becoming the thing both share.
 *
 * The nav inversion is not a flourish, it is a correction: a pale translucent
 * bar sitting on a black field looks like a mistake. Any chapter using this
 * gets it for free while it covers the bar.
 */
export function DarkChapter({
  id,
  children,
  className = "",
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      setNavDark(id, r.top <= 0 && r.bottom > NAV_H);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      setNavDark(id, false);
    };
  }, [id]);

  return (
    <section
      ref={ref}
      id={id}
      className={`scroll-mt-20 ${className}`}
      style={{ background: "var(--surface-dark)" }}
    >
      {children}
    </section>
  );
}
