"use client";

import type { CSSProperties, ReactNode } from "react";
import b from "./bubble.module.css";
import s from "./SpecimenInvoice.module.css";
import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import { useInView } from "./usePlayOnce";

/**
 * One carrier invoice, seen close enough to read, with the finding said out
 * loud beside it in message bubbles.
 *
 * The document carries only numbers; the bubbles carry what a person noticed
 * about them. That split is the point — it is the difference between a
 * statement and an audit.
 *
 * The sheets are built from the published structure of each carrier's invoice,
 * not from anyone's real document, and every figure on them is illustrative.
 * The arithmetic is internally consistent on purpose: the dimensions divide by
 * the stated divisor to give the billed weight, the charges sum to the total,
 * and each stated overcharge is the difference the bubble describes. Wrong
 * arithmetic on a page about auditing invoices would be the one detail a
 * finance lead notices.
 *
 * Deliberately not the hero's invoice components: those run at 7.5–9.5px
 * because they are seen at distance in a field of dozens. Scaling them up for a
 * close-up gives illegible type.
 */

type Kind = "dim" | "fuel";

/* Nothing starts at the same moment as anything else — not the two cards, not
   the two bubbles inside one card. Simultaneous arrivals read as one mechanical
   event rather than as separate findings.

   Each card also tumbles on its own axis mix, so the two large boxes are not
   mirror images performing the same trick. */
type Motion = {
  swing: { x: number; y: number; z: number; dz: number; dur: number; lead: number };
  b1: { fx: string; fy: string; fz: string; rz: string; delay: number; dur: number };
  b2: { fx: string; fy: string; fz: string; rz: string; delay: number; dur: number };
};

/* ⚠️ ONE RHYTHM FOR EVERY BUBBLE ON THE PAGE, 2026-09-16. These were 560/900
   and 760/950 on one sheet and 700/840 and 900/1000 on the other — four
   different speeds for one gesture, and three more again on the small records.
   Nobody sees two cards at once now that the section opens one row at a time,
   so the variation bought nothing and cost the section a consistent voice.

   SAY_GAP is the only thing that still separates two bubbles: the second is a
   reply to the first and has to land after it. Shared with SmallFinding.

   Everything else in MOTION stays per kind — the tumble, the depth, the spin.
   It is the SPEECH that is uniform, not the motion. */
const SAY_DELAY = 820;
const SAY_DUR = 560;
const SAY_GAP = 220;

const MOTION: Record<Kind, Motion> = {
  dim: {
    swing: { x: -16, y: 28, z: -4, dz: -150, dur: 1150, lead: 260 },
    b1: { fx: "-14px", fy: "10px", fz: "70px", rz: "-9deg", delay: SAY_DELAY, dur: SAY_DUR },
    b2: { fx: "16px", fy: "-34px", fz: "92px", rz: "11deg", delay: SAY_DELAY + SAY_GAP, dur: SAY_DUR },
  },
  fuel: {
    /* the other way round on every axis, and a shallower fall back */
    swing: { x: 12, y: -24, z: 5, dz: -120, dur: 1050, lead: 420 },
    b1: { fx: "18px", fy: "12px", fz: "62px", rz: "8deg", delay: SAY_DELAY, dur: SAY_DUR },
    b2: { fx: "-16px", fy: "-30px", fz: "84px", rz: "-12deg", delay: SAY_DELAY + SAY_GAP, dur: SAY_DUR },
  },
};

const Bubble = forwardRef<
  HTMLParagraphElement,
  { children: ReactNode; className: string; style: CSSProperties }
>(function Bubble({ children, className, style }, ref) {
  return (
    <p ref={ref} className={className} style={style}>
      {children}
    </p>
  );
});

export function SpecimenInvoice({
  kind,
  side,
  /** how far the bubbles reach past the sheet, in px, once the bento engages */
  reach,
  /** opt into the 3D treatment — see the prototype note in the stylesheet */
  tilt = false,
}: {
  kind: Kind;
  side: "left" | "right";
  reach: number;
  tilt?: boolean;
}) {
  /* replay: the section re-arms when it leaves the screen, so a reader who
     scrolls away and comes back sees the findings land again. */
  const { ref, played } = useInView<HTMLDivElement>({
    rootMargin: "-5% 0px -10% 0px",
    replay: true,
  });
  const m = MOTION[kind];

  /* The bubbles are placed against the flagged row, not at fixed percentages of
     the sheet. The two sheets are different heights, their flagged lines sit at
     different depths, and the bubble text rewraps at every width — so any fixed
     placement that clears the charge on desktop lands straight on top of it on a
     phone. Measured, it clears at every width by construction: one sits above
     the row, one below, and the row itself is never covered.

     offsetTop/offsetHeight rather than getBoundingClientRect throughout: these
     are layout values, so they stay correct under any transform an ancestor
     applies. Rect values come back post-transform and get scaled twice. */
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const hotRef = useRef<HTMLDivElement>(null);
  const lowerRef = useRef<HTMLParagraphElement>(null);
  const [place, setPlace] = useState<{ above: number; below: number; crop: number } | null>(null);
  /* How far the bubble is allowed to push out from the sheet, in px. Starts at
     the design's own `reach` and only ever gets SMALLER — see the measurement
     below. */
  const [bubbleX, setBubbleX] = useState(reach);

  /* `reach` is a design-time target (220 / 74), tuned for the card at its
     widest. The card's actual width is a grid percentage, not fixed, and at
     1024px — right at the breakpoint where this positioning turns on — the
     card is at its narrowest for the widest range of screens that will ever
     see it. There, the fixed reach pushed the bubble 27-34px past the card's
     own `overflow: hidden` edge, some of it off the browser viewport entirely.
     Confirmed by measuring the rendered boxes at 1024px before writing this,
     not by guessing at a breakpoint. */
  const measureReach = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    /* The clip boundary is BleedCard's own root — the nearest ancestor whose
       overflow actually cuts content, found by walking up rather than assumed,
       so this keeps working if that markup ever moves. */
    let clip: HTMLElement | null = wrap.parentElement;
    while (clip) {
      const cs = getComputedStyle(clip);
      if (cs.overflow === "hidden" || cs.overflowX === "hidden") break;
      clip = clip.parentElement;
    }
    if (!clip) return;

    // offsetLeft/offsetParent, not getBoundingClientRect — layout values stay
    // correct regardless of any transform an ancestor applies; see the note
    // above on offsetTop/offsetHeight.
    let wrapLeft = 0;
    let n: HTMLElement | null = wrap;
    while (n && n !== clip) {
      wrapLeft += n.offsetLeft;
      n = n.offsetParent as HTMLElement | null;
    }
    if (n !== clip) return; // clip is not an offset ancestor — bail rather than guess

    /* The bubble is MEANT to overlap the sheet on its inner edge — "they reach
       out into the empty half of the card, overlapping the sheet only at its
       edge" (see .bubbleAt below). So the constraint is only ever about the
       bubble's OUTER edge, the one pushed away from the sheet by `reach`:
       it must not cross the clip boundary. Nothing about the bubble's own
       width belongs in this calculation — a first version of this subtracted
       it, which treated "the whole bubble must fit in the gap before the
       sheet" as the rule instead of "the far edge must not cross the clip",
       and clamped every card's reach far below what it actually needed. */
    const available = side === "left" ? wrapLeft : clip.clientWidth - wrapLeft - wrap.offsetWidth;

    /* MARGIN is the buffer kept between the bubble's outer edge and the clip
       boundary — a hard visual crop, not a soft "don't overlap text" gap, so
       it stays small. No floor underneath it: at some widths the true safe
       maximum is itself only a few px (confirmed by measuring — the "fuel"
       card has 14px of raw gap at 1024px, before any margin), and forcing a
       larger minimum there is exactly what would still clip it. A cramped
       bubble is the honest outcome of a narrow card; a clipped one is a bug. */
    const MARGIN = 12;
    setBubbleX(Math.min(reach, Math.max(0, available - MARGIN)));
  }, [reach, side]);

  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    const hot = hotRef.current;
    if (!sheet || !hot) return;
    const measure = () => {
      if (!hot.offsetHeight) return;
      const GAP = 10;
      const below = hot.offsetTop + hot.offsetHeight + GAP;
      /* In flow the crop is derived from where the lower bubble actually ends,
         not from a hand-picked depth. A fixed depth that leaves room on a phone
         leaves too much on a tablet, and one tuned for a tablet cuts the bubble
         on a phone — the bubbles rewrap to different heights at every width. */
      const lower = lowerRef.current;
      /* The reserve under the lower bubble is bigger when the 3D is on. Pushing
         that bubble 42px toward the viewer under a 900px perspective both scales
         it (~5%) and displaces it downward away from the perspective origin —
         but the crop is computed from LAYOUT offsets, which Z does not touch. So
         the arithmetic said 16px of clearance while the rendered bubble sat 1px
         off the card edge. */
      const foot = lower ? below + lower.offsetHeight + (tilt ? 32 : 16) : sheet.offsetHeight;
      setPlace({
        above: sheet.offsetHeight - hot.offsetTop + GAP,
        below,
        // Signed, not clamped at zero. Positive means there is document left
        // under the lower bubble and it gets cropped away; NEGATIVE means the
        // bubble reaches past the foot of the sheet and the whole thing has to
        // be lifted to make room. Clamping at zero left one bubble hanging 60px
        // below its card, cut off by the card's own overflow.
        crop: sheet.offsetHeight - foot,
      });
      measureReach();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sheet);
    ro.observe(hot);
    if (wrapRef.current) ro.observe(wrapRef.current);
    if (lowerRef.current) ro.observe(lowerRef.current);
    // The card's own width changes with the viewport at every width, not only
    // when the sheet or bubble resize — a plain resize listener catches the
    // breakpoint-driven layout shift the ResizeObserver targets above do not.
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [kind, tilt, measureReach]);

  const sheet =
    kind === "dim" ? (
      <div ref={sheetRef} className={s.sheet}>
        <div className={s.head}>
          <span className={s.brand}>FEDEX GROUND</span>
          {/* Was the tracking number — "Sample data" takes its place
              (Emil's notes; Liam, 2026-09-28). */}
          <span className={s.ref}>SAMPLE DATA</span>
        </div>

        <div className={s.rule} />

        <div className={s.grid}>
          {/* US since 2026-10-01 — Emil: most prospects are American, so the
              main example is the version they'll recognise. Inches, pounds,
              dollars, FedEx's US divisor (139 in³/lb) and a US address. The
              DHL sheet stays European, which Emil said is fine. */}
          <span className={s.key}>SERVICE</span>
          <span className={s.val}>FedEx Ground</span>
          <span className={s.key}>SHIP TO</span>
          <span className={s.val}>1840 Commerce St, Dallas, TX 75201</span>
          <span className={s.key}>DIM L×W×H</span>
          <span className={s.val}>24 × 16 × 15 in</span>
          <span className={s.key}>DIVISOR</span>
          <span className={s.val}>139</span>
          <span className={s.key}>ZONE</span>
          <span className={s.val}>5</span>
        </div>

        <div className={s.rule} />

        <div ref={hotRef} className={`${s.charge} ${s.hot}`}>
          <span className={s.chargeLbl}>Billed weight</span>
          <span className={s.chargeAmt}>42 lb</span>
        </div>
        <div className={s.charge}>
          <span className={s.chargeLbl}>Transportation charge</span>
          <span className={s.chargeAmt}>$64.15</span>
        </div>
        <div className={s.charge}>
          <span className={s.chargeLbl}>Fuel surcharge</span>
          <span className={s.chargeAmt}>$10.26</span>
        </div>

        <div className={s.rule} />

        <div className={s.total}>
          <span className={s.totalLbl}>TOTAL</span>
          <span className={s.totalAmt}>$74.41</span>
        </div>
      </div>
    ) : (
      <div ref={sheetRef} className={s.sheet}>
        <div className={s.head}>
          <span className={s.brand}>DHL EXPRESS</span>
          <span className={s.ref}>SAMPLE DATA</span>
        </div>

        <div className={s.rule} />

        <div className={s.grid}>
          <span className={s.key}>PRODUCT</span>
          <span className={s.val}>Express Worldwide</span>
          <span className={s.key}>ROUTE</span>
          <span className={s.val}>CPH → FRA</span>

        </div>

        <div className={s.rule} />

        <div className={s.charge}>
          <span className={s.chargeLbl}>Freight charge</span>
          <span className={s.chargeAmt}>$148.60</span>
        </div>
        <div ref={hotRef} className={`${s.charge} ${s.hot}`}>
          <span className={s.chargeLbl}>Fuel surcharge 27.5%</span>
          <span className={s.chargeAmt}>$40.87</span>
        </div>
        <div className={s.charge}>
          <span className={s.chargeLbl}>Emergency situation</span>
          <span className={s.chargeAmt}>$6.20</span>
        </div>
        {/* carries the sheet far enough past its flagged line for the crop to
            read as a crop, and a real invoice has more lines than three */}
        <div className={s.charge}>
          <span className={s.chargeLbl}>Remote area delivery</span>
          <span className={s.chargeAmt}>$12.40</span>
        </div>

        <div className={s.rule} />

        <div className={s.total}>
          <span className={s.totalLbl}>TOTAL</span>
          <span className={s.totalAmt}>$208.07</span>
        </div>
      </div>
    );

  const said =
    kind === "dim"
      ? {
          // billed: 24 × 16 × 15 ÷ 139 = 41.4, rounded up to 42 lb
          // shipped: 20 × 14 × 12 ÷ 139 = 24.2, rounded up to 25 lb
          first: "The parcel shipped at 20 × 14 × 12 in. Billable weight 25 lb, not 42.",
          // $64.15 × (25 ÷ 42) = $38.18, against the $64.15 billed
          figure: "$25.97",
        }
      : {
          // €148.60 × 19.5% = €28.98, against the €40.87 billed
          first: "Fuel was billed at 27.5%. The published rate that month was 19.5%.",
          figure: "$11.89",
        };

  return (
    /* aria-hidden as a whole: the card's own heading and sentence carry the
       meaning, and reading a specimen invoice line by line helps nobody. */
    <div
      ref={(el) => {
        wrapRef.current = el;
        ref(el);
      }}
      aria-hidden="true"
      /* s.playing is gone on purpose — the sheet's entrance animation was cut,
         so nothing in this stylesheet reads that class any more. */
      className={`${s.wrap} ${side === "left" ? s.left : s.right} ${tilt ? s.tilt : ""}`}
      style={
        {
          ["--bubble-x" as string]: `${-bubbleX}px`,
          ["--flow-crop" as string]: `${-(place?.crop ?? 0)}px`,
          ["--sx" as string]: `${m.swing.x}deg`,
          ["--sy" as string]: `${m.swing.y}deg`,
          ["--sz" as string]: `${m.swing.z}deg`,
          ["--sdz" as string]: `${m.swing.dz}px`,
          ["--sdur" as string]: `${m.swing.dur}ms`,
          ["--slead" as string]: `${m.swing.lead}ms`,
        } as CSSProperties
      }
    >
      {sheet}
      {place ? (
        <div className={`${s.bubbles} ${played ? s.run : ""}`}>
          {/* Wrapper carries position, resting depth and the hover repel; the
              bubble inside carries only its arrival. One element cannot do both
              — a finished `forwards` animation pins the transform and the hover
              has nothing left to write to. */}
          <div
            className={`${s.bubbleAt} ${s.a1}`}
            style={{ bottom: place.above, ["--bz" as string]: "26px" } as CSSProperties}
          >
            <Bubble
              className={s.b1}
              style={
                {
                  ["--say-delay" as string]: `${m.b1.delay}ms`,
                  ["--say-dur" as string]: `${m.b1.dur}ms`,
                  /* Starts NEARER the viewer than it lands and slightly off its
                     final spot, then settles back with the Z tilt resolving in
                     place. It never goes near the sheet's plane, so there is
                     nothing to route around. */
                  ["--fx" as string]: m.b1.fx,
                  ["--fy" as string]: m.b1.fy,
                  ["--fz" as string]: m.b1.fz,
                  ["--rz" as string]: m.b1.rz,
                } as CSSProperties
              }
            >
              {said.first}
            </Bubble>
          </div>
          <div
            className={`${s.bubbleAt} ${s.a2}`}
            style={{ top: place.below, ["--bz" as string]: "42px" } as CSSProperties}
          >
            <Bubble
              ref={lowerRef}
              className={s.b2}
              style={
                {
                  ["--say-delay" as string]: `${m.b2.delay}ms`,
                  ["--say-dur" as string]: `${m.b2.dur}ms`,
                  /* Further forward than its neighbour and spinning the other
                     way. It starts high because at this depth the perspective
                     renders it noticeably larger, and that growth would push its
                     lower edge past the foot of the card. */
                  ["--fx" as string]: m.b2.fx,
                  ["--fy" as string]: m.b2.fy,
                  ["--fz" as string]: m.b2.fz,
                  ["--rz" as string]: m.b2.rz,
                } as CSSProperties
              }
            >
              <span className={b.figure}>{said.figure}</span> overcharged on this shipment.
            </Bubble>
          </div>
        </div>
      ) : null}
    </div>
  );
}
