import type { Metadata } from "next";
import { LegalStub } from "@/components/LegalStub";

/* noindex — same reason as /privacy: LegalStub placeholder content. */
export const metadata: Metadata = {
  title: "Legal notice — Nordic Logic",
  alternates: { canonical: "/impressum" },
  robots: { index: false, follow: true },
};

export default function Impressum() {
  return (
    <LegalStub
      title="Legal notice"
      quiet="This page is a placeholder. Real content is required before launch."
      sections={[
        ["Company", "Registered legal name and legal form."],
        ["Registered address", "Full postal address — a PO box is not sufficient."],
        /* Real, not a prompt — Emil's address and his phone from his notes
           (2026-09-25). The rest of the page still waits on him or a lawyer. */
        ["Contact", "emil@nordiclogic.io · +46 70 091 94 95"],
        ["Register", "Commercial register and registration number, if applicable."],
        ["VAT", "VAT identification number, if applicable."],
        ["Responsible for content", "Name and address of the person responsible."],
        ["Dispute resolution", "Statement on participation in consumer dispute resolution."],
      ]}
    />
  );
}
