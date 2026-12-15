import type { Metadata } from "next";
import { Schibsted_Grotesk, Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { HashLanding } from "@/components/HashLanding";
import { SITE_URL, SITE_NAME } from "@/lib/site";

const display = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--ff-display",
  display: "swap",
});

/* 600 is for one thing only: the FAQ questions' hover. Synthesising it from
   500 would smear the glyphs, and this is one small latin file. */
const body = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--ff-body",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--ff-mono",
  display: "swap",
});

const title = "Nordic Logic — parcel invoice auditing";
const description =
  "Send your FedEx, DHL and UPS invoices and get every billing error back. The audit is free, and nothing is committed until you have seen what we find.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s" },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: "/",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

/* Every page's own <Organization> facts, in one place a page's JSON-LD can
   import without repeating the site's name/url/logo. Only states what the
   site itself already says elsewhere — no claim invented for the schema
   that isn't already live in the copy. */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/nordic-logic-mark.svg`,
  description,
  founder: { "@type": "Person", name: "Emil" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      // The inline script below adds `js` to this element before React
      // hydrates, on purpose — that is what closes the paint/hide race. React
      // then finds a className it did not render itself and logs a hydration
      // mismatch for it. suppressHydrationWarning is scoped to THIS element
      // only (not deep), and only silences the warning — it does not stop
      // React from otherwise checking or patching the tree.
      suppressHydrationWarning
    >
      <head>
        {/* Runs before the body paints, which a React effect cannot do — by the
            time any effect fires, the server-rendered HTML is already on
            screen. Reveal.module.css only hides content under html.js, so a
            reader with JS on never sees it unhidden, and a reader with JS off
            never has it hidden at all. See Reveal.module.css. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="font-body text-base leading-relaxed">
        {/* Renders nothing. It puts weight on the wheel — see SmoothScroll.tsx,
            and in particular why it moves the real scroll position rather than
            transforming the body: five sections on this page read rects inside
            scroll handlers and would all break at once. */}
        <SmoothScroll />
        <HashLanding />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-signal focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
