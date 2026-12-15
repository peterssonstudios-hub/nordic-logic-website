import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { Container, Heading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Contact — Nordic Logic",
  description:
    "Write to Emil with questions about the audit or your data, before sending any invoices.",
  alternates: { canonical: "/contact" },
};

/* ═══════════ Contact — the door for people who are not ready to upload ═══════════

   2026-09-21, Liam. Every other page ends with the audit form, which asks for
   a CSV of carrier invoices — the largest commitment on the site, and until
   now the only way in. Someone who wants to ask one question first had a dead
   "Book a free meeting" button and an address buried on About.

   ⚠️ NO FORM OF ANY KIND. This page carried a three-field message form for an
   afternoon; Liam cut it. What remains is better for it: there is no endpoint
   on this site yet — FinalCta's handlers are still stubs that log to the
   console — so any form here would have been the second one on the site that
   goes nowhere, or a mailto in a form's clothing. An address does the same job
   with nothing to maintain and nothing to break.

   ⚠️ NO "BOOK A MEETING" BUTTON UNTIL THERE IS A LINK. Emil's booking URL has
   not arrived; the hero already carries one dead button and a second would be
   worse than none. When the link lands it goes beneath the address.

   The audit form is deliberately NOT repeated here — it is on every other page,
   and putting it here would undo what this page is for. One line at the foot
   points at it for anyone who came here and decided to send invoices anyway. */
export default function ContactPage() {
  return (
    <PageShell>
      <div className="pt-16 md:pt-24">
        <Container>
          <Reveal>
            <Heading
              lead="Talk to Emil."
              quiet="Get in touch with questions about the audit, your data, or anything before you send invoices — or just to say hi."
            />
          </Reveal>

          <Reveal className="mt-12">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate">
              Email
            </p>
            {/* The address is the page's one object, so it is set at display
                size rather than as a line of body copy with a link in it. */}
            <a
              href="mailto:emil@nordiclogic.io"
              className="mt-3 inline-block font-display text-[26px] font-medium tracking-[-0.025em] text-ink no-underline hover:text-signal md:text-[34px]"
            >
              emil@nordiclogic.io
            </a>
          </Reveal>

          <Reveal className="mt-16 border-t border-frost pt-6">
            <p className="text-[15px] text-slate">
              Ready to send invoices instead?{" "}
              <a href="/#audit" className="text-signal">
                Get your free audit →
              </a>
            </p>
          </Reveal>
        </Container>
      </div>
    </PageShell>
  );
}
