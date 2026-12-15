"use client";

import { useEffect, useRef, useState } from "react";
import { Container, Heading } from "./ui";
import { Reveal } from "./Reveal";
import { OngoingFigure } from "./OngoingFigure";
import s from "./AfterFirstMonth.module.css";

/* ═══════════════════ How it works (the ongoing service) ═══════════════════

   WHY IT EXISTS. The page used to stop at the free CSV audit, which left two
   objections unanswered and one asset invisible:

   1. Pricing asks for a rolling three-month term and gave no reason for it. A
      term attached to "we audit your CSV again each month" looks like a
      lock-in; a term attached to held access, a daily scan and continuous
      dispute handling is simply what an ongoing service costs.
   2. "One person, auditing every invoice himself" invites a silent question
      from any serious shipper — can one person keep up with my volume? A daily
      automated scan with a live portal is the answer: human judgement on top of
      a system, not instead of one.
   3. The competitor's continuous auditing and dashboard were listed as their
      advantage over us. They are not. We simply were not showing ours.

   WHY IT IS NOT HIDDEN. Someone who signs the free audit believing there is no
   integration ever, and is then asked for account access at contract stage,
   meets that surprise at the worst possible moment. Shown in full, the ladder
   is a selling point: try it with a CSV and no access at all, grant access only
   once real money has landed. The competitor's trial makes you onboard onto the
   platform first. Ours does not.

   THE FORM. Three full-width frames that stack as you scroll, with a pill rail
   above naming them — after the pattern on LateShipment's "Unify Your
   Post-Purchase Ops" section. The prose that used to carry these beats is cut
   to one line each; the illustration carries the rest, which is how every other
   section on this page already works.

   WHY LIGHT, NOT DARK. Dark is a chapter marker used exactly three times —
   hero, "Why Nordic Logic", closing CTA — and never adjacent. See DESIGN.md §16. */

type Step = {
  id: string;
  pill: string;
  title: string;
  line: string;
  /** what the illustration has to show, for whoever builds it */
  figure: string;
};

const STEPS: Step[] = [
  {
    id: "access",
    pill: "Access",
    title: "You grant access",
    /* ACCESS SCOPE — ANSWERED 2026-09-13, Emil's answer 3. It is a limited
       user the CLIENT creates on their own carrier billing portal and can
       revoke; not a shared login, not admin. Naming the mechanism is what gets
       this past whoever owns carrier relationships, which is why the line now
       says what it is rather than what it achieves.

       NOT "read-only". He has not verified how narrow FedEx and UPS actually
       allow those permissions to be, and asked that the site not claim it until
       he has. Per-client API credentials replace this once the company is
       registered — not live, and nothing here may imply they are. */
    line: "A limited account you create, and can revoke.",
    figure:
      "Three carrier accounts connecting into one — a permission granted, scoped to named accounts, revocable.",
  },
  {
    id: "scan",
    /* Was "Daily scan" / "We scan daily" until 2026-09-28: Emil's notes —
       not possible before the carrier API, and invoices arrive in weekly
       batches anyway, so "daily" was wrong either way. His wording. */
    pill: "Every invoice",
    title: "We check every invoice as it’s issued",
    line: "Carriers hold every claim to a filing window.",
    figure:
      "A timeline showing a claim caught inside its filing window against one found after it closed.",
  },
  {
    id: "portal",
    pill: "Your portal",
    title: "You get a login",
    line: "Check the work, not just the result.",
    figure:
      "The dashboard: every invoice and open dispute, plus how Nordic Logic is performing against them. Replace with Emil's screenshot.",
  },
];

/* `first` — on /how-it-works (2026-09-19) this is the page's opening section,
   with no connector arriving from above, so it takes ordinary top padding
   instead of the 20px tuned to the first-audit flow's tail. */
export function AfterFirstMonth({ first = false }: { first?: boolean } = {}) {
  const [active, setActive] = useState(0);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const headRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  /* The rail tracks whichever card currently holds the top of the stack.

     This compared every card against one fixed 140px line, which could only
     ever match the first card: the cards stick at 136 / 146 / 156px, so cards
     two and three come to rest just BELOW the line meant to detect them and
     never trip it. The pill stayed on "Access" for the whole section.

     Each card is now measured against its own resting position, read from the
     stylesheet rather than restated here so the two cannot drift apart. Under
     reduced motion the cards are static and `top` computes to "auto", so the
     fallback keeps the rail working as a plain scroll indicator. */
  useEffect(() => {
    let stops: number[] = [];
    let heights: number[] = [];

    const head = headRef.current;
    const section = sectionRef.current;

    /* ── THE WHOLE HEADING STICKS, NOT JUST THE PILLS — 2026-09-19 ──────────
       Liam's call: with only the rail held, the reader three cards deep has
       lost the section's name. The heading and the rail now stick together as
       one header, and the stack parks under it.

       ONLY WHERE IT FITS. Header plus one card has to fit the screen with the
       nav above it, or the held header would crowd the card it exists to
       label. Where it does not — phones, short windows — this falls back to the
       previous behaviour, rail alone.

       The cards' resting line is derived from the header's measured height, so
       the stops read below stay the single source for the rail's tracking. */
    const NAV = 72;
    const decideHead = () => {
      if (!head || !section) return;
      /* Measured in its held form — unheld, the header is display: contents
         and has no box of its own to measure. */
      head.classList.add(s.headSticky);
      const headH = head.offsetHeight;
      const tallest = Math.max(
        ...cardRefs.current.map((el) => (el ? el.offsetHeight : 0)),
      );
      const fits =
        window.matchMedia("(min-width: 900px)").matches &&
        NAV + headH + tallest + 48 <= window.innerHeight;
      if (fits) {
        section.style.setProperty("--stack-top", `${NAV + headH + 12}px`);
      } else {
        head.classList.remove(s.headSticky, s.headStuck);
        section.style.removeProperty("--stack-top");
      }
    };
    /* Frosted only while held: in flow a background band would blank out the
       dot field in a visible rectangle. Held, it is an extension of the nav —
       same fill, same blur — and the cards leaving the stack slide under it
       rather than through the heading. */
    const markStuck = () => {
      if (!head) return;
      const stuck =
        head.classList.contains(s.headSticky) &&
        head.getBoundingClientRect().top <= NAV + 0.5;
      head.classList.toggle(s.headStuck, stuck);
    };

    const measure = () => {
      decideHead();
      stops = cardRefs.current.map((el) => {
        if (!el) return Number.POSITIVE_INFINITY;
        const top = parseFloat(getComputedStyle(el).top);
        return Number.isNaN(top) ? 140 : top;
      });
      // offsetHeight is the LAYOUT height, unaffected by the scale we apply —
      // reading a scaled rect here would shrink the travel distance as the card
      // shrank, and the recession would accelerate into itself.
      heights = cardRefs.current.map((el) => (el ? el.offsetHeight : 0));
    };

    /* Per buried level. Three cards bottom out at 0.91, which reads as depth
       without the text of the buried card visibly reflowing. */
    const STEP = 0.045;
    const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

    const shrink = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onScroll = () => {
      markStuck();
      // all reads first, then all writes — interleaving them thrashes layout
      const tops = cardRefs.current.map((el) =>
        el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY,
      );

      let next = 0;
      tops.forEach((top, i) => {
        // +2 absorbs sub-pixel rounding at the moment a card lands on its stop
        if (top <= stops[i] + 2) next = i;
      });
      setActive(next);

      if (!shrink) return;
      /* COVERAGE, not proximity. This measured how close the next card was to
         its own stop, which began the recession while that card was still 420px
         below and touching nothing — so a card shrank with clear space above it,
         which reads as a glitch rather than as depth.

         Now each card recedes in step with how far the next one has actually
         covered it: 0 when the incoming card's top edge is level with the held
         card's bottom edge, 1 when it has landed on its own stop. The card is
         already parked at its static position before any of this starts, so the
         shrink only ever happens under something. */
      const cover = tops.map((top, j) => {
        if (j === 0) return 0;
        const from = stops[j - 1] + heights[j - 1]; // held card's bottom edge
        const span = from - stops[j];
        if (span <= 0) return top <= stops[j] ? 1 : 0;
        return clamp01((from - top) / span);
      });
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        let depth = 0;
        for (let j = i + 1; j < cover.length; j++) depth += cover[j];
        el.style.setProperty("--s", String(1 - depth * STEP));
      });
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    onResize();
    /* The header's height moves with font loading and wrapping, and the stack's
       resting line is derived from it. */
    const ro = new ResizeObserver(onResize);
    if (section) ro.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  /* pt-5: the connector from the section above ends ON this section's top edge,
     so ordinary section padding here opens a gap between the line and the
     heading it is pointing at. Just enough air to keep the heading off the line,
     and no more. */
  return (
    <section ref={sectionRef} id="ongoing" className={`scroll-mt-20 pb-16 md:pb-24 ${first ? "pt-16 md:pt-24" : "pt-5"}`}>
      <Container>
        {/* One containing block for the header and the stack, so the held
            header lets go with the cards rather than at the end of the
            section's bottom padding. */}
        <div>
        <div ref={headRef} className={s.head}>
        <Reveal>

          {/* THE RENAME IS THE POINT. "After the first month" read as a
              postscript, which made the recurring engagement — the thing a
              client signs a three-month term for — sound like an optional extra
              bolted onto the free sample. The sample is now "Your first audit";
              the service holds the name it deserves. */}
          <Heading
            lead="How it works."
            quiet="Once the first audit is done, this is the service."
          />
          {/* STEP 13, done 2026-09-13. The paragraph that stood here restated
              the heading's quiet half one element above it — "Once the first
              audit is done, this is the service." — in four lines instead of
              one. Not a trade of clarity for brevity; a straight deletion of a
              restatement.

              It was the last visible home of the CSV explanation, which was
              checked before deleting rather than assumed: the export
              instructions live in FinalCta beside the drop zone, which is where
              a reader is actually looking for their invoice file, and the
              "Send your invoices" step in FirstAudit carries the beat in the
              flow. That placement is Step 19's argument, arrived at
              independently. */}
        </Reveal>

        {/* A map of the stack rather than navigation chrome — so the pills are
            real anchors, and the current one is marked for assistive tech and
            not by colour alone. */}
        <nav aria-label="After the first month" className={s.rail}>
          {STEPS.map((step, i) => (
            <a
              key={step.id}
              href={`#step-${step.id}`}
              aria-current={i === active ? "step" : undefined}
              className={`${s.pill} ${i === active ? s.pillOn : ""}`}
            >
              {/* The number belongs here, not on the card. On the card it
                  duplicated something already visible — you can see which card
                  of the stack you are on — and it was a fourth element on cards
                  we had just cut back to title, one line, figure. On the rail it
                  does real work: a numbered progress indicator says both where
                  you are and how many there are. aria-hidden because the count
                  is decorative to a screen reader, which already gets
                  aria-current on the active step. */}
              <span className={s.pillIndex} aria-hidden="true">
                {i + 1}
              </span>
              {step.pill}
            </a>
          ))}
        </nav>
        </div>

        <div className={s.stack}>
          {STEPS.map((step, i) => (
            <article
              key={step.id}
              id={`step-${step.id}`}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className={s.card}
              style={{ ["--i" as string]: i } as React.CSSProperties}
            >
              <div className={s.cardCopy}>
                <h3 className={s.cardTitle}>{step.title}</h3>
                <p className={s.cardLine}>{step.line}</p>
              </div>

              {/* All three cards carry built figures since 2026-09-20 — the
                  third one holds a miniature of the portal itself (Liam),
                  replacing the dashed slot that was waiting on a screenshot
                  that never needed to exist. */}
              <div
                className={s.cardFigure}
                role="img"
                aria-label={step.figure}
              >
                {step.id === "access" ? (
                  <OngoingFigure kind="access" />
                ) : step.id === "scan" ? (
                  <OngoingFigure kind="scan" />
                ) : (
                  <OngoingFigure kind="portal" />
                )}
              </div>
            </article>
          ))}
        </div>
        </div>
      </Container>
    </section>
  );
}
