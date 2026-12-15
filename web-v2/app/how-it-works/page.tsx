import type { Metadata } from "next";
import FinalCta from "@/components/FinalCta";
import { AfterFirstMonth } from "@/components/AfterFirstMonth";
import { DeniedClaims } from "@/components/DeniedClaims";
import { PageShell } from "@/components/PageShell";
import { WhyNordicLogic } from "@/components/sections";

export const metadata: Metadata = {
  title: "How it works — Nordic Logic",
  description:
    "What the service does after the first audit: every invoice checked as it’s issued, claims prepared for you to send, a portal to check the work, and what happens when a carrier says no.",
  alternates: { canonical: "/how-it-works" },
};

/* The service in detail — split out of the home page 2026-09-19. The page's
   one h1 is visually hidden: its first section's own heading, "How it works.",
   is the title a reader sees. */
export default function HowItWorksPage() {
  return (
    <PageShell>
      <h1 className="sr-only">How it works</h1>
      <AfterFirstMonth first />
      <WhyNordicLogic />
      <DeniedClaims />
      <FinalCta />
    </PageShell>
  );
}
