"use client";

import type { CSSProperties } from "react";
import { FINDINGS } from "./SampleBreakdown";
import { useInView } from "./usePlayOnce";
import s from "./OngoingFigure.module.css";

/* Figures for "After the first month".

   ACCESS — a permission list, deliberately NOT a nodes-and-lines connection
   diagram. A connection diagram says "integration", which is the exact thing
   the hero spends its credibility promising is not required. The anxiety at
   this point in the page is not how it plugs in, it is how much am I handing
   over and can I take it back. So: named accounts, switches, and one visibly
   left off — which says "you choose which" and "this can be turned off"
   without spending a word on either.

   SCAN — ONE carrier's two published deadlines, on one rail. It used to be two
   tracks, Daily against Monthly, with the same error caught on one and missed on
   the other. That figure is gone, and not because the comparison was wrong.

   IT WAS UNWINNABLE EITHER WAY. A comparison invites "compared to whom?" If the
   answer is a competitor, it is a factual claim about someone else's product
   that we cannot source and they can dispute — scan frequency was never verified
   to a standard worth publishing. If the answer is "compared to you, doing this
   by hand", the chart's loser is the reader. Neither is a position worth holding
   when a better one is free.

   THE FILING WINDOW IS THE BETTER ONE, because it is a fact about carriers:
   checkable, nobody's marketing copy, and the actual reason a daily scan matters.
   UPS publishes 180 days to dispute a charge and 15 days to claim a late
   delivery — one carrier, two windows, an order of magnitude apart. The figure is
   those two numbers on one rail with the catch sitting at day one.

   THE RAIL IS LINEAR AND THE SHORT WINDOW IS MEANT TO LOOK SHORT. At 180 days
   across, 15 days is 8.3% of the width. A log scale would make it comfortable to
   label and would destroy the only thing the picture says. The narrow block is
   given its weight in height and colour instead of width.

   Both follow the WhyFigure conventions — replayed on re-entry, staggered by a
   --d custom property, transform and opacity only, with a resting state under
   reduced motion. */

type Kind = "access" | "scan" | "portal";

/* ── PORTAL ───────────────────────────────────────────────────────────────
   The third card's figure, 2026-09-20 (Liam): the dashboard, in the slot that
   held a dashed placeholder waiting on a screenshot.

   ⚠️ A CROP, NOT A SHRUNK COPY. The figure box is a 16:10 slot about a third
   of the content width; the portal scaled into it is the same illegible smudge
   it was in the phone hero, which is the reason it left the hero at all. So
   this draws the chrome and one view at a size that can be read, and lets the
   box crop the rest.

   ⚠️ THE VIEW IS THE WORK, NOT THE TOTAL — second pass, same day. It first
   showed "Recovered this month" and a trend, which is a RESULT, while the card
   beside it says "Check the work, not just the result". The picture
   contradicted its own caption. It now shows open disputes: the parcel, what
   was found on it, and where that dispute has got to. That is what a login is
   for, and it puts no money figure on the page.

   The parcels and error types are SampleBreakdown's own findings, so the lines
   a reader meets in the hero's breakdown are the ones they meet here. */
const DISPUTES = FINDINGS.slice(0, 3).map((f, i) => ({
  ref: f.ref,
  finding: f.finding as string,
  state: ["Filed", "Awaiting carrier", "Credited"][i],
  done: i === 2,
}));

/* Masked digits: real-looking without being a real account number. */
const ACCOUNTS: [string, string, boolean][] = [
  ["FedEx", "····4021", true],
  ["DHL", "····7734", true],
  ["UPS", "····1180", false],
];

/* UPS's published claim windows, and the rail is scaled to the longer one.
   Emil's answer 6. Both are facts about one named carrier, which is why they can
   be printed: no competitor is characterised and nothing here is our estimate.

   FOUND_DAY is 1, not 0 — the scan runs daily, so the earliest it can catch
   anything is the day after the charge lands. Drawing it at 0 would claim the
   error is caught the instant it is made. */
const WINDOW_LONG = 180;
const WINDOW_SHORT = 15;
const FOUND_DAY = 1;
const pct = (days: number) => `${(days / WINDOW_LONG) * 100}%`;

export function OngoingFigure({ kind }: { kind: Kind }) {
  const { ref, played } = useInView<HTMLDivElement>({
    rootMargin: "-5% 0px -10% 0px",
    replay: true,
  });

  const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as CSSProperties;

  return (
    <div ref={ref} aria-hidden="true" className={`${s.fig} ${played ? s.run : ""}`}>
      {kind === "access" ? (
        <div className={s.list}>
          {ACCOUNTS.map(([name, digits, on], i) => (
            <div key={name} className={s.row} style={d(i * 90)}>
              <span className={s.carrier}>{name}</span>
              <span className={s.digits}>{digits}</span>
              <span
                className={`${s.toggle} ${on ? s.toggleOn : ""}`}
                style={d(i * 90 + 260)}
              >
                <span className={s.knob} />
              </span>
            </div>
          ))}
          <p className={s.caption}>You choose which accounts. Revocable at any time.</p>
        </div>
      ) : kind === "portal" ? (
        <div className={s.portal}>
          <div className={s.portalBar}>
            <span className={s.portalMark} />
            <span className={s.portalSearch} />
            <span className={s.portalAvatar} />
          </div>
          <div className={s.portalBody}>
            <div className={s.portalNav}>
              <span className={s.navItem} />
              <span className={`${s.navItem} ${s.navOn}`} />
              <span className={s.navItem} />
              <span className={s.navItem} />
            </div>
            <div className={s.portalMain}>
              {DISPUTES.map((row, i) => (
                <div key={row.ref + i} className={s.dispute} style={d(120 + i * 110)}>
                  <span className={s.disputeFinding}>{row.finding}</span>
                  <span className={`${s.disputeState} ${row.done ? s.stateDone : ""}`}>
                    {row.state}
                  </span>
                  <span className={s.disputeRef}>{row.ref}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className={s.scan}>
          <div className={s.rail} style={d(120)}>
            {/* The long window is the rail itself — a charge stays disputable
                for the whole span, so drawing it as a separate block on top
                would be drawing the same thing twice. */}
            <span className={s.railLine} />
            <span className={s.short} style={{ width: pct(WINDOW_SHORT) }} />
            <span className={s.edge} style={{ left: pct(WINDOW_SHORT) }} />
            <span className={s.found} style={{ left: pct(FOUND_DAY), ...d(520) }} />
          </div>

          {/* Labels are positioned against the same percentages the rail uses,
              so a deadline and its caption cannot drift apart. The short one is
              left-aligned FROM its edge and the long one right-aligned to the
              rail's end, which is what keeps them from colliding at 375px where
              the gap between them is at its narrowest. */}
          <div className={s.deadlines}>
            <span className={s.short15} style={{ left: pct(WINDOW_SHORT), ...d(640) }}>
              <span className={s.days}>{WINDOW_SHORT} days</span>
              <span className={s.what}>Late delivery</span>
            </span>
            <span className={s.long180} style={d(760)}>
              <span className={s.days}>{WINDOW_LONG} days</span>
              <span className={s.what}>Billing dispute</span>
            </span>
          </div>

          <p className={s.caption}>
            UPS allows {WINDOW_LONG} days to dispute a charge and {WINDOW_SHORT} to
            claim a late delivery.
          </p>
        </div>
      )}
    </div>
  );
}
