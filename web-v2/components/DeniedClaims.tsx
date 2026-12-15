"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Container } from "./ui";
import {
  MAX_BLUR,
  RISE_EM,
  createWavefront,
  measureLines,
  paintWavefront,
  resolveWavefront,
  splitWords,
  type WavefrontState,
} from "./charWavefront";
import { setNavDark } from "./navDark";
import s from "./DeniedClaims.module.css";

/* ═══════════════════ When a carrier says no ═══════════════════

   WHY IT IS NOT A FORK IN THE MAP. A symmetric branch would give "denied" the
   same visual weight as "approved" and read as a 50/50 outcome; mapPath.ts is
   one continuous pen stroke that a second path would break; and the substance
   does not fit a 230px caption. The competitor names denied-claim escalation as
   an explicit service, and silence here reads as inexperience to the exact
   buyer worth winning.

   WHY FOUR SCATTERED CARDS. It began as six denial reasons paired with six
   evidence sources — a table of CASES, which is a coverage claim, and coverage
   claims are open-ended: the reader's eye goes to "my reason is not on this
   list." Three outcomes are complete by construction. The fourth card is the
   escalation, which is not a fourth outcome but what happens when the first is
   refused again — hence its position outside the ring rather than in it.

   ✅ CONFIRMED BY EMIL 2026-09-12, answer 1. This replaces a "WAITING ON
   EMIL" box that outlived its purpose — all four outcomes came back close to
   verbatim, and one was RE-SCOPED rather than merely approved:

     Rebutted  — he checks the structured denial reason against the shipment
                 record and goes back where the carrier's own data contradicts
     Re-filed  — confirmed almost word for word, including the cross-reference
                 to the original so nothing double-counts
     Closed    — confirmed: "recorded and reported to the client rather than
                 quietly dropped"
     Escalated — RE-SCOPED. The old copy said we batch same-type denials to an
                 account manager. What the system actually does is flag a
                 CARRIER x CATEGORY combination rejecting at a rate that
                 indicates a systematic problem rather than individual bad
                 luck, and raise that as one case. The copy below now says it.

   ⚠️ STILL NOT ON THE PAGE: the strongest line in his answer document —
   "the point of handling denials well isn't winning appeals, it's filing
   fewer claims that get denied." WORKPLAN.md records it as this section's
   closing argument and is explicit that it is NOT a fifth item, it is the
   line that sits under the four. There is no home for it in this layout yet. */

/* ⚠️ THE OUTCOME SENTENCES WERE CUT HERE, 2026-09-15, and are kept because
   they are good copy that a later pass may want back:

     Rebutted  — "The denial is wrong"
     Re-filed  — "The denial is right, the shipment is not"
     Closed    — "The denial is right, full stop"
     Escalated — "The same denial, over and over"

   They were the card titles. In this layout the OUTCOME WORD is the title, so
   these became a third statement of the same point — the chip, the title and
   the line all said one thing in three registers, which is the redundancy
   WORKPLAN.md Step 15 opens on. The specifics survived instead of the
   restatement, because with the figures gone they are the only place detail
   lives at all. */

type Outcome = {
  term: string;
  line: string;
};

/* ── VERBS, NOT OUTCOMES — 2026-09-19 ──────────────────────────────────────
   The terms were past participles — Rebutted, Re-filed, Closed, Escalated —
   which named what HAPPENED to a claim. The heading now hands over to "This is
   what we do." before the four arrive, and a participle does not complete that
   sentence; a bare verb does. Bare rather than "We rebut": the heading has
   already said "we", and saying it four more times is the redundancy this
   page keeps cutting.

   "Close" CHANGED ITS LINE. It read "We close it, and tell you which ones those
   were", which under a term that now says "Close" states the verb twice. The
   line keeps its actual content — the denial was right, and the client is
   told which — and drops the repetition. */
const OUTCOMES: Outcome[] = [
  { term: "Rebut", line: "The exception they invoked is not in the record." },
  { term: "Re-file", line: "The same parcel is still carrying a second error." },
  { term: "Close", line: "The denial was right. We tell you which ones were." },
  /* Re-scoped to Emil's actual answer — see the confirmation note above. The
     old line, "Repetition is leverage. It stops being a claim.", described
     batching, which is both weaker and not what happens. */
  {
    term: "Escalate",
    line: "One carrier rejecting one category, too often to be chance, raised as a single case.",
  },
];

/* The second beat. Lead only — a quiet half here would be a sentence
   explaining four terms that are about to explain themselves. */
const NEXT = "This is what we do.";

/* ── the edge refraction ───────────────────────────────────────────────────

   Only two cards in this section sit on top of another one — c2 over c0, c3
   over c1 — and only those two get this. The file already records why: "a blur
   with nothing behind it but the panel does nothing at all." The same is true
   of a displacement. Behind c0 and c1 there is only the dark ground, and
   bending a flat gradient produces exactly nothing at twice the cost.

   A BEVEL MAP, NOT TURBULENCE. feTurbulence is re-evaluated per frame and this
   section scrubs a clip-path on every scroll tick — the CSS header calls
   backdrop-filter the most expensive thing on the page to re-resolve, and the
   whole reason the ground grows by clip-path rather than insets. The map here
   is a static two-gradient image: decoded once, then it is just a texture.

   HOW THE MAP ENCODES DISPLACEMENT. feDisplacementMap reads one channel per
   axis and treats 128 as zero, so the map has to be FLAT GREY THROUGH THE
   MIDDLE and ramp only at the rim — a full-width 0→255 ramp would stretch the
   whole backdrop rather than bend its edge.

   R carries x, G carries y, and they are kept out of each other's way by
   arithmetic rather than by hope: the horizontal gradient is drawn with G=0 and
   the vertical one with R=0, so `screen` (1-(1-a)(1-b)) leaves each channel
   holding exactly one axis. Every other blend, `lighten` included, mixes them.

   colorInterpolationFilters MUST be sRGB. The default is linearRGB, which
   converts the map before reading it — 128 stops meaning zero and the whole
   backdrop slides sideways by a constant.

   ⚠️ MEASURED 2026-09-15 — THIS DOES NOT RENDER ON THE CARDS. Chromium accepts
   the declaration (computed style reads `blur(6px) url("#nl-edge-refract")`,
   the map decodes at 360x420) and displaces nothing, at scale 22 or at 70.
   Isolated: the same filter on a `position: fixed` div over the identical box
   distorts heavily, so the filter and the backdrop are both fine — what fails
   is applying it to an element nested in this composited subtree. `.c2`'s own
   transform was ruled out by swapping it for margin offsets; still nothing.
   Reference filters in backdrop-filter appear to resolve only where the
   backdrop root is the document.

   AND @supports DOES NOT CATCH IT. `@supports (backdrop-filter: url(...))`
   returns TRUE here and the effect silently no-ops, so the guard below is not
   the safety net it looks like. Kept, with the finding, because the map and the
   filter are correct and are what a fixed-position overlay would reuse. */
const REFRACT_MAP =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="420">` +
      `<defs>` +
      `<linearGradient id="x" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0" stop-color="rgb(0,0,0)"/>` +
      `<stop offset="0.16" stop-color="rgb(128,0,0)"/>` +
      `<stop offset="0.84" stop-color="rgb(128,0,0)"/>` +
      `<stop offset="1" stop-color="rgb(255,0,0)"/>` +
      `</linearGradient>` +
      `<linearGradient id="y" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="rgb(0,0,0)"/>` +
      `<stop offset="0.14" stop-color="rgb(0,128,0)"/>` +
      `<stop offset="0.86" stop-color="rgb(0,128,0)"/>` +
      `<stop offset="1" stop-color="rgb(0,255,0)"/>` +
      `</linearGradient>` +
      `</defs>` +
      `<rect width="360" height="420" fill="url(#x)"/>` +
      `<rect width="360" height="420" fill="url(#y)" style="mix-blend-mode:screen"/>` +
      `</svg>`,
  );

/** How far the rim bends the backdrop, in px at the extreme edge. */
const REFRACT_SCALE = 22;

/* Rendered once, not per card. The filter is referenced by id from CSS, so it
   only has to exist somewhere in the document. */
function RefractionFilter() {
  return (
    <svg aria-hidden="true" focusable="false" className={s.filterDefs}>
      <filter
        id="nl-edge-refract"
        x="0"
        y="0"
        width="100%"
        height="100%"
        colorInterpolationFilters="sRGB"
      >
        <feImage href={REFRACT_MAP} preserveAspectRatio="none" result="map" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="map"
          scale={REFRACT_SCALE}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </svg>
  );
}

/* Screens of scroll the section holds for. Deliberately short: this is the
   THIRD scroll-driven section in a row — the map pins for 1.3, the stack before
   this runs about 1.5 — and three consecutive sections that take the scroll off
   the reader is where "considered" turns into "let me move". 1.2 buys the
   expansion and four reveals without adding much to that run. */
/* ⚠️ 1.8, UP FROM 1.2 — 2026-09-19. The section now carries two headings in
   sequence, the way the manifest does, and a handover needs scroll to happen
   in: 1.2 was sized for one heading and four reveals. Every window below was
   rescaled so the ground opens over the same absolute distance as before
   (0.36 screens) and the new time goes to the handover and a longer hold on
   the finished frame. This lengthens the run of scroll-driven sections, which
   the note above warns about — a cost taken knowingly, for the swap Liam
   asked for. */
const PIN = 1.8;
/* The ground finishes growing in the first fifth (0.36 screens, unchanged in
   absolute terms). */
const OPEN_END = 0.2;
/* The heading assembles while the ground opens and closes with it: fully
   formed at the instant the field reaches the edges of the screen. */
const TITLE_IN = [0.05, 0.2] as const;
/* ── THE HANDOVER — the manifest's own motion, SplitReveal.tsx ─────────────
   The first heading leaves AS ONE UNIT: fades, blurs and rises, continuing the
   direction it arrived in rather than reversing. The second assembles per
   character while the first is still clearing, so the two briefly share the
   centre with the outgoing one above it — never superimposed at rest. */
const TITLE_OUT = [0.36, 0.48] as const;
const NEXT_IN = [0.44, 0.6] as const;
/* ── THE STAGGER IS TIGHTER THAN IT WAS, and the reason is the new layout ──
   At 0.38 / 0.145 / 0.15 the fourth item finished at p = 0.965 — the last word
   arrived as the pin was already releasing, so the reader never saw the four
   together with the ground still full.

   That was survivable when they were scattered cards, because a scatter has no
   settled state to wait for: you read each one as it lands. Four texts at four
   corners around a heading IS a composition, and a composition the reader never
   sees whole is not one.

   0.36 / 0.11 / 0.14 finishes the fourth at 0.83, which leaves about 17% of the
   pin — a fifth of a screen of scrolling — holding the complete frame. */
/* ⚠️ THE FOUR ARRIVE TOGETHER, 2026-09-17. They were staggered — CARD_STEP
   0.11 apart, so each took its own turn down the frame.

   Liam raised it and it is right: these are not a sequence. Three of them are
   OUTCOMES COMPLETE BY CONSTRUCTION, as the header of this file puts it, and
   the fourth is an escalation that sits outside that ring rather than after it.
   A stagger says "first this, then this", which is a claim the content does not
   make — it was motion borrowed from the audit flow, where the order is real.

   CARD_STEP is kept at 0 rather than deleted so the shape of the reveal is
   still one line to change if a future layout ever does want an order. */
/* The four arrive as "This is what we do." finishes — they are its answer —
   and are complete at 0.78, leaving 0.4 screens holding the whole frame. */
const CARD_START = 0.58;
const CARD_STEP = 0;
/* With four arriving at once the reveal is a single event, so it can afford
   to take its time; at a short span they snapped in together, which read as a
   flash rather than as an arrival. 0.2 at the old pin, rescaled. */
const CARD_SPAN = 0.2;
const REST_RADIUS = 24; // --radius-xl

/* THE HEADING IS SPLIT INTO CHARACTERS, not rendered by `Heading`.

   Liam's call 2026-09-15: this heading takes the same reveal as the intro
   paragraphs — per character, blur and opacity swept by a wavefront, each line
   rising as the sweep reaches it. `Heading` renders plain text nodes, and there
   is nothing to animate per character in a text node.

   THE TWO-TONE DEVICE SURVIVES THE SPLIT, which is the part worth checking:
   the lead and the quiet half are still one element, one colour, one size, two
   alphas, with `.quiet-block` carrying the 0.55. The wavefront writes opacity
   on the CHARACTER, and the character sits inside `.quiet-block`, so the two
   multiply — a fully resolved quiet character lands at 0.55 of the lead, which
   is exactly where the device puts it. Writing the reveal onto `.quiet-block`
   itself would have fought the alpha instead of composing with it.

   Class strings are copied from `Heading` level 2 rather than imported,
   because `Heading` does not expose them. If the type scale there moves, this
   moves with it — flagged here because nothing enforces it. */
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

/* Same classes as SplitHeading, and a <p>: it is the second beat of one
   heading, not a second section title, and it is aria-hidden where it is used
   because the four terms carry their own meaning to a screen reader. */
function SplitLine({ text }: { text: string }) {
  return (
    <p className="font-display font-medium leading-[1.1] tracking-[-0.025em] text-balance text-paper text-[26px] sm:text-[30px] lg:text-[34px]">
      <Words text={text} />
    </p>
  );
}

function SplitHeading({ lead, quiet }: { lead: string; quiet: string }) {
  return (
    <h2 className="font-display font-medium leading-[1.1] tracking-[-0.025em] text-balance text-paper text-[26px] sm:text-[30px] lg:text-[34px]">
      <Words text={lead} />
      <span className="quiet-block">
        <Words text={quiet} />
      </span>
    </h2>
  );
}

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const at = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
/* ease-out: the field opens fast and settles, rather than arriving at a
   constant speed, which reads as a wipe rather than an expansion */
const easeOut = (n: number) => 1 - Math.pow(1 - n, 3);

export function DeniedClaims() {
  const [scrub, setScrub] = useState(false);

  const wrapRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const bleedRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  /* ⛔ `riseFrom` IS GONE, 2026-09-15. The heading used to open in the dead
     centre of the resting frame and translate up to its seat, and the distance
     had to be measured because the grid rows were content-sized.

     Neither half of that survives. The heading is absolutely centred in the
     stage now, so its seat IS the centre and the distance is zero by
     construction; and the entrance it plays is the intro paragraphs' per
     character wavefront, which carries its own rise — one per LINE, as the
     sweep reaches it. A block translate on top of that would be a second,
     coarser version of a motion the reveal already performs. */
  const waveRef = useRef<WavefrontState | null>(null);
  const nextRef = useRef<HTMLDivElement>(null);
  const nextWaveRef = useRef<WavefrontState | null>(null);

  useEffect(() => {
    const decide = () =>
      setScrub(
        window.matchMedia("(min-width: 1000px)").matches &&
          window.innerHeight >= 720 &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
    decide();
    window.addEventListener("resize", decide);
    return () => window.removeEventListener("resize", decide);
  }, []);

  /* Re-grouping the heading's characters into visual lines. Lines are not
     elements — see charWavefront.ts — so they exist only as a measurement, and
     it has to be retaken whenever wrapping could have changed: a resize, or a
     web font landing after first paint. */
  const measure = useCallback(() => {
    const title = titleRef.current;
    if (!title) return;
    if (!waveRef.current) waveRef.current = createWavefront(title);
    measureLines(waveRef.current);
    const next = nextRef.current;
    if (next) {
      if (!nextWaveRef.current) nextWaveRef.current = createWavefront(next);
      measureLines(nextWaveRef.current);
    }
  }, []);

  const paint = useCallback(
    (p: number) => {
      const bleed = bleedRef.current;
      const pin = pinRef.current;
      const panel = panelRef.current;
      if (!bleed || !pin || !panel) return;

      /* The resting shape is measured, not assumed: it is wherever the panel
         actually sits inside the pinned box at this viewport. */
      const pinBox = pin.getBoundingClientRect();
      const panelBox = panel.getBoundingClientRect();
      const e = easeOut(at(p, 0, OPEN_END));
      const k = 1 - e;

      const top = Math.max(0, panelBox.top - pinBox.top) * k;
      const bottom = Math.max(0, pinBox.bottom - panelBox.bottom) * k;
      const left = Math.max(0, panelBox.left - pinBox.left) * k;
      const right = Math.max(0, pinBox.right - panelBox.right) * k;
      bleed.style.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round ${
        REST_RADIUS * k
      }px)`;

      /* THE HEADING'S ENTRANCE, and the one thing about it worth stating:
         THE LEAD IS NO LONGER EXEMPT FROM THE REVEAL.

         It used to be, and the reason was good — "When a carrier says no." is
         what tells a reader why they are being held in place, so it was never
         faded and only the quiet half arrived. That argument was about a FADE.
         A fade leaves a reader looking at nothing; this wavefront leaves them
         looking at a sentence assembling, which answers the same question
         while it runs. Liam asked for the intro paragraphs' reveal, and the
         intro paragraphs assemble every word they have.

         The window is unchanged. TITLE_IN still closes exactly as the ground
         finishes opening, so the heading is fully formed at the instant the
         field reaches the edges of the screen. */
      const w = waveRef.current;
      if (w) paintWavefront(w, easeOut(at(p, TITLE_IN[0], TITLE_IN[1])));

      /* The handover. Exit values are SplitReveal's, so the two sections that
         swap a heading swap it identically. */
      const title = titleRef.current;
      if (title) {
        const x = at(p, TITLE_OUT[0], TITLE_OUT[1]);
        title.style.opacity = x === 0 ? "" : (1 - x).toFixed(4);
        title.style.filter = x === 0 ? "" : `blur(${(x * MAX_BLUR).toFixed(2)}px)`;
        title.style.transform =
          x === 0 ? "" : `translateY(${(-easeOut(x) * RISE_EM).toFixed(4)}em)`;
      }
      const nw = nextWaveRef.current;
      if (nw) paintWavefront(nw, easeOut(at(p, NEXT_IN[0], NEXT_IN[1])));

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const from = CARD_START + i * CARD_STEP;
        const v = at(p, from, from + CARD_SPAN);
        el.style.opacity = String(v);
        // `translate` composes with the scatter `transform` from CSS instead of
        // overwriting it, so the reveal cannot undo the composition
        el.style.translate = `0 ${(1 - v) * 18}px`;
        // once the card is substantially there, let its figure build itself
        el.classList.toggle(s.run, v > 0.45);
      });

      // invert only while the field genuinely covers the top of the screen
      const wrap = wrapRef.current?.getBoundingClientRect();
      setNavDark("denied", e > 0.55 && !!wrap && wrap.top <= 0 && wrap.bottom > 96);
    },
    [],
  );

  useEffect(() => {
    if (!scrub) {
      // leaving scrub: drop every inline style CSS would otherwise fight
      bleedRef.current?.style.removeProperty("clip-path");
      titleRef.current?.style.removeProperty("translate");
      titleRef.current?.style.removeProperty("opacity");
      titleRef.current?.style.removeProperty("filter");
      titleRef.current?.style.removeProperty("transform");
      /* RESOLVE, do not clear. Every other property here is cleared so CSS can
         take it back, but the characters' resting stylesheet state is the
         HIDDEN one — `.scrub .char { opacity: 0 }` — and a stale inline value
         from a previous scrub session would otherwise survive into a layout
         that never paints another frame. Resolving writes the finished state
         explicitly, which is what a phone, a short viewport and reduced motion
         all need. */
      if (waveRef.current) resolveWavefront(waveRef.current);
      cardRefs.current.forEach((el) => {
        el?.style.removeProperty("opacity");
        el?.style.removeProperty("translate");
        el?.classList.remove(s.run);
      });
      setNavDark("denied", false);
      return;
    }
    const onScroll = () => {
      const el = wrapRef.current;
      if (!el) return;
      paint(clamp01(-el.getBoundingClientRect().top / (PIN * window.innerHeight)));
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    onResize();
    /* Web fonts change the heading's height after first paint, which moves the
       distance it has to travel. Re-measuring when they land keeps the opening
       position honest instead of a frame off. */
    document.fonts?.ready.then(onResize).catch(() => {});
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      setNavDark("denied", false);
    };
  }, [scrub, paint, measure]);

  return (
    <section
      id="denied"
      ref={wrapRef}
      className={`${s.root} ${scrub ? s.scrub : ""} scroll-mt-20`}
      style={scrub ? { height: `${(1 + PIN) * 100}vh` } : undefined}
    >
      <RefractionFilter />
      <div ref={pinRef} className={s.pinned}>
        <div ref={bleedRef} className={s.bleed} aria-hidden="true" />
        <Container>
          <div ref={panelRef} className={s.panelBox}>
            <div className={s.stage}>
              <div ref={titleRef} className={s.title}>
                <SplitHeading
                  lead="When a carrier says no."
                  quiet="A denial rejects one argument, not the money."
                />
              </div>
              {/* The second beat. Rendered only under .scrub — without the
                  scroll there is no handover, and the section keeps its one
                  heading. */}
              <div
                ref={nextRef}
                className={`${s.title} ${s.titleNext}`}
                aria-hidden="true"
              >
                <SplitLine text={NEXT} />
              </div>

              {OUTCOMES.map(({ term, line }, i) => (
                <div
                  key={term}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className={`${s.item} ${s[`c${i}`]}`}
                >
                  <h3 className={s.term}>{term}</h3>
                  <p className={s.line}>{line}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
