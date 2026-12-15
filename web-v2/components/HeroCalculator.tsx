"use client";

import { useState } from "react";
import posthog from "posthog-js";
import s from "./HeroCalculator.module.css";
import { Button } from "./ui";

/* ═══════════════════ The hero calculator ═══════════════════

   WHAT WAS REMOVED, 2026-09-13. This file was 605 lines, most of it an
   animation: three hand-built carrier invoice layouts, a generator that
   produced ~60 of them, a drifting field at 62% scale, five invoices lighting
   and converging on a centre card, and a replay button — an 8.3-second
   sequence. Step 5 abandoned that direction (it depicted a measurement being
   corrected, when the business recovers money after a contested dispute, and
   showed it as instant and automatic, which is the competitor's pitch). The
   hero now carries the offer and this calculator, and nothing performs.

   The three invoice layouts are not lost — `SpecimenInvoice.tsx` carries the
   same three carriers as evidence in "Where the money hides", which is where a
   document belongs. LAUNCH-CHECKLIST's note about getting three redacted real
   invoices from Emil now applies to that file, not this one.

   ── WHY THERE IS A RANGE AND NOT A RATE ───────────────────────────────────
   This used to read `RECOVERY_RATE = 0.02`, an assumption nobody had checked.
   A source hunt on 2026-09-13 found no citable independent figure for what an
   audit recovers, and found something more useful: every number in the field
   is published by someone selling audits, they span 1%–20%, and the range
   tracks the publisher's incentive. Sifted — flat subscription, no cut of the
   recovery, therefore nothing to gain from a bigger number — publish the
   lowest. The ones on commission publish the highest.

   So the calculator uses the LOW, non-incentivised end, and the hero copy
   above it says out loud why. Both halves are recorded in WORKPLAN.md under
   Step 6.

   THREE WORDS THIS FILE MUST NEVER USE: "average", "typical", "expected".
   1–5% is a published RANGE at the bottom of a 1%–20% spread. Calling it an
   average asserts a calculation nobody performed — the same false-precision
   failure as the old 2.13% — and it is the version that is hard to defend if
   challenged. Likewise the output is what COULD be recovered, never what will
   be.

   1–3% SINCE 2026-09-28 — Emil's notes: "Let's actually put 1-3% as a safety
   net." The system will be imperfect while it learns each carrier's invoices,
   and a client promised up to 5% who gets 1.5% is disappointed; he would
   rather start low and raise it later. 1–3% is therefore OUR conservative
   range, not a published one, and the copy must not attribute it to the
   industry or to audit firms. */

const RATE_LO = 0.01;
const RATE_HI = 0.03;
/* FEE (0.35) went with the "Our share" line, 2026-09-19 — the share is shown
   as money in the pricing example (RecoverySplit.tsx), one step below. */

/* ── the spend scale ───────────────────────────────────────────────────────
   LOGARITHMIC, and this is the change that makes "no minimum" true rather than
   merely stated. The floor was €200,000. The page now promises to audit two
   hundred parcels a month, which is roughly €5k–€10k of annual spend — so the
   old slider excluded the client the page had just committed to taking.

   Dropping the floor to €10k is not enough on its own: €10k–€4m on a LINEAR
   track puts everything under €100k inside the first 2% of the slider, where
   it cannot be landed on. A log scale gives every order of magnitude the same
   share of the track, so a small shipper has the same resolution as a large
   one. That is the whole point of the claim. */
const SPEND_MIN = 10_000;
const SPEND_MAX = 4_000_000;
const SPEND_DEFAULT = 500_000;
const TICKS = 1000;

const LOG_MIN = Math.log(SPEND_MIN);
const LOG_SPAN = Math.log(SPEND_MAX) - LOG_MIN;

/** slider position (0–TICKS) → euros, rounded so the readout never shows noise */
function tickToSpend(t: number) {
  const raw = Math.exp(LOG_MIN + (t / TICKS) * LOG_SPAN);
  /* the step follows the magnitude — €1k steps down at the bottom of the
     range would be invisible at the top, and €25k steps at the top would make
     the bottom unusable */
  const step = raw < 50_000 ? 1_000 : raw < 250_000 ? 5_000 : raw < 1_000_000 ? 10_000 : 25_000;
  return Math.round(raw / step) * step;
}

function spendToTick(v: number) {
  return Math.round(((Math.log(v) - LOG_MIN) / LOG_SPAN) * TICKS);
}

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

type Period = "year" | "month";

/* The monthly figure is the annual one divided by twelve and then re-rounded,
   because €41,666 is not a number anyone recognises as their own spend. Only
   one period is ever on screen, so the rounding drift between them is never
   visible — and the arithmetic the reader CAN see always holds: the range is
   the displayed amount times the displayed rate, exactly. */
function roundMonthly(v: number) {
  const step = v < 5_000 ? 100 : v < 25_000 ? 500 : v < 100_000 ? 1_000 : 5_000;
  return Math.round(v / step) * step;
}

/* `ctas` — MOCK, branch claude/hero-sample-breakdown: the buttons moved up
   beside the headline, so the calculator below the hero renders without its
   own pair. */
/* `framed` — 2026-09-19, in "What this costs". The two halves (the spend
   question and the dark estimate) sat 24px apart, the same gap as the pricing
   example below them, so the page read three equal blocks rather than one
   instrument and a result. Framed, they share a recessed tray and sit tight
   together; the gap to the example then does the separating. */
export default function HeroCalculator({
  ctas = true,
  framed = false,
}: { ctas?: boolean; framed?: boolean } = {}) {
  const [spend, setSpend] = useState(SPEND_DEFAULT);
  /* Annual by default. The impressive figure is the one that should load, and
     the operator who thinks in months is one tap from their own. */
  const [period, setPeriod] = useState<Period>("year");

  const selectPeriod = (nextPeriod: Period) => {
    if (nextPeriod === period) return;
    setPeriod(nextPeriod);
    posthog.capture("spend_period_selected", { period: nextPeriod });
  };

  /* The slider always drives ANNUAL spend — toggling the period must not move
     the thumb, or the control appears to have changed the reader's answer. */
  const amount = period === "year" ? spend : roundMonthly(spend / 12);
  const lo = amount * RATE_LO;
  const hi = amount * RATE_HI;

  return (
    <div className={`${s.panel} ${framed ? s.framed : ""}`}>
      <div className={s.top}>
        {/* The question carries the label visually. It cannot be a <label>
            element — it contains buttons, and nesting interactive content
            inside a label is invalid and makes the click target ambiguous.

            It also cannot be the slider's accessible name via aria-labelledby:
            the sentence contains BOTH switch options, so a screen reader heard
            "What is your annual monthly delivery spend?" with no indication of
            which one is active. The input carries an explicit aria-label that
            resolves the period instead — it keeps "delivery spend" from the
            visible text, so Label-in-Name still holds. */}
        <p className={s.question}>
          What is your
          <span className={s.seg} role="group" aria-label="Spend period">
            <button
              type="button"
              aria-pressed={period === "year"}
              onClick={() => selectPeriod("year")}
            >
              annual
            </button>
            <button
              type="button"
              aria-pressed={period === "month"}
              onClick={() => selectPeriod("month")}
            >
              monthly
            </button>
          </span>
          delivery spend?
        </p>
        <div className={s.spendRow}>
          {/* The input's value is the TICK, not the euros — a log scale cannot
              be expressed as min/max/step on a native range input. Keyboard
              stepping therefore moves one tick, which is a proportional step
              rather than a fixed one: the same key travels €1k at the bottom of
              the range and €25k at the top, which is the behaviour a log scale
              should have. aria-valuetext carries the euros so a screen reader
              hears the amount rather than a meaningless tick index. */}
          <input
            id="spend"
            type="range"
            className={s.slider}
            min={0}
            max={TICKS}
            step={1}
            value={spendToTick(spend)}
            aria-label={`Your ${period === "year" ? "annual" : "monthly"} delivery spend`}
            aria-valuetext={`${usd(amount)} a ${period}`}
            onChange={(e) => setSpend(tickToSpend(Number(e.target.value)))}
          />
          <span className={s.spendVal}>{usd(amount)}</span>
        </div>
      </div>

      <div className={s.stage}>
        {/* "Estimated recovery" moved here from the eyebrow above the panel,
            where it labelled a slider rather than a result. */}
        <p className={s.resultLbl}>Estimated recovery</p>
        {/* Non-breaking spaces around the en-dash: the dash is what makes this
            a range rather than two numbers, and a wrap between them would read
            as a figure followed by an unrelated one. */}
        {/* NO PERIOD SUFFIX. It read "€5,000 – €25,000 a year" until
            2026-09-13. The switch sits directly above, in the same panel group,
            with the active period highlighted — so the suffix restated a
            selection the reader had just made and could still see.

            It survives where it is NOT redundant: aria-valuetext and the
            screen-reader summary both still name the period, because a screen
            reader user does not have the switch and the figure in view at the
            same time the way a sighted reader does. */}
        <p className={s.resultFig}>
          {usd(lo)}&nbsp;–&nbsp;{usd(hi)}
        </p>
        {/* TWO LINES CAME OUT, 2026-09-19 — Liam: "the estimated recovery
            is our disclaimer here." "Our share is 35%…" now sits one step
            below in the pricing example, which shows it as money, and the
            "published industry range, not a promise" caveat restated what the
            word ESTIMATED already says. The screen-reader summary below keeps
            the full caveat: it is the one version read without the label in
            view. ⚠️ This panel was written to be self-contained because it
            gets screenshotted; without the caveat, "Estimated" alone carries
            that job now. */}
      </div>

      {/* the same figures, for screen readers */}
      <p className="sr-only">
        On a {period === "year" ? "yearly" : "monthly"} delivery spend of{" "}
        {usd(amount)}, a conservative 1% to 3% would be{" "}
        {usd(lo)} to {usd(hi)} recoverable per {period}. Our share is 35% of
        what is actually recovered. This is an estimate, not a promise of any
        outcome. Your own number comes from your own invoices.
      </p>

      {/* Two CTAs, filled and outlined. The pair is what makes it safe: someone
          who is not ready to hand over invoices has a lighter next step instead
          of no next step, and the fill/outline contrast keeps the hierarchy
          unambiguous without a size difference. Side by side from sm up,
          stacked below it so neither gets squeezed on a phone.
          BOOKING_URL — Emil's Cal.com link. Placeholder until supplied. */}
      {ctas ? (
        <div className={s.bottom}>
          <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center">
            <Button href="#audit">Get my free audit</Button>
            <Button variant="secondary">Book a free meeting</Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
