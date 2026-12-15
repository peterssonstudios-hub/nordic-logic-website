"use client";

import { useEffect, useRef } from "react";
import s from "./SplitReveal.module.css";
import { Container } from "./ui";
/* The entrance numbers moved to charWavefront.ts when "When a carrier says no"
   took the same reveal. They are imported rather than copied for the reason
   stated a few lines below about --start and --scrub: the same two numbers in
   two files is how they drift. The per-paragraph loop below still owns the
   handover state, so only the constants are shared today. */
import { MAX_BLUR, SHIFT_EM, RISE_EM, LINE_BAND, BAND, easeOut, clamp01 } from "./charWavefront";

/* ═══════════════ Sequential paragraph reveal, one at a time ═══════════════

   One paragraph on screen at a time, centred. Scroll assembles it, holds it,
   then carries it up and out while the next one assembles below.

   ── THE TWO HALVES ARE DELIBERATELY DIFFERENT ────────────────────────────
   IN, PER CHARACTER. Each character runs filter: blur(20px) → 0, opacity
   0 → 1 and a short X shift, swept by a wavefront, with each LINE rising into
   place as the sweep reaches it. Reference for the blur and opacity is
   bendingspoons.com, read off their live page; the X shift and the line rise
   are ours.

   OUT, AS ONE UNIT. The whole paragraph fades, blurs and travels upward as a
   single object — no wavefront, no per-character work.

   That asymmetry is the point rather than an inconsistency. On the way in the
   reader is watching a sentence ASSEMBLE, so granularity is the effect. Once
   it has been read it is one thing, and taking it apart again to remove it
   would undo the assembly the entrance just performed. A thought arrives in
   pieces and leaves whole.

   It is also most of the cost. Per-character work happens only while a
   paragraph is entering — one paragraph at a time — and the exit is three
   style writes on one element instead of several hundred.

   ── THE DIRECTION NEVER REVERSES ──────────────────────────────────────────
   A paragraph enters travelling up and leaves by CONTINUING up; it never sinks
   back the way it came. A reversing exit reads as undo, a continuing one as
   progression — Material's rule for motion hierarchy. It also means that during
   a handover the outgoing paragraph is above centre while the incoming one is
   still assembling below it, so two blocks sharing one grid cell are never
   superimposed.

   ONE SIGNED NUMBER DRIVES ALL OF IT: d, the distance from a paragraph's own
   moment, negative before and positive after. d < 0 is the entrance and runs
   the wavefront; d > 0 is the exit and moves the block. There is no separate
   "am I entering or leaving" flag to fall out of step with the geometry. */

/* ── pacing ────────────────────────────────────────────────────────────────
   BOTH NUMBERS LIVE IN THE CSS and are read from it, so the pin's height and
   the progress curve are the same two numbers by construction. Hardcoding them
   in two files is exactly how a pin ends up longer than the animation inside
   it — the bug commit 93d1ab6 was written to fix.

   --start  where the sequence begins, as a fraction of the viewport, measured
            as the pin wrapper's top. 0.6 means it starts while the section is
            still rising into view, so it never arrives blank.
   --scrub  how far the section holds pinned after it covers the screen. */
const FALLBACK_START = 0.6;
const FALLBACK_SCRUB = 1.5;

/** the window a line rises over. Wider than BAND on purpose: a line that
    snapped up in the same distance a character resolves would read as one jolt
    instead of a character arriving on a line still coming to rest. */
/** How many characters are mid-transition at once — the width of the wavefront,
    and the single lever on this effect's cost: every character inside the band
    carries BOTH a blur and a transform, and a filter on a moving element
    re-rasterises each frame. 26 with blur alone measured p90 17.6ms; adding the
    X shift took the same band to p90 24.9ms with two frames over 33ms. At 18 it
    is back inside frame budget, and the tighter front reads better anyway. */

/** Where the first paragraph is fully centred, as a fraction of the run.

    NOT 0 — at p = 0 the first paragraph must already be invisible, or it sits
    part-assembled on screen through the whole approach.

    0.34, RAISED FROM 0.16. At 0.16 the first paragraph began assembling at
    p ≈ 0.007 — immediately — so its reveal played while the section was still
    sliding up into view. Two motions at once, and the one worth watching is
    the one you cannot follow: the reader never actually sees the first
    paragraph assemble, which is the effect the whole section is built on.

    At 0.34 it begins at p ≈ 0.22 and completes at ≈ 0.31, while the section
    covers the screen at ≈ 0.25 — so the reveal straddles the arrival and most
    of it plays against a settled background. */
const LEAD = 0.34;
/** How much of the run is left after the LAST paragraph settles. A deliberate
    hold, not dead scroll: the closing line is the one the reader should finish
    on, so it sits resolved while the pin releases. */
const TAIL = 0.1;

/** |d| within which a paragraph is fully resolved — its moment on screen. */
const HOLD = 0.18;
/** |d| at which it is completely gone. EDGE > 0.5 on purpose, so paragraphs
    overlap slightly at the handover. */
const EDGE = 0.62;

/** Position eases while opacity stays linear. That mismatch is the "snap": a
    character covers most of its distance early and settles the last of it
    slowly, instead of sliding at a constant rate. */

export function SplitReveal({
  paragraphs,
  className = "",
}: {
  paragraphs: string[];
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  /* JSON rather than a joined string: no separator to pick, and no control
     character in the source. This file used to carry a literal NUL here, which
     made it a binary file to git — every commit touching it showed
     "Bin 10714 -> 12215 bytes" instead of a diff. */
  const key = JSON.stringify(paragraphs);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    /* Reduced motion: the CSS already resolves every character and un-stacks
       the deck into normal flow, so the only correct action is to do nothing.
       Writing inline styles here would override that rule and reintroduce the
       animation it exists to prevent. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const blocks = Array.from(wrap.querySelectorAll<HTMLElement>("[data-p]"));
    const segs = Array.from(wrap.querySelectorAll<HTMLElement>("[data-seg]"));
    if (!blocks.length) return;

    const n = blocks.length;
    const gap = n > 1 ? (1 - LEAD - TAIL) / (n - 1) : 1;

    /* Per paragraph: its characters, their last written values, and the line
       each one sits on. Kept per paragraph rather than in one flat index space
       because each paragraph now runs its own wavefront. */
    const chars = blocks.map((b) => Array.from(b.querySelectorAll<HTMLElement>("[data-c]")));
    const lastV = chars.map((c) => new Float32Array(c.length).fill(-1));
    const lastY = chars.map((c) => new Float32Array(c.length).fill(-1));
    let lineOf = chars.map((c) => new Int32Array(c.length));
    let lineFirst: number[][] = chars.map(() => []);

    /* LINES ARE NOT ELEMENTS. A paragraph wraps naturally, so a visual row
       exists only as a set of characters sharing an offsetTop. They are grouped
       by measuring, and re-grouped whenever the measurement could have changed.

       offsetTop rather than getBoundingClientRect().top — it is unaffected by
       the transforms this script applies, so a measure taken mid-animation
       still returns the resting layout. */
    const measureLines = () => {
      for (let i = 0; i < n; i++) {
        const cs = chars[i];
        const first: number[] = [];
        let top = Number.NaN;
        for (let c = 0; c < cs.length; c++) {
          const t = cs[c].offsetTop;
          if (Number.isNaN(top) || Math.abs(t - top) > 2) {
            top = t;
            first.push(c);
          }
          lineOf[i][c] = first.length - 1;
        }
        lineFirst[i] = first;
      }
    };

    /* Terminal state for every character in a paragraph: fully resolved, no
       filter, no transform. Used before an exit, because the block can only
       travel as one object if its characters have stopped moving inside it. */
    const resolveChars = (i: number) => {
      const cs = chars[i];
      for (let c = 0; c < cs.length; c++) {
        if (lastV[i][c] === 1 && lastY[i][c] === 0) continue;
        lastV[i][c] = 1;
        lastY[i][c] = 0;
        const el = cs[c];
        el.style.opacity = "1";
        el.style.filter = "none";
        el.style.transform = "none";
      }
    };

    /* The wavefront, local to one paragraph. `enter` runs 0 → 1 across its
       entrance. */
    const paintChars = (i: number, enter: number) => {
      const cs = chars[i];
      /* The head runs past the end by BAND so the final character still gets a
         full transition rather than snapping in at enter = 1. */
      const head = enter * (cs.length + BAND);

      /* One rise value per line, keyed off the wavefront reaching that line's
         FIRST character — so a row starts lifting as the sweep arrives and is
         still settling while its later characters resolve onto it. */
      const lf = lineFirst[i];
      const rise = new Float32Array(lf.length);
      for (let L = 0; L < lf.length; L++) {
        const lv = clamp01((head - lf[L]) / LINE_BAND);
        rise[L] = (1 - easeOut(lv)) * RISE_EM;
      }

      for (let c = 0; c < cs.length; c++) {
        const v = clamp01((head - c) / BAND);
        const y = rise[lineOf[i][c]];
        if (v === lastV[i][c] && y === lastY[i][c]) continue;
        lastV[i][c] = v;
        lastY[i][c] = y;
        const el = cs[c];
        el.style.opacity = String(v);
        /* "none", NOT "" — clearing an inline value drops the character back
           onto the stylesheet rule, which is the HIDDEN start state. It is also
           the right terminal value on its own merits: unlike blur(0) it keeps
           no compositing layer and creates no backdrop root. */
        el.style.filter = v === 1 ? "none" : `blur(${((1 - v) * MAX_BLUR).toFixed(2)}px)`;
        /* "none" only once BOTH motions have finished. A character can be fully
           resolved while the line it sits on is still rising, and zeroing the
           transform then would drop it into place ahead of its own row. */
        const x = (1 - easeOut(v)) * SHIFT_EM;
        el.style.transform =
          x === 0 && y === 0 ? "none" : `translate(${x.toFixed(4)}em, ${y.toFixed(4)}em)`;
      }
    };

    /* -1 unset, 0 off, 1 entering/holding, 2 exiting. Only used to avoid
       rewriting a block's own three properties every frame. */
    const phase = new Int8Array(n).fill(-1);
    const lastSeg = new Float32Array(segs.length).fill(-1);
    let raf = 0;

    const paint = () => {
      raf = 0;

      /* The PIN WRAPPER, not the text. The sticky child holds still, so its
         rect cannot say how far through the sequence the reader is; the
         wrapper's top going negative can, and does. */
      const pin = wrap.parentElement;
      if (!pin) return;
      const r = pin.getBoundingClientRect();
      const vh = window.innerHeight;

      const cs = getComputedStyle(pin);
      const start = (parseFloat(cs.getPropertyValue("--start")) || FALLBACK_START) * vh;
      const scrub = (parseFloat(cs.getPropertyValue("--scrub")) || FALLBACK_SCRUB) * vh;

      const p = clamp01((start - r.top) / (start + scrub));

      for (let i = 0; i < n; i++) {
        let d = (p - (LEAD + i * gap)) / gap;

        /* The last paragraph never leaves. Clamping its distance at 0 freezes
           it the instant it lands, so the pin releases on a full screen rather
           than an empty one. */
        if (i === n - 1 && d > 0) d = 0;

        const block = blocks[i];

        if (d <= -EDGE || d >= EDGE) {
          if (phase[i] !== 0) {
            phase[i] = 0;
            block.style.opacity = "0";
            block.style.filter = "none";
            block.style.transform = "none";
          }
          continue;
        }

        if (d > HOLD) {
          /* EXIT — the block moves as one object. Its characters are held at
             their terminal values so nothing shifts inside it while it goes. */
          resolveChars(i);
          const e = clamp01((d - HOLD) / (EDGE - HOLD));
          phase[i] = 2;
          block.style.opacity = (1 - e).toFixed(4);
          block.style.filter = `blur(${(e * MAX_BLUR).toFixed(2)}px)`;
          block.style.transform = `translateY(${(-easeOut(e) * RISE_EM).toFixed(4)}em)`;
          continue;
        }

        /* ENTERING or HOLDING — the block itself is inert and the characters
           carry the whole effect. */
        if (phase[i] !== 1) {
          phase[i] = 1;
          block.style.opacity = "1";
          block.style.filter = "none";
          block.style.transform = "none";
        }
        paintChars(i, d >= -HOLD ? 1 : clamp01((d + EDGE) / (EDGE - HOLD)));
      }

      /* Each segment is one paragraph's stretch of the run, and its BOUNDARIES
         COME FROM THE SAME CONSTANTS the paragraphs are placed with — the
         midpoints between neighbouring moments — so a segment fills exactly
         while its own paragraph is on screen. Deriving them from LEAD, TAIL and
         gap rather than cutting the bar into equal quarters is what stops the
         indicator and the text disagreeing: retune the pacing and both move
         together, because there is one source for both.

         The first and last segments run to the ends of the track rather than to
         a midpoint, so the bar starts empty and finishes full. scaleX rather
         than width: a transform does not lay out. */
      for (let i = 0; i < segs.length; i++) {
        const from = i === 0 ? 0 : LEAD + (i - 0.5) * gap;
        const to = i === segs.length - 1 ? 1 : LEAD + (i + 0.5) * gap;
        const v = Number(clamp01((p - from) / (to - from)).toFixed(3));
        if (v === lastSeg[i]) continue;
        lastSeg[i] = v;
        segs[i].style.transform = `scaleX(${v})`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onResize = () => {
      measureLines();
      onScroll();
    };

    /* Measure and paint once on mount: the section may already be in view on
       load, or the reader may arrive at an anchor below it, and no scroll event
       is coming in either case.

       Then measure again once webfonts have settled. The display face changes
       glyph widths, which changes where the text wraps, which changes every
       line membership — measuring only before that lands groups characters by
       the fallback font's line breaks. */
    measureLines();
    paint();
    document.fonts?.ready.then(onResize).catch(() => {});

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [key]);

  return (
    /* TWO ELEMENTS, and both are load-bearing. The outer one is the scroll
       distance — viewport plus scrub — and the inner one is what sticks to the
       top and holds still while that distance passes underneath. */
    <div className={`${s.pin} ${className}`}>
      <div ref={wrapRef} className={`${s.armed} ${s.sticky}`}>
        <Container>
          {/* THE ACCESSIBLE COPY IS REAL PARAGRAPHS, in order, always present.
              The split markup is aria-hidden — without that a screen reader
              announces several hundred single characters one at a time, which
              is not a degraded experience but an unusable one. */}
          <div className="sr-only">
            {paragraphs.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>

          {/* Every paragraph occupies the SAME grid cell, which is what makes
              them replace each other in place. Grid rather than absolute
              positioning on purpose: absolute centring needs a translate, and
              translate is the property the exit animates.

              THE TEXT IS SPLIT DURING RENDER, not in an effect. Splitting on
              the client would ship plain paragraphs and then replace them with
              several hundred spans after hydration — a reflow of the largest
              text on the page, visible as a jump. */}
          <div className={s.deck} aria-hidden="true">
            {paragraphs.map((t, pi) => (
              <p key={pi} className={s.para} data-p={pi}>
                {t.split(" ").map((word, w, arr) => (
                  <span key={w}>
                    <span className={s.word}>
                      {Array.from(word).map((ch, c) => (
                        <span key={c} className={s.char} data-c="">
                          {ch}
                        </span>
                      ))}
                    </span>
                    {w < arr.length - 1 ? " " : null}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </Container>

        {/* ONE SEGMENT PER PARAGRAPH, not one continuous bar.

            A single bar answers "how far through the section am I". Segments
            answer "how many statements are there, which one am I on, and how
            much of it is left" — three questions, in the same 2px of height.
            It also makes the pin's length legible BEFORE you commit to it,
            which is the thing a long pinned section owes the reader.

            Derived from `paragraphs`, so a fifth statement gets a fifth
            segment without anyone remembering to add one. */}
        {/* THE TRACK SITS IN A CONTAINER, so it takes the page's own gutters
            rather than carrying a width of its own. It used to be
            `min(360px, 62vw)` centred, which agreed with the text's column at
            no width in particular and drifted from it at every other. Inside
            Container its ends line up with the same edges every heading on the
            page starts and stops at, and they stay lined up if the container
            or its padding ever changes. */}
        <div className={s.progressWrap} aria-hidden="true">
          <Container>
            <div className={s.progress}>
              {paragraphs.map((_, i) => (
                <span key={i} className={s.seg}>
                  <span className={s.segFill} data-seg={i} />
                </span>
              ))}
            </div>
          </Container>
        </div>
      </div>
    </div>
  );
}
