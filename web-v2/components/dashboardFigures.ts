/* ═══════════ The client portal's figures — one source ═══════════

   The desktop DashboardDemo and the phone's PhonePortal show the same
   portal, so they read the same numbers from here (2026-12-05). Illustrative
   figures, no rates — see DashboardDemo's header. */

/* Scaled up ~5x on 2026-09-28 — Emil: the old figures (€6,028 to date) looked
   "a bit low and sad". Roughly €30k to date, deliberately not a round number,
   and every other figure moves with it: the week is about a quarter of the
   month, disputes grow with the money at a similar value per dispute, and the
   axes are exact thirds of their maxima. */
export const MONTHLY: readonly number[] = [4215.6, 5480.35, 3160.8, 4870.25, 5795.4, 6284.9];
export const TO_DATE = Math.round(MONTHLY.reduce((a, b) => a + b, 0) * 100) / 100;
export const THIS_WEEK = 1586.2;
export const FILED = 186;
export const RESOLVED = 139;
export const OPEN = FILED - RESOLVED;

/* $ since 2026-10-04 (Liam): the company works in the US, UK and Ireland, and
   the hero's invoice — whose findings land in "Recovered to date" — is a US
   FedEx invoice. Same figures, in dollars. */
export const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const int = (n: number) => String(Math.round(n));

/** The cumulative trend for "Recovered to date" in a w x h box, topped at
    $36,000 (the axis' top), each segment a bezier through its midpoint. */
export function trendPath(w: number, h: number): { d: string; end: { x: number; y: number } } {
  const max = 36000;
  let run = 0;
  const pts = [{ x: 0, y: h }].concat(
    MONTHLY.map((m) => {
      run += m;
      return { x: 0, y: h - (run / max) * h };
    }),
  );
  const xs = pts.map((p, i) => ({ ...p, x: (i / (pts.length - 1)) * w }));
  let d = `M${xs[0].x} ${xs[0].y}`;
  for (let i = 1; i < xs.length; i++) {
    const a = xs[i - 1];
    const b = xs[i];
    const cx = (a.x + b.x) / 2;
    d += ` C ${cx} ${a.y}, ${cx} ${b.y}, ${b.x} ${b.y}`;
  }
  return { d, end: xs[xs.length - 1] };
}

/** The same curve as a bare path, for the phone's spark line. */
export const sparkPath = (w: number, h: number) => trendPath(w, h).d;
