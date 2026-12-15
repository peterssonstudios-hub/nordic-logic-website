"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import posthog from "posthog-js";
import s from "./MoneyRows.module.css";
import { SpecimenInvoice } from "./SpecimenInvoice";
import { SmallFinding } from "./SmallFinding";
import { Heading } from "./ui";
import { Reveal } from "./Reveal";
import { SectionTilt } from "./SectionTilt";
import {
  createWavefront,
  easeOut,
  measureLines,
  paintWavefront,
  resolveWavefront,
  splitWords,
} from "./charWavefront";

/* ═══════════ Where the money hides — a tray of five, one figure on stage ═══════════

   ── 2026-09-19: THE PIN IS GONE, AND SCROLL NO LONGER DRIVES ANYTHING ─────
   Liam's call, reversing 2026-09-15. The pinned version had two faults that
   were one fault: the reader could not tell how much of the 2.4-screen hold
   was left, and a click only borrowed control from the scroll, so the next
   scroll tick snapped the open row back to wherever the scroll thought the
   reader was. A progress bar would have answered the first and not the
   second, and the manifest already uses one.

   The replacement is monday.com's "An agent for every use case" pattern, which
   answers both by construction: all five are visible at once, so position and
   remaining count are simply SEEN; and a click is the only control, so there is
   nothing to snap back to. It also removes the page's longest scroll hold,
   which the pinned version's own notes flagged four separate times.

   Nothing auto-advances. Auto-rotating panels move content out from under a
   reader who is still on it, which is the failure this change exists to fix.

   ── THE STAGE ONLY EVER MOVES LEFT ────────────────────────────────────────
   Liam's rule: one direction. The chosen figure enters from the right; the one
   it replaces slides left and waits there, smaller and faded, as monday's
   neighbouring cards do; the one that was waiting leaves out of the frame. It
   holds even when the reader goes BACK up the list — a new instance of the
   figure enters from the right rather than the waiting one sliding back, so
   the stage never reverses. A reversing move reads as undo (the same rule
   SplitReveal records for its exits).

   Stage slots are therefore INSTANCES, keyed by a counter, not by row: the
   same figure can briefly be on stage twice — leaving on the left, arriving on
   the right — which is exactly what "always leftward" requires.

   ── COLOUR: MONDAY'S STRUCTURE, OUR TOKENS ───────────────────────────────
   The reference is a recessed tray holding outlined pills and one solid card.
   What was taken is that STRUCTURE — depth by recession for the container and
   by lift for the objects in it. None of monday's values were: see
   MoneyRows.module.css for each token and why it was the one.

   ── ON THE COLLAPSED ROW: TITLE ONLY, AND WHY NOT AN AMOUNT ───────────────
   It was meant to carry the flagged amount beside it — "Duplicate charges ...
   €61.40". It died on the data: four of the five have a figure in their own
   specimen (€25.98, €11.89, €61.40, €18.50), and RESIDENTIAL SURCHARGE HAS
   NONE — its bubble reads "That address is a business, not a home", and no
   amount for it exists anywhere Emil has supplied. Showing it on four and not
   the fifth reads as a fault, and inventing one is the single thing this page
   cannot do. If a real residential figure ever arrives, that is the change to
   make. */

type Row = {
  key: string;
  title: string;
  body: string;
  figure: () => React.ReactNode;
  /** the three small findings were drawn for a third of a bento row */
  small?: boolean;
};

/* Size no longer encodes importance — Liam's call 2026-09-15. The heading
   promises "five things you will recognise", which is a list and not a league
   table. */
const ROWS: Row[] = [
  {
    key: "dim",
    title: "Dimensional weight",
    body: "The carrier billed for a parcel larger than the one you actually shipped.",
    figure: () => <SpecimenInvoice kind="dim" side="left" reach={220} tilt />,
  },
  {
    key: "fuel",
    title: "Fuel surcharge",
    body: "A fuel surcharge was applied at the wrong rate, or to a shipment it does not apply to.",
    figure: () => <SpecimenInvoice kind="fuel" side="right" reach={74} tilt />,
  },
  {
    key: "duplicate",
    title: "Duplicate charges",
    body: "The same shipment was invoiced more than once.",
    figure: () => <SmallFinding kind="duplicate" />,
    small: true,
  },
  {
    key: "address",
    title: "Address correction",
    body: "You were charged a correction fee for an address that was already correct.",
    figure: () => <SmallFinding kind="address" />,
    small: true,
  },
  {
    key: "residential",
    title: "Residential surcharge",
    body: "A delivery to a commercial address was billed at the residential rate.",
    figure: () => <SmallFinding kind="residential" />,
    small: true,
  },
];

/** How long one title takes to assemble when its row opens. */
const REVEAL_MS = 620;
/** The stage handover, and the pill's own opening, share one duration. */
const MOVE_MS = 700;

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

type Role = "enter" | "active" | "prev" | "exit";
type Slot = { id: number; row: number; role: Role };

/* The material "add" glyph, 24x24 — same library as the step marks in
   FirstAudit.tsx. It says "this opens", and it goes when the row is open, as
   monday's does: an open card has nothing left to open. */
function AddMark() {
  return (
    <span className={s.addRing} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
      </svg>
    </span>
  );
}

/* A label split into characters for the wavefront; words stay unbreakable. */
function SplitTitle({ text }: { text: string }) {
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

export function MoneyRows() {
  const [open, setOpen] = useState(0);
  /* Wide enough for the side stage. Below it the figure lives inside the open
     card instead — a stage underneath the list would change off-screen,
     below the pill the reader just tapped. */
  const [wide, setWide] = useState(true);
  /* The stage opens with a neighbour already waiting on the left, as the
     reference does — an empty left side would not read as a sequence at all
     until the first click. The last row is the one "before" the first. */
  const [slots, setSlots] = useState<Slot[]>([
    { id: 0, row: ROWS.length - 1, role: "prev" },
    { id: 1, row: 0, role: "active" },
  ]);
  const nextId = useRef(2);
  const exitTimer = useRef(0);

  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const titleRefs = useRef<(HTMLElement | null)[]>([]);
  const titleRaf = useRef<number[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const decide = () => setWide(mq.matches);
    decide();
    mq.addEventListener("change", decide);
    return () => mq.removeEventListener("change", decide);
  }, []);

  /* THE PILL HUGS ITS LABEL AND THE CARD FILLS THE COLUMN, and the change
     between them animates. `width: fit-content` cannot transition, so each
     pill's natural width is measured and handed to CSS as --pill-w; the
     max-width then interpolates between that length and 100%.

     Measured from hidden CLOSED copies, not from the live pills: an open row's
     label is larger and has lost its mark, so measuring it live would hand the
     wrong width to the row the moment it closed. */
  useLayoutEffect(() => {
    const set = () => {
      measureRefs.current.forEach((m, i) => {
        const item = itemRefs.current[i];
        if (!m || !item) return;
        /* Rounded UP from the fractional width: offsetWidth rounds to the
           nearest pixel, and a label 0.4px wider than its pill wraps. */
        item.style.setProperty(
          "--pill-w",
          `${Math.ceil(m.getBoundingClientRect().width) + 1}px`,
        );
      });
    };
    set();
    const ro = new ResizeObserver(set);
    measureRefs.current.forEach((el) => el && ro.observe(el));
    return () => ro.disconnect();
  }, []);

  /* The open row's title assembles — the open IS the arrival (Liam,
     2026-09-17). Built fresh each time: the row has just changed width, so
     its wrapping is not guaranteed to be what it was. */
  const runTitle = useCallback((i: number) => {
    const el = titleRefs.current[i];
    if (!el) return;
    cancelAnimationFrame(titleRaf.current[i] ?? 0);
    const w = createWavefront(el);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      resolveWavefront(w);
      return;
    }
    measureLines(w);
    const t0 = performance.now();
    const tick = () => {
      const e = clamp01((performance.now() - t0) / REVEAL_MS);
      paintWavefront(w, easeOut(e));
      if (e < 1) titleRaf.current[i] = requestAnimationFrame(tick);
    };
    titleRaf.current[i] = requestAnimationFrame(tick);
  }, []);

  const firstOpen = useRef(true);
  useEffect(() => {
    /* Not on mount: row one is simply open when the section arrives. */
    if (firstOpen.current) {
      firstOpen.current = false;
      return;
    }
    runTitle(open);
  }, [open, runTitle]);

  useEffect(() => {
    const running = titleRaf.current;
    return () => {
      running.forEach((id) => cancelAnimationFrame(id));
      clearTimeout(exitTimer.current);
    };
  }, []);

  /* An arriving slot mounts off-stage right, and only on the NEXT frames takes
     the active role — two frames, so its starting transform has been computed
     and there is something to transition from. */
  useEffect(() => {
    if (!slots.some((sl) => sl.role === "enter")) return;
    let a = 0;
    let b = 0;
    a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() =>
        setSlots((cur) =>
          cur.map((sl) => (sl.role === "enter" ? { ...sl, role: "active" } : sl)),
        ),
      );
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, [slots]);

  const select = (i: number) => {
    if (i === open) return;
    posthog.capture("money_issue_selected", { issue_type: ROWS[i].key });
    setOpen(i);
    setSlots((cur) => {
      /* Anything still leaving from a previous click goes now — under fast
         clicking the stage keeps at most three figures, not a queue. */
      const kept = cur.filter((sl) => sl.role !== "exit");
      const moved = kept.map<Slot>((sl) =>
        sl.role === "prev"
          ? { ...sl, role: "exit" }
          : { ...sl, role: "prev" },
      );
      return [...moved, { id: nextId.current++, row: i, role: "enter" }];
    });
    clearTimeout(exitTimer.current);
    exitTimer.current = window.setTimeout(
      () => setSlots((cur) => cur.filter((sl) => sl.role !== "exit")),
      MOVE_MS + 50,
    );
  };

  return (
    <>
      <Reveal>
        <Heading
          lead="Where the money hides."
          quiet="Five things you will recognise from your own invoices."
        />
      </Reveal>
      <Reveal className="mt-9">
        {/* One cursor for every figure — SectionTilt is a plain wrapper. */}
        <SectionTilt>
          <div className={s.tray}>
            <div className={s.list}>
              {ROWS.map(({ key, title, body, figure, small }, i) => {
                const isOpen = i === open;
                return (
                  <div
                    key={key}
                    ref={(el) => {
                      itemRefs.current[i] = el;
                    }}
                    className={`${s.item} ${isOpen ? s.open : ""}`}
                  >
                    {/* A real disclosure: a button with aria-expanded, so with
                        a keyboard or a screen reader this is five buttons that
                        open five panels. */}
                    <button
                      type="button"
                      className={s.pill}
                      aria-expanded={isOpen}
                      aria-controls={`money-${key}`}
                      onClick={() => select(i)}
                    >
                      <span className={s.pillInner}>
                        <AddMark />
                        <span
                          className={s.title}
                          ref={(el) => {
                            titleRefs.current[i] = el;
                          }}
                        >
                          <SplitTitle text={title} />
                        </span>
                      </span>
                    </button>
                    <div id={`money-${key}`} className={s.panel}>
                      <div className={s.panelInner}>
                        <p className={s.body}>{body}</p>
                        {/* Narrow screens only: the figure rides in the card,
                            directly under the row that was tapped. */}
                        {!wide && isOpen ? (
                          <div className={`${s.inlineFigure} ${small ? s.figureSmall : ""}`}>
                            {figure()}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
              {/* Closed copies of the five labels, never shown — their widths
                  are the pills' natural widths. See the effect above. */}
              <div className={s.measure} aria-hidden="true">
                {ROWS.map(({ key, title }, i) => (
                  <span
                    key={key}
                    className={s.pillInner}
                    ref={(el) => {
                      measureRefs.current[i] = el;
                    }}
                  >
                    <AddMark />
                    {/* The same split markup as the live label — inline-block
                        words measure wider than a plain text run, and a copy
                        that differs by a pixel wraps the real pill. */}
                    <span className={s.title}>
                      <SplitTitle text={title} />
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {wide ? (
              /* Decorative to assistive tech: each figure illustrates the
                 sentence already read out from the open card. */
              <div className={s.stage} aria-hidden="true">
                {slots.map((sl) => (
                  <div
                    key={sl.id}
                    className={`${s.slot} ${s[sl.role]}`}
                    inert={sl.role !== "active"}
                  >
                    <div
                      className={`${s.figure} ${ROWS[sl.row].small ? s.figureSmall : ""}`}
                    >
                      {ROWS[sl.row].figure()}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </SectionTilt>
      </Reveal>
      {/* "And many more." WENT, 2026-09-19 — Liam: not needed. The heading
          promises "five things you will recognise", which scopes itself. */}
    </>
  );
}
