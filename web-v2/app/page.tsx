import FinalCta from "@/components/FinalCta";
import { FirstAudit } from "@/components/FirstAudit";
import { PageShell } from "@/components/PageShell";
import { Pricing } from "@/components/Pricing";
import { Hero, LineByLine, Purpose, WhereTheMoneyHides } from "@/components/sections";

/* ── 2026-09-19: HOME CARRIES THE ARGUMENT, AND ENDS AT THE FORM ──────────
   Liam's call. The page had grown to ~14 screens. Home keeps the line of the
   argument — what is wrong, proof of it, what happens, what it costs, act —
   and the reference material moved to pages of its own:
     /how-it-works  How it works, Why Nordic Logic, When a carrier says no
     /about         Emil
     /faq           the questions
   "Why Nordic Logic" moved rather than died: a feature list, where "Where the
   money hides" is the problem and its proof, and the manifest already answers
   "why us". Its "No setup fee" and "no minimum" came back under pricing.

   ⚠️ NO PRICING PAGE. It went to /pricing for a day (2026-09-19) and came
   back — Liam: "We don't have pricing. It feels like a lie as we say we just
   take a cut." A price list of its own promises tiers there are none of;
   "What this costs" stays a step in the home page's argument. */
export default function Page() {
  return (
    <PageShell>
      <Hero />
      {/* The deliverable, immediately: what the free audit actually sends
          back. On a phone this is also what stands in for the portal, which
          is desktop-only now. */}
      <LineByLine />
      {/* What this company is for — answers "why you" rather than "what is
          the catch". */}
      <Purpose />
      <WhereTheMoneyHides />
      {/* <Checks /> — PULLED, NOT DELETED. components/Checks.tsx renders
          itself the moment Emil's 84 items are dropped into its CHECKS array.
          Off the page because a bare number loses to the competitor's bigger
          one; a list beats both. */}
      <FirstAudit />
      {/* "Your first audit" ends in a line that runs down into this title. */}
      <Pricing />
      <FinalCta />
    </PageShell>
  );
}
