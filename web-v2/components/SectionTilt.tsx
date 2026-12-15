"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";

/**
 * ONE cursor for the whole section.
 *
 * Every card used to own a pointer listener and a frame loop, which meant five
 * independent perspectives — the camera in five places at once. That is five
 * dioramas, not one space, and it is why only the card under the cursor ever
 * moved. This shares a single cursor across all of them, so the section reads
 * as one room with things at different distances in it.
 *
 * It writes the same three properties the per-card version did, so the CSS on
 * the artwork is unchanged:
 *
 *   --px  -1 → 1   horizontal direction from THIS card to the cursor
 *   --py  -1 → 1   vertical, likewise
 *   --pz   0 → 1   how strongly this card should respond at all
 *
 * The values are already weighted by distance before they are written, which is
 * the part that matters: if all five responded equally the grid would read as
 * one rigid plane tilting — the page wobbling — and that destroys the depth it
 * is meant to create. Near cards move, far cards barely do, and THAT is the
 * effect. Still no transform is ever set from JS.
 */

type Register = (el: HTMLElement) => () => void;
const Ctx = createContext<Register | null>(null);

export const useTiltStage = () => useContext(Ctx);

/** full response within this of a card's centre, tapering to near-zero past the far one.
    Measured against the built grid, not guessed: at 1440px the five cards' centres
    span up to 821px corner to corner (adjacent cards sit ~380-470px apart). FAR used
    to be 700 — inside that span — so the two farthest cards were already clamped to
    exactly 0, which is what read as "only the card under the cursor moves". 1000
    keeps the falloff still falling at the true maximum distance (~23% response left
    at 821px) instead of hitting its floor before the grid runs out. */
const NEAR = 220;
const FAR = 1000;
const EASE = 0.13;
/** the card actually under the cursor gets a little extra, so hovering still reads */
const HOVER_BOOST = 1.4;

const clamp = (n: number, a: number, b: number) => (n < a ? a : n > b ? b : n);

export function SectionTilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stages = useRef<Set<HTMLElement>>(new Set());

  const register = useCallback<Register>((el) => {
    stages.current.add(el);
    return () => {
      stages.current.delete(el);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const now = new WeakMap<HTMLElement, { x: number; y: number; z: number }>();
    const cursor = { x: 0, y: 0, inside: false };
    let raf = 0;
    let running = false;

    const tick = () => {
      let moving = false;

      stages.current.forEach((el) => {
        // the stage itself is never transformed — only its children are — so a
        // rect read here is safe. Measuring a transformed box is what breaks
        // this kind of code.
        const r = el.getBoundingClientRect();
        const dx = cursor.x - (r.left + r.width / 2);
        const dy = cursor.y - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy);

        let w = cursor.inside ? clamp(1 - (dist - NEAR) / (FAR - NEAR), 0, 1) : 0;
        const over =
          cursor.inside &&
          cursor.x >= r.left &&
          cursor.x <= r.right &&
          cursor.y >= r.top &&
          cursor.y <= r.bottom;
        if (over) w = Math.min(HOVER_BOOST, w * HOVER_BOOST);

        // normalised against the card's own size, so a big card and a small one
        // reach full deflection at the same relative offset
        const tx = clamp(dx / (r.width * 0.9), -1, 1) * w;
        const ty = clamp(dy / (r.height * 0.9), -1, 1) * w;

        const cur = now.get(el) ?? { x: 0, y: 0, z: 0 };
        (["x", "y", "z"] as const).forEach((k) => {
          const t = k === "x" ? tx : k === "y" ? ty : w;
          cur[k] += (t - cur[k]) * EASE;
          if (Math.abs(t - cur[k]) > 0.0015) moving = true;
          else cur[k] = t;
        });
        now.set(el, cur);

        el.style.setProperty("--px", cur.x.toFixed(4));
        el.style.setProperty("--py", cur.y.toFixed(4));
        el.style.setProperty("--pz", cur.z.toFixed(4));
        // clamped copy for the lift shadow: --pz overshoots to 1.4 on the card
        // under the cursor, which would push the shadow past §9's 8% ceiling
        el.style.setProperty("--ps", Math.min(cur.z, 1).toFixed(4));
      });

      if (moving) raf = requestAnimationFrame(tick);
      else running = false;
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    /* On window, not on this section's own root. A listener scoped to the root
       only ever knows the cursor exists once it has crossed into the section's
       own box — so every card sat at exactly 0 right up to that instant, and the
       whole grid then jumped straight to whatever the distance formula gave it,
       which reads as a snap rather than an approach. Cursor position in viewport
       coordinates is the same number regardless of which element is listening;
       moving the listener to window only changes when it starts knowing where
       the cursor is, and the distance falloff above already does the job of
       making a far-off cursor read as near-zero. */
    const onMove = (e: PointerEvent) => {
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.inside = true;
      start();
    };
    /* mouseleave on the document root, not pointerleave on the section — this
       fires only when the pointer actually leaves the browser viewport, which is
       the one case distance alone cannot express (there is no "last known
       position" once the cursor is gone). Everywhere else, cards simply fall
       off with distance as the cursor moves away. */
    const onLeave = () => {
      cursor.inside = false;
      start();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <Ctx.Provider value={register}>
      <div ref={rootRef} className={className}>
        {children}
      </div>
    </Ctx.Provider>
  );
}
