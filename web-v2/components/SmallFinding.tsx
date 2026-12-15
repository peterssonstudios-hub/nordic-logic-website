"use client";

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import b from "./bubble.module.css";
import s from "./SmallFinding.module.css";
import { TiltStage } from "./TiltStage";
import { useInView } from "./usePlayOnce";

/**
 * The small-box counterpart to the invoice sheets: a fragment of a shipment
 * record, and one bubble saying what is wrong with it.
 *
 * Not an invoice — a couple of lines lifted out of one, so the three small
 * boxes echo the two large ones without repeating them.
 *
 * All three animate. Motion on some boxes and not others would read as a
 * hierarchy nobody intended, so each record has one element that arrives after
 * the rest: the duplicate slides out from behind its twin, the correction fee
 * lands on an address, the residential tag drops onto a business. In each case
 * the motion IS the finding rather than decoration added to make it move.
 *
 * Every figure is illustrative, as on the sheets.
 */

type Kind = "duplicate" | "address" | "residential";

/* Staggered against each other AND against the two invoice boxes, so no two of
   the five findings in this section land at the same moment — and each tumbles
   on its own axis mix, at its own depth, with its own repel response. */
type Motion = {
  late: number;
  say: number;
  sayDur: number;
  swing: { x: number; y: number; z: number; dz: number; dur: number; lead: number };
  arrive: { fx: string; fy: string; fz: string; rz: string };
  bz: string;
  repel: { x: string; y: string; z: string; dur: string };
};

/* SHORTER AND SMALLER THAN THE INVOICE BOXES, deliberately.

   These three carry a couple of lines each, not a document — the same tumble
   that suits a full invoice sheet is too much motion for a two-row record and
   takes too long to resolve for what it reveals. Durations are roughly a third
   shorter and the travel about 40% smaller than the large boxes, so they read
   as quick asides rather than as three more set pieces.

   Still no two alike: every value below differs across the three. */
/* ⚠️ ONE RHYTHM FOR EVERY BUBBLE ON THE PAGE, 2026-09-16. These were 760/520,
   880/560 and 980/600 — a different arrival speed on each of the three records,
   and different again on the two invoice sheets. Nobody reads three cards at
   once, so the variation bought nothing and cost the section a consistent
   gesture. Shared with SpecimenInvoice, which uses the same two numbers.

   THE REST OF EACH ENTRY STAYS DIFFERENT, and should: the tumble, the depth and
   the repel are per record on purpose, so no two of the five land identically.
   It is the SPEECH that is now uniform, not the motion. */
const SAY_DELAY = 820;
const SAY_DUR = 560;

const TIMING: Record<Kind, Motion> = {
  duplicate: {
    late: 200,
    say: SAY_DELAY,
    sayDur: SAY_DUR,
    swing: { x: -8, y: 13, z: -2, dz: -64, dur: 620, lead: 480 },
    arrive: { fx: "-7px", fy: "8px", fz: "34px", rz: "-5deg" },
    bz: "20px",
    repel: { x: "-6px", y: "-4px", z: "6px", dur: "270ms" },
  },
  address: {
    late: 320,
    say: SAY_DELAY,
    sayDur: SAY_DUR,
    swing: { x: 6, y: -11, z: 2, dz: -56, dur: 660, lead: 580 },
    arrive: { fx: "8px", fy: "-9px", fz: "42px", rz: "6deg" },
    bz: "26px",
    repel: { x: "-4.5px", y: "-6.5px", z: "8px", dur: "320ms" },
  },
  residential: {
    late: 440,
    say: SAY_DELAY,
    sayDur: SAY_DUR,
    swing: { x: -5, y: 15, z: -3, dz: -72, dur: 600, lead: 680 },
    arrive: { fx: "-9px", fy: "-7px", fz: "38px", rz: "-7deg" },
    bz: "23px",
    repel: { x: "-7px", y: "-3px", z: "5px", dur: "240ms" },
  },
};

export function SmallFinding({ kind }: { kind: Kind }) {
  const { ref, played } = useInView<HTMLDivElement>({
    rootMargin: "-5% 0px -10% 0px",
    replay: true,
  });
  const t = TIMING[kind];

  /* The bubble used to be pinned to the WRAP's bottom edge (bottom: 0) with a
     fixed 26px reserve under the record for it to sit in. That reserve was
     tuned for the shortest content; "duplicate" has three rows instead of two,
     so its last row — the second "7742 8891 0043", the actual finding this
     card exists to show — sat lower, and the fixed-position bubble covered
     nearly all of it at narrow widths. Confirmed by measuring the rendered
     boxes at 375px before writing this: 30px of overlap, not a few stray
     pixels.

     Positioned from the record's own last child down instead, the same way
     SpecimenInvoice already measures its bubbles against the flagged charge
     row — so the bubble starts clear of whatever the record actually rendered,
     regardless of how many rows it has or how the text wrapped. */
  const recordRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLParagraphElement>(null);
  const [bubbleTop, setBubbleTop] = useState<number | null>(null);
  // 26 matches the CSS default this replaces, so nothing shifts before the
  // first measurement lands.
  const [reserve, setReserve] = useState(26);

  useLayoutEffect(() => {
    const record = recordRef.current;
    const bubble = bubbleRef.current;
    if (!record || !bubble) return;
    const measure = () => {
      const last = record.lastElementChild as HTMLElement | null;
      if (!last) return;
      const GAP = 10;
      const top = last.offsetTop + last.offsetHeight + GAP;
      setBubbleTop(top);
      // Only ever grows the reserve past the CSS default — never shrinks it
      // below what the other two cards were already tuned and shipped with.
      setReserve(Math.max(26, top + bubble.offsetHeight + GAP - record.offsetHeight));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(record);
    ro.observe(bubble);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [kind]);

  const record =
    kind === "duplicate" ? (
      <div ref={recordRef} className={`${s.record} ${s.tiltRecord}`}>
        {/* "Sample data" opposite the record's own label: the tracking
            number is the finding here, so it cannot give up its place
            (Emil's notes; Liam, 2026-09-28). */}
        <div className={s.labels}>
          <span className={s.label}>TRACKING</span>
          <span className={s.sample}>SAMPLE DATA</span>
        </div>
        <div className={s.row}>
          <span className={s.term}>7742 8891 0043</span>
          <span className={s.amt}>$61.40</span>
        </div>
        {/* the same line again — it emerges from under the first, so one line
            turns out to have been two all along */}
        <div className={s.slot}>
          <div className={s.row}>
            <span className={s.term}>7742 8891 0043</span>
            <span className={s.amt}>$61.40</span>
          </div>
        </div>
      </div>
    ) : kind === "address" ? (
      <div ref={recordRef} className={`${s.record} ${s.tiltRecord}`}>
        <div className={s.labels}>
          <span className={s.label}>DELIVERED TO</span>
          <span className={s.sample}>SAMPLE DATA</span>
        </div>
        <span className={s.place}>Kolonihavevej 12, 2300 København S</span>
        <div className={`${s.row} ${s.late}`}>
          <span className={s.term}>Address correction</span>
          <span className={s.amt}>$18.50</span>
        </div>
      </div>
    ) : (
      <div ref={recordRef} className={`${s.record} ${s.tiltRecord}`}>
        <div className={s.labels}>
          <span className={s.label}>DELIVERED TO</span>
          <span className={s.sample}>SAMPLE DATA</span>
        </div>
        <span className={s.place}>Havneholmen 25, 2450 København SV</span>
        <span className={`${s.tag} ${s.late}`}>RESIDENTIAL</span>
      </div>
    );

  const said =
    kind === "duplicate" ? (
      <>
        The same tracking number, invoiced <span className={b.figure}>twice</span>.
      </>
    ) : kind === "address" ? (
      <>
        That address was already correct. <span className={b.figure}>$18.50</span>.
      </>
    ) : (
      <>That address is a business, not a home.</>
    );

  return (
    <TiltStage>
      <div
        ref={ref}
        aria-hidden="true"
        className={`${s.wrap} ${played ? `${s.run} ${b.run}` : ""}`}
        style={
          {
            ["--late-delay" as string]: `${t.late}ms`,
            ["--reserve" as string]: `${reserve}px`,
            ["--sx" as string]: `${t.swing.x}deg`,
            ["--sy" as string]: `${t.swing.y}deg`,
            ["--sz" as string]: `${t.swing.z}deg`,
            ["--sdz" as string]: `${t.swing.dz}px`,
            ["--sdur" as string]: `${t.swing.dur}ms`,
            ["--slead" as string]: `${t.swing.lead}ms`,
            ["--rpx" as string]: t.repel.x,
            ["--rpy" as string]: t.repel.y,
            ["--rpz" as string]: t.repel.z,
            ["--rdur" as string]: t.repel.dur,
          } as CSSProperties
        }
      >
        {record}
        <div
          className={s.bubbleAt}
          /* Before the first measurement, top/bottom stay unset so the CSS
             default (bottom: 0) still applies — identical to today's markup —
             rather than risking a frame at some other, uncomputed position. */
          style={
            {
              top: bubbleTop ?? undefined,
              bottom: bubbleTop === null ? undefined : "auto",
              ["--bz" as string]: t.bz,
            } as CSSProperties
          }
        >
          <p
            ref={bubbleRef}
            className={s.bubble}
            style={
              {
                ["--say-delay" as string]: `${t.say}ms`,
                ["--say-dur" as string]: `${t.sayDur}ms`,
                ["--fx" as string]: t.arrive.fx,
                ["--fy" as string]: t.arrive.fy,
                ["--fz" as string]: t.arrive.fz,
                ["--rz" as string]: t.arrive.rz,
              } as CSSProperties
            }
          >
            {said}
          </p>
        </div>
      </div>
    </TiltStage>
  );
}
