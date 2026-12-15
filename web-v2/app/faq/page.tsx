import type { Metadata } from "next";
import FinalCta from "@/components/FinalCta";
import { PageShell } from "@/components/PageShell";
import { Faq, FAQS } from "@/components/sections";

export const metadata: Metadata = {
  title: "FAQs — Nordic Logic",
  description: "Everything you need to know about the audit, your data, pricing and disputes.",
  alternates: { canonical: "/faq" },
};

/* FAQPage schema, built from the exact same FAQS array FaqRows renders —
   one source of text, so the markup can never drift from what a reader
   actually sees on the page. */
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function FaqPage() {
  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <h1 className="sr-only">Frequently asked questions</h1>
      <Faq />
      <FinalCta />
    </PageShell>
  );
}
