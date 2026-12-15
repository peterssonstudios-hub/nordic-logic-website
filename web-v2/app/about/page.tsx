import type { Metadata } from "next";
import FinalCta from "@/components/FinalCta";
import { PageShell } from "@/components/PageShell";
import { About } from "@/components/sections";

export const metadata: Metadata = {
  title: "About — Nordic Logic",
  description: "Emil runs Nordic Logic, and reviews every dispute himself.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PageShell>
      <h1 className="sr-only">About Nordic Logic</h1>
      <div className="pt-16 md:pt-24">
        <About />
      </div>
      <FinalCta />
    </PageShell>
  );
}
