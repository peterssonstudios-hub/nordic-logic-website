"use client";

import { useEffect, useState } from "react";
import posthog from "posthog-js";
import s from "./RecoverySplit.module.css";
import { useInView } from "./usePlayOnce";

/* ═══════ What this costs — one recovery, in the order it happens ═══════

   ── 2026-09-19: THE EXAMPLE IS THE WHOLE CARD ─────────────────────────────
   Liam cut the 65 / 35 legend that stood beside it: the example already says
   both numbers as money, in the order they happen, and the percentages beside
   it were the same fact twice. The card now reads left to right — the credit,
   then our invoice — with the bar underneath, which uses the width a single
   vertical column wasted.

   ── THE TWO RATES ARE A TOGGLE, NOT A FOOTNOTE ────────────────────────────
   "Lost or damaged parcels are the exception: 50%" sat under the card as a
   line of body text. Liam: show it properly or move it to the FAQ. It stays on
   the page because the section's own history says why it must — stating only
   35% made it "incomplete by omission", and a client later invoiced at 50%
   having read "35%" here has a grievance.

   A toggle is the honest shape for it. The two rates are EXCLUSIVE — a
   recovery is a billing error OR a lost parcel, never both — and the section's
   2026-09-12 note records that listing them read as cumulative ("two cuts of
   the same money"). Choosing one at a time cannot be misread that way. Same
   segmented control as the hero's annual / monthly, so it is a control the
   reader has already used.

   "Worked by hand", the reason the 50% is higher, did not come across: it is
   in the FAQ's lost-and-damaged answer, which describes the manual process.

   ── THE MOTION, AND WHAT STILL DOES NOT PERFORM ───────────────────────────
   ⚠️ This reopens the split bar's settled "does not animate in" knowingly.
   That was right about a bar, which has no order; this figure shows a
   SEQUENCE, and the sequence is the claim — "invoiced only after the credit
   reaches your carrier account". Credit lands, the pulse runs the wire, our
   invoice follows, the bar fills. Switching the rate replays from the wire:
   the credit is the same credit, only what happens after it changes. Numbers
   never count up.

   ⚠️ THE €1,000 IS ARITHMETIC, NOT A RESULT, AND IS LABELLED AS SUCH. No
   client, no carrier, no date. Emil has no completed recovery yet (answer
   12). Pattern: Wise's fee breakdown, arithmetic in the order it applies. */

const RECOVERED = 1000;
const RATES = {
  billing: { label: "Billing error", rate: 0.35 },
  lost: { label: "Lost or damaged", rate: 0.5 },
} as const;
type Kind = keyof typeof RATES;

const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (r: number) => `${Math.round(r * 100)}%`;

export function RecoverySplit() {
  const { ref, played } = useInView<HTMLDivElement>({
    rootMargin: "-10% 0px -20% 0px",
  });
  /* Armed only once scripting is known to run, so without it — or under
     reduced motion — the figure is simply there, finished. */
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    setArmed(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const [kind, setKind] = useState<Kind>("billing");
  /* After a switch the credit is already on screen, so the replay starts at
     the wire instead of waiting out the credit's own entrance. */
  const [switched, setSwitched] = useState(false);
  const { rate } = RATES[kind];
  const ours = RECOVERED * rate;
  const yours = RECOVERED - ours;

  return (
    <div
      ref={ref}
      className={`${s.root} ${armed ? s.armed : ""} ${played ? s.run : ""} ${
        switched ? s.switched : ""
      }`}
    >
      <div className={s.top}>
        <p className={s.example}>Example · {usd(RECOVERED)} recovered</p>
        <span className={s.seg} role="group" aria-label="Kind of recovery">
          {(Object.keys(RATES) as Kind[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => {
                if (k === kind) return;
                setSwitched(true);
                setKind(k);
                posthog.capture("recovery_rate_selected", { recovery_type: k });
              }}
            >
              {RATES[k].label} · {pct(RATES[k].rate)}
            </button>
          ))}
        </span>
      </div>

      <div className={s.flow}>
        {/* 1. The credit, on the client's own account. */}
        <div className={`${s.slip} ${s.credit}`}>
          <p className={s.slipHead}>Your carrier account</p>
          <div className={s.slipRow}>
            <span>Credit, claim approved</span>
            <span className={s.plus}>+{usd(RECOVERED)}</span>
          </div>
        </div>

        {/* Everything after the credit is keyed on the rate, so switching it
            replays the rest of the sequence from the wire. */}
        <div key={`wire-${kind}`} className={s.wire} aria-hidden="true">
          <span className={s.pulse} />
        </div>

        <div key={`inv-${kind}`} className={`${s.slip} ${s.invoice}`}>
          <p className={s.slipHead}>Nordic Logic · invoice</p>
          <div className={s.slipRow}>
            <span>
              {pct(rate)} of {usd(RECOVERED)}
            </span>
            <span>{usd(ours)}</span>
          </div>
        </div>
      </div>

      <div key={`bar-${kind}`} className={s.split} aria-hidden="true">
        <div className={s.keep} style={{ flexGrow: 1 - rate }}>
          <span>You keep {usd(yours)}</span>
        </div>
        <div className={s.share} style={{ flexGrow: rate }}>
          <span>{usd(ours)}</span>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Example, {RATES[kind].label.toLowerCase()}: a recovery of{" "}
        {usd(RECOVERED)} is credited to your carrier account first. Our invoice
        of {usd(ours)}, {pct(rate)}, is issued after that. You keep {usd(yours)}.
      </p>
    </div>
  );
}
