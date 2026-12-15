import { Heading, Section } from "./ui";
import { Reveal } from "./Reveal";

/* ── THE COUNTS ───────────────────────────────────────────────────────────
   Constants rather than prose, because they are VOLATILE. Emil's answer 8:
   84 today, 90 once the carrier API is approved — "roughly one week" as of
   11 Sep 2026, so it may land any day. Kept here so the change is one edit
   rather than a hunt through copy.

   TOTAL and TYPES DO NOT MULTIPLY. 34 distinct error types, 84 carrier-
   specific checks — not 34 × 3 carriers, which would be 102. Detection
   genuinely differs per carrier and not every type applies to every one of
   them. Never write a phrasing that implies one is derived from the other,
   and never write "84 tests each": 84 is the total across all three.

   DO NOT PUBLISH 90. It is a number about a thing that has not happened. */
export const CHECK_TOTAL = 84;
export const CHECK_TYPES = 34;
/** every check except contracted-rate overcharge, which is the only one that
    needs the client's carrier contract — Emil's answer 8, and the strongest
    claim in it */
export const CHECKS_WITHOUT_CONTRACT = 83;

/* ═══════════════════ The 84 tests ═══════════════════

   New section, and currently a shell.

   The competitor names "50+ service failures" and a "160-checkpoint audit" on
   their own audit page. A bare "84 tests" loses that comparison — a bigger
   number beats a smaller one every time, and neither is verifiable. A LIST
   wins it, because it is the only version a reader can check.

   STILL PULLED, and the reason has not changed. Emil's answer 8 supplied the
   counting method and ten families, NOT the 84 items. The claim that does not
   need the list — 83 of the 84 run without the carrier contract — has been
   lifted out and now sits on the CSV figure in FinalCta, where the column list
   it refers to actually is.

   It is also the same argument that makes "Where the money hides" the best
   section on the site: show the mechanism rather than assert the outcome.

   ┌───────────────────────────────────────────────────────────────────┐
   │ WAITING ON EMIL. Drop the real list into CHECKS below and the     │
   │ section renders itself. Shape:                                    │
   │                                                                   │
   │   { group: "Weight and dimensions", items: ["...", "..."] }       │
   │                                                                   │
   │ Groups are free-form — whatever families the 84 actually fall     │
   │ into. The count in the heading is derived, not typed, so it stays │
   │ true to the list even if it turns out to be 61 or 74.             │
   └───────────────────────────────────────────────────────────────────┘ */

type CheckGroup = { group: string; items: string[] };

export const CHECKS: CheckGroup[] = [];

const total = CHECKS.reduce((n, g) => n + g.items.length, 0);

export function Checks() {
  return (
    <Section id="checks">
      <Reveal>
        <Heading
          lead={total ? `The ${total} tests.` : "Every test we run."}
          quiet="Run against every invoice, on every carrier, every day."
        />
      </Reveal>

      {total ? (
        <Reveal className="mt-9">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CHECKS.map(({ group, items }) => (
              <div
                key={group}
                className="rounded-xl border border-frost bg-mist p-5 md:p-6"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-ink">
                    {group}
                  </h3>
                  <span className="font-mono text-[11px] tabular-nums text-steel">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>
                <ul className="mt-3 flex list-none flex-col gap-2 p-0">
                  {items.map((item) => (
                    <li
                      key={item}
                      className="border-t border-frost pt-2 text-[14px] leading-relaxed text-slate first:border-t-0 first:pt-0"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      ) : (
        /* Placeholder. Deliberately plain and obviously unfinished — it should
           never be mistaken for shipped copy if this reaches a review build. */
        <Reveal className="mt-9">
          <div
            className="rounded-xl border border-dashed border-steel p-6 md:p-10"
            role="note"
          >
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-steel">
              Placeholder — awaiting the list
            </p>
            <p className="mt-4 max-w-[68ch] text-[15px] leading-relaxed text-slate">
              This section renders the full list of checks, grouped by family,
              with a count per group. Emil is supplying the 84. Once the list is
              dropped into <code className="font-mono text-[13px] text-ink">CHECKS</code>{" "}
              in this file, the grid and the heading count populate on their own.
            </p>
          </div>
        </Reveal>
      )}
    </Section>
  );
}
