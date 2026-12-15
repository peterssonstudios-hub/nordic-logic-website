import type { ReactNode } from "react";
import { PageShell } from "./PageShell";
import { Container, Heading } from "./ui";

/* ═══════════ Legal pages — Emil's text, set plainly ═══════════

   2026-12-15. Replaces LegalStub, the deliberately obvious placeholder. The
   words are Emil's (eRecht24, sent Dec 8 2026); this component only sets
   them. No reveal animation and no decoration: a legal page is read, not
   presented. The site's own nav and footer stay, so the footer links to both
   pages work from either of them. */
export function LegalPage({
  title,
  sections,
  footnote,
}: {
  title: string;
  sections: { heading?: string; body: ReactNode[] }[];
  footnote?: string;
}) {
  return (
    <PageShell>
      <div className="py-16 md:py-24">
        <Container>
          <div className="max-w-[760px]">
            <Heading level={1} lead={title} />

            <div className="mt-10">
              {sections.map((sec, i) => (
                <section key={i} className="border-b border-frost py-6">
                  {sec.heading ? (
                    <h2 className="font-display text-lg font-medium tracking-[-0.015em] text-ink">
                      {sec.heading}
                    </h2>
                  ) : null}
                  {sec.body.map((p, j) => (
                    <p
                      key={j}
                      className={`text-[15px] leading-relaxed text-slate ${
                        sec.heading || j > 0 ? "mt-2" : ""
                      }`}
                    >
                      {p}
                    </p>
                  ))}
                </section>
              ))}
            </div>

            {footnote ? <p className="mt-8 text-[14px] text-slate">{footnote}</p> : null}
          </div>
        </Container>
      </div>
    </PageShell>
  );
}
