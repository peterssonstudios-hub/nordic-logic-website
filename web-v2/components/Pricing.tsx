import { Heading, Section } from "./ui";
import { Reveal } from "./Reveal";
import { TermCards } from "./TermCards";
import { RecoverySplit } from "./RecoverySplit";
import HeroCalculator from "./HeroCalculator";

/* ═══════════════════ What this costs ═══════════════════

   Price used to live in the hero as a comparison — "35%, the market standard
   is 40-50%" — which broke against LateShipment's own public pricing page
   (35%, or 25% bundled into ONE+). Stated here as plain fact instead, it does
   not have to win an argument it cannot win.

   ── 2026-09-12: TWO RATES, and no comparative price copy ──────────────────
   Emil confirmed a second rate: 35% on billing errors and service failures,
   50% on lost and damaged claims. The section stated only 35%, which made it
   incomplete by omission — a client invoiced at 50% having read "35%" here has
   a grievance, and this section's whole authority is that it cannot be caught.

   He also asked us to compare 35% against Refund Retriever (40-50%) and
   Share-A-Refund (50%) while leaving LateShipment out. DECIDED (Liam,
   2026-09-12) NOT to: choosing the comparison set is itself a claim, and
   omitting the competitor a prospect actually searches for is a checkable
   falsehood by selection. Getting caught curating would taint every other
   precise number on this page, which is where the site's value actually sits.

   If a rate comparison is ever wanted there is exactly ONE permitted form,
   because it is the only one that survives a check:
     "Managed audit runs 25% to 50%, depending on how much else you have to
      buy. We are 35%, with nothing else to buy."
   Anything else reopens a decision rather than adjusting an implementation.

   ── 2026-09-12: THE CHARGE SHEET IS GONE ──────────────────────────────────
   It was five rows — four of them €0 — under a two-row rate block. Two things
   broke at once, and both were predicted in the plan:

   1. The zeros stopped arguing. Four zeros against one number was an
      ASYMMETRY, and the asymmetry was the whole point: a bill from us is
      almost entirely nothing. At five it crossed from "look how little" into
      a list nobody reads. Step 17's own failure note called this exactly:
      "five zeros before the total starts to look like padding."

   2. Two rates in list form read as CUMULATIVE. A list means "and", so
      "What we take: 35% ... 50%" reads as two cuts of the same money. The
      truth is exclusive — a recovery is a billing error OR a lost parcel,
      never both. Stacked rates are an accumulation; the fix is the same one
      Step 11 applies to the flow chart, which is that alternatives cannot be
      stacked.

   What replaces it inverts the frame. Every number here used to be what WE
   take; the bar shows what the CLIENT keeps, which is the same fact pointed
   at the reader. The risk reversal — you are invoiced only if we recover —
   moves from row four of a grey table into the heading, which is where the
   highest-trust sentence in the section belongs. */

/* ── the split bar ─────────────────────────────────────────────────────────
   BLUE IS NOT A CHOICE MADE HERE. WhyFigure.module.css records it: "Blue is
   the 65% the client keeps, not our 35%." That figure states this identical
   split with the same two labels, so ink here would mean two figures speaking
   different colour languages three sections apart.

   THE GAP IS SUBTRACTED PROPORTIONALLY — 65% of it from the keep, 35% from
   the share. Halving it takes an equal bite out of unequal quantities and
   renders 65.05/34.95. That sounds like nothing and is not: the only thing
   justifying a bar on a page this suspicious of decoration is that a reader
   can measure it and find exactly the number we printed beside it.

   ⚠️ FULLY ROUND, REVERSING THE NOTE THIS REPLACES. It read: "3px, not a
   pill. At full round it stops being a rule on a statement and becomes a
   progress bar, which is the generic SaaS figure this page exists to not look
   like."

   Liam asked for round on 2026-09-17, and the consistency argument now runs
   the other way: the carrier comparison bars in "Why Nordic Logic" are
   --radius-full pills on a track, and they are the page's established bar
   vocabulary. A 3px rule here was the odd one out, not the safe choice.

   The gap that already existed is what keeps two pills from reading as one
   interrupted bar — and it is why round works here at all.

   IT DOES NOT ANIMATE IN. Step 7 settled that evidence is already there and
   does not perform — the invoice specimens paint at full opacity on arrival
   and so does this. A fee that assembles itself is a fee putting on a show. */
/* ⛔ SplitBar IS GONE, 2026-09-19 — it lives on inside RecoverySplit, in
   euros, under the credit and the invoice it results from. The notes above
   still describe it: blue for the client's 65%, the gap shared out
   proportionally, fully round. The "does not animate in" note is the one that
   RecoverySplit.tsx reopens, with its reasons. */

/* The commitment ladder. The old line — "No commitment for the first 30 days.
   Cancel any time in that window." — led with the boundary, which advertised a
   lock-in starting on day 31 and left the reader to guess what it was.

   The truth is a better sell than that phrasing: nothing is signed until a
   month of real recovered money has landed. So the ladder is written as a
   sequence, and the term is named plainly. Three months, not four — the extra
   month adds little to lifetime value and measurably more to perceived risk at
   the exact moment someone is deciding. */
/* ⛔ THE LADDER ARRAY IS GONE, 2026-09-15 — it is now TermTimeline's STAGES,
   with the three bodies cut. Each body was checked against where it already
   lives before it came out, and those findings are recorded in
   TermTimeline.tsx rather than repeated here. */

export function Pricing() {
  return (
    <Section id="pricing">
      <Reveal>
        {/* The quiet half carries the risk reversal. It was "Owed if we recover
            nothing — €0", row four of five in a grey table: the single
            highest-converting sentence in the section, rendered as a table
            cell. */}
        {/* ⚠️ NO STUB HERE. "Your first audit" draws ONE line from "Carriers
            resolve" that runs the whole way down to this title — see the tail
            in FirstAudit.tsx. A static stub used to meet it here, and the join
            between a drawn line and a fixed one was visible (Liam,
            2026-09-20). This section only has to keep its id and its padding:
            the tail measures both to know where to stop. */}
        <Heading
          lead="What this costs."
          quiet="One invoice, and only if we recover."
        />
      </Reveal>

      {/* THE ESTIMATE, THEN THE SPLIT — 2026-09-19. The calculator left the
          hero when the dashboard took its place; here it reads as the first
          half of one sequence: what could come back, then how it is shared. */}
      <Reveal className="mt-9">
        <HeroCalculator ctas={false} framed />
      </Reveal>
      {/* 48px, twice the old 24: the calculator is one framed unit now, and
          this gap is what says the example below is the next step, not a
          third panel of the same thing. */}
      <Reveal className="mt-12">
        {/* Paper and lifted: this is still a document, and documents sit above
            the page on this site. It stops being a ledger and becomes a
            statement carrying one figure. */}
        <div className="rounded-xl bg-paper p-6 shadow-[0_1px_2px_rgba(12,17,22,0.04)] md:p-8">
          {/* NO EYEBROW. `OF EVERYTHING WE RECOVER` was the sibling of
              `WHAT A BILL FROM US CONTAINS` — a ledger device that outlived the
              ledger. What it was really doing was scoping the percentages, and
              that job moved into the line below the figures, so the card lost an
              element without losing the fact. "You keep 65%" cannot be left to
              stand alone: read out of context it invites "65% of my shipping
              spend", which is wildly wrong, and cards get screenshotted. */}
          {/* ── 2026-09-19, REVIEW ITEM D — STATIC FRAME ──────────────────
              The bar moved INTO the figure on the right, now in euros, under
              the credit and the invoice it is the result of. See
              RecoverySplit.tsx. The percentages stay the card's headline. */}
          {/* The percentages and the worked example are ONE component now
              — see RecoverySplit.tsx. The numbers are the key to the example's
              bar, and one timeline drives both. */}
          <RecoverySplit />
          {/* Full card width, under both columns: inside the left column it
              wrapped to two lines, which is the thing item 4 of the same review
              removed. */}
          <div className="mt-6 border-t border-frost pt-5">
            <p className="text-balance text-[14px] leading-relaxed text-slate">
              Of what we recover, invoiced only after the credit reaches your
              carrier account.
            </p>
          </div>
        </div>
      </Reveal>

      {/* ── 2026-09-19: THE TWO LINES UNDER THE CARD ARE GONE ─────────────
          "Lost or damaged parcels are the exception: 50%, worked by hand." —
          now the example's rate toggle; see RecoverySplit.tsx for why a toggle
          and not a footnote.

          "No monthly fee, no minimum, nothing else to buy." — Liam: already
          said. Checked rather than assumed: "No minimum" is a Why card's
          title and "no add-ons" its line, both visible. ⚠️ "No monthly fee"
          now lives ONLY in the FAQ's "What does this cost?" answer, which is
          collapsed — the one of the three with no visible home left. */}
      {/* ⚠️ WAS THREE EQUAL CARDS IN A md:grid-cols-3, until 2026-09-15. The
          old comment here said "the ladder is a sequence, so it is numbered and
          ordered" — it was numbered and ordered and still read as three boxes,
          because numbering a sequence is not the same as drawing one.

          WORKPLAN.md Step 18 has the argument; TermTimeline.tsx has the shapes
          and the page-order dependency the copy cuts created. The LADDER array
          went with the cards: its three bodies are recorded in that file, each
          against the place it already lived. */}
      {/* "No setup fee, no monthly fee, no minimum." stood here until
          2026-09-28. It moved to the hero's rotating line (ErrorPill.tsx),
          per Emil's notes, and is not repeated here. */}

      {/* THREE CONNECTED CARDS, 2026-09-19 — they replace the TermTimeline
          bar, which Liam judged "looks bad" even carded and animated. See
          TermCards.tsx for the content and where every line comes from. */}
      <div className="mt-9">
        <TermCards />
      </div>
    </Section>
  );
}
