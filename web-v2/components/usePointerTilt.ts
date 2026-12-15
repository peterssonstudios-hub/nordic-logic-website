"use client";

import { useEffect, useRef } from "react";

/**
 * Writes the pointer's position over an element as CSS custom properties, so
 * the transform itself stays declarative in CSS:
 *
 *   --px  -1 (left)  → 1 (right)
 *   --py  -1 (top)   → 1 (bottom)
 *   --pz   0 (pointer away) → 1 (pointer over)
 *
 * Eased toward the target rather than snapped, and the loop stops as soon as it
 * arrives — a pointer listener that runs a frame callback forever is the usual
 * way this kind of effect quietly costs a page its battery life.
 *
 * Off entirely under `prefers-reduced-motion`, and on anything without a real
 * pointer: a tilt that follows a cursor has nothing to follow on a touchscreen,
 * where `pointermove` only fires mid-drag.
 */
export function usePointerTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let raf = 0;
    let running = false;
    const target = { x: 0, y: 0, z: 0 };
    const now = { x: 0, y: 0, z: 0 };
    const EASE = 0.14;

    const tick = () => {
      let moving = false;
      (["x", "y", "z"] as const).forEach((k) => {
        now[k] += (target[k] - now[k]) * EASE;
        if (Math.abs(target[k] - now[k]) > 0.0015) moving = true;
        else now[k] = target[k];
      });
      el.style.setProperty("--px", now.x.toFixed(4));
      el.style.setProperty("--py", now.y.toFixed(4));
      el.style.setProperty("--pz", now.z.toFixed(4));
      if (moving) raf = requestAnimationFrame(tick);
      else running = false;
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      // the listener element is never itself transformed, so a rect read here
      // is safe — measuring a transformed box is what breaks this kind of code
      const r = el.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      target.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      target.z = 1;
      start();
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      target.z = 0;
      start();
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}
