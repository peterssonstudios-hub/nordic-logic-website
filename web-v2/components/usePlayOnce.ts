"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tracks whether an element has reached the middle of the screen.
 *
 * `replay: false` (the default) latches — it fires once and rests, which is how
 * most of the page behaves. `replay: true` follows the element in and out, so
 * the animation runs again every time the reader comes back to it.
 *
 * `track: true` keeps the observer alive after the latch and reports live
 * visibility as `inView`, for a caller that wants a ONE-TIME entrance and a
 * loop that stops off screen — WhyFigure's case. It costs a render per
 * crossing, so it is opt-in: a latched caller that ignores `inView` should
 * stay disconnected once it has fired.
 */
export function useInView<T extends HTMLElement>({
  rootMargin = "-20% 0px -20% 0px",
  replay = false,
  track = false,
}: { rootMargin?: string; replay?: boolean; track?: boolean } = {}) {
  // A callback ref, not an object ref. HowItWorks renders a different tree
  // either side of the pin breakpoint, so the observed element is swapped out
  // on resize. An effect keyed on the ref object never re-runs for that, and
  // the new element is never observed — the section then sits at opacity 0
  // for good. A callback ref re-attaches every time the node changes.
  const [node, setNode] = useState<T | null>(null);
  const ref = useCallback((el: T | null) => setNode(el), []);
  const [played, setPlayed] = useState(false);
  /* Live visibility, separate from `played`. A latched entrance and a looping
     animation want different answers: the reveal must happen once and stay,
     while a loop should stop costing frames once it is off screen. Callers
     that only want the entrance can ignore this. */
  const [inView, setInView] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (!node || (done.current && !replay && !track)) return;
    if (typeof IntersectionObserver === "undefined") {
      done.current = true;
      setPlayed(true);
      setInView(true);
      return;
    }
    // A plain threshold fires as soon as a fraction of the element clips the
    // edge of the viewport — for a tall section that happens while it is still
    // off screen, so the sequence finishes before anyone scrolls to it and the
    // page looks static. Shrinking the root instead means it fires when the
    // element genuinely reaches the middle of the screen.
    const io = new IntersectionObserver(
      (entries) => {
        const showing = entries.some((e) => e.isIntersecting);
        if (track) setInView(showing);
        if (showing) {
          done.current = true;
          setPlayed(true);
          if (!replay && !track) io.disconnect();
        } else if (replay) {
          // Clearing the class is what lets the CSS animation run again: React
          // removes it, and re-adding it on the way back in restarts the
          // animation from its first frame.
          setPlayed(false);
        }
      },
      { threshold: 0, rootMargin },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [node, rootMargin, replay, track]);

  return { ref, played, inView };
}

/** Fires once, the first time the element scrolls into view, then rests. */
export function usePlayOnce<T extends HTMLElement>(rootMargin?: string) {
  return useInView<T>({ rootMargin });
}
