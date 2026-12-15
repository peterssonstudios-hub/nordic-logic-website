"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Container, Heading } from "./ui";
import { useInView } from "./usePlayOnce";
import s from "./FirstAudit.module.css";
import {
  createWavefront,
  easeOut,
  measureLines,
  paintWavefront,
  resolveWavefront,
  splitWords,
} from "./charWavefront";

/* ═══════════════════ Your first audit ═══════════════════

   The free audit, as a task flow. NOT the service — that is "How it works",
   the section after this one.

   The fork is why this is a flow and not a list. Step three is a genuine
   decision, and the arm nobody talks about — you look at the numbers and walk
   away — is the no-obligation promise made structural instead of asserted in a
   sentence. A single drawn line, however good, cannot show a choice.

   The strokes between cards are drawn with mapPath's own brush, so the
   handmade quality of the old map survives the move to a structured layout. */


/* ── step marks ────────────────────────────────────────────────────────────
   Material Symbols (Outlined), not hand-drawn glyphs.

   The first version of this flow invented its own icon language — a sheet
   with an arrow for "send", a squiggle over a rule for "sign a power of
   attorney". Twice in review a reader could not read one of them. That is the
   whole failure mode of an invented glyph: it demands decoding, where a known
   one does not. Material has a precise, unambiguous icon for every step here
   — a gavel for the legal document, an itemised receipt for the breakdown, a
   forking path for the decision — and none of them needed defending.

   PATH DATA is real, pulled from the community Material Symbols file
   (figma.com/design/brqXLOvNpFsOvYkypktwpB, "Outlined" page) via
   download_assets, not approximated by hand. One substitution: "payments" for
   "Carriers resolve" carried a corrupted curve in that file (a degenerate
   segment, "C22.1 7 22 7 23 7") and was dropped for "account_balance" — a
   bank ledger is at least as apt for a credit landing on an account.

   NORMALIZED TO A SHARED 24x24 CANVAS. Each export comes back cropped to the
   tight bounding box of its ink (14x17 for "upload", 21.21x22 for "gavel",
   and so on) rather than Google's full 24x24 grid with its hand-tuned optical
   padding — that padding data is not preserved by this Community file's
   export. Centering each glyph's bbox in a 24x24 frame — offset =
   ((24-w)/2, (24-h)/2) — approximates it well for glyphs this simple, but it
   is a geometric centering, not Google's actual optical one, and is recorded
   here as a defensible substitute rather than a precise match.

   FILLED, not stroked — a real change from the marks these replace. Material
   "Outlined" ships as solid compound paths (a ring is two circular subpaths
   under one fill-rule, not a CSS-stroked circle), so `Mark` no longer sets
   stroke/strokeWidth/strokeLinecap; every path here already IS the outline. */
const ICONS: Record<string, { paths: string[]; ox: number; oy: number }> = {
  send: { paths: ["M4 13H10V7H14L7 0L0 7H4V13ZM7 2.83L9.17 5H8V11H6V5H4.83L7 2.83ZM0 15H14V17H0V15Z"], ox: 5, oy: 3.5 },
  breakdown: {
    paths: [
      "M16.5 1.5L15 0L13.5 1.5L12 0L10.5 1.5L9 0L7.5 1.5L6 0L4.5 1.5L3 0V14H0V17C0 18.66 1.34 20 3 20H15C16.66 20 18 18.66 18 17V0L16.5 1.5ZM12 18H3C2.45 18 2 17.55 2 17V16H12V18ZM16 17C16 17.55 15.55 18 15 18C14.45 18 14 17.55 14 17V14H5V3H16V17Z",
      "M12 5H6V7H12V5Z",
      "M15 5H13V7H15V5Z",
      "M12 8H6V10H12V8Z",
      "M15 8H13V10H15V8Z",
    ],
    ox: 3,
    oy: 2,
  },
  decide: { paths: ["M10 0L12.29 2.29L9.41 5.17L10.83 6.59L13.71 3.71L16 6V0H10ZM6 0H0V6L2.29 3.71L7 8.41V16H9V7.59L3.71 2.29L6 0Z"], ox: 4, oy: 4 },
  poa: { paths: ["M0 20H12V22H0V20ZM4.24 7.07L7.07 4.24L21.21 18.38L18.38 21.21L4.24 7.07ZM11.32 0L16.98 5.66L14.15 8.49L8.49 2.83L11.32 0ZM2.83 8.48L8.49 14.14L5.66 16.97L0 11.31L2.83 8.48Z"], ox: 1.395, oy: 1 },
  file: { paths: ["M2.01 3.03L9.52 6.25L2 5.25L2.01 3.03V3.03ZM9.51 11.75L2 14.97V12.75L9.51 11.75V11.75ZM0.00999999 0L0 7L15 9L0 11L0.00999999 18L21 9L0.00999999 0Z"], ox: 1.5, oy: 3 },
  resolve: { paths: ["M4.5 9H2.5V16H4.5V9ZM10.5 9H8.5V16H10.5V9ZM19 18H0V20H19V18ZM16.5 9H14.5V16H16.5V9ZM9.5 2.26L14.71 5H4.29L9.5 2.26ZM9.5 0L0 5V7H19V5L9.5 0Z"], ox: 2.5, oy: 2 },
  stop: { paths: ["M7.09 12.59L8.5 14L13.5 9L8.5 4L7.09 5.41L9.67 8H0V10H9.67L7.09 12.59ZM16 0H2C0.89 0 0 0.9 0 2V6H2V2H16V16H2V12H0V16C0 17.1 0.89 18 2 18H16C17.1 18 18 17.1 18 16V2C18 0.9 17.1 0 16 0Z"], ox: 3, oy: 3 },
  continue: { paths: ["M8 0L6.59 1.41L12.17 7H0V9H12.17L6.59 14.59L8 16L16 8L8 0Z"], ox: 4, oy: 4 },
};

function Mark({ id }: { id: string }) {
  const icon = ICONS[id];
  return (
    <svg
      className={s.mark}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <g transform={`translate(${icon.ox} ${icon.oy})`}>
        {icon.paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

type Node = { id: string; title: string };

/* Titles only. Every card used to carry a step number, a sentence and, on two
   of them, a duration. The number duplicated what the layout already shows, the
   sentences restated the titles, and the durations were the clock pills we had
   already removed once for repeating the hero. What is left is the six things
   that happen. */
const TRUNK: Node[] = [
  { id: "send", title: "Send your invoices" },
  { id: "breakdown", title: "Get a full breakdown" },
  { id: "decide", title: "You decide" },
];

const GO: Node[] = [
  { id: "poa", title: "Sign a power of attorney" },
  { id: "file", title: "We file the disputes" },
  { id: "resolve", title: "Carriers credit your account" },
];

/* "You walk away", not "Or you walk away". The two cards sit side by side under
   a fork — the "or" is what the layout is already saying. */
/* One step's beats. The frame draws, then opens, then the title assembles —
   see the note on the observer below for why the last one waits. */
/* ⚠️ THE FORK IS ONE BEAT, NOT TWO. `poa` and `stop` open together because the
   moment one arrives before the other the animation has chosen a branch for the
   reader, and the walk-away arm stops being an equal option — the single thing
   this section exists to prove. Everything else is its own beat, in reading
   order. */
/* ⚠️ FOUR BEATS, NOT SEVEN — 2026-09-19, Liam's call. Seven beats ran ~8.8s,
   the longest reveal on the page. Speeding the beat up would have squeezed the
   draw-open-title sequence he likes, so the SPEED stays and the COUNT drops:
   the trunk arrives as one group, then the fork's two outcomes, then the
   continue arm, and "If you continue" alone at the end. ~5s end to end.

   Inside a group the boxes build together and the wires between them draw with
   the wire leaving the group — see WIRE_FROM, which now counts groups. */
/* ⚠️ THREE BEATS SINCE "IF YOU CONTINUE" WENT, 2026-09-19 (Liam). The flow
   now ends on "Carriers resolve", and its line carries on down and curves into
   the price line below — the steps hand straight over to what they cost. */
const ORDER: string[][] = [
  ["send", "breakdown", "decide"],
  ["poa", "stop"],
  ["file", "resolve"],
];

/* How far apart two steps start. Shorter than one step's full sequence on
   purpose — a step is still settling its title as the next one's frame begins
   to draw, which reads as a flow rather than as six separate animations
   queueing. */
/* ══ ONE CLOCK FOR THE WHOLE FLOW ══════════════════════════════════════════

   ⚠️ THE WIRES USED TO RUN ON A DIFFERENT SCHEDULE FROM THE CARDS, and that is
   why the lines outran the boxes. The cards were chained off setTimeout at 520
   apart; the wires were CSS delays off a separate `STEP` of 140, triggered by a
   different observer with a different rootMargin. Two clocks that never agreed,
   so the last wire had drawn before half the steps existed.

   Everything below is derived from one beat now. A step builds, then the wire
   LEAVING it draws, then the next step builds — step, line, step, line.

   SLOWER, and matched to the carrier slabs in "Why Nordic Logic". That figure
   is the page's reference for a pulse: 5s, ease-in-out, with the Minerva stops
   (rest through 16%, full across 51-67%, released by 100%) and a real dwell at
   each extreme. The same curve and the same stops are used here, scaled to this
   beat rather than to a 5s loop — matching the SHAPE is what makes it read as
   the same gesture; matching the duration would just make it a loop. */

/* ⚠️ RETUNED FASTER, 2026-09-17. It ran at 500/700/700 — a 1900ms beat and
   about 13 seconds end to end, which was the longest animation on the page and
   read as slow rather than as deliberate.

   The RATIO is what was worth keeping, not the numbers: the frame's draw is
   roughly two thirds of its opening, and the wire takes a little less than the
   box it leaves. Scaling all three by about a third holds the step-line-step
   rhythm intact and brings the whole flow to about 8.8 seconds. */

/** frame border draws, hugging the icon */
const DRAW_MS = 340;
/** frame opens sideways to make room for the title */
const OPEN_MS = 480;
/** the wire leaving a step, once that step's box is built */
const LINE_MS = 440;
/** a step's box is finished when it has drawn and opened */
const STEP_MS = DRAW_MS + OPEN_MS;
/** step, then line: one full beat */
const BEAT = STEP_MS + LINE_MS;

/* The title starts as the frame finishes opening and runs while the wire
   draws — the BOX is what the beat is about, and a title still settling while
   the line leaves reads as one continuous move rather than as a queue. */
const TEXT_AFTER = STEP_MS - 100;
const TEXT_MS = 620;


const STOP: Node = { id: "stop", title: "You walk away" };

/* Which beat each wire leaves on: the index of the GROUP in ORDER that its
   source step belongs to. Every wire leaving a group draws once that group's
   boxes are built, internal ones included. */
const WIRE_FROM: Record<string, number> = {
  "send>breakdown": 0,
  "breakdown>decide": 0,
  "decide>poa": 0,
  "decide>stop": 0,
  "poa>file": 1,
  "file>resolve": 2,
  tail: 2,
};

/** A wire draws after its source step's box is built, on that step's beat. */
const wireDelay = (key: string) => (WIRE_FROM[key] ?? 0) * BEAT + STEP_MS;

export function FirstAudit() {
  const { ref: playRef, played } = useInView<HTMLDivElement>({
    rootMargin: "-10% 0px -15% 0px",
  });

  const sceneRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLElement | null>>({});
  const [paths, setPaths] = useState<{ d: string; key: string }[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  /* Last committed geometry, so a measurement that has not changed does not
     re-enter React. A ResizeObserver that setStates unconditionally can loop,
     and this closes that off — but it is a precaution, not the fix for anything
     observed here. (I briefly diagnosed exactly that loop from cards stuck at
     opacity 0 with animation currentTime pinned at 0 while the document
     timeline advanced. That was wrong: it is also precisely what a HIDDEN page
     looks like, because the browser pauses animations when nothing is being
     painted. Same symptoms, different cause — worth remembering before blaming
     a render loop again.) */
  const last = useRef({ w: 0, h: 0, d: "" });
  /** bounded, so a genuinely unmeasurable scene cannot spin frames forever */
  const retries = useRef(0);

  /* Connectors are measured from the rendered cards rather than positioned by
     hand: the cards are content-sized, so any hardcoded geometry would drift
     the moment a sentence rewrapped. */
  const build = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const box = { width: scene.offsetWidth, height: scene.offsetHeight };
    if (!box.width) return;

    /* LAYOUT position, not rendered position.
       getBoundingClientRect() includes transforms, and every card rests at
       translateY(10px) until its reveal plays. Measuring the rendered rect drew
       all six connectors 10px low, and because a transform does not change
       layout the ResizeObserver never fired to correct them — so the cards rose
       on reveal and the strokes stayed behind, permanently detached.
       offsetLeft/offsetTop/offsetWidth are transform-free, so walking the
       offsetParent chain up to the scene gives the position the card will
       occupy once it has arrived. */
    const at = (id: string) => {
      const el = nodeRefs.current[id];
      if (!el) return null;
      let x = 0;
      let y = 0;
      let n: HTMLElement | null = el;
      while (n && n !== scene) {
        x += n.offsetLeft;
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const cx = x + w / 2;
      const cy = y + h / 2;
      /* LEFT and RIGHT are the diamond's side points, and they need no
         trigonometry. `.face` is inset 14.64% — (1 - 1/√2) / 2 — and rotated
         45°, so the rotated square's diagonal is exactly the box: 134.4 × √2 =
         190. Its four points therefore land on the midpoints of the box's
         edges, which is why (x, cy) and (x + w, cy) ARE the points and not an
         approximation of them. Every other node is a rectangle, where the same
         two coordinates are simply its side edges. */
      return {
        top: { x: cx, y },
        bottom: { x: cx, y: y + h },
        left: { x, y: cy },
        right: { x: x + w, y: cy },
        halfWidth: w / 2,
      };
    };

    /* Wires, not brush strokes. Same construction as the "Multiple shops"
       figure: one cubic bezier per connector, 1px, round-capped, drawn in with
       a dash offset. A straight drop is emitted as a line so it stays crisp;
       the fork arms bow through the vertical midpoint, which is exactly how the
       account-to-sub-account wires are shaped. */
    const draw = (from: { x: number; y: number }, to: { x: number; y: number }): string => {
      if (Math.abs(to.x - from.x) < 1) return `M${from.x} ${from.y} L${to.x} ${to.y}`;
      const mid = (from.y + to.y) / 2;
      return `M${from.x} ${from.y} C ${from.x} ${mid}, ${to.x} ${mid}, ${to.x} ${to.y}`;
    };

    /* The fork arms, which leave SIDEWAYS and arrive from above.

       `draw` above puts a vertical tangent at both ends, which is right for a
       wire dropping out of a card's bottom edge. Used from a side point it
       would leave the diamond heading straight DOWN — the line would touch the
       point and immediately look like it had come from the bottom anyway,
       which is the whole thing this step is fixing.

       So the first control point is horizontal from the start and the second is
       vertical above the target: the arm leaves the point along the diamond's
       own axis, turns once, and arrives into the card's top edge the same way
       every other connector does. */
    const drawFromSide = (
      from: { x: number; y: number },
      to: { x: number; y: number },
    ): string => {
      const cx = from.x + (to.x - from.x) * 0.5;
      const cy = to.y - (to.y - from.y) * 0.5;
      return `M${from.x} ${from.y} C ${cx} ${from.y}, ${to.x} ${cy}, ${to.x} ${to.y}`;
    };

    const out: { d: string; key: string }[] = [];
    const pairs: [string, string][] = [
      ["send", "breakdown"],
      ["breakdown", "decide"],
      ["decide", "poa"],
      ["decide", "stop"],
      ["poa", "file"],
      ["file", "resolve"],
    ];
    /* The two arms of the choice. A fork that leaves from ONE point is not a
       fork — it is a single line that splits further down, which reads as "this
       happens, then a thing happens" rather than "you choose". The diamond is a
       diamond in order to say a decision happens here, and exits sharing the
       bottom point were arguing against the shape. */
    const FORK_ARMS = new Set(["decide>poa", "decide>stop"]);

    for (const [a, b] of pairs) {
      const A = at(a);
      const B = at(b);
      if (!A || !B) continue;
      const key = `${a}>${b}`;

      /* WHICH SIDE IS DECIDED BY WHERE THE TARGET ACTUALLY IS, not by which
         arm it is. `.fork` is a column by default and only becomes a row at
         900px, so below that both destinations sit directly beneath the
         diamond and there are no left and right neighbours to aim at — the
         failure this step predicted. Measuring the offset answers both layouts
         with one rule instead of duplicating the breakpoint in JS, where it
         would drift from the stylesheet the first time either changed.

         The threshold is the diamond's own half-width: if the target's centre
         is still inside the shape's horizontal span there is no side to leave
         from, so it falls back to the bottom point. At 1440 the arms sit ±242px
         from a 95px half-width; stacked, the offset is 0. */
      if (FORK_ARMS.has(key)) {
        const dx = B.top.x - A.top.x;
        if (Math.abs(dx) > A.halfWidth) {
          out.push({ d: drawFromSide(dx < 0 ? A.left : A.right, B.top), key });
          continue;
        }
      }

      out.push({ d: draw(A.bottom, B.top), key });
    }
    /* ⚠️ NO TAIL. The flow used to run a line out of "Carriers resolve",
       across the section boundary, into the next chapter's title — and it was
       rebuilt four times before Liam called it (2026-09-21) and had it taken
       out. The fault was never the curve. Every other wire in here joins a
       card to a card and means "then this"; that one joined a flow node to a
       section heading, which is a different kind of object, and it landed on
       bare type with no anchor to arrive at. It also continued out of a
       TERMINAL state — "Carriers resolve" and "You walk away" end the flow —
       so it asserted a continuity the content does not have, while the
       whitespace and the heading below were both saying "new chapter".

       If the two sections should read as joined again, the answer is a step,
       not a stroke: one more card after "Carriers resolve" saying the fee
       comes last, with an ordinary wire to it. Not a line drawn at a title. */

    /* An empty pass must NOT be recorded. On the first layout pass the card
       refs are not always readable yet, so `out` comes back empty — and if that
       result were committed to `last`, every later pass would compare equal and
       return early. The connectors then never appeared at all unless something
       happened to change the scene's size, which is exactly the bug this
       replaced: six wires that only showed up after a window resize. */
    if (!out.length) {
      if (retries.current < 5) {
        retries.current += 1;
        requestAnimationFrame(() => buildRef.current?.());
      }
      return;
    }

    /* Rounded: sub-pixel jitter from a scrollbar or a font settling would
       otherwise read as a change and re-enter the loop. */
    const w = Math.round(box.width);
    const h = Math.round(box.height);
    const d = out.map((o) => o.d).join("|");
    if (w === last.current.w && h === last.current.h && d === last.current.d) return;
    last.current = { w, h, d };
    setSize({ w, h });
    setPaths(out);
  }, []);

  /* build calls itself on retry; a ref keeps that out of its own dependency
     list, which would otherwise recreate it on every render. */
  const buildRef = useRef(build);
  buildRef.current = build;

  useLayoutEffect(() => {
    build();
    const scene = sceneRef.current;
    if (!scene) return;
    const ro = new ResizeObserver(build);
    ro.observe(scene);
    return () => ro.disconnect();
  }, [build]);

  /* ── THE STEPS OPEN ONE AT A TIME ────────────────────────────────────────

     Per step, in order: the frame draws itself, the icon settles in and lights
     to signal, the frame expands sideways, and only then the title assembles
     with the intro paragraphs' wavefront. CSS owns the first three — they are
     delays off one class — and JS owns the last, because a wavefront is a
     per-character paint and there is no CSS for it.

     ⚠️ THE ICON IS NOT DRAWN, THE FRAME IS. The marks are FILLED compound
     paths — the note at the head of this file says so explicitly, and it is
     why `Mark` sets no stroke at all. `stroke-dashoffset` has nothing to act
     on in a fill, and converting eight Material glyphs to centre-lines would
     mean redrawing by hand the very path data that comment insists is real.
     The frame is a rectangle we own, so its border can genuinely be drawn. */
  const [lit, setLit] = useState<Record<string, boolean>>({});
  /* Gates the wires, so they share the chain's clock instead of the scene's. */
  const [chainOn, setChainOn] = useState(false);
  const stepRefs = useRef<Record<string, HTMLElement | null>>({});
  const titleRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const openTitle = (id: string) => {
      const el = titleRefs.current[id];
      if (!el) return () => {};
      const w = createWavefront(el);
      if (reduced) {
        resolveWavefront(w);
        return () => {};
      }
      let raf = 0;
      const t0 = performance.now();
      const tick = () => {
        const p = (performance.now() - t0 - TEXT_AFTER) / TEXT_MS;
        if (p < 0) {
          raf = requestAnimationFrame(tick);
          return;
        }
        /* Measured late on purpose: the frame is still opening until
           TEXT_AFTER, so the line map is only trustworthy once it stops. */
        if (!w.lineFirst.length) measureLines(w);
        paintWavefront(w, easeOut(Math.min(1, p)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    };

    if (reduced) {
      setChainOn(true);
      setLit(Object.fromEntries(ORDER.flat().map((id) => [id, true])));
      ORDER.flat().forEach(openTitle);
      return;
    }

    const timers: number[] = [];
    const stops: (() => void)[] = [];
    let started = false;

    /* ⚠️ THE STEPS ARE CHAINED, NOT OBSERVED INDIVIDUALLY, and the reason is
       geometry rather than preference. The whole flow is about 900px inside a
       ~990px viewport, so every card crosses into view within a frame or two of
       every other one — an observer per card fired them all at once, which is
       exactly the "all together" this was meant to avoid. There is no scroll
       distance to spread them over without pinning the section, and this is the
       section that deliberately gave its pin up.

       So the SECTION's arrival starts the chain and each beat follows the one
       before it. The reader still sees one step at a time, in order. */
    const run = () => {
      if (started) return;
      started = true;
      setChainOn(true);
      ORDER.forEach((group, i) => {
        timers.push(
          window.setTimeout(() => {
            setLit((prev) => {
              const next = { ...prev };
              group.forEach((id) => (next[id] = true));
              return next;
            });
            group.forEach((id) => stops.push(openTitle(id)));
          }, i * BEAT),
        );
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          io.disconnect();
        }
      },
      { rootMargin: "-15% 0px -25% 0px" },
    );
    io.observe(scene);

    return () => {
      io.disconnect();
      timers.forEach((t) => clearTimeout(t));
      stops.forEach((s) => s());
    };
  }, []);

  const card = (n: Node) => (
    <article
      key={n.id}
      ref={(el) => {
        nodeRefs.current[n.id] = el;
        stepRefs.current[n.id] = el;
      }}
      /* `hold` — the last step keeps its blue once the flow has run (Liam,
         2026-09-19): it is where the line leaves for the price, so the
         pulse's travel ends there rather than fading out of the flow. */
      className={`${s.node} ${lit[n.id] ? s.on : ""} ${n.id === "resolve" ? s.hold : ""}`}
      /* ⚠️ --d IS ZERO ON A STEP, and that is not an oversight. DELAY still
         exists for the wires and the exit, but a card's own order now comes
         from the chain in the effect above. Left at its old cumulative value
         the two would compound — the last step would wait its chain beat AND
         twelve stagger units on top of it. */
      style={{ ["--d" as string]: "0ms" } as React.CSSProperties}
    >
      {/* ⚠️ THE FRAME IS A SEPARATE LAYER, AND THAT IS WHAT KEEPS THE WIRES
          ATTACHED. The article holds its FULL size in layout from the first
          frame; only this element grows. Nothing reflows, so the connectors —
          which are measured from offsetLeft/offsetTop precisely because those
          are transform-free — keep pointing at the right places without being
          rebuilt. Animate the article's own width instead and every wire in
          the scene chases it on every step. */}
      <span className={s.frame} aria-hidden="true" />
      {/* The diamond is a rotated square BEHIND the label, not a clipped card.
          A clip-path would take the ring and the shadow with it, and rotating
          the card itself would rotate its text. This keeps the shape, the
          1px signal ring and upright type all at once.

          The article's own box is the full DIAGONAL, so its top and bottom edges
          are the diamond's points — which is what the connectors measure
          against. Sizing the box to the square instead would have every wire
          stop short, inside the shape. */}
      <Mark id={n.id} />
      <h3
        className={s.nodeTitle}
        ref={(el) => {
          titleRefs.current[n.id] = el;
        }}
      >
        {splitWords(n.title).map(({ word, chars }, w, arr) => (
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
      </h3>
    </article>
  );

  return (
    /* pb-0: the tail ends ON the scene's bottom edge and the next section
       starts its stroke at its own top edge, so any padding between them shows
       up as a break in what should be one continuous line. The breathing room
       lives inside the scene's own padding-bottom instead. */
    /* pb back to the page's own rhythm (2026-09-21). It was pb-0 with the
       spacing delegated to the scene's padding, because the tail had to be
       drawn inside the scene's box to reach the next section. No tail, no
       reason: this section breaks like every other one. */
    <section id="how" className="scroll-mt-20 py-16 md:py-24">
      <Container>
        <div ref={playRef}>
          {/* "Nothing to connect" is the strongest line in Emil's answer 3 and
              it lived only inside a collapsed FAQ: the free audit needs NO
              carrier access at all — the client exports a CSV and emails it,
              and he never touches their account. It answers "do I have to give
              you my login" before the reader has finished asking it.

              It goes in the heading rather than on the "Send your invoices"
              card because the cards are titles only, deliberately — see the
              note on TRUNK. One sentence is not worth reopening that. */}
          {/* QUIET HALF REWRITTEN, 2026-09-19. It read "Six steps, nothing to
              connect, and a way out of every one." — the way out is drawn by
              the fork itself, so it went. "Free and without commitment" was
              tried and replaced the same day: "Free" and "No commitment" are
              the first two pricing term cards' own headlines, two sections
              down. "Nothing to connect" stays because it is the claim nothing
              else on the page makes this visibly — Emil never needs account
              access for the audit — and it answers "do I have to give you my
              login?" exactly where step one asks for invoices. */}
          {/* CENTRED — the one centred section heading on the page, 2026-09-19,
              Liam's call. The flow below runs down the container's centre line,
              so a left-set heading was the only thing in the section off that
              axis. Every other section's content is left-built, which is why
              the exception stays here and does not spread. */}
          <Heading
            lead="Your first audit."
            quiet="Free, with nothing to connect."
            className="text-center"
          />

          {/* `go` is the chain's own trigger; `run` stays for everything that
              is not part of the step sequence. The wires hang off `go` so they
              cannot start before the first box does — that mismatch is exactly
              what made the lines outrun the boxes. */}
          <div
            ref={sceneRef}
            className={`${s.scene} ${played ? s.run : ""} ${chainOn ? s.go : ""}`}
          >
            {size.w ? (
              <svg
                className={s.ink}
                viewBox={`0 0 ${size.w} ${size.h}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {paths.map((p) => (
                  <path
                    key={p.key}
                    className={s.stroke}
                    d={p.d}
                    /* pathLength=1 normalises every wire to a length of 1, which
                       is what makes `stroke-dasharray: 1` mean "the whole line"
                       rather than "one user unit". Without it the wires rendered
                       as a 1px-on/1px-off dotted line and the draw animation
                       moved the offset by a single pixel — they never drew at
                       all. The shops figure has carried this attribute all
                       along; copying its CSS without it was the miss. */
                    pathLength={1}
                    style={{ ["--d" as string]: `${wireDelay(p.key)}ms` } as React.CSSProperties}
                  />
                ))}
              </svg>
            ) : null}

            <div className={s.grid}>
              {TRUNK.map((n) => card(n))}

              <div className={s.fork}>
                {/* No arm labels. "Go ahead" and "Or not" restated what the two
                    destination cards already say, and centred over their
                    columns they read as column headings rather than as the two
                    sides of a choice. The split itself is legible without
                    them. */}
                <div className={s.arm}>
                  {GO.map((n) => card(n))}
                  {/* "If you continue" was the last card here until
                      2026-09-19; Liam removed it. The arm ends on "Carriers
                      resolve", whose line runs on into the price below. */}
                </div>
                <div className={s.arm}>{card(STOP)}</div>
              </div>

            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
