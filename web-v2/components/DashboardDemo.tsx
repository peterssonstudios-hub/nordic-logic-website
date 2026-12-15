"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./DashboardDemo.module.css";
import { LogoMark } from "./Logo";
import { FILED, MONTHLY, OPEN, RESOLVED, THIS_WEEK, TO_DATE, int, trendPath, usd } from "./dashboardFigures";

/* ═══════════ The client portal, being used — under the hero ═══════════

   Liam's design (Figma "for the website", 864:925), animated the way
   notion.com's hero shows its product: its numbers rise, its charts draw, and
   a cursor uses it.

   ── 2026-09-19, SECOND PASS (Liam) ────────────────────────────────────────
   NO SKELETON. The counting starts on the first frame; the loading state
   read as a delay rather than as a product.
   EACH SECTION ON ITS OWN BEAT — KPIs, then the total, then the disputes,
   then the six months, each starting a little after the one before.
   IT PLAYS ONCE and rests in its default state: no hover, cursor gone.
   HOVERS ARE READ FROM THE CURSOR, NOT SCHEDULED. The first version set each
   hover at a fixed time while the cursor was still travelling, so tooltips on
   the six-month chart switched before the cursor arrived. Now, every frame,
   the element under the cursor's tip is what is hovered — they cannot drift.
   HEADER per Liam's frame: an alternating search query, an account icon and
   "My profile". The sidebar lost "Logged in as", the email and Sign out.

   ── KEPT FROM THE FIRST PASS (decided with Liam) ─────────────────────────
   ILLUSTRATIVE NUMBERS, NO RATES: the six months sum exactly to "Recovered to
   date"; no success rate, no % badges; "Total profit" is "Recovered to date".
   NO NAMED CLIENT: "Your company". SITE BLUE, NOT GREEN; onyx sidebar. The
   CURSOR is Liam's, purple — it stands for a person, not the UI. The months
   follow the calendar.

   Built at the design's 1387 x 943 and scaled to its container. */

const W = 1387;
const H = 943;
/** room under the window for the cursor to rest in, as in the Figma */
const REST = 96;

/* Runs where it stands in the server HTML, inside .fit, before first paint:
   the scale for this width, so the dashboard is never drawn at 1387px wide.
   A hidden copy (display: none on a phone) measures 0 and is left alone. */
const FIT_SCRIPT = `(function(){var f=document.currentScript&&document.currentScript.parentElement;if(f&&f.clientWidth)f.style.setProperty("--k",String(Math.min(1,f.clientWidth/${W})))})()`;

/* The figures (MONTHLY, TO_DATE, …) and their formatting live in
   dashboardFigures.ts since 2026-12-05, shared with the phone's PhonePortal. */

/* When each section starts, ms after the dashboard comes into view. */
const BEAT = { kpi: 0, total: 260, disputes: 460, bars: 660 } as const;

/* The cursor's walk. Hovers are NOT listed here — they come from wherever
   the tip actually is (see the frame loop). */
type Target = "home" | "kpi" | "bar3" | "bar4" | "bar5" | "total";
const HOME = { x: 110, y: 1000 };
const MOVE_MS = 850;
const WALK: { at: number; to: Target; show: boolean }[] = [
  { at: 2200, to: "home", show: true },
  { at: 2350, to: "kpi", show: true },
  { at: 4300, to: "bar3", show: true },
  { at: 5900, to: "bar4", show: true },
  { at: 7200, to: "bar5", show: true },
  { at: 8600, to: "total", show: true },
  { at: 10300, to: "home", show: true },
  { at: 10300 + MOVE_MS, to: "home", show: false },
];
const END = 10300 + MOVE_MS + 300;

/* What the search box types, one after another — Liam's list, 2026-09-19,
   "and so on" extended with two more of the same kind. Each is the OBJECT of
   the search: "Search" itself stays put and only what follows it is typed, so
   the loop never erases the one word that says what the box is for. */
const QUERIES = [
  "an address",
  "a carrier",
  "a parcel number",
  "a surcharge",
  "a dispute",
  "an invoice number",
  "a shop",
  "a credit note",
];

/* A number that counts from zero once `run` turns true, after `delay`. Its
   clock is the first frame's own timestamp, so it cannot go negative. */
function Rise({
  to,
  run,
  delay = 0,
  ms = 1100,
  format,
}: {
  to: number;
  run: boolean;
  delay?: number;
  ms?: number;
  format: (n: number) => string;
}) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    let t0 = -1;
    const tick = (now: number) => {
      if (t0 < 0) t0 = now + delay;
      const p = Math.max(0, Math.min(1, (now - t0) / ms));
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to, delay, ms]);
  return <>{format(v)}</>;
}

/* The resting dashboard: the value itself, no rise. The home hero shows it
   this way from the start (2026-12-05); before that it was where the parked
   3D film (HeroFilm) handed over. */
function Still({ to, format }: { to: number; format: (n: number) => string; run?: boolean; delay?: number; ms?: number }) {
  return <>{format(to)}</>;
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

/* Material icons, 24x24 — the library the rest of the page uses. */
const I = {
  overview: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
  disputes: "M3 18h12v-2H3v2zM3 6v2h18V6H3zm0 7h18v-2H3v2z",
  savings:
    "M14 6V4h-4v2h4zM4 8v11h16V8H4zm16-2c1.11 0 2 .89 2 2v11c0 1.11-.89 2-2 2H4c-1.11 0-2-.89-2-2l.01-11c0-1.11.88-2 1.99-2h4V4c0-1.11.89-2 2-2h4c1.11 0 2 .89 2 2v2h4z",
  documents:
    "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z",
  contact:
    "M12 6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2m0 10c2.7 0 5.8 1.29 6 2H6c.23-.72 3.31-2 6-2m0-12C9.79 4 8 5.79 8 8s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 10c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  search:
    "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  /* Material "person" — the commonly known account glyph, inside a circle */
  person:
    "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
};

function monthLabels(): string[] {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return d.toLocaleString("en-US", { month: "short", year: "numeric" });
  });
}


/* The search box types a query, holds it, erases it letter by letter, and
   types the next — in a loop, with no hard cuts (Liam, 2026-09-19). There is
   no placeholder: "Search anything..." was a stand-in from the Figma, and an
   empty box with a blinking caret reads as a search about to happen.

   The position lives in refs, not in the effect, so pausing (off screen, or
   a background tab) and resuming carries on from the same letter rather than
   restarting — a restart would snap the half-typed text back to one letter.
   Reduced motion gets the first query, complete and still. */
function TypedSearch({ on, still, startFull = false }: { on: boolean; still: boolean; startFull?: boolean }) {
  /* startFull: resting, the box begins with the first query typed out
     ("an address", as the 3D film's last frame showed it), holds, then
     carries on looping. */
  const [text, setText] = useState(still || startFull ? QUERIES[0] : "");
  const q = useRef(0);
  const c = useRef(startFull ? QUERIES[0].length : 0);
  const dir = useRef<1 | -1>(startFull ? -1 : 1);
  const hold = useRef(startFull);
  useEffect(() => {
    if (still) {
      setText(QUERIES[0]);
      return;
    }
    if (!on) return;
    let t = 0;
    const step = () => {
      const word = QUERIES[q.current];
      c.current += dir.current;
      setText(word.slice(0, c.current));
      let wait = dir.current > 0 ? 60 + Math.random() * 45 : 28;
      if (dir.current > 0 && c.current >= word.length) {
        dir.current = -1;
        wait = 1800;
      } else if (dir.current < 0 && c.current <= 0) {
        dir.current = 1;
        q.current = (q.current + 1) % QUERIES.length;
        wait = 500;
      }
      t = window.setTimeout(step, wait);
    };
    t = window.setTimeout(step, hold.current ? 2600 : c.current === 0 ? 700 : 120);
    hold.current = false;
    return () => clearTimeout(t);
  }, [on, still]);
  return (
    <span className={s.searchText}>
      <span className={s.searchVerb}>Search&nbsp;</span>
      {text}
      {!still ? <i className={s.caret} /> : null}
    </span>
  );
}

type HoverKey = null | "kpi" | "total" | `bar${number}`;

export function DashboardDemo({ resting = false }: { resting?: boolean } = {}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<SVGSVGElement>(null);
  const targets = useRef<Partial<Record<Target, Element | null>>>({});
  const [motion, setMotion] = useState(true);
  /* false until the dashboard first comes into view; then everything runs. */
  const [started, setStarted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursor, setCursor] = useState({ ...HOME, show: false });
  const [hover, setHover] = useState<HoverKey>(null);
  const [months] = useState(monthLabels);
  const trend = trendPath(472, 98); // the trend's 472 x 98 box

  /* ⚠️ THE SCALE IS SET BEFORE HYDRATION — 2026-12-05. It was React state
     starting at 1, so until hydration the server HTML was a 1039px box that
     then shrank: hidden behind the 3D film, but a visible jump once the
     dashboard is the first thing on screen. Now:
       - the HEIGHT is CSS (aspect-ratio on .fit), so nothing below moves;
       - the SCALE is a --k custom property, written by FIT_SCRIPT inline as
         the HTML is parsed (before first paint), then kept current here.
     Not pure CSS: tan(atan2(100cqw, 1387px)) is right in Chrome but wrong in
     Safari 18.6 (it read the angle's degrees as radians: scale −2.1 at
     1440px). The cursor's maths reads getBoundingClientRect, so it never
     needs the number. */
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const fit = () => {
      if (el.clientWidth) el.style.setProperty("--k", String(Math.min(1, el.clientWidth / W)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Start once, the first time it is properly on screen. Visibility is also
     tracked for the search box, which is the one thing that keeps moving. */
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMotion(!reduced);
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setStarted(true);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* The walk, once — not when resting (the home hero, since 2026-12-05). */
  useEffect(() => {
    if (!started || !motion || resting) return;
    const aim = (to: Target) => {
      const stage = stageRef.current;
      const el = targets.current[to];
      if (to === "home" || !stage || !el) return HOME;
      const sr = stage.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const k = sr.width / W || 1;
      return {
        x: (r.left + r.width / 2 - sr.left) / k,
        y: (r.top + r.height / 2 - sr.top) / k,
      };
    };
    const timers = WALK.map((st) =>
      window.setTimeout(() => setCursor({ ...aim(st.to), show: st.show }), st.at),
    );

    /* THE HOVER IS WHATEVER IS UNDER THE TIP, every frame, for as long as the
       walk lasts. The cursor itself takes no pointer events, so the element
       found is the one beneath it. */
    let raf = 0;
    let last: HoverKey = null;
    const t0 = performance.now();
    const frame = () => {
      const c = cursorRef.current;
      let key: HoverKey = null;
      if (c && getComputedStyle(c).opacity !== "0") {
        const r = c.getBoundingClientRect();
        const k = (stageRef.current?.getBoundingClientRect().width ?? W) / W;
        /* the arrow's tip sits 4 design px in from the svg's corner */
        const x = r.left + 5 * k;
        const y = r.top + 5 * k;
        const hit = document.elementFromPoint(x, y)?.closest("[data-hover]");
        key = (hit?.getAttribute("data-hover") as HoverKey) ?? null;
      }
      if (key !== last) {
        last = key;
        setHover(key);
      }
      if (performance.now() - t0 < END) raf = requestAnimationFrame(frame);
      else setHover(null);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
    };
  }, [started, motion, resting]);

  const run = started || !motion || resting;
  const Num = resting ? Still : Rise;
  const barMax = 7500;

  return (
    <div
      ref={frameRef}
      className={s.fit}
      aria-label="The client portal: recovered amounts, open disputes and a six-month trend, shown with illustrative figures."
      role="img"
      /* FIT_SCRIPT writes --k into this style before React hydrates */
      suppressHydrationWarning
    >
      <script dangerouslySetInnerHTML={{ __html: FIT_SCRIPT }} />
      <div
        ref={stageRef}
        className={`${s.stage} ${run ? s.run : s.pre} ${resting ? s.still : ""}`}
        style={{ width: W, height: H + REST }}
        aria-hidden="true"
      >
        <div className={s.window} style={{ height: H }} data-dash-window>
          {/* ── sidebar ── */}
          <aside className={s.side}>
            <div className={s.brand}>
              <span className={s.brandMark}>
                <LogoMark height={18} />
              </span>
              <span>
                <span className={s.brandName}>Nordic Logic</span>
                <span className={s.brandSub}>Freight Audit Portal</span>
              </span>
            </div>
            <p className={s.navLabel}>Navigation</p>
            <nav className={s.nav}>
              {(
                [
                  ["Overview", I.overview],
                  ["Disputes", I.disputes],
                  ["Savings", I.savings],
                  ["Documents", I.documents],
                  ["Contact", I.contact],
                ] as const
              ).map(([label, d], i) => (
                <span key={label} className={`${s.navItem} ${i === 0 ? s.navOn : ""}`}>
                  <Icon d={d} />
                  {label}
                </span>
              ))}
            </nav>
            <p className={s.powered}>Powered by Nordic Logic</p>
          </aside>

          {/* ── main ── */}
          <main className={s.main}>
            <header className={s.top}>
              <div>
                <p className={s.company}>Your company</p>
                <p className={s.companySub}>Active Account Overview</p>
              </div>
              <div className={s.topRight}>
                <span className={s.search}>
                  <Icon d={I.search} />
                  <TypedSearch on={motion && visible} still={!motion} startFull={resting} />
                </span>
                <span className={s.profile}>
                  <span className={s.avatar}>
                    <Icon d={I.person} />
                  </span>
                  My profile
                </span>
              </div>
            </header>

            <div className={s.body}>
              <div className={s.kpis}>
                <div
                  data-hover="kpi"
                  ref={(el) => {
                    targets.current.kpi = el;
                  }}
                  className={`${s.card} ${s.kpi} ${hover === "kpi" ? s.lift : ""}`}
                >
                  <p className={s.label}>Recovered this month</p>
                  <p className={s.value}>
                    <Num to={MONTHLY[5]} run={run} delay={BEAT.kpi} format={usd} />
                  </p>
                  <p className={s.caption}>Current billing period</p>
                </div>
                <div className={`${s.card} ${s.kpi}`}>
                  <p className={s.label}>Recovered this week</p>
                  <p className={s.value}>
                    <Num to={THIS_WEEK} run={run} delay={BEAT.kpi + 90} format={usd} />
                  </p>
                  <p className={s.caption}>Last 7 days</p>
                </div>
                <div className={`${s.card} ${s.kpi}`}>
                  <p className={s.label}>Open disputes</p>
                  <p className={s.value}>
                    <Num to={OPEN} run={run} delay={BEAT.kpi + 180} ms={800} format={int} />
                  </p>
                  <p className={s.caption}>Pending or appealed</p>
                </div>
                <div className={`${s.card} ${s.kpi}`}>
                  <p className={s.label}>Last audit</p>
                  <p className={s.value}>Today</p>
                  <p className={s.caption}>As invoices arrive</p>
                </div>
              </div>

              <div className={s.row2}>
                <div className={`${s.card} ${s.total}`}>
                  <p className={s.label}>Recovered to date</p>
                  {/* NO "(Sample data)" LABEL — Liam, 2026-10-02. It sat here
                      from 2026-09-28; it came off because the 3D hero video
                      ends on this exact frame, and the video is an
                      introduction with nothing to hide. The number counts up,
                      so its final width is still reserved (an invisible copy
                      under the live one). */}
                  <p className={s.bigValue}>
                    <span className={s.hold}>
                      <span className={s.holdGhost} aria-hidden="true">
                        {usd(TO_DATE)}
                      </span>
                      <span className={s.holdLive}>
                        <Num to={TO_DATE} run={run} delay={BEAT.total} ms={1400} format={usd} />
                      </span>
                    </span>
                  </p>
                  <p className={s.caption}>Since your first audit</p>
                  <div className={s.trend}>
                    <div className={s.trendAxis}>
                      <span>$36k</span>
                      <span>$24k</span>
                      <span>$12k</span>
                      <span>$0</span>
                    </div>
                    <svg viewBox="0 0 472 98" className={s.trendSvg} preserveAspectRatio="none">
                      {[0, 1, 2, 3].map((g) => (
                        <line key={g} x1="0" x2="472" y1={g * 32.6 + 0.5} y2={g * 32.6 + 0.5} className={s.grid} />
                      ))}
                      <path
                        d={trend.d}
                        className={s.trendLine}
                        pathLength={1}
                        style={{ ["--d" as string]: `${BEAT.total}ms` } as React.CSSProperties}
                      />
                      <circle
                        cx={trend.end.x}
                        cy={trend.end.y}
                        r="5"
                        className={`${s.trendDot} ${hover === "total" ? s.dotOn : ""}`}
                      />
                      {/* The hit area the cursor is read against — larger
                          than the dot, which is only 5 px. */}
                      <circle
                        data-hover="total"
                        ref={(el) => {
                          targets.current.total = el;
                        }}
                        cx={trend.end.x}
                        cy={trend.end.y}
                        r="16"
                        className={s.hit}
                      />
                    </svg>
                    <span className={`${s.tip} ${s.trendTip} ${hover === "total" ? s.tipOn : ""}`}>
                      {usd(TO_DATE)} to date
                    </span>
                  </div>
                </div>

                <div className={`${s.card} ${s.disputes}`}>
                  <p className={s.label}>Disputes this month</p>
                  <div className={s.counts}>
                    {(
                      [
                        ["Filed", FILED],
                        ["Resolved", RESOLVED],
                        ["Open", OPEN],
                      ] as const
                    ).map(([k, v], i) => (
                      <div key={k} className={s.count}>
                        <span className={s.countValue}>
                          <Num
                            to={v}
                            run={run}
                            delay={BEAT.disputes + i * 90}
                            ms={900}
                            format={int}
                          />
                        </span>
                        <span className={s.caption}>{k}</span>
                      </div>
                    ))}
                  </div>
                  <div
                    className={s.split}
                    style={{ ["--d" as string]: `${BEAT.disputes + 200}ms` } as React.CSSProperties}
                  >
                    <span className={s.splitResolved} style={{ flexGrow: RESOLVED }} />
                    <span className={s.splitOpen} style={{ flexGrow: OPEN }} />
                  </div>
                  <div className={s.legend}>
                    <span>
                      <i className={s.keyResolved} />
                      Resolved
                    </span>
                    <span>
                      <i className={s.keyOpen} />
                      Open
                    </span>
                  </div>
                </div>
              </div>

              <div className={`${s.card} ${s.bars}`}>
                <p className={s.label}>6-month recovery trend</p>
                <div className={s.barArea}>
                  <div className={s.barAxis}>
                    <span>$7.5k</span>
                    <span>$5k</span>
                    <span>$2.5k</span>
                    <span>$0</span>
                  </div>
                  <div className={s.barPlot}>
                    {MONTHLY.map((m, i) => (
                      <div key={i} className={s.barCol}>
                        <div className={s.barTrack}>
                          <span
                            data-hover={`bar${i}`}
                            ref={(el) => {
                              if (i >= 3) targets.current[`bar${i}` as Target] = el;
                            }}
                            className={`${s.bar} ${hover === `bar${i}` ? s.barOn : ""}`}
                            style={
                              {
                                height: `${(m / barMax) * 100}%`,
                                ["--d" as string]: `${BEAT.bars + i * 90}ms`,
                              } as React.CSSProperties
                            }
                          >
                            <span
                              className={`${s.tip} ${hover === `bar${i}` ? s.tipOn : ""}`}
                              suppressHydrationWarning
                            >
                              {months[i]} · {usd(m)}
                            </span>
                          </span>
                        </div>
                        <span className={s.barLabel} suppressHydrationWarning>
                          {months[i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>

        {/* ── the cursor: Liam's, from the Figma ── */}
        <svg
          ref={cursorRef}
          className={`${s.cursor} ${cursor.show && motion ? s.cursorOn : ""}`}
          style={{
            transform: `translate(${cursor.x}px, ${cursor.y}px)`,
            transitionDuration: `${MOVE_MS}ms, 300ms`,
          }}
          width="40"
          height="40"
          viewBox="0 0 40 40"
        >
          <path
            d="M4 4 L36 17 L21 21 L16 36 Z"
            fill="#a24fe0"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
