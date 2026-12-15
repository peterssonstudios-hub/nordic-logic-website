import type { Metadata } from "next";
import { LegalStub } from "@/components/LegalStub";

/* noindex: this page is a LegalStub placeholder, not real content — see
   below. Indexing "This page is a placeholder" as the privacy policy would
   be actively wrong, not just thin. Drop the override once real content
   lands. */
export const metadata: Metadata = {
  title: "Privacy policy — Nordic Logic",
  alternates: { canonical: "/privacy" },
  robots: { index: false, follow: true },
};

export default function Privacy() {
  return (
    <LegalStub
      title="Privacy policy"
      quiet="This page is a placeholder. Real content is required before launch."
      sections={[
        ["Who is responsible", "The controller's legal name, registered address and contact details."],
        ["What we process", "Contact details you submit, and the carrier invoice data in the CSV you upload."],
        ["Why, and on what legal basis", "Article 6 GDPR basis for each purpose — contract, legitimate interest or consent."],
        /* "inside the EU" removed 2026-09-13: this is a prompt for whoever
           writes the policy, and it was presuming an answer nobody has
           confirmed. The prompt asks the question instead. */
        ["Where it is stored, and for how long", "The hosting and storage locations, plus a concrete retention period."],
        ["Processors and transfers", "Every sub-processor, and whether any data leaves the EU."],
        ["Your rights", "Access, rectification, erasure, portability, objection, and how to exercise them."],
        ["Complaints", "The supervisory authority a data subject can complain to."],
      ]}
    />
  );
}
