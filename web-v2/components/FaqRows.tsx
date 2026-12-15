"use client";

import { useState } from "react";
import posthog from "posthog-js";
import f from "./FaqRows.module.css";

/* ═══════════════ Common questions — an open answer is a paper card ═══════════════

   2026-09-19, Liam's call: an open answer took the card an open row had in
   "Where the money hides" — paper fill, xl radius, 1px lift, 28px inset, and
   the hairlines stepping out of the way around it. That section was then
   redesigned into a tray of pills, so the rules now live in FaqRows.module.css
   on their own; see the note there.

   WHAT DIFFERS from a plain accordion, and why:

   Several can be open at once. The money rows are one-open because scroll
   drives them and each needs the stage to itself; a reader comparing two
   answers here has no reason to lose the first.

   The panel is content-height, not fixed. The money panels are fixed height so
   the pinned section never changes size; nothing is pinned here, and ten
   answers of very different lengths in one fixed box would be wrong for nine.
   It animates on grid rows 0fr -> 1fr over the same 520ms and curve.

   The +/- mark stays. MoneyRows dropped its mark because scroll is the primary
   control there and click the bonus; here click is the ONLY control, and on
   touch there is no hover to say a question opens.

   <details> went because it cannot animate its own opening in Safari or
   Firefox. A button with aria-expanded and aria-controls is the same
   disclosure to assistive tech. */
export function FaqRows({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const toggle = (i: number) => {
    const isOpening = !open.has(i);
    posthog.capture("faq_answer_toggled", {
      faq_index: i,
      action: isOpening ? "opened" : "closed",
    });
    setOpen((prev) => {
      const next = new Set(prev);
      if (isOpening) next.add(i);
      else next.delete(i);
      return next;
    });
  };

  return (
    <div className={f.rows}>
      {items.map(([q, a], i) => {
        const isOpen = open.has(i);
        return (
          <div key={q} className={`${f.row} ${isOpen ? f.open : ""}`}>
            <button
              type="button"
              className={f.head}
              aria-expanded={isOpen}
              aria-controls={`faq-${i}`}
              onClick={() => toggle(i)}
            >
              <h3 className={f.q}>{q}</h3>
              <span aria-hidden="true" className={f.mark}>
                {isOpen ? "–" : "+"}
              </span>
            </button>
            <div
              id={`faq-${i}`}
              className={f.panel}
              data-open={isOpen || undefined}
            >
              <div className={f.panelInner}>
                <p className={f.answer}>{a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
