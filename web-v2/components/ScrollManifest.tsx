"use client";

import { useEffect, useRef, useState } from "react";
import s from "./ScrollManifest.module.css";
import { Container } from "./ui";
import {
  BAND,
  createWavefront,
  measureLines,
  paintWavefront,
  resolveWavefront,
  type WavefrontState,
} from "./charWavefront";

/* ═══════════ The manifest — one text, read as you scroll ═══════════

   2026-09-19, Liam, replacing SplitReveal (still in the tree for reference).
   The pinned version held the page for four separate statements, one at a
   time, with a progress bar to say how long the hold was. Now:

     NOT STICKY. An ordinary section in the page's own scroll.
     ONE TEXT LAYER. A single paragraph element; the four statements are runs
       inside it, set as blocks with space between them, so the layout is the
       one the four separate paragraphs had.
     NO PROGRESS BAR — there is no hold left to measure.
     LETTER BY LETTER, LINE BY LINE. The per-character wavefront (blur and
       opacity swept across it, each line rising as the sweep reaches it),
       run once across the whole text, with each line finished before the
       next one starts.

   ⚠️ ONE CONSTANT RATE — the second pass (2026-09-19, Liam: "still not smooth
   enough"). The first gave each line the scroll distance to the line below
   it, so a line ending a statement took the paragraph gap as well and
   crawled, and a short line hurried. Now the sweep runs through the text at
   one rate: from the moment the first line reaches START to the moment the
   last line reaches END, evenly. And the painted position EASES toward that
   target every frame rather than jumping to it, so a wheel's notched steps
   and a thumb's flicks both arrive as one continuous motion.

   Still scrubbed by scroll: scrolling back up takes it apart again, and it
   never "plays" at a speed of its own. */

/** The sweep starts as the FIRST LINE's top crosses this fraction of the
    viewport (from the top) — the moment it enters at the bottom edge... */
const START = 1.0;
/** ...and has finished as the LAST LINE's bottom crosses this one.

    ⚠️ LINES, NOT THE ELEMENT'S BOX — third pass, 2026-09-19 (Liam, on a phone:
    "still too slow… the last line is shown right before the next section
    covers the screen"). Measured off the padded box (0.9 → 0.6), the sweep
    also had to cover ~130px of padding at each end, and on a phone it ran at
    about half the speed the text moves: the line being written climbed from
    the bottom edge to the middle of the screen, and the last one landed just
    ahead of the next section. Off the lines themselves, finishing at 0.75,
    the text is whole before the next section is even on screen. */
const END = 0.75;
/** How much of the remaining distance the painted sweep covers each frame. */
const FOLLOW = 0.2;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

export function ScrollManifest({ paragraphs }: { paragraphs: string[] }) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const wave: WavefrontState = createWavefront(root);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resolveWavefront(wave);
      return;
    }
    setArmed(true);

    /* The first line's top and the last line's bottom, in the root's own
       coordinates (offsetTop ignores the wavefront's transforms). */
    let firstTop = 0;
    let lastBottom = 0;
    const target = () => {
      const top = root.getBoundingClientRect().top;
      const vh = window.innerHeight;
      const d = lastBottom - firstTop + vh * (START - END);
      return clamp01((vh * START - top - firstTop) / d);
    };

    /* `shown` chases `target()`. The loop runs only while they differ, so a
       page at rest costs nothing. */
    let shown = 0;
    let raf = 0;
    const frame = () => {
      raf = 0;
      const t = target();
      const d = t - shown;
      shown = Math.abs(d) < 0.0005 ? t : shown + d * FOLLOW;
      /* BAND of space between lines: each line resolves fully before the
         next one's first character starts. */
      paintWavefront(wave, shown, BAND);
      if (shown !== t) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const measure = () => {
      measureLines(wave);
      const cs = wave.chars;
      firstTop = cs[0]?.offsetTop ?? 0;
      const last = cs[cs.length - 1];
      lastBottom = last ? last.offsetTop + last.offsetHeight : 0;
      /* Re-grouped lines change what every character should show. */
      wave.lastV.fill(-1);
      paintWavefront(wave, shown, BAND);
      kick();
    };

    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <Container>
      {/* Real paragraphs for assistive tech; the split copy is aria-hidden so
          a screen reader does not announce hundreds of single characters. */}
      <div className="sr-only">
        {paragraphs.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </div>
      <p ref={rootRef} className={`${s.text} ${armed ? s.armed : ""}`} aria-hidden="true">
        {paragraphs.map((t, pi) => (
          <span key={pi} className={s.para}>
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
          </span>
        ))}
      </p>
    </Container>
  );
}
