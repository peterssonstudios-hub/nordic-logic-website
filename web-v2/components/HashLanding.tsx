"use client";

import { useEffect } from "react";

/* ═══════════ Landing on a #section from another page ═══════════

   2026-09-28, with the footer sitemap: its links go to sections on other
   pages ("/how-it-works#why"). The browser jumps to the anchor as soon as the
   HTML arrives, but several sections above the anchors size themselves after
   hydration — the stacked cards, the pinned denial section, the fonts — so
   the jump landed thousands of pixels off. Once fonts and layout have
   settled, this scrolls to the anchor again, instantly; scroll-mt-20 on the
   sections keeps the heading clear of the sticky nav. SmoothScroll resyncs
   to any scroll it did not cause, so the two do not fight. */
export function HashLanding() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const land = () =>
      document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" });
    let t = 0;
    const ready = document.fonts?.ready ?? Promise.resolve();
    ready.then(() => {
      requestAnimationFrame(() => {
        land();
        /* Once more after late layout (pins measure on their first frames). */
        t = window.setTimeout(land, 450);
      });
    });
    return () => clearTimeout(t);
  }, []);
  return null;
}
