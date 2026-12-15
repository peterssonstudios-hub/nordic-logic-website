"use client";

import { useMemo } from "react";
import { BarChart, LineChart } from "./charts";
import p from "./Portal.module.css";
import s from "./Savings.module.css";
import { CUMULATIVE, MONTHLY, TO_DATE, money } from "./portalData";
import { getDisputes } from "./portalDisputes";

/* ═══ Savings — Emil's portal savings page (templates/portal/savings.html) ═══

   The two headline totals; the running total beside the months; Recovery by
   Issue Type. Liam, 2026-12-05: no "FedEx vs UPS" comparison — its figures
   would be new claims. The health-score chart is Emil's only when a client
   has scores, and the hero's client has none.

   Every figure adds up with the rest of the hero: the totals and both charts
   are dashboardFigures' six months; the issue types are the approved
   disputes on the Disputes page, grouped. */

const LINE_MAX = 30000;
const BAR_MAX = 7500;

export function Savings({ months }: { months: string[] }) {
  const now = new Date();
  const year = now.getFullYear();

  /* This year: the months of the six that fall in it. */
  const thisYear = MONTHLY.reduce((a, m, i) => {
    const d = new Date(year, now.getMonth() - (MONTHLY.length - 1 - i), 1);
    return d.getFullYear() === year ? a + m : a;
  }, 0);

  const byType = useMemo(() => {
    const t = new Map<string, number>();
    for (const d of getDisputes()) if (d.status === "APPROVED") t.set(d.category, (t.get(d.category) ?? 0) + d.claimed);
    const total = [...t.values()].reduce((a, v) => a + v, 0);
    return [...t.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, amt]) => ({ name, amt, pct: Math.round((1000 * amt) / total) / 10 }));
  }, []);

  return (
    <div className={s.stack}>
      {/* ── Headline numbers ── */}
      <div className={s.headline}>
        <div className={p.stat}>
          <p className={p.statLabel}>All-Time Recovered</p>
          <p className={`${p.statValue} ${s.heroVal}`}>{money(TO_DATE)}</p>
          <p className={p.sub}>Since your first audit</p>
        </div>
        <div className={p.stat}>
          <p className={p.statLabel}>This Year</p>
          <p className={`${p.statValue} ${s.heroVal}`}>{money(Math.round(thisYear * 100) / 100)}</p>
          <p className={p.sub}>{year}</p>
        </div>
      </div>

      {/* ── Charts side by side ── */}
      <div className={s.grid2}>
        <section className={p.card}>
          <h2 className={p.cardTitle}>Cumulative Savings Over Time</h2>
          <LineChart
            values={CUMULATIVE}
            labels={months}
            max={LINE_MAX}
            height={232}
            name="Cumulative savings over time"
            xLabels
            label={(v) => `${money(v)} to date`}
          />
        </section>
        <section className={p.card}>
          <h2 className={p.cardTitle}>Monthly Recovery</h2>
          <BarChart values={MONTHLY} labels={months} max={BAR_MAX} height={232} width="70%" name="Monthly recovery" />
        </section>
      </div>

      {/* ── Recovery by issue type ── */}
      <section className={p.card}>
        <h2 className={p.cardTitle}>Recovery by Issue Type</h2>
        <div>
          {byType.map((c) => (
            <div key={c.name} className={s.catRow}>
              <div>{c.name}</div>
              <div className={s.track} aria-hidden="true">
                <div className={s.fill} style={{ width: `${c.pct}%` }} />
              </div>
              <div className={s.meta}>
                <span className={s.amt}>{money(Math.round(c.amt * 100) / 100)}</span>
                <span className={s.pct}>{c.pct}%</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
