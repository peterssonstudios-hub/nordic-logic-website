"use client";

import { useEffect } from "react";

/* ═══════════════════ The weight on the scroll ═══════════════════

   Liam's brief, 2026-09-15: the visonstudios.com feel — every section sinking
   rather than snapping, so the page reads as heavier and more deliberate.

   What that actually is: the wheel stops moving the page directly. It moves a
   TARGET, and the page eases toward that target a fraction at a time. The
   result is momentum — the page keeps arriving for a moment after the fingers
   stop, and a flick travels further than it would natively.

   ── IT REALLY SCROLLS, AND THAT IS THE WHOLE DESIGN CONSTRAINT ────────────

   Five sections on this page are scroll-driven, and every one of them reads
   `getBoundingClientRect()` or `scrollY` inside a scroll handler: the map in
   HowItWorks, SplitReveal's paragraph deck, DeniedClaims' pin, DarkChapter's
   nav inversion, AfterFirstMonth. A transform-the-body implementation — the
   other common way to do this — would break all five at once, because the
   document would stop scrolling and their rects would stop moving.

   So this moves the real scroll position with `window.scrollTo`. Scroll events
   fire exactly as they always did, every scrubbed section stays in sync by
   construction, and they inherit the easing for free — which is most of where
   the "sinking" comes from, since their own progress is now eased too.

   ── WHERE IT DELIBERATELY DOES NOTHING ────────────────────────────────────

   TOUCH. Phones and trackpad-less tablets already have momentum, tuned by the
   OS and better than anything here. Hijacking it is how these scripts earn
   their reputation — you get a scroll that fights the thumb and breaks
   overscroll. Pointer-coarse devices are left entirely alone.

   REDUCED MOTION. An eased page is motion the reader did not ask for.

   ANY SCROLL THIS DID NOT CAUSE. Anchor links, keyboard paging, find-in-page,
   focus scrolling and the browser's own restoration all still move the page,
   and the loop resynchronises to them instead of yanking back to a stale
   target. See the note on `onScroll` for how that is detected, and for the
   measured bug that ruled out doing it with a flag. */

/** How much of the remaining distance is covered each frame. Lower is
    heavier. 0.085 lands around 300ms to settle at 60fps, which is slow enough
    to feel deliberate and short enough that a click on a nav anchor does not
    feel like waiting. */
const EASE = 0.085;
/** Below this the animation is over; carrying on writes sub-pixel scrolls that
    never resolve and keeps a rAF alive for the life of the page. */
const EPSILON = 0.12;

export function SmoothScroll() {
  useEffect(() => {
    const canHijack =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHijack) return;

    /* The CSS sets `scroll-behavior: smooth` for anchor links. Left alone it
       would apply to OUR per-frame scrollTo as well — each frame starting its
       own native animation toward a target the next frame moves again, which
       is a page that never catches up. Every write below is explicitly
       `instant`; the CSS rule keeps working for anchors, untouched. */
    let target = window.scrollY;
    let current = target;
    let raf = 0;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const frame = () => {
      raf = 0;
      const diff = target - current;
      if (Math.abs(diff) < EPSILON) {
        current = target;
        return;
      }
      current += diff * EASE;
      window.scrollTo({ top: current, behavior: "instant" });
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onWheel = (e: WheelEvent) => {
      /* Leave the browser's own gestures alone. ctrl+wheel is pinch-zoom on a
         trackpad, and a wheel inside something that scrolls on its own is that
         element's business, not the page's. */
      if (e.ctrlKey || e.defaultPrevented) return;
      if ((e.target as Element | null)?.closest?.("[data-native-scroll]")) return;

      /* deltaMode 1 is lines and 2 is pages — Firefox reports lines for a real
         mouse wheel. Treating those numbers as pixels makes one notch move
         three pixels and the page feel broken rather than heavy. */
      const delta =
        e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;

      e.preventDefault();
      target = Math.min(maxScroll(), Math.max(0, target + delta));
      start();
    };

    /* RESYNC. Anything that moved the page and was not this loop becomes the
       new truth. Without it, clicking a nav anchor scrolls the page and then
       the next wheel notch snaps back to wherever `target` had been left.

       ⚠️ THIS COMPARES POSITIONS, IT DOES NOT SET A FLAG, and the difference is
       not stylistic. The first version raised a `self` boolean immediately
       before each scrollTo and cleared it in this handler. Scroll events are
       ASYNCHRONOUS: any scroll from anywhere else that landed in that window
       was read as ours, cleared the flag and skipped the resync, leaving
       `target` stale. Measured — with the page at y=9151 inside the pinned
       section, one 500px wheel notch sent it to y=2000, because target was
       still holding a value from thousands of pixels earlier.

       Our own write always leaves scrollY within a rounding error of `current`,
       so the position IS the identity. Nothing to get out of step. */
    const onScroll = () => {
      /* 2px, not 0: the browser rounds scrollY to whole or device pixels, and
         at the end of a fling `current` carries a fraction. */
      if (Math.abs(window.scrollY - current) <= 2) return;
      current = window.scrollY;
      target = current;
    };

    /* The document grows and shrinks as sections mount and as pinned wrappers
       size themselves to the viewport, so a target set against the old height
       can end up past the end. */
    const onResize = () => {
      target = Math.min(target, maxScroll());
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
