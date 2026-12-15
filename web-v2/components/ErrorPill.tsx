"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./ErrorPill.module.css";

/* ═══════════ The hero's second line — "No [cost]" ═══════════

   2026-09-28, Liam, from Emil's notes: "Move 'no minimum, no setup fee,
   nothing to pay unless we recover' up near the top, close to the main
   headline. Every competitor has a spend floor or an upfront cost. We don't,
   and it's the strongest thing we can say." The pricing section's "No setup
   fee, no monthly fee, no minimum." went with it: the hero says it now, and
   the site says a thing once.

   THE LAST ITEM IS THE REASON FOR THE OTHER FOUR. "Fee unless we recover" is
   the half of Emil's line that explains the model — the only money is a
   share of what is recovered — so it closes the loop before it restarts.

   ⚠️ TYPED, AND TEXT ONLY — Liam, 2026-12-05: "a typewriter effect rather
   than this shift upwards… the pill doesn't look good. Drop it and have the
   text closer to the main title, as text only. No frames. Keep the blue."
   The word is erased a letter at a time, then the next one typed, with a
   caret. No pill, no fill, no border: "No" in slate, the word in Signal.
   (The name ErrorPill is historical — it carried carrier errors in a pill.)

   THE LINE MOVES ONCE PER WORD, NOT PER LETTER. It is centred, so a word
   growing letter by letter would drag "No" sideways with every keystroke.
   The word sits in a slot as wide as the WHOLE word being typed; the slot
   eases to the next word's width only while it is empty, between the erase
   and the typing.

   Reduced motion, and a screen reader, get the whole list as one sentence. */

const ITEMS = [
  "setup fee",
  "monthly fee",
  "minimum",
  "add-on fees",
  "fee unless we recover",
];

const PLAIN =
  "No setup fee, no monthly fee, no minimum and no add-on fees. Nothing to pay unless we recover.";

/** How long a finished word holds before it is erased (3400 since
    2026-09-20 — Liam: slower; the line must not change while it is read). */
const HOLD = 3400;
const TYPE_MS = 62; // per letter typed
const ERASE_MS = 32; // per letter erased: erasing is quicker than writing
const GAP_MS = 380; // empty slot, while it eases to the next word's width

export function ErrorPill() {
  const [motion, setMotion] = useState(false);
  const [i, setI] = useState(0); // the word being shown or typed
  const [shown, setShown] = useState(ITEMS[0].length); // letters of it on screen
  const [typing, setTyping] = useState(false);
  const [width, setWidth] = useState<number | null>(null);
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  /* The slot is as wide as the whole word, measured from hidden copies
     (width: auto cannot transition). Re-measured once the display face
     lands, and on resize: below 640px the type follows the screen width. */
  useLayoutEffect(() => {
    const el = measureRefs.current[i];
    if (el) setWidth(Math.ceil(el.getBoundingClientRect().width));
  }, [i, motion]);
  useEffect(() => {
    const remeasure = () => {
      const el = measureRefs.current[i];
      if (el) setWidth(Math.ceil(el.getBoundingClientRect().width));
    };
    document.fonts?.ready.then(remeasure).catch(() => {});
    window.addEventListener("resize", remeasure);
    return () => window.removeEventListener("resize", remeasure);
  }, [i]);

  /* hold → erase → (slot eases) → type → hold … one timer chain. */
  useEffect(() => {
    if (!motion) return;
    let t = 0;
    let cur = 0;
    let n = ITEMS[0].length;
    const wait = (ms: number, fn: () => void) => {
      t = window.setTimeout(fn, ms);
    };
    const erase = () => {
      if (document.hidden) return wait(HOLD, erase); // never change unseen
      setTyping(true);
      n -= 1;
      setShown(n);
      if (n > 0) return wait(ERASE_MS, erase);
      cur = (cur + 1) % ITEMS.length;
      setI(cur); // the empty slot now eases to the next word's width
      wait(GAP_MS, type);
    };
    const type = () => {
      n += 1;
      setShown(n);
      if (n < ITEMS[cur].length) return wait(TYPE_MS, type);
      setTyping(false);
      wait(HOLD, erase);
    };
    wait(HOLD, erase);
    return () => clearTimeout(t);
  }, [motion]);

  if (!motion) {
    return <p className={s.line}>{PLAIN}</p>;
  }

  return (
    <p className={s.line}>
      <span className="sr-only">{PLAIN}</span>
      <span aria-hidden="true" className={s.lead}>
        No{" "}
        <span className={s.slot} style={width ? { width } : undefined}>
          <span className={s.word}>{ITEMS[i].slice(0, shown)}</span>
          <span className={`${s.caret} ${typing ? s.solid : ""}`} />
        </span>
      </span>
      {/* Every word laid out whole and never seen: their widths are what
          the slot eases between. */}
      <span className={s.measure} aria-hidden="true">
        {ITEMS.map((e, k) => (
          <span
            key={e}
            className={s.slot}
            ref={(el) => {
              measureRefs.current[k] = el;
            }}
          >
            <span className={s.word}>{e}</span>
            <span className={s.caret} />
          </span>
        ))}
      </span>
    </p>
  );
}
