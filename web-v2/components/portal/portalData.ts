/* ═══════════ The hero portal's figures ═══════════

   Every number the hero portal shows comes from dashboardFigures.ts — the
   figures the site already uses (the old DashboardDemo and the phone's
   PhonePortal) — or is added up from them here. NO RATES (Liam, 2026-12-05):
   where Emil's portal shows an approval rate, the hero shows counts. */

import { FILED, MONTHLY, OPEN, RESOLVED, THIS_WEEK, TO_DATE } from "../dashboardFigures";

export { FILED, MONTHLY, OPEN, RESOLVED, THIS_WEEK, TO_DATE };

/** The running total at the end of each of the six months. The site's six
    months add up to the whole of "Recovered to date", so the line starts at
    the first month and ends exactly on the total. */
export const CUMULATIVE: readonly number[] = MONTHLY.reduce<number[]>((acc, m) => {
  acc.push(Math.round(((acc[acc.length - 1] ?? 0) + m) * 100) / 100);
  return acc;
}, []);

/** "Jul 2026" … this month, the last six calendar months. */
export function monthLabels(now = new Date()): string[] {
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return d.toLocaleString("en-US", { month: "short", year: "numeric" });
  });
}

/** $1,248.60 — the portal's money format, in the site's dollars. */
export const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** $1.2k on an axis, $800 under a thousand — the portal's axisMoney. */
export const axisMoney = (n: number) =>
  Math.abs(n) >= 1000 ? `$${(Math.round((n / 100)) / 10).toLocaleString("en-US")}k` : `$${Math.round(n)}`;
