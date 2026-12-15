"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { LogoMark } from "../Logo";
import p from "./Portal.module.css";
import { Icon, type IconName } from "./icons";
import { monthLabels } from "./portalData";
import { Overview } from "./Overview";
import { Disputes } from "./Disputes";
import { Savings } from "./Savings";
import { Documents } from "./Documents";
import { ReportClaim } from "./ReportClaim";
import { Contact } from "./Contact";

/* ═══════════ The client portal, in the hero — every page ═══════════

   Liam, 2026-12-05: the hero shows the portal designed for Emil (his repo,
   design/client-portal @ 091be6a) with all its pages, "without the ability to
   upload files or anything… but they need to be able to go through the
   navigation bar and hover on the elements and see that it's interactive."
   Plan: docs/superpowers/plans/2026-12-05-hero-portal.md.

   - The sidebar switches pages. Nothing is sent anywhere: buttons hover and do
     nothing, form fields are read-only.
   - Figures are the site's own (portalData.ts). No rates.
   - Laid out at the design's 1387 × 943 and scaled to its slot, exactly as
     DashboardDemo was: --k is written by FIT_SCRIPT inline, before first
     paint, then kept current by a ResizeObserver. (Not pure CSS: Safari 18.6
     gets tan(atan2()) wrong — see DashboardDemo.)
   - The page area scrolls inside the window. data-native-scroll keeps the
     site's eased wheel (SmoothScroll) out of it. */

const W = 1387;
const H = 943;

const FIT_SCRIPT = `(function(){var f=document.currentScript&&document.currentScript.parentElement;if(f&&f.clientWidth)f.style.setProperty("--k",String(Math.min(1,f.clientWidth/${W})))})()`;

type PageId = "overview" | "disputes" | "savings" | "documents" | "claim" | "contact";

/* Sidebar order and labels as in Emil's base.html. `page` is the top bar's
   page name, as each of his templates sets it. */
const PAGES: { id: PageId; label: string; page: string; icon: IconName }[] = [
  { id: "overview", label: "Overview", page: "Overview", icon: "overview" },
  { id: "disputes", label: "Disputes", page: "Dispute Tracker", icon: "disputes" },
  { id: "savings", label: "Savings", page: "Savings", icon: "savings" },
  { id: "documents", label: "Documents", page: "Documents", icon: "documents" },
  { id: "claim", label: "Report a claim", page: "Report a Claim", icon: "claim" },
  { id: "contact", label: "Contact", page: "Contact", icon: "contact" },
];

export function HeroPortal() {
  const fitRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState<PageId>("overview");
  const [months] = useState(() => monthLabels());
  /* the top bar's search, handed to Disputes (Emil's /disputes?q=) */
  const [query, setQuery] = useState("");
  const [typed, setTyped] = useState("");
  const queryUsed = useCallback(() => setQuery(""), []);

  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const fit = () => {
      if (el.clientWidth) el.style.setProperty("--k", String(Math.min(1, el.clientWidth / W)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (id: PageId) => {
    setPage(id);
    contentRef.current?.scrollTo({ top: 0 });
  };
  const current = PAGES.find((x) => x.id === page)!;

  return (
    <div ref={fitRef} className={p.fit} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: FIT_SCRIPT }} />
      <div className={p.stage} style={{ width: W, height: H }}>
        <div className={p.window} role="region" aria-label="The Nordic Logic client portal, with illustrative figures">
          {/* ── sidebar ── */}
          <aside className={p.side}>
            <div className={p.brand}>
              <span className={p.logo}>
                <LogoMark height={18} />
              </span>
              <span>
                <span className={p.brandName}>Nordic Logic</span>
                <span className={p.brandSub}>Freight Audit Portal</span>
              </span>
            </div>
            <nav className={p.nav} aria-label="Portal">
              <p className={p.navLabel}>Navigation</p>
              {PAGES.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  className={`${p.link} ${page === x.id ? p.active : ""}`}
                  aria-current={page === x.id ? "page" : undefined}
                  onClick={() => go(x.id)}
                >
                  <Icon name={x.icon} />
                  {x.label}
                </button>
              ))}
            </nav>
            <p className={p.powered}>Powered by Nordic Logic</p>
          </aside>

          {/* ── main ── */}
          <div className={p.main}>
            <header className={p.topbar}>
              <div className={p.title}>
                <p className={p.client}>Your company</p>
                <p className={p.page} aria-live="polite">
                  {current.page}
                </p>
              </div>
              {/* Finds disputes by tracking number or category: opens Disputes
                  with its own search filled in, as in Emil's portal. */}
              <form
                className={p.search}
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  setPage("disputes");
                  setQuery(typed.trim());
                  setTyped("");
                }}
              >
                <Icon name="search" />
                <label className="sr-only" htmlFor="hp-top-q">
                  Search disputes by tracking number or category
                </label>
                <input
                  id="hp-top-q"
                  type="search"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Search tracking # or category"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                />
              </form>
              <button type="button" className={p.account} aria-disabled="true">
                <span className={p.avatar}>
                  <Icon name="person" />
                </span>
                My profile
                <span className={p.chevron}>
                  <Icon name="chevron" />
                </span>
              </button>
            </header>

            {/* tabIndex: the arrow keys scroll it (Safari gives a scroll box no
                focus of its own) */}
            <div
              ref={contentRef}
              className={p.content}
              data-native-scroll
              tabIndex={0}
              role="region"
              aria-label={current.page}
            >
              <div className={p.contentInner}>
                {page === "overview" && <Overview months={months} />}
                {page === "disputes" && <Disputes query={query} onQueryUsed={queryUsed} />}
                {page === "savings" && <Savings months={months} />}
                {page === "documents" && <Documents />}
                {page === "claim" && <ReportClaim />}
                {page === "contact" && <Contact />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
