"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Button, Container } from "./ui";

/* "How it works" used to name this link, and it still points at #how — but
   #how is titled "Your first audit" now, while a DIFFERENT section further
   down owns the title "How it works". The link was quietly lying.
   Relabelled to match what it actually lands on, which is also the stronger
   line to put in a nav: "Your first audit" is an offer, not a category — free,
   itemised, no obligation — where "How it works" was generic. */
/* ── 2026-09-19: PAGES ONLY ────────────────────────────────────────────────
   Liam: the bar mixed jumps to home-page sections with links to other pages,
   and nothing said which a link was. Every link now opens a PAGE; the logo is
   home. "Where the money hides" left the bar — it is part of the home page's
   story, met by scrolling, not a destination. So is "What this costs": there
   is no pricing page, because there is no price list — only a cut of what is
   recovered (Liam, 2026-09-19).
   The current page is marked (ink, underline, aria-current) so a reader on a
   subpage can see where they are. The CTA stays "#audit": every page ends with
   the form. */
const LINKS = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  /* 2026-09-21: the way to reach Emil without uploading anything. It is in the
     bar rather than only the footer because it is a link people hunt for. */
  { href: "/contact", label: "Contact" },
];

/* Three bars at 0 / 6 / 12px. Open, the outer two rotate onto the centre line
   and the middle one fades — the standard burger-to-close, which reads as the
   same control changing state rather than two different icons swapping. */
const BARS = ["top-0", "top-[6px]", "top-[12px]"] as const;
const OPEN_BAR = [
  "translate-y-[6px] rotate-45",
  "opacity-0",
  "-translate-y-[6px] -rotate-45",
] as const;

export default function Nav() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  /* ── THE CTA WAITS FOR THE HERO ON A PHONE — Liam, 2026-09-19 ────────────
     Two identical blue buttons within a screen of each other is noise, and on
     a phone the hero's own button is the stronger one. So below md the bar's
     CTA shows only once the hero's buttons (#hero-cta) have scrolled out of
     view above. Pages without a hero show it from the start. Desktop is
     unchanged — there is room for both. It STARTS off, so a phone never sees
     it flash in the server-rendered page before the first check runs. */
  const [ctaOn, setCtaOn] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("hero-cta");
    if (!hero) {
      setCtaOn(true);
      return;
    }
    /* On when the hero's buttons have gone off the TOP of the screen — under
       the bar, in practice, since the bar itself covers the first 72px. */
    const check = () => setCtaOn(hero.getBoundingClientRect().bottom < 72);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [path]);

  return (
    /* data-nav-bar is the hook the dark chapter inverts through — see the
       [data-nav-dark] rules in globals.css. Kept as an attribute rather than a
       prop so no state has to be threaded from a section to the nav. */
    <header
      data-nav-bar
      className="sticky top-0 z-40 border-b border-frost bg-daylight/85 backdrop-blur-md transition-colors duration-300"
    >
      <Container>
        <div className="flex h-[72px] items-center justify-between gap-6">
          {/* Horizontal lockup at an 18px wordmark — clear of the spec's 14px
              minimum. The mark inherits `currentColor`, so the dark chapters'
              nav inversion gives the KNOCKOUT variant for free. */}
          <a href="/" className="text-lg text-ink no-underline" aria-label="Nordic Logic — home">
            <Logo />
          </a>

          {/* ⚠️ THE HOVER IS A PILL, THE CURRENT PAGE IS BOLD — Liam,
              2026-09-21. Mist is the fill under the cards in "Where the money
              hides", so the bar borrows a surface the page already owns
              rather than inventing one. The two states are deliberately
              different KINDS of signal: a fill answers the pointer and is
              gone when it leaves, while weight says where you are and stays
              whether or not anything is hovered. 500, not 600 — the body face
              ships both, and at 14.5px 600 read as bold rather than as
              "you are here" (Liam, 2026-09-21). The underline that used to
              mark the page is gone — it competed with the fill.

              The row's gap drops from 24px to 4px because each link now
              carries 12px of its own padding: the pill has to have shape, and
              the gap plus the padding was holding the links too far apart. */}
          <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                aria-current={path === l.href ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-[14.5px] no-underline transition-colors duration-150 hover:bg-mist hover:text-ink ${
                  path === l.href ? "font-medium text-ink" : "text-slate"
                }`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {/* Wrapped, not classed: the Button carries inline-flex itself, and a
                `hidden` beside it lost on stylesheet order — which is why this
                button was showing on phones despite the class. */}
            <span
              className={`transition-[opacity,transform] duration-300 ${
                ctaOn
                  ? "opacity-100"
                  : "pointer-events-none translate-y-1 opacity-0 md:pointer-events-auto md:translate-y-0 md:opacity-100"
              }`}
              aria-hidden={ctaOn ? undefined : true}
            >
              <Button href="#audit" tabIndex={ctaOn ? undefined : -1}>
                Get my free audit
              </Button>
            </span>
            {/* The word "Menu" was doing an icon's job. Three lines is the
                convention people already read without thinking, and it frees
                the width the fifth nav link took. Kept at 44x44 for touch
                (§2 touch-target-size) with the bars centred inside it, and the
                accessible name still says "Menu" / "Close" for screen readers —
                an icon-only control must never be unlabelled. */}
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className="-mr-2.5 flex h-11 w-11 items-center justify-center text-ink lg:hidden"
            >
              <span aria-hidden="true" className="relative block h-[14px] w-[20px]">
                {BARS.map((topClass, i) => (
                  <span
                    key={i}
                    className={`absolute left-0 block h-[1.5px] w-full rounded-full bg-current transition-transform duration-200 ease-out ${topClass} ${
                      open ? OPEN_BAR[i] : ""
                    }`}
                  />
                ))}
              </span>
            </button>
          </div>
        </div>
      </Container>

      {open ? (
        <div id="mobile-nav" className="border-t border-frost bg-daylight lg:hidden">
          <Container>
            <nav aria-label="Sections" className="flex flex-col gap-1 py-4">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  aria-current={path === l.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  /* The same two states in the phone menu, where a tap has no
                     hover to answer: the pill is the pressed state instead. */
                  className={`-mx-3 rounded-full px-3 py-2.5 text-[17px] no-underline transition-colors duration-150 active:bg-mist ${
                    path === l.href ? "font-medium text-ink" : "text-slate"
                  }`}
                >
                  {l.label}
                </a>
              ))}
              <Button href="#audit" className="mt-3" onClick={() => setOpen(false)}>
                Get my free audit
              </Button>
            </nav>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
