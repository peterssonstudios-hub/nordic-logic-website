"use client";

import { BarChart, LineChart } from "./charts";
import p from "./Portal.module.css";
import s from "./Overview.module.css";
import {
  CUMULATIVE,
  FILED,
  MONTHLY,
  OPEN,
  RESOLVED,
  THIS_WEEK,
  TO_DATE,
  money,
} from "./portalData";

/* ═══ Overview — Emil's portal overview (templates/portal/overview.html) ═══

   Four KPIs; the all-time total with its running line beside the disputes
   card; the six months. Two departures, both Liam's, 2026-12-05:
   - NO RATES. The portal's "Track Record" (approved in 12 months, approval
     rate, approved/rejected bar) is "Disputes this month" — Filed, Resolved,
     Open and the resolved/open bar — the counts the hero has always shown.
   - "Last audit" keeps the hero's caption, "As invoices arrive", not the
     portal's "Next audit tonight at 2:00am": the site never promises a
     nightly audit. */

const LINE_MAX = 30000; // the running line's axis top: $0 / $10k / $20k / $30k
const BAR_MAX = 7500; // the six months' axis top: $0 / $2.5k / $5k / $7.5k

export function Overview({ months }: { months: string[] }) {
  return (
    <div className={s.layout}>
      {/* ── Row 1: four KPIs ── */}
      <div className={p.stats4}>
        <div className={p.stat}>
          <p className={p.statLabel}>Recovered This Month</p>
          <p className={p.statValue}>{money(MONTHLY[MONTHLY.length - 1])}</p>
          <p className={p.sub}>Current billing period</p>
        </div>
        <div className={p.stat}>
          <p className={p.statLabel}>Recovered This Week</p>
          <p className={p.statValue}>{money(THIS_WEEK)}</p>
          <p className={p.sub}>Last 7 days</p>
        </div>
        <div className={p.stat}>
          <p className={p.statLabel}>Open Disputes</p>
          <p className={p.statValue}>{OPEN}</p>
          <p className={p.sub}>Pending or appealed</p>
        </div>
        <div className={p.stat}>
          <p className={p.statLabel}>Last Audit</p>
          <p className={p.statValue}>Today</p>
          <p className={p.sub}>As invoices arrive</p>
        </div>
      </div>

      {/* ── Row 2: the total beside this month's disputes ── */}
      <div className={s.row2}>
        <section className={`${p.card} ${s.total}`}>
          <h2 className={p.cardTitle}>Total recovered all-time</h2>
          <p className={s.big}>{money(TO_DATE)}</p>
          <p className={p.sub}>Since your first audit</p>
          <div className={s.trend}>
            <LineChart
              values={CUMULATIVE}
              labels={months}
              max={LINE_MAX}
              height={98}
              name="Total recovered all-time"
              label={(v) => `${money(v)} to date`}
            />
          </div>
        </section>

        <section className={`${p.card} ${s.record}`}>
          <h2 className={p.cardTitle}>Disputes this month</h2>
          <div className={s.counts}>
            {(
              [
                ["Filed", FILED],
                ["Resolved", RESOLVED],
                ["Open", OPEN],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <span className={s.countValue}>{v}</span>
                <span className={p.sub}>{k}</span>
              </div>
            ))}
          </div>
          <div className={s.split} role="img" aria-label={`${RESOLVED} resolved and ${OPEN} open this month`}>
            <span className={s.won} style={{ flexGrow: RESOLVED }} />
            <span className={s.lost} style={{ flexGrow: OPEN }} />
          </div>
          <div className={s.legend} aria-hidden="true">
            <span>
              <i className={s.won} />
              Resolved
            </span>
            <span>
              <i className={s.lost} />
              Open
            </span>
          </div>
        </section>
      </div>

      {/* ── Row 3: six months ── */}
      <section className={`${p.card} ${s.bars}`}>
        <h2 className={p.cardTitle}>6-Month Recovery Trend</h2>
        <BarChart values={MONTHLY} labels={months} max={BAR_MAX} height={230} name="6-month recovery trend" />
      </section>
    </div>
  );
}
