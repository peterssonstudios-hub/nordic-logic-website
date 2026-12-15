import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal notice — Nordic Logic",
  alternates: { canonical: "/impressum" },
};

/* Emil's text (eRecht24, Dec 8 2026), word for word, with one addition: the
   phone. German law wants a second fast way to reach the company besides
   email, and this site has no contact form, so the Swedish number stays.
   Emil has only this number and the email (Liam, 2026-12-15). */
export default function Impressum() {
  return (
    <LegalPage
      title="Legal notice"
      sections={[
        {
          body: [
            <>
              Nordic Logic GmbH
              <br />
              Wuhlestraße 7a
              <br />
              12683 Berlin
              <br />
              Germany
            </>,
          ],
        },
        { body: ["Managing Director: Emil Petersson"] },
        {
          body: [
            <>
              Register court: Amtsgericht Charlottenburg
              <br />
              Register number: HRB 294277 B
            </>,
          ],
        },
        {
          body: [
            <>
              Email:{" "}
              <a href="mailto:emil@nordiclogic.io" className="text-signal underline underline-offset-2">
                emil@nordiclogic.io
              </a>
              <br />
              Phone:{" "}
              <a href={PHONE.href} className="text-signal underline underline-offset-2">
                {PHONE.display}
              </a>
            </>,
          ],
        },
      ]}
    />
  );
}
