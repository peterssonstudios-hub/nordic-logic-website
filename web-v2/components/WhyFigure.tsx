"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { WhyScene } from "./WhyScene";
import { canUseWebGL } from "@/lib/scene3d/load";
import s from "./WhyFigure.module.css";
import { useInView } from "./usePlayOnce";
import { CHECK_TOTAL, CHECK_TYPES } from "./Checks";

/**
 * One row of the dark "Why Nordic Logic" panel: the point on the left, a quiet
 * diagram on the right.
 *
 * Deliberately not the document-and-bubble device from "Where the money hides".
 * That section shows artefacts; these are facts about an arrangement, with
 * nothing to photograph. Reusing the same device would also have collapsed the
 * variety the bento was introduced to create.
 *
 * **No figure here prints a RATE.** The comparison shows relative lengths and
 * the shops show relative returns, neither with a figure attached — every rate
 * we could print would be one we invented, and inventing numbers on a page
 * about auditing invoices is the worst place to do it.
 *
 * ⚠️ AMENDED 2026-09-14: the carriers figure now prints 34 and 84. That is not
 * a softening of the rule, because the rule's reason does not reach them —
 * they are not invented, they are Emil's counts (answer 8), they live as
 * constants with one source, and they are checkable. The rule is about rates
 * we would have had to make up, and it still holds for every one of those.
 *
 * They are IN the figure because the copy that used to carry them was cut to a
 * caption when this became a card grid. Step 24 put those counts in this row
 * deliberately; letting the format delete them would have been the format
 * making an editorial decision.
 *
 * THE FEE DISC WAS REMOVED 2026-09-12. It rendered the real 65/35 split as a
 * pie, in signal blue, with the labels "YOU KEEP 65%" and "OUR SHARE 35%".
 * "What this costs" now states that identical split as a bar, three sections
 * later, and the same fact drawn twice in two different visual languages is
 * drift — it reads as a page assembled rather than designed. The bar won
 * because a fee split belongs in the pricing section, and because the bar is
 * measurable in a way a 192px disc is not.
 *
 * The blue is the part that survives and moved: WhyFigure.module.css still
 * records "Blue is the 65% the client keeps", and Pricing.tsx inherits it.
 *
 * Its row kept its sentence and gave up its figure. As of 2026-09-14 that
 * row is a card with a figure of its own again — see `WhyCard`.
 *
 * Each figure has to show something its sentence cannot. Three labels beside
 * three rules did not, which is why the carriers row is an object rather than a
 * list.
 */

type Kind = "carriers" | "compare" | "shops" | "nominimum";

/** each card starts at a different moment, so the panel never fires as one.
    Reading order, not grid order: the two right-hand cards trail their left
    neighbours rather than the card above them. */
export const WHY_FIGURE_BASE: Record<Kind, number> = {
  carriers: 0,
  compare: 200,
  shops: 400,
  nominimum: 600,
};

/**
 * The whole row — point on the left, figure on the right.
 *
 * Four peers, equal boxes. There is no honest sense in which one of these
 * matters more than the others, so unequal sizing would encode something false.
 *
 * `kind` IS OPTIONAL, and exactly one row omits it. "No minimum" has no figure
 * and takes the full width as type instead of keeping a half-width figure slot
 * standing empty.
 *
 * That reads as a fallback in a row of equals, which is what it looked like
 * when the rows were four identical cards. In an ALTERNATING layout it stops
 * being the odd one out and becomes the closing statement — the only row that
 * is a statement rather than an arrangement, arriving after three that are.
 * The layout change is what fixed the complaint; nothing about the row did.
 *
 * `alt` flips which side the figure sits on. Passed in rather than derived
 * from an nth-child selector because the figureless row must not consume a
 * turn — the three figures need to alternate with each other, and a CSS rule
 * counting rows cannot know that.
 */
/* ONE CARD OF THE 2x2 GRID. Was `WhyRow`: a full-width row with the text on
   one side and a figure on the other, alternating. Four equal cards replace it
   so that nothing is ranked — the old layout gave three points a figure and
   left the fourth as type, which ranked them whether or not it meant to.

   Term, ONE line, then the figure taking the rest of the card. The figure is
   the larger half on purpose: the caption can no longer explain the point, so
   the picture has to. */
/* 2026-10-03: the figure is the live 3D scene from the approved sketch
   (WhyScene), filling the card behind its copy; this CSS figure is kept as
   its fallback where WebGL cannot run. */
export function WhyCard({
  term,
  def,
  kind,
}: {
  term: string;
  def: string;
  kind: Kind;
}) {
  return (
    <div className={s.card}>
      <WhyScene
        kind={kind}
        overlay={kind === "carriers" ? `${CHECK_TYPES} error types · ${CHECK_TOTAL} checks` : undefined}
        fallback={null}
      />
      <div className={`${s.cardCopy} relative z-[1]`}>
        <dt className={s.term}>{term}</dt>
        <dd className={s.def}>{def}</dd>
      </div>
      <div className={s.cardFig} data-why-fig>
        <WhyFallback kind={kind} />
      </div>
    </div>
  );
}

/* The CSS figure shows only when the 3D scene could not start. */
function WhyFallback({ kind }: { kind: Kind }) {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(!canUseWebGL()), []);
  return show ? <WhyFigure kind={kind} /> : null;
}

/* ── THE LOOP ──────────────────────────────────────────────────────────────
   Every figure runs the same shape of cycle, measured off the reference rather
   than invented: about five seconds of motion followed by a SHORT REST at the
   resolved state. bendingspoons.com returns exactly to its start frame at
   ~4.9s and holds there ~400ms before restarting — that pause is what stops a
   loop reading as machinery. Each figure's keyframes therefore finish their
   movement around 88% and hold to 100%.

   IT ONLY RUNS WHILE THE CARD IS ON SCREEN. `useInView({ track: true })`
   adds `.run` on the first entry and `.away` whenever the card leaves, so an
   infinite animation is paused and resumed by the IntersectionObserver that is
   already there. The reference does NOT do this — its animations run off
   screen forever — and it is the one thing from it deliberately not copied.

   ── DIMENSIONAL, REVERSING THE SCHEMATIC REGISTER ─────────────────────────
   This file used to say the register was "line, bar and shape, drawn rather
   than depicted". Liam's call, 2026-09-14: go dimensional like the reference.
   Every figure now sits on a tilted plane with real perspective, and depth is
   carried by scale, overlap and shading rather than implied by outline.

   ⚠️ The risk taken knowingly: "Where the money hides" is already the 3D
   section, and two dimensional sections can blur what makes each distinctive.
   What keeps them apart is subject — that one tilts DOCUMENTS under a cursor,
   these are abstract solids on a floor, and neither responds to the pointer. */
export function WhyFigure({ kind }: { kind: Kind }) {
  /* ⚠️ REVEALED ONCE, PAUSED WHEN AWAY — Liam, 2026-09-20: "should not reset
     every time they're not visible. only reveal them on first time." It used
     to run with replay: true, which removed `.run` on exit and rebuilt the
     whole figure from its first frame on the way back — restless, and it made
     a page you had scrolled through feel unbuilt. The entrance now latches.
     What the observer still does is STOP THE LOOPS off screen (see .away), by
     pausing them rather than by clearing the class, because clearing it is
     what restarted them. */
  const { ref, played, inView } = useInView<HTMLDivElement>({
    rootMargin: "-5% 0px -10% 0px",
    track: true,
  });

  const base = WHY_FIGURE_BASE[kind];
  const d = (ms: number) => ({ ["--d" as string]: `${base + ms}ms` }) as CSSProperties;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`${s.fig} ${played ? s.run : ""} ${played && !inView ? s.away : ""}`}
    >
      {kind === "carriers" ? (
        /* THREE SLABS AND A PULSE THROUGH THEM.
           A lit plane used to sweep the stack. It did not work: a bright rule
           crossing three solids read as a scanner artefact laid ON TOP of the
           figure rather than as anything happening to the carriers, and at the
           card's edge it clipped into the caption.

           The wave replaces it. Each slab lifts, brightens and names itself in
           the accent, one after another, then settles. STRICTLY UP AND DOWN —
           the lift is along the stack's own axis and there is no sideways
           component at all, so the three stay in register and the movement
           reads as a pulse passing through a stack rather than as cards
           sliding about. "In depth" is three separate passes, and now each
           pass is visibly ON a carrier rather than over it. */
        <div className={s.stage}>
          <div className={s.slabs}>
            {["FEDEX", "DHL", "UPS"].map((name, i) => (
              <span key={name} className={s.slab} style={d(i * 180)}>
                <span className={s.slabFace} />
                <span className={s.slabName}>{name}</span>
              </span>
            ))}
          </div>
          {/* The counts the caption gave up. One source, still the constants,
              so 84 becoming 90 stays a single edit. */}
          <span className={s.count} style={d(600)}>
            {CHECK_TYPES} error types · {CHECK_TOTAL} checks
          </span>
        </div>
      ) : kind === "compare" ? (
        /* THE LOOP MEASURES, IT DOES NOT RE-RANK. Bars extend from zero to
           their lengths, the shortest lights, everything rests, and it repeats
           — one lane, one outcome, every cycle.

           ⚠️ DELIBERATE, AND THE REASON IS SOURCING. Cycling destinations and
           changing which carrier wins would assert, once per cycle, which
           carrier is cheapest on another named route. Nobody has that data:
           the single CPH→MAD ranking already on this card is unsourced, and
           multiplying it is how one unverified claim becomes four. Animating
           the ACT of comparing adds no assertion at all. */
        <div className={s.stage}>
          <span className={s.tag} style={d(0)}>
            CPH → MAD
          </span>
          <div className={s.bars}>
            {[
              { name: "FEDEX", w: 82, lit: false },
              { name: "DHL", w: 54, lit: true },
              { name: "UPS", w: 97, lit: false },
            ].map((c, i) => (
              <div key={c.name} className={s.barRow} style={d(i * 160)}>
                <span className={s.barName}>{c.name}</span>
                <span className={s.barTrack}>
                  <span
                    className={`${s.barSolid} ${c.lit ? s.barLit : ""}`}
                    style={{ ["--w" as string]: `${c.w}%`, ...d(i * 160) }}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : kind === "shops" ? (
        /* ONE ACCOUNT, THREE SHOPS, AND THE MONEY COMES BACK. A pulse leaves
           the account along each branch; the shop it reaches returns a value.
           Out and back is the card's sentence — audited together, disputed
           separately — as an event rather than a diagram of one. */
        <div className={s.stage}>
          <div className={s.tree}>
            <span className={s.hub} style={d(0)}>
              MAIN
            </span>
            {/* viewBox EQUALS the rendered px box (150x210), so stroke-width: 1
                paints 1px. Step 9 found this drifting once already — a rescale
                left a 30x81 viewBox on a 40x107 box and the frame's 1px
                hairline painted at 1.33px. Resize one, resize the other.

                The three endpoints are the shop centres, not round numbers:
                .shopCol is the same 210px tall and distributes three 30px
                boxes with space-between, so their centres sit at 15 / 105 /
                195. Guessing these is what puts a wire 8px off its glyph. */}
            <svg className={s.branches} viewBox="0 0 150 210" preserveAspectRatio="none" focusable="false">
              {[15, 105, 195].map((y, i) => (
                <path
                  key={y}
                  className={s.branch}
                  pathLength={1}
                  d={`M0 105 C 75 105, 75 ${y}, 150 ${y}`}
                  style={d(i * 140)}
                />
              ))}
            </svg>
            <div className={s.shopCol}>
              {[
                { w: 62, lit: false },
                { w: 88, lit: true },
                { w: 44, lit: false },
              ].map((k, i) => (
                <span key={i} className={s.shop} style={d(i * 140)}>
                  <span className={s.shopBox} />
                  <span className={s.shopTrack}>
                    <span
                      className={`${s.shopBar} ${k.lit ? s.barLit : ""}`}
                      style={{ ["--w" as string]: `${k.w}%`, ...d(i * 140 + 380) }}
                    />
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* NO MINIMUM — A GATE WITH NO BAR ON IT.
           Consignments of visibly different sizes travel the floor toward a
           checkpoint and pass straight through it, one after another, forever.

           THIS IS WHY IT NEEDED A LOOP. Step 18 and the 2026-09-12 deferral
           both refused this row a figure because an absence resists
           illustration — "there is no picture of 'no commitment'" — and they
           were right about a STILL. A still can only draw a gate standing
           open, which reads as a gate. A loop can show consignments
           repeatedly NOT being stopped, which is the claim.

           The posts carry no crossbar and nothing ever slows at them. The
           smallest consignment passes exactly like the largest, which is the
           sentence: two hundred parcels a month is enough. */
        <div className={s.stage}>
          <div className={s.floor}>
            {/* NO THRESHOLD MARKS. Two attempts at a gate both read as a
                rendering fault rather than as a gate, and the second reading
                was the useful one: they did not do anything. The copy had also
                moved on — this card no longer claims a volume floor, it says
                there is nothing to set up and nothing to add on — so a gate was
                illustrating a sentence that is not there any more.

                What carries it now is the parcels themselves: four sizes, one
                lane, none treated differently. An element that does nothing is
                better deleted than explained. */}
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={s.load}
                style={
                  {
                    ["--i" as string]: String(i),
                    ["--w" as string]: [34, 58, 44, 26][i] + "px",
                    ["--h" as string]: [26, 40, 30, 20][i] + "px",
                    ["--z" as string]: [20, 30, 24, 15][i] + "px",
                    ...d(i * 1250),
                  } as CSSProperties
                }
              >
                {/* Three faces, so it is a box rather than a shape: the top
                    lies in the floor plane, the front and side stand up from
                    it. No label on them — a parcel with text on it becomes a
                    diagram of a parcel. */}
                <span className={s.loadTop} />
                <span className={s.loadFront} />
                <span className={s.loadSide} />
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
