import { Button, Container, Heading, Section } from "./ui";
import hero from "./HeroCtaRow.module.css";
import { Reveal } from "./Reveal";
import { SampleBreakdown } from "./SampleBreakdown";
import { HeroTitle } from "./HeroTitle";
import { SectionTilt } from "./SectionTilt";
import { MoneyRows } from "./MoneyRows";
import { FaqRows } from "./FaqRows";
import { WhyCard } from "./WhyFigure";
import whyStyles from "./WhyFigure.module.css";
import { HeroPortal } from "./portal/HeroPortal";
import { PhonePortal } from "./PhonePortal";
import { ErrorPill } from "./ErrorPill";
import { DarkChapter } from "./DarkChapter";
import { ScrollManifest } from "./ScrollManifest";
import { Logo } from "./Logo";
import { BOOKING_URL, PHONE } from "@/lib/site";

/* Section eyebrows are gone. The section name is now the ink half of the
   heading and the description is the quiet half — one layer instead of two,
   and the section name becomes the actual <h2>. See DESIGN.md §11.1. */

/* ═══════════════════════════ 1. Hero ═══════════════════════════ */

/* The hero used to open on a price comparison — "35%, the market standard is
   40-50%". LateShipment publishes the same 35% on their own pricing page (25%
   bundled), so the claim broke on contact with the one competitor a prospect
   actually checks, and it spent the page's credibility on its weakest ground.

   ── 2026-09-13: THE FRICTION REMOVALS ARE GONE FROM THE TOP OF THE PAGE ───
   They were a bulleted list under the headline, then a three-up band below the
   fold, and now neither. They were true and useful and completely
   interchangeable — any of the nine audit firms in the 2026-09-13 competitor
   research could have published the same three lines. The band they occupied
   now carries a statement of what this company is FOR, which is the question a
   generic feature list cannot answer. See `Purpose`.

   WHERE EACH ONE WENT, checked before removing them rather than assumed:
     "The audit is free"          → the pricing ladder, stage 1, verbatim
     "You decide what happens next" → the "You decide" fork in `FirstAudit`
     "No integration, export a CSV" → `AfterFirstMonth` ("the first audit runs
       on a CSV you export yourself") and the upload step in `FinalCta`
   ⚠️ The CSV line is the thin one. Step 13 proposes DELETING that
   AfterFirstMonth paragraph — whoever runs it should confirm the CSV point
   still has a visible home first, because after this commit it has one fewer. */

/* overflow-x-CLIP on the wrapper, not hidden: `hidden` would make this a scroll
   container and break the sticky nav. The invoices that arrive in the hero start
   just outside the viewport and would otherwise widen the document. */
export function Hero() {
  return (
    <div id="top" className="overflow-x-clip pb-14 pt-14 md:pb-20 md:pt-24">
      <Container>
        {/* ── CENTRED, notion.com's layout — 2026-09-19 ──────────────────────
            One column: the headline alone at display size, the rotating error
            line under it, the two buttons, and the product directly below.
            The sample breakdown that stood to the right moved to the form
            section, beside "Get a free full breakdown within 48 hours" — the
            thing it shows. The CSV line went: the form's consent line and
            "Your first audit" ("nothing to connect") both carry it. */}
        <div className="mx-auto max-w-[980px] text-center">
          {/* "Know what your carriers owe you" was hedged — it was about
                KNOWING. This asserts the thing itself.

                ⚠️ "Free." CAME OUT OF THE QUIET HALF, 2026-09-17. Liam's call,
                and it lands on the side this comment was already arguing: free is
                not a differentiator — Emil's answer 4 records that LateShipment
                run a free invoice review too and warns against framing ours as
                something nobody else does. It was also doing active harm here,
                sitting one line above a calculator that quotes a fee: read
                quickly, "Free" and "35%" contradict each other, and the audit
                being free while the recovery is not is exactly the distinction a
                hero has no room to draw.

                The turnaround is the claim no competitor states, so it is the one
                that cannot be dropped and it stays. The
                headline also stops short of saying "get an audit", which would
                have duplicated the button sitting a few inches under it. */}
          {/* Not `Heading`: it renders plain text nodes, and there is nothing
                to animate per character in a text node. HeroTitle carries the
                same level-1 classes and assembles them once on load. */}
          {/* NO PARAGRAPH HERE. One stood between the title and the
                calculator: "Audit firms claim anywhere from 1% to 20%... we would
                rather show you your own number." Removed 2026-09-13, and not only
                for length — it was a leftover from a decision that changed under
                it. It was written when the calculator was going to quote no rate
                at all, so refusing to guess was the point. The calculator now
                shows a 1-5% range, which makes "we would rather show you your own
                number" sit slightly against the figure directly beneath it.

                The provenance it carried is not lost: the estimate is attributed
                in the calculator's own disclaimer, which was deliberately written
                to be self-contained rather than to lean on this paragraph. The
                1%-20% spread and the incentive finding are recorded in
                WORKPLAN.md under Step 6, and belong in the FAQ if anywhere. */}
          {/* SUBHEADING CORRECTED. It read "Every invoice error, disputed
                and itemised, within 48 hours" — i.e. DISPUTED within 48
                hours, which the page's own flow contradicts: the breakdown
                arrives in 48 hours, and disputes are filed only after the
                client decides (FirstAudit, and the FAQ's "How long until money
                actually reaches me?"). */}
          <HeroTitle lead="Your carriers owe you." display />
          <ErrorPill />
          {/* ⚠️ TWO SMALL BUTTONS, SIDE BY SIDE AT EVERY WIDTH — Liam,
              2026-09-20, pointing at notion.com's hero. Earlier versions tied
              the pair to the title: first by constraining the whole hero to
              one column (which broke the title onto two rows), then by
              measuring the title and matching it (which made each button 366px
              — a bar, not a button). Both are gone. They are the width of
              their own labels now, equal to each other, and they do not stack
              on a phone.

              id="hero-cta" stays on this row: the nav watches it to know when
              its own button may appear on a phone. */}
          <div id="hero-cta" className={`mt-10 ${hero.row}`}>
            <Button href="#audit">Get my free audit</Button>
            {/* Emil's Cal.com intro call — wired 2026-09-28 from his notes. */}
            <Button variant="secondary" href={BOOKING_URL}>
              Book a free meeting
            </Button>
          </div>
        </div>
        {/* THE PORTAL, STILL — Liam, 2026-12-05: the hero opens on the still
            dashboard, with no 3D intro. The 3D film (2026-10-03) is parked:
            HeroFilm.tsx is kept but not mounted.

            DESKTOP: since 2026-12-05 (later that day), the whole client
            portal — every page, clickable — see portal/HeroPortal.tsx.
            DashboardDemo is kept but no longer mounted here.
            PHONE: a crop of it, not a miniature. The full dashboard came off
            phones on 2026-09-20 because at 335px it is illegible; PhonePortal
            is the phone portal approved on 2026-10-04, laid out at phone width.

            `hidden` / `md:hidden` rather than unmounting: the server renders
            both, CSS picks one, so neither flashes in after hydration. */}
        <div className="mt-4 md:mt-20">
          <div className="hidden md:block">
            <HeroPortal />
          </div>
          <div className="md:hidden">
            <PhonePortal />
          </div>
        </div>
      </Container>
    </div>
  );
}

/* ═══════════════════ 1a. The breakdown, beside its claim ═══════════════════ */

/* 2026-09-20, Liam. The breakdown moved up from the form, where it was the
   picture beside "Send your invoices", to directly under the hero.

   WHY IT IS HERE. It is the deliverable — the free audit arrives as exactly
   this list — so it answers "what is this?" in the first scroll, which is the
   question a hero raises and cannot itself answer. It also does the job the
   dashboard was doing badly: the portal is a thing that comes later, and it
   could not be read on a phone at all.

   "LINE BY LINE." names the method rather than the promise, which is why it
   was chosen over the alternatives: "Get a full breakdown" is already a step
   in "Your first audit", and "a free full breakdown within 48 hours" is the
   form's own heading a few screens below. This heading repeats neither.

   ⚠️ NOTHING HERE MAY BECOME A RESULT. The figures in the breakdown are a
   sample and say so — see SampleBreakdown.tsx. */
export function LineByLine() {
  return (
    <Section id="breakdown">
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <Reveal>
          <Heading
            /* "Line by line." cut 2026-09-28 (Liam): the sentence it
               introduced says the same thing, so it now carries the heading. */
            lead="Every charge on every invoice,"
            quiet="against the carrier's own rules."
          />
        </Reveal>
        <Reveal>
          <SampleBreakdown />
        </Reveal>
      </div>
    </Section>
  );
}

/* ═══════════════════ 1b. What this company is for ═══════════════════ */

/* Plain strings rather than JSX: SplitReveal walks them character by
   character, and they are the source for the screen-reader copy as well as the
   split markup, so there is exactly one copy of each sentence.

   THREE PARAGRAPHS, split at the argument\u2019s own seams \u2014 what we do, what the
   market does, how we are paid. As one block at display size it was a wall. */
/* FOUR BEATS, ONE AT A TIME. Each of these is alone on the screen — see
   SplitReveal.tsx. That changes what a line has to earn: stacked, a weak
   sentence is carried by its neighbours; solo at display size it is the only
   thing a reader is looking at.

   "We do neither." IS THE THIRD BEAT, and it went in as "We are different."
   Liam's case for that line was fair — it IS checkable, because the two
   practices it contrasts with are named in the line above and verified at
   source. The objection that survived was different: it adds no information.
   The reader is already drawing the contrast from the paragraphs either side
   of it, and announcing a contrast is weaker than letting it land. Solo
   presentation sharpened that, because "We are different" is the one sentence
   here that every competitor could also write, and this format would have given
   it a full screen to be evaluated in.

   "We do neither" points at the two named practices directly above instead of
   claiming a quality. Same rhythm, same three-word beat, and it cannot be
   answered with "so does everyone". Approved by Liam 2026-09-14. */
const PURPOSE = [
  "Nordic Logic investigates the carrier invoice errors companies have no time to check. " +
    "That money sits in someone else\u2019s account because nobody went looking for it.",
  "Some firms charge a subscription whether they find anything or not; others make the audit " +
    "the way into a platform you have to adopt.",
  "We do neither.",
  "The only way we make money is if we help you retrieve yours.",
];

/* Replaces the three friction removals that stood here. They answered "what is
   the catch"; this answers "why would I choose you", which is the question a
   reader actually has at the fold and the one a feature list cannot touch.

   EVERY COMPETITOR CLAIM IN IT WAS VERIFIED AT SOURCE on 2026-09-13, because
   two earlier drafts of this paragraph were not and both were wrong:

   "Some firms charge a subscription whether they find anything or not" —
   Sifted charge a flat SaaS subscription and state explicitly that they do NOT
   take a percentage of savings; Dispatchly charge $899/month flat and let the
   client keep 100% of refunds. Both true, both checkable on their own pricing
   pages.

   "Others make the audit the way into a platform you have to adopt" —
   LateShipment sell a four-product post-purchase suite with audit as one entry
   point; their own case studies are mostly returns, WISMO and notifications.

   A REJECTED DRAFT SAID "subscriptions ON TOP OF their share". That is false in
   our favour, which is the worst direction: nobody charges both, and
   Dispatchly's flat fee with 100% retention is arguably better than 35% at
   volume. "SOME firms" rather than "others in the market" is also deliberate —
   it claims nothing about the whole field, so one counterexample cannot break
   it.

   ── 2026-09-13: FULL SCREEN, DARK, REVEALED PER CHARACTER ─────────────────
   It was a rule and a paragraph at body size. It is now a chapter: one
   viewport, display type, and a per-character blur-and-fade scrubbed by
   scroll. Reference and exact values from bendingspoons.com — see
   SplitReveal.tsx.

   IT IS DARK, and that is a real decision rather than a copy of the
   reference. Blurred INK on the daylight ground reads as a printing fault;
   blurred PAPER on onyx reads as an effect, which is the difference between
   looking broken and looking deliberate at blur(20px).

   ⚠️ IT IS ALSO A FOURTH DARK CHAPTER. The rule recorded in `WhyNordicLogic`
   is that dark chapters are full-bleed, evenly spaced and never adjacent, so
   dark reads as a chapter marker rather than a mood swing. This one sits
   directly under the hero's dark calculator panel. The panel is a floating
   object on the light ground rather than a chapter, so the rule is bent and
   not broken — but it is bent, and if the top of the page starts to feel
   heavy this is the first thing to look at.

   The measure is deliberately narrow — around 20ch — because at display size a
   long line is unreadable, and because the wavefront has to be legible as it
   crosses. Wide lines put it too far from the eye to follow. */
export function Purpose() {
  return (
    /* The chapter no longer sets its own height or centring — SplitReveal's
       pin owns both now, because the sticky child has to be the thing that
       measures 100svh and the pin wrapper the thing that is taller. A
       min-height here would fight it. Container moves INSIDE the sticky
       element for the same reason: it has to travel with the text, not with
       the scroll distance. */
    /* ONE SCROLLING TEXT since 2026-09-19 (Liam): not pinned, no progress
       bar, the four statements one under the other, each assembling as it
       scrolls in — earlier and quicker than the pinned version. See
       ScrollManifest.tsx. SplitReveal stays in the tree for reference. */
    <DarkChapter id="purpose">
      <ScrollManifest paragraphs={PURPOSE} />
    </DarkChapter>
  );
}

/* ═══════════════════ 2. Where the money hides ═══════════════════ */

/* `Section` IS BACK, 2026-09-19. It went when the section pinned, because its
   py-16/24 fought a 100vh sticky child. The pin is gone — see MoneyRows.tsx —
   so the section takes the page's ordinary rhythm again, which is also what
   settles the "no gaps above and below" note from the same review.

   The bento that stood here before the rows is in git before e3b3493, with its
   notes on the crop, the bleed and the gradient dissolve. */
export function WhereTheMoneyHides() {
  return (
    <Section id="money">
      <MoneyRows />
    </Section>
  );
}

/* ═══════════════════ 3. Why Nordic Logic ═══════════════════ */

/* ── 2026-09-14: FOUR CARDS, AND THE COPY IS A CAPTION NOW ─────────────────
   The layout moved from four alternating full-width rows to a 2×2 grid of
   cards, each carrying a term, ONE line, and an illustration that does the
   explaining. Reference is bendingspoons.com's "Proprietary technologies".

   THE SENTENCES WERE 14–21 WORDS AND ARE NOW 5–8. That is the format's real
   cost and it was accepted deliberately: a card whose text explains the point
   leaves its illustration decorating a paragraph, which is the failure this
   section has always been one step away from. The picture has to carry it.

   ⚠️ 84 AND 34 DID NOT GET DELETED, THEY MOVED INTO THE PICTURE. Step 24
   placed those counts in this row on purpose, and cutting the sentence would
   have quietly removed the only place they render. The carriers figure now
   draws them, still from CHECK_TYPES / CHECK_TOTAL, so there is still exactly
   one source and the next change is still one edit. */
const WHY: [string, string, "carriers" | "compare" | "shops" | "nominimum"][] = [
  [
    "Three carriers, in depth",
    "FedEx, DHL and UPS, checked per carrier.",
    "carriers",
  ],
  [
    "Carrier comparison",
    "Which one is cheaper, per destination.",
    "compare",
  ],
  [
    "Multiple shops",
    "Audited together, disputed separately.",
    "shops",
  ],
  /* WAS "Nothing if nothing", and was restating 35%/50% plus the risk reversal
     — all three of which "What this costs" now owns and states better. Two
     sections saying the same thing is a defect, not thoroughness.

     It becomes the no-minimum row instead, which is the claim that had nowhere
     to live: "we will audit two hundred parcels a month" appeared exactly once
     on the entire site, inside a cost sentence, when it is not a cost claim at
     all. It answers "will they even take me?" — a qualification question a
     reader asks BEFORE price, which is why it belongs up here and not down
     there. Emil singles it out as the one thing no competitor can match.

     ⚠️ "No setup fee" IS LOAD-BEARING AND STAYS, even though it makes this the
     longest of the four lines. It was cut from the pricing section BECAUSE this
     row carried it visibly — Pricing.tsx records that exact reasoning. Every
     other appearance is inside a collapsed FAQ answer, so dropping it here to
     hit the word count would delete it from the visible page. Shortening this
     line further means first giving that claim somewhere else to live.

     ── 2026-09-14: IT HAS A FIGURE NOW, reversing two prior refusals ────────
     Step 18 said absences resist illustration — "there is no picture of 'no
     commitment'" — and the 2026-09-12 deferral rejected a figure again, noting
     that the obvious move, a large 200, reads as THE MINIMUM IS 200.

     Both were right about a LIST. In a four-card grid they stop applying: a
     figureless card is not restraint, it is a hole, and the asymmetry that let
     this row close the section only worked while the rows alternated.

     What makes it possible is the loop. A still can only show an absence; a
     loop can show consignments arriving at a checkpoint and repeatedly NOT
     being stopped — which is the claim, stated as an event rather than as a
     number.

     ⚠️ "TWO HUNDRED PARCELS A MONTH" IS GONE FROM THE SITE, on Liam's
     instruction 2026-09-15: the figure was reading as Emil's email quoted
     verbatim rather than as our copy. It was the ONLY rendered instance —
     Pricing.tsx records that the claim "MOVED rather than died" to this row,
     and this is where it moved to. Nothing else on the page states the volume
     floor now. If it should come back, it needs a home chosen on purpose.

     "no add-ons" RATHER THAN "nothing else to buy", which is Pricing's
     phrasing and already visible there. "No setup fee" stays because this is
     still its only visible home. */
  [
    "No minimum",
    "No setup fee, no add-ons.",
    "nominimum",
  ],
];

/* The one dark object on the page. A floating panel rather than a full-bleed
   band: the dot field runs around and behind it, which is where the depth comes
   from — the band this replaced sat flat and sealed the field off.

   It lands on this section on purpose. "Nothing if nothing" is the commercial
   promise and it used to be the least emphasised thing on the page.

   One of three dark chapters — hero, here, and the closing CTA — evenly spaced
   and never adjacent, so dark reads as a chapter marker rather than a mood
   swing. Contrast is measured, not eyeballed: 5.52:1 for the sentences,
   16.23:1 for the terms, both AA. See DESIGN.md §16 and §25.

   Four full-width rows, not a 2×2 grid. Each row gives its figure the width to
   be a diagram rather than a thumbnail, and two of them break the row on
   purpose — so NOTHING in this section may take `overflow: hidden`. */

/* Full-bleed rather than a dark panel floating on the light ground, and static
   rather than expanding.

   The expansion in "When a carrier says no" is a statement, and it only reads
   as one because it happens once. Repeating it here would turn it into a
   transition style and retroactively flatten the first use — the reader stops
   thinking "this is the important part" and starts thinking "here comes another
   one of those". These four rows are peer facts anyway, readable in any order;
   the sequenced reveal there exists to buy time for an argument, and a list has
   no argument to sequence.

   Going edge to edge instead gives this chapter the weight without the motion,
   and establishes the rule that makes the other one legible as a hierarchy:
   dark chapters are full-bleed, and ONE of them opens up around you.

   The heading moves inside. On the light ground it was a label sitting above a
   dark object; inside, the chapter starts where the dark starts. */
export function WhyNordicLogic() {
  return (
    <DarkChapter id="why" className="py-16 md:py-24">
      <Container>
        <Reveal>
          <Heading
            lead="Why Nordic Logic."
            quiet="Four things worth knowing."
            tone="paper"
          />
          {/* A 2×2 GRID OF EQUAL CARDS. The alternating run it replaces gave
              three points a figure and left the fourth as type, which ranked
              them whether or not that was intended. Four cards of one size
              rank nothing — which is the whole reason for the change. */}
          <dl className={whyStyles.grid}>
            {WHY.map(([term, def, figure]) => (
              <WhyCard key={term} term={term} def={def} kind={figure} />
            ))}
          </dl>
        </Reveal>
      </Container>
    </DarkChapter>
  );
}

/* ═══════════════════ 5. About ═══════════════════ */

export function About() {
  return (
    /* A white card floating on the page ground, not a full-bleed paper band.
       The band sealed the dot field off; the card lets it run around and behind,
       which is where the depth comes from — the same argument as the dark panel
       in §16. Its own padding replaces the section's, so the card can be as tall
       as its content without a second set of gaps around it. */
    /* The card used to span the full 1200 box, which put its edge 24px outside
       every other section's cards — the section padding sat OUTSIDE the max
       width instead of inside it. Container puts it back on the common grid. */
    <section id="about" className="scroll-mt-20">
      <Container>
        <Reveal className="grid gap-8 rounded-xl bg-paper px-6 py-16 shadow-[0_1px_2px_rgba(12,17,22,0.04)] md:grid-cols-[220px_1fr] md:gap-6 md:py-24">
          <div>
            {/* INTERIM PORTRAIT — Emil's answer 10, 2026-09-14. He has no real
                portrait yet, will have one made, and said to use this one until
                then. The plan recorded for two weeks that "no portrait was
                attached"; one was, embedded in the answer PDF.

                IT IS TREATED, NOT DROPPED IN RAW. The source is a phone photo
                taken at night outside a bar: he stands left of frame, a lit
                "VERMUT" sign runs across the awning behind him, and a crowd is
                seated at tables to his right. Two changes make it usable on a
                page whose argument is forensic accuracy:

                  the crop starts BELOW the awning, so the sign is gone
                  entirely rather than merely small — it was the single
                  strongest "night out" signal in the frame
                  
                  mono at +6% contrast drops the warm bar lighting and reduces
                  the crowd to texture, and it sits correctly in a palette that
                  is already ink / paper / frost with one blue accent

                660x825 (3x the 220px slot) so it stays sharp, 86KB.
                REPLACE WHOLESALE when his professional portrait lands — do not
                re-treat this one further, it has had all it can take. */}
            <img
              src="/emil-portrait.jpg"
              alt="Emil, founder of Nordic Logic"
              width={660}
              height={825}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full max-w-[220px] rounded-md bg-mist object-cover"
            />
          </div>
          <div>
            {/* QUIET HALF CHANGED from "One person, auditing every invoice
                himself." It contradicted the copy directly beneath it the
                moment Emil's own words went in: he describes building a system
                that reads every line, because the errors are too small and too
                many to catch by eye. Both claims cannot stand.

                "Reviewing every dispute" is the one that is true AND keeps the
                differentiator, which was never that a human does the counting
                — it is that a human decides before anything is filed. That is
                the same claim Pricing makes with "worked by hand" and the one
                Emil makes in answer 4: "a founder looking at the account
                rather than a support queue." */}
            <Heading
              lead="Emil runs Nordic Logic."
              quiet="One person, reviewing every dispute himself."
            />
            {/* ── HIS COPY, answer 11, 2026-09-14 ────────────────────────────
                Four movements as he wrote them — who he is, why this problem,
                why AI, where it goes. Edited only by CUTTING. Nothing here is
                written in his voice by us; that was the defect this replaces,
                and LAUNCH-CHECKLIST still flags the old text as "my
                placeholder copy in his voice, not his words."

                FOUR THINGS CUT, each because the page already makes the point:

                1. "It's sitting in someone else's account because a weight was
                   calculated wrong..." — `PURPOSE` says "That money sits in
                   someone else's account because nobody went looking for it."
                   Near-verbatim, four sections earlier, at display size.

                2. "It reads every line, checks it against what the carrier
                   should have charged, and finds what was missed." — that is
                   "How it works", stated as a process where it can be shown.

                3. "It's faster than the firms that have been doing this for
                   twenty years, it's more automated, and it costs less to
                   run." — unsourceable, and the only comparative performance
                   claim on the page that could not be checked.

                4. "That's why I can charge 35% when the established players
                   charge 40 to 50%." — ⚠️ Step 25 proposed KEEPING this as the
                   checkable replacement for (3). It cannot be kept. DECISION 2
                   rejected exactly this comparison on 2026-09-12: naming
                   Refund Retriever and Share-A-Refund while omitting
                   LateShipment, who publish the same 35%, is "a checkable
                   falsehood by selection". The same rejection is recorded in
                   Pricing.tsx. The plan contradicts itself here; Decision 2
                   wins, because it is the one that was reasoned.

                "nobody is ever going to catch them by eye" — his word was
                "by hand", changed to avoid colliding with Pricing's "worked by
                hand", which means the opposite thing (a human filing, not a
                human counting). */}
            <p className="mt-5 max-w-[60ch] text-[15px] text-slate">
              Swedish, from Stockholm, thirty years old, and seven years into
              what was meant to be a short stay in Berlin. Somewhere in those
              seven years I became obsessed with a problem almost nobody thinks
              about: how much money companies quietly hand to their carriers by
              mistake.
            </p>
            <p className="mt-4 max-w-[60ch] text-[15px] text-slate">
              I know what it takes to start a company — the hours, the tight
              months, the decisions you make at eleven at night wondering if you
              got it right. So when I read that businesses are routinely
              overcharged on their shipping invoices, and that most of them
              never notice, it stuck with me. This is money they already earned.
            </p>
            <p className="mt-4 max-w-[60ch] text-[15px] text-slate">
              I have spent a long time going deep on AI, and this turned out to
              be exactly the kind of problem it is built for: thousands of
              invoice lines, dozens of carrier rules, tight claim deadlines, and
              errors small enough that nobody is ever going to catch them by
              eye.
            </p>
            {/* ⚠️ GEOGRAPHY — DRAFTED, NOT CLEARED TO PUBLISH. Decision 3.

                His answer 11 reads "focuses on shippers in the US, UK and
                Ireland", which contradicts the euro charge sheet, the EU
                framing and his own .eu address. Liam's read on 2026-09-12 is
                that he listed the ADDITIONS rather than the whole, and Emil has
                confirmed the EU verbally — so this sentence is written EU-first
                per that decision.

                A SCOPE CLAIM SHIPS ON HIS WORDS, NOT ON A RECOLLECTION OF A
                CALL. One sentence from Emil closes it, and the same message
                should ask about reporting currency: the sheet is in euros and a
                US shipper is billed in dollars. Until that arrives this
                paragraph is the one thing on the page blocking launch of this
                section — it is not a placeholder, it is a claim awaiting
                confirmation, which is worse. See LAUNCH-CHECKLIST. */}
            <p className="mt-4 max-w-[60ch] text-[15px] text-slate">
              Right now that means shippers across the US, the UK and Ireland.
              Overcharged invoices are not a local problem, though — every
              company shipping parcels is paying a little more than it should,
              and most have no idea. The plan is to be there for all of them.
            </p>
            <p className="mt-4 max-w-[60ch] text-[15px] text-slate">
              If you want to ask something before sending any data, email me
              directly.
            </p>
            <p className="mt-5 text-[15px]">
              <a
                href="mailto:emil@nordiclogic.io"
                className="text-signal underline underline-offset-4"
              >
                emil@nordiclogic.io
              </a>
            </p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ═══════════════════ 6. FAQ ═══════════════════ */

export const FAQS: [string, string][] = [
  [
    "Is my invoice data safe, and what happens to it?",
    /* TWO CLAIMS CUT 2026-09-13, on Liam's instruction, until Emil confirms
       them. "It is stored inside the EU" — LAUNCH-CHECKLIST records the upload
       as a stub that transmits and stores nothing, so there is no storage yet
       to locate anywhere. "Nordic Logic is registered in the EU" — the legal
       entity is still blocked (Step 20) and the geography question is still
       open (Decision 3). Neither was ours to assert.

       "used only to read invoices and file disputes" also went: Emil has not
       verified how narrow FedEx and UPS permissions can be made, and asked
       that the site not imply read-only until he has.

       What replaces them is the part that needs no confirmation, because it is
       a fact about what the audit READS — and it is a better answer than any
       storage claim, since a client who strips those columns has nothing to
       worry about wherever the file ends up. */
    "Your invoice data is used for the audit and nothing else \u2014 never sold, never shared, deleted on request. The audit only needs charge data: tracking numbers, dates, service types, weights, dimensions, postcodes and the charges. It works without names, addresses, emails, phone numbers or what was in the box, so you can strip those columns before you send anything. Leaving the delivery address in does help one check: it is how a residential delivery is told apart from a commercial one. If you continue past the first month, you create a limited account on your own carrier portal, scoped to the accounts you name and revocable by you at any time.",
  ],
  [
    "What if you find nothing?",
    "You pay nothing. There is no setup fee and no minimum. The audit is free, and we only take a share of money we actually recover.",
  ],
  [
    "What is a power of attorney, and what am I agreeing to?",
    "It is a short document that lets us file disputes with the carrier in your name. It does not give us access to your bank, your contracts, or your shipping account beyond the disputes themselves. You can withdraw it at any time.",
  ],
  [
    "Do I need to change how I ship, or what I use?",
    "No. Nothing about your shipping changes \u2014 you keep your carriers, your rates and your tools, and we only ever look at invoices after the fact. The free audit needs no access to anything: you export a CSV yourself and send it. If you continue past the first month, you create a limited account on your own carrier portal so the invoices no longer have to be exported by hand.",
  ],
  [
    "How long until money actually reaches me?",
    "You get the breakdown first. Once you approve, carriers typically resolve disputes within a few weeks, and the credit appears on your carrier account.",
  ],
  /* STEP 22 — lost and damaged, as a service line. Emil's answer 2.

     ONE FAQ ENTRY, NOT A SECTION OR A CARD, because three of the five things
     the step listed are already on the page and restating them would be the
     repetition this site keeps cutting:

       the 50% rate          Pricing.tsx, the calculator disclaimer, and the
                             very next answer below
       manual review         Pricing.tsx — "worked by hand", six words from
                             the rate
       the filing window     AfterFirstMonth card 2 — "Carriers hold every
                             claim to a filing window."

     Only two facts were actually missing: that an undelivered parcel is
     DETECTED rather than reported, and what the client has to supply for the
     part they do report. Both are here.

     RECORDED RISK — Liam's call, 2026-09-14. A whole service line now lives
     inside an accordion, which is the exact failure Step 23 was written to
     correct: the strongest answers buried where most readers never open them.
     The alternative was rewriting AfterFirstMonth card 3's line ("Check the
     work, not just the result.") to carry the portal's second job, and that
     line was judged worth keeping intact. If lost-and-damaged ever has to
     carry weight — if it becomes a thing clients arrive looking for rather
     than a thing they discover — card 3 is where it was going to go, and the
     cards are locked to title / one line / figure, so it is a REPLACEMENT of
     that line and not an addition to the card.

     NOT RESTATED HERE, deliberately: the 50%. It is the next answer down, and
     a reader who opens this one can see it without being told twice. */
  [
    "What if a parcel is lost or damaged?",
    "A parcel that never arrives is flagged where the invoice data allows: if your carrier’s export includes delivery scans, each parcel is checked against its expected delivery date, so you do not have to notice it first. Damage is the part you report: the portal takes photos and the declared value, which is what a carrier requires before it will consider a claim.",
  ],
  [
    "What does this cost?",
    "35% of what we recover on billing errors and service failures, and 50% on lost and damaged claims, invoiced after the money reaches you. No setup fee, no monthly fee, no minimum volume, and nothing else to buy. Renewal is monthly, and you can cancel any month.",
  ],
  [
    "Do you audit going forward, or just once?",
    "Both. The first audit covers the invoices you send us. After that we audit every month as new invoices come in, which is also how the useful patterns appear — the same surcharge applied wrongly on the same lane, month after month, is a stronger argument than any single disputed shipment.",
  ],
  [
    "What happens if a carrier denies a claim?",
    "A denial rejects one argument, not the money. We check the reason against the carrier's own data, and where the shipment carries a second, separate error we re-file on that basis instead. Some denials are correct, and we will tell you which — see “When a carrier says no” on the How it works page.",
  ],
  [
    "What if I already use another auditor?",
    "Send us the same invoices and compare the two breakdowns. The audit is free, so the only thing it costs you is the export. If they are finding everything we would, you will see that immediately.",
  ],
];

export function Faq() {
  return (
    <Section id="faq">
      <Reveal>
        {/* Renamed 2026-09-19, Liam's call: "FAQs" is the word a reader scans
            for, and the nav already calls this section FAQ. */}
        <Heading lead="FAQs." quiet="Everything you need to know." />
      </Reveal>
      {/* The open answer is the money-row card — see FaqRows.tsx. */}
      <Reveal className="max-w-[820px]">
        <FaqRows items={FAQS} />
      </Reveal>
    </Section>
  );
}

/* ═══════════════════ Footer ═══════════════════ */

export function Footer() {
  /* ── A SITEMAP, WHITE — 2026-09-28, Liam, from monday.com's footer.
     Each column is a PAGE, and its title links to it; under it, that page's
     own section titles, each linking to its anchor. So the footer is the
     site's table of contents, and a reader can reach any section from the
     foot of any page.

     "Send your invoices" ends every page; it is listed once, under Home.
     Contact carries Emil's email and phone — his notes asked for the phone
     in the footer, so it stays even though these columns are otherwise
     section titles. Legal and the wordmark are kept as they were. */
  const columns: { title: string; href: string; links: [string, string][] }[] = [
    {
      title: "Home",
      href: "/",
      links: [
        ["/#breakdown", "Every charge on every invoice"],
        ["/#money", "Where the money hides"],
        ["/#how", "Your first audit"],
        ["/#pricing", "What this costs"],
        ["/#audit", "Send your invoices"],
      ],
    },
    {
      title: "How it works",
      href: "/how-it-works",
      links: [
        /* The section, not its three cards: the cards are a sticky stack,
           and an anchor on a stuck element has no stable place to land. */
        ["/how-it-works#ongoing", "The service"],
        ["/how-it-works#why", "Why Nordic Logic"],
        ["/how-it-works#denied", "When a carrier says no"],
      ],
    },
    {
      title: "About",
      href: "/about",
      links: [["/about#about", "Emil runs Nordic Logic"]],
    },
    {
      title: "FAQ",
      href: "/faq",
      links: [["/faq#faq", "Everything you need to know"]],
    },
    {
      title: "Contact",
      href: "/contact",
      links: [
        ["mailto:emil@nordiclogic.io", "emil@nordiclogic.io"],
        [PHONE.href, PHONE.display],
      ],
    },
    {
      title: "Legal",
      href: "",
      links: [
        ["/privacy", "Privacy policy"],
        ["/impressum", "Legal notice"],
      ],
    },
  ];
  return (
    <footer className="border-t border-frost bg-paper py-14">
      <Container>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.1fr_repeat(6,minmax(0,1fr))]">
          {/* 16px wordmark — still above the 14px lockup minimum. */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <Logo className="text-base text-ink" />
          </div>
          {columns.map(({ title, href, links }) => (
            <nav key={title} aria-label={title} className="flex flex-col gap-4">
              <h2 className="text-[14.5px] font-medium text-ink">
                {href ? (
                  <a href={href} className="text-ink no-underline hover:text-signal">
                    {title}
                  </a>
                ) : (
                  title
                )}
              </h2>
              <ul className="flex flex-col gap-3">
                {links.map(([linkHref, label]) => (
                  <li key={linkHref}>
                    <a
                      href={linkHref}
                      className="text-[14px] leading-snug text-slate no-underline hover:text-ink"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Container>
    </footer>
  );
}
