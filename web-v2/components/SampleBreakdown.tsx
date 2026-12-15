"use client";

import { useEffect, useRef, useState } from "react";
import s from "./SampleBreakdown.module.css";

/* ═══════════ The hero visual — a sample audit, running ═══════════

   MOCK, branch claude/hero-sample-breakdown, 2026-09-19. Liam: invoices
   scrolling upward without end, overcharges noticed as they pass, the total
   rolling up with each one. Settled with him before building:

   1. THE TOTAL RESETS EVERY CYCLE. Each cycle climbs to the sample's $117.77
      and rolls back to zero as the next batch begins. A total that climbed
      forever would be an invented figure, on a page whose subject is
      invented figures.
   2. THE SCAN CATCHES THE FIVE FINDINGS THE PAGE ALREADY SHOWS as specimens
      in "Where the money hides" — same tracking numbers, same amounts. No
      new overcharge exists only here.
   3. CLEAN LINES SCROLL, BUT NOTHING COUNTS THEM. There is no "lines
      checked" and no percentage: the ratio of clean to flagged lines on
      screen is choreography, not a rate, and stating a rate would be the
      unsourced claim the calculator's disclaimer exists to avoid.
   4. ONE FEED. It was labelled "Sample" permanently until 2026-09-19, when
      Liam removed the chip: a scrolling invoice feed on a marketing page
      cannot be mistaken for the reader's own data. Points 1-3 still hold,
      and they are what keeps it honest now that the label is gone.

   ⚠️ TWO PAGE CONVENTIONS ARE BROKEN HERE ON PURPOSE, at Liam's direction:
   the page's figures play once (looping was the Why cards' signature), and
   its numbers do not count up. The hero is the one place both now happen.

   Reduced motion gets the still — the same five findings, listed. */

type Line = {
  desc: string;
  ref: string;
  billed: string;
  /** set on an overcharge: what the scan finds */
  over?: number | "disputable";
  finding?: string;
};

/* Clean lines are sample invoice lines in the specimens' own style. The five
   overcharges sit among them; the last seven lines of the cycle are clean, so
   when the feed starts — pre-filled above the scan line — nothing already
   flagged is on screen with the total at zero. */
const CYCLE: Line[] = [
  { desc: "Transportation charge", ref: "UPS · 1Z 84F 2Y0 03 4421 7730", billed: "$38.20" },
  { desc: "Fuel surcharge 19.5%", ref: "UPS · 1Z 84F 2Y0 03 4421 7730", billed: "$7.45" },
  { desc: "Billed weight 18.2 kg", ref: "FedEx · 7742 8891 0043", billed: "$61.40", over: 25.98, finding: "Dimensional weight" },
  { desc: "Transportation charge", ref: "DHL · 4729 1811 02", billed: "$52.10" },
  { desc: "Remote area delivery", ref: "DHL · 4729 1811 02", billed: "$12.40" },
  { desc: "Fuel surcharge 27.5%", ref: "DHL · 4729 1803 56", billed: "$40.87", over: 11.89, finding: "Fuel surcharge" },
  { desc: "Transportation charge", ref: "FedEx · 7742 8891 0107", billed: "$44.90" },
  { desc: "Signature required", ref: "FedEx · 7742 8891 0107", billed: "$5.20" },
  { desc: "Transportation charge", ref: "FedEx · 7742 8891 0043", billed: "$61.40", over: 61.4, finding: "Duplicate charge" },
  { desc: "Transportation charge", ref: "UPS · 1Z 84F 2Y0 03 5518 2204", billed: "$29.75" },
  { desc: "Address correction", ref: "Kolonihavevej 12, København", billed: "$18.50", over: 18.5, finding: "Address correction" },
  { desc: "Fuel surcharge 19.5%", ref: "UPS · 1Z 84F 2Y0 03 5518 2204", billed: "$5.80" },
  { desc: "Residential surcharge", ref: "Havneholmen 25, København", billed: "$6.95", over: "disputable", finding: "Residential surcharge" },
  { desc: "Transportation charge", ref: "DHL · 4729 1820 77", billed: "$47.30" },
  { desc: "Saturday delivery", ref: "DHL · 4729 1820 77", billed: "$15.00" },
  { desc: "Transportation charge", ref: "FedEx · 7742 8891 0214", billed: "$33.60" },
  { desc: "Fuel surcharge 19.5%", ref: "FedEx · 7742 8891 0214", billed: "$6.55" },
  { desc: "Transportation charge", ref: "UPS · 1Z 84F 2Y0 03 6630 9912", billed: "$41.15" },
  { desc: "Declared value", ref: "UPS · 1Z 84F 2Y0 03 6630 9912", billed: "$3.00" },
  { desc: "Transportation charge", ref: "DHL · 4729 1834 18", billed: "$58.90" },
];

/* Exported: "How it works" card three shows three of these as open disputes,
   so the parcels and error types a reader meets in the hero's breakdown are
   the same ones they meet in the portal. One source. */
export const FINDINGS = CYCLE.filter((l) => l.over !== undefined);
const TOTAL = FINDINGS.reduce((sum, l) => sum + (typeof l.over === "number" ? l.over : 0), 0);

const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** px per second the feed rises */
const SPEED = 52;
/** where a line is "read", as a fraction of the window's height. There is no
    drawn scan bar — Liam removed it, 2026-09-19 — so this is only the moment
    a line reacts. */
const SCAN_AT = 0.62;

/* ── the rolling total ──────────────────────────────────────────────────────
   An odometer: each digit is a column of 0-9 translated to its value, so a
   change ROLLS the column rather than swapping the glyph. Digits are keyed
   from the RIGHT, so the cents stay the cents as the number gains a digit on
   the left. */
function Rolling({ value }: { value: number }) {
  const text = usd(value);
  const chars = text.split("");
  return (
    <span className={s.odometer} aria-hidden="true">
      {chars.map((ch, i) => {
        const key = chars.length - i;
        if (!/\d/.test(ch)) {
          return (
            <span key={`c${key}`} className={s.odoStatic}>
              {ch}
            </span>
          );
        }
        return (
          <span key={`d${key}`} className={s.odoDigit}>
            <span
              className={s.odoStrip}
              style={{ transform: `translateY(${-Number(ch) * 10}%)` }}
            >
              {"0123456789".split("").map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function Still() {
  return (
    <>
      <ol className={s.stillRows}>
        {FINDINGS.map((f) => (
          <li key={f.finding} className={`${s.line} ${s.flagged}`}>
            <span className={s.what}>
              <span className={s.desc}>{f.finding}</span>
              <span className={s.ref}>{f.ref}</span>
            </span>
            <span className={s.found}>
              {typeof f.over === "number" ? usd(f.over) : <span className={s.pending}>Disputable</span>}
            </span>
          </li>
        ))}
      </ol>
      <footer className={s.foot}>
        <span>{FINDINGS.length} findings</span>
        <span className={s.totalStatic}>{usd(TOTAL)}</span>
      </footer>
    </>
  );
}

export function SampleBreakdown() {
  const [motion, setMotion] = useState<boolean | null>(null);
  const [total, setTotal] = useState(0);
  const [found, setFound] = useState(0);

  const windowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!motion) return;
    const win = windowRef.current;
    const track = trackRef.current;
    if (!win || !track) return;
    const rows = Array.from(track.children) as HTMLElement[];
    const n = CYCLE.length;
    const rowH = rows[0].offsetHeight;
    const cycleH = rowH * n;
    const scanY = win.clientHeight * SCAN_AT;

    /* Pre-filled: the second copy's first line starts ON the scan line, so
       the window opens full, with the end of a clean stretch above it. */
    let offset = cycleH - scanY;
    let last = performance.now();
    let running = 0;
    let caught = 0;
    /* Lines already above the scan line when the feed opens are marked
       scanned WITHOUT being counted — they are the end of a previous batch
       (all clean, see CYCLE), and counting them would open the total at a
       number with no visible findings behind it. */
    const scanned = rows.map((_, k) => k * rowH - offset + rowH / 2 < scanY);
    rows.forEach((row, k) => row.classList.toggle(s.scanned, scanned[k]));
    track.style.transform = `translate3d(0, ${-offset}px, 0)`;
    let raf = 0;
    let visible = true;

    const frame = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      offset += SPEED * dt;
      /* Wrap as the second copy reaches the top, while it still fills the
         window below the scan line — wrapping later left the lower window
         empty for a stretch. The first copy then stands exactly where the
         second was, so the jump is invisible and nothing is counted twice:
         lines already past the scan line stay past. */
      if (offset >= cycleH) offset -= cycleH;
      track.style.transform = `translate3d(0, ${-offset}px, 0)`;

      rows.forEach((row, k) => {
        const mid = k * rowH - offset + rowH / 2;
        const past = mid < scanY;
        if (past === scanned[k]) return;
        scanned[k] = past;
        row.classList.toggle(s.scanned, past);
        if (!past) return;
        const line = CYCLE[k % n];
        /* A new batch starts: the total rolls back to zero. */
        if (k % n === 0) {
          running = 0;
          caught = 0;
          setTotal(0);
          setFound(0);
        }
        if (line.over !== undefined) {
          caught += 1;
          if (typeof line.over === "number") running += line.over;
          setTotal(Math.round(running * 100) / 100);
          setFound(caught);
        }
      });
      if (visible) raf = requestAnimationFrame(frame);
    };

    /* Pause while off screen or in a background tab — an endless loop has no
       business running where nobody can see it. */
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting && !document.hidden;
      if (visible && !was) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(win);
    const onVis = () => {
      const was = visible;
      visible = !document.hidden;
      if (visible && !was) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [motion]);

  return (
    <figure className={s.report} aria-label="Sample audit breakdown">
      <header className={s.head}>
        <p className={s.title}>Audit breakdown</p>
        {/* "Sample data" in the figure's own reference type, so it reads
            as part of the card — Emil's notes, Liam 2026-09-28. */}
        <span className={s.ref}>Sample data</span>
      </header>

      {motion === false ? (
        <Still />
      ) : (
        <>
          <div ref={windowRef} className={s.window} aria-hidden="true">
            <div ref={trackRef} className={s.track}>
              {[...CYCLE, ...CYCLE].map((l, k) => (
                <div
                  key={k}
                  className={`${s.line} ${l.over !== undefined ? s.flagged : ""}`}
                >
                  <span className={s.what}>
                    <span className={s.desc}>
                      <span className={s.descBefore}>{l.desc}</span>
                      {l.finding ? <span className={s.descAfter}>{l.finding}</span> : null}
                    </span>
                    <span className={s.ref}>{l.ref}</span>
                  </span>
                  <span className={s.amounts}>
                    <span className={s.billed}>{l.billed}</span>
                    {l.over !== undefined ? (
                      <span className={s.found}>
                        {typeof l.over === "number" ? (
                          `+${usd(l.over)}`
                        ) : (
                          <span className={s.pending}>Disputable</span>
                        )}
                      </span>
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <footer className={s.foot}>
            <span>
              {found} {found === 1 ? "finding" : "findings"}
            </span>
            <span className={s.total}>
              <Rolling value={total} />
              <span className="sr-only">{usd(TOTAL)} found in this sample</span>
            </span>
          </footer>
        </>
      )}
    </figure>
  );
}
