import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy notice — Nordic Logic",
  alternates: { canonical: "/privacy" },
};

const mail = (
  <a href="mailto:emil@nordiclogic.io" className="text-signal underline underline-offset-2">
    emil@nordiclogic.io
  </a>
);

/* ═══════════ Privacy notice ═══════════

   Emil's text (eRecht24, Dec 8 2026). What is NOT his, all awaiting his OK
   (Liam sends it, 2026-12-15):
   - Section 2: the hosting gap filled (Vercel), and the log-days gap replaced
     with a sentence, because Vercel publishes no fixed number of days.
   - Sections 4 and 5 are new: the invoice upload form and the booking page.
     His sections 4-6 are renumbered 6-8.
   - Section 7 (his 5): Vercel, Render and Cal.com added to the providers.
   "This website does not use cookies or analytics tools" is true since
   PostHog came out in the same change. Keep it that way, or this line lies. */
export default function Privacy() {
  return (
    <LegalPage
      title="Privacy notice"
      footnote="Last updated: December 2026"
      sections={[
        {
          heading: "1. Who is responsible",
          body: [
            <>
              Nordic Logic GmbH
              <br />
              Wuhlestraße 7a, 12683 Berlin, Germany
              <br />
              Email: {mail}
            </>,
          ],
        },
        {
          heading: "2. Visiting this website",
          body: [
            "When you visit this website, our hosting provider Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA, automatically stores technical data in server log files: your IP address, date and time of access, the page visited, and your browser and operating system. We need this data to deliver the website and keep it secure. Legal basis: Art. 6(1)(f) GDPR (our legitimate interest in a secure, working website). Log files are deleted as soon as they are no longer needed for this purpose.",
            "This website does not use cookies or analytics tools.",
          ],
        },
        {
          heading: "3. Contacting us by email",
          body: [
            "If you email us, we process your message and contact details to answer you. Legal basis: Art. 6(1)(b) GDPR if your request relates to a contract, otherwise Art. 6(1)(f) GDPR. Our email is provided by Google Ireland Limited. We delete your data when it is no longer needed, unless we must keep it by law.",
          ],
        },
        {
          heading: "4. Sending us invoices for an audit",
          body: [
            "If you send us carrier invoices through the form on this website, we process your name, company and email address, and the invoice files you upload. Invoice files can contain the names and addresses of the people your parcels were sent to. We use this data only to audit your invoices, to send you the results, and to contact you about them. Legal basis: Art. 6(1)(b) GDPR (steps you ask for before a contract); for the recipient data in the invoices, Art. 6(1)(f) GDPR (our legitimate interest in checking the invoices you send us).",
            "The files are stored with Render Services, Inc., USA. We confirm receipt by email through Google. We delete the files and your details automatically 100 days after you send them.",
          ],
        },
        {
          heading: "5. Booking a meeting",
          body: [
            "If you book a meeting through our booking page, Cal.com, Inc., USA, processes your name, email address, the time you choose and anything you write in the booking form, and passes the booking to us. Legal basis: Art. 6(1)(b) GDPR if the meeting relates to a contract, otherwise Art. 6(1)(f) GDPR. We delete the booking data when it is no longer needed, unless we must keep it by law.",
          ],
        },
        {
          heading: "6. Business outreach",
          body: [
            "We contact businesses by email about our services. For this we process business contact data (name, job title, company, business email) from public sources and from the data provider Apollo.io. Legal basis: Art. 6(1)(f) GDPR (our legitimate interest in direct business marketing). You can object at any time by replying to our email. We will then stop contacting you. We delete your contact data if you object, or at the latest 6 months after our last contact with you.",
          ],
        },
        {
          heading: "7. Transfers outside the EU",
          body: [
            "Some of our service providers (Google, Apollo.io, Vercel, Render, Cal.com) may process data in the USA. Where this happens, transfers are based on the EU-US Data Privacy Framework or the EU Standard Contractual Clauses.",
          ],
        },
        {
          heading: "8. Your rights",
          body: [
            <>
              You have the right to access, correct and delete your data, to restrict processing, to
              data portability, and to object to processing based on Art. 6(1)(f) GDPR. To use these
              rights, email {mail}.
            </>,
            "You can also complain to a data protection authority. Ours is the Berliner Beauftragte für Datenschutz und Informationsfreiheit.",
          ],
        },
      ]}
    />
  );
}
