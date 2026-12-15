"use client";

import { useEffect, useRef, useState } from "react";
import s from "./HeroTitle.module.css";
import {
  createWavefront,
  easeOut,
  measureLines,
  paintWavefront,
  resolveWavefront,
  splitWords,
} from "./charWavefront";

/* The hero headline, assembled a character at a time.

   Same wavefront as the intro paragraphs, the "When a carrier says no."
   heading and the five row titles in "Where the money hides" — blur and
   opacity swept across the characters, each line rising as the sweep reaches
   it. See charWavefront.ts for the numbers and where they were measured.

   ── THREE THINGS IT DOES DIFFERENTLY, ALL OF THEM LIAM'S BRIEF ────────────

   ONCE, ON LOAD. Every other use is driven by arrival — a scrub, or an
   IntersectionObserver. The hero is already on screen when the page opens, so
   there is nothing to arrive: it plays on mount and never again.

   NO HOVER. The row titles replay on hover because they are a list you point
   at. A headline is not something you point at, and a headline that
   re-assembles under the cursor is a headline that will not sit still.

   BOTH HALVES IN ONE SWEEP. The lead and the quiet half are one element with
   two alphas — that is the two-tone device — so one wavefront crosses both and
   the quiet half is simply the part of it that resolves to 0.55. Sweeping them
   separately would make the heading two objects.

   ⚠️ THE CLASS STRINGS ARE COPIED FROM `Heading` level 1, because Heading does
   not expose them and it renders plain text nodes, which have nothing to
   animate per character. If the hero's type scale moves there, it has to move
   here too — nothing enforces it. Same note as SplitHeading in
   DeniedClaims.tsx, which is the other place this trade was made. */

/** Longer than the 620ms the row titles take. This is display type at 44px and
    the sweep has to cross far more of the screen; at 620 it reads as a flicker
    rather than as something being written. */
const HERO_MS = 1050;

function Words({ text }: { text: string }) {
  return (
    <>
      {splitWords(text).map(({ word, chars }, w, arr) => (
        <span key={`${w}-${word}`}>
          <span className={s.word}>
            {chars.map((ch, c) => (
              <span key={c} className={s.char} data-c="">
                {ch}
              </span>
            ))}
          </span>
          {w < arr.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

/* `quiet` is optional since 2026-09-19: the centred hero (notion.com's layout)
   sets its second line as its own element, because it carries the rotating
   error pill, which is not text the wavefront can sweep. `display` switches the
   level-1 type up to the centred hero's scale.

   2026-12-05, Liam: "the title can be bigger." 76 → 96px at the widest
   (88 from 1024, where 96 would run the 980px column to its edge), one step
   up at every width below, tracking tightened to -0.04em as display type
   wants at this size. One line on desktop, two balanced lines on a phone. */
export function HeroTitle({
  lead,
  quiet,
  display = false,
}: {
  lead: string;
  quiet?: string;
  display?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  /* Characters rest hidden only once we know we will drive them, so reduced
     motion and a failed hydration both leave a plain, readable headline. */
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const w = createWavefront(el);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resolveWavefront(w);
      return;
    }
    setArmed(true);

    let raf = 0;
    /* ⚠️ THE SWEEP STARTS NOW, NOT WHEN THE FONT REPORTS READY.

       It was gated on `document.fonts.ready.then(start)` and the headline never
       animated at all — 54 characters left at opacity 0 with no inline style
       ever written, on a page where `document.fonts.status` was already
       "loaded". Whatever the cause, hanging the only entry point on a promise
       means one thing not resolving leaves the hero permanently invisible,
       which is the worst failure this page has available.

       So it runs immediately, and the font is handled by RE-MEASURING when it
       lands. Lines are not elements — they are characters sharing an offsetTop
       — so a late font changes the grouping, not the sweep. Re-measuring mid
       flight is safe: the next frame simply reads the new line map. */
    measureLines(w);
    const t0 = performance.now();
    const tick = () => {
      const e = Math.min(1, (performance.now() - t0) / HERO_MS);
      paintWavefront(w, easeOut(e));
      if (e < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    document.fonts?.ready
      .then(() => measureLines(w))
      .catch(() => {});

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <h1
      ref={ref}
      className={`${s.title} ${armed ? s.armed : ""} font-display font-medium text-balance text-ink ${
        display
          ? "leading-[1.0] tracking-[-0.04em] text-[46px] sm:text-[66px] lg:text-[88px] xl:text-[96px]"
          : "leading-[1.1] tracking-[-0.025em] text-[31px] sm:text-[38px] lg:text-[44px]"
      }`}
    >
      <Words text={lead} />
      {quiet ? (
        <span className="quiet-block mt-3 text-[18px] leading-[1.3] tracking-[-0.01em] sm:text-[21px] lg:text-[24px]">
          <Words text={quiet} />
        </span>
      ) : null}
    </h1>
  );
}
