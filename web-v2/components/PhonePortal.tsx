import s from "./PhonePortal.module.css";
import { LogoMark } from "./Logo";
import { FILED, MONTHLY, OPEN, RESOLVED, THIS_WEEK, TO_DATE, int, sparkPath, usd } from "./dashboardFigures";

/* ═══════════ The portal at phone width — still, under the hero ═══════════

   Liam, 2026-12-05: the hero opens on the still dashboard, no 3D intro; on a
   phone, a crop of the dashboard. This is the phone portal sketched and
   approved on 2026-10-04 as the 3D film's phone ending (lib/scene3d/hero.ts,
   358 × 408 design px), now plain HTML: the onyx bar, "Recovered to date",
   this month and this week, and this month's disputes.

   ⚠️ A CROP, NOT A MINIATURE. The full dashboard came off phones on
   2026-09-20 because scaled to 335px it is unreadable. This is laid out at
   phone width at real type sizes and never scaled.

   No JavaScript: a server component, so it is final on first paint. Every
   figure comes from dashboardFigures.ts, shared with DashboardDemo. */

const SPARK_W = 300;
const SPARK_H = 24;

export function PhonePortal() {
  return (
    <div
      data-phone-portal
      className={s.portal}
      role="img"
      aria-label="The client portal: recovered amounts, open disputes and a six-month trend, shown with illustrative figures."
    >
      <div aria-hidden="true">
        <div className={s.bar}>
          <span className={s.mark}>
            <LogoMark height={15} />
          </span>
          <span>
            <span className={s.name}>Nordic Logic</span>
            <span className={s.sub}>Freight Audit Portal</span>
          </span>
        </div>

        <div className={s.body}>
          <div className={`${s.card} ${s.total}`}>
            <p className={s.label}>Recovered to date</p>
            <p className={s.big}>{usd(TO_DATE)}</p>
            <p className={s.caption}>Since your first audit</p>
            <svg
              className={s.spark}
              viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
              preserveAspectRatio="none"
            >
              <line x1="0" x2={SPARK_W} y1={SPARK_H} y2={SPARK_H} className={s.base} />
              <path d={sparkPath(SPARK_W, SPARK_H)} className={s.line} />
            </svg>
          </div>

          <div className={s.kpis}>
            <div className={s.card}>
              <p className={`${s.label} ${s.small}`}>Recovered this month</p>
              <p className={s.value}>{usd(MONTHLY[5])}</p>
              <p className={s.caption}>Current billing period</p>
            </div>
            <div className={s.card}>
              <p className={`${s.label} ${s.small}`}>Recovered this week</p>
              <p className={s.value}>{usd(THIS_WEEK)}</p>
              <p className={s.caption}>Last 7 days</p>
            </div>
          </div>

          <div className={s.card}>
            <p className={s.label}>Disputes this month</p>
            <div className={s.counts}>
              {(
                [
                  ["Filed", FILED],
                  ["Resolved", RESOLVED],
                  ["Open", OPEN],
                ] as const
              ).map(([k, v]) => (
                <span key={k} className={s.count}>
                  <span className={s.countValue}>{int(v)}</span>
                  <span className={s.caption}>{k}</span>
                </span>
              ))}
            </div>
            <div className={s.split}>
              <span className={s.resolved} style={{ flexGrow: RESOLVED }} />
              <span className={s.open} style={{ flexGrow: OPEN }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
