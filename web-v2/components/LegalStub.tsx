import Link from "next/link";
import { Container, Eyebrow, Heading } from "./ui";

/**
 * Deliberately obvious placeholder. Do not replace these prompts with
 * plausible-looking legal text — a stub that reads as finished is worse than
 * one that reads as unfinished.
 */
export function LegalStub({
  title,
  quiet,
  sections,
}: {
  title: string;
  quiet: string;
  sections: [string, string][];
}) {
  return (
    <div className="relative z-10">
      <div className="border-b border-frost">
        <Container>
          <div className="flex h-[72px] items-center">
            <Link
              href="/"
              className="font-display text-lg font-medium tracking-[-0.03em] text-ink no-underline"
            >
              Nordic Logic
            </Link>
          </div>
        </Container>
      </div>

      <main id="main" className="py-16 md:py-24">
        <Container>
          <div className="max-w-[760px]">
            <Eyebrow>Placeholder</Eyebrow>
            <Heading className="mt-3" lead={title} quiet={quiet} />

            <div
              role="note"
              className="mt-8 rounded-md border border-flag/40 bg-flag/5 px-5 py-4 text-[14.5px] text-ink"
            >
              {/* "inside the EU" cut 2026-09-13 with the other unverified
                  location claims — the form stores nothing yet, so there is no
                  processing location to state. The point survives without it:
                  GDPR applies on the basis of whose data it is, not where the
                  file sits. */}
              <strong className="font-medium">Not legally valid.</strong> Nordic Logic processes
              other companies&rsquo; commercial invoice data, so a real privacy policy
              and a real legal notice are both required before launch. The headings below are the
              content a lawyer needs to fill in — they are not the content itself.
            </div>

            <dl className="mt-10">
              {sections.map(([term, prompt]) => (
                <div key={term} className="border-b border-frost py-5">
                  <dt className="font-display text-lg font-medium tracking-[-0.015em] text-ink">
                    {term}
                  </dt>
                  <dd className="mt-1.5 text-[14.5px] text-slate">{prompt}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-10 text-[14.5px]">
              <Link href="/" className="text-signal underline underline-offset-4">
                Back to the site
              </Link>
            </p>
          </div>
        </Container>
      </main>
    </div>
  );
}
