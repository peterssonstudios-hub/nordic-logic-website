"use client";

import { useEffect, useState } from "react";
import s from "./TermCards.module.css";
import { useInView } from "./usePlayOnce";

/* ═══════════ What this costs — the term, as two connected cards ═══════════

   2026-09-28, from Emil's notes (Liam approved): three cards became two.
     • Cards 2 and 3 said roughly the same thing — "no commitment for 30 days"
       and "then a rolling term" — and the term is now monthly with no lock-in,
       so the 30-day window stopped being a separate promise. They merge into
       Emil's line: "No commitment, cancel any month."
     • Card 1 had five labels for one idea (eyebrow, title, line, the
       receipt's own "Your audit" head, "Amount due"). The receipt head went —
       it repeated the eyebrow — so it reads "The audit / Free / Nothing
       signed, nothing owed." with $0.00 as the picture.
   The second card's eyebrow is "After the audit", not "Monthly": it sits
   under "No setup fee, no monthly fee, no minimum.", and a bare "Monthly"
   beside "no monthly fee" read like a fee. Its title, "Monthly renewal",
   names the term instead (see CARDS).

   The 30-day window figure (ticks, marker, walk-away exit) was retired with
   its card; it is in git before this commit. Card 2 keeps the renewal
   blocks: each block a month, broken at each renewal, the last one fading —
   it keeps going only while the client keeps choosing it.

   ── MOTION ────────────────────────────────────────────────────────────────
   Plays once — looping is the "Why Nordic Logic" cards' signature. A card
   rises and its illustration plays, then the wire draws with the pulse riding
   it, then the next card. Same order and the same pulse as the first-audit
   flow, so a sequence reads the same way everywhere on the page. */

type Kind = "audit" | "term";

const CARDS: { kind: Kind; when: string; what: string; line: string }[] = [
  { kind: "audit", when: "The audit", what: "Free", line: "Nothing signed, nothing owed." },
  /* "Monthly renewal", not "No commitment" (Liam, 2026-09-28): there IS a
     contract after the audit — a monthly one — and the title should say so.
     "Cancel any month." is Emil's. */
  { kind: "term", when: "After the audit", what: "Monthly renewal", line: "Cancel any month." },
];

function Figure({ kind }: { kind: Kind }) {
  if (kind === "audit") {
    return (
      <div className={s.receipt}>
        <div className={s.receiptRow}>
          <span>Amount due</span>
          <span className={s.zero}>$0.00</span>
        </div>
      </div>
    );
  }
  return (
    <div className={s.blocks}>
      <i style={{ ["--b" as string]: 0 } as React.CSSProperties} />
      <b style={{ ["--b" as string]: 0 } as React.CSSProperties} />
      <i style={{ ["--b" as string]: 1 } as React.CSSProperties} />
      <b style={{ ["--b" as string]: 1 } as React.CSSProperties} />
      <i style={{ ["--b" as string]: 2 } as React.CSSProperties} />
    </div>
  );
}

export function TermCards() {
  const { ref, played } = useInView<HTMLOListElement>({
    rootMargin: "-5% 0px -15% 0px",
  });
  /* Armed only once scripting is known to run, so without it — or under
     reduced motion — the cards are simply there, finished. */
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    setArmed(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  return (
    <ol
      ref={ref}
      className={`${s.row} ${armed ? s.armed : ""} ${played ? s.run : ""}`}
    >
      {CARDS.map(({ kind, when, what, line }, i) => (
        <li key={kind} className={s.cell} style={{ ["--i" as string]: i } as React.CSSProperties}>
          {/* The wire INTO this card, drawn in the gap before it. A sibling of
              the card, not a child: it draws before the card has risen, and
              inside the card it would share the card's opacity 0. */}
          {i > 0 ? (
            <span className={s.wire} aria-hidden="true">
              <span className={s.pulse} />
            </span>
          ) : null}
          <div className={s.card}>
            <div className={s.fig} aria-hidden="true">
              <Figure kind={kind} />
            </div>
            <p className={s.when}>{when}</p>
            <p className={s.what}>{what}</p>
            <p className={s.line}>{line}</p>
            {/* THE TERM'S REASON, ONE CLICK AWAY — 2026-09-19. The monthly
                term used to be explained by "How it works" appearing just
                before this section. The split moved that to its own page, so
                this card links to it rather than restating it here. */}
            {kind === "term" ? (
              <a href="/how-it-works" className={s.more}>
                See what&rsquo;s included
                <span aria-hidden="true">→</span>
              </a>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
