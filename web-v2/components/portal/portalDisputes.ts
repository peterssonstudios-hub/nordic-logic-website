/* ═══════════ The hero portal's disputes — made from the site's figures ═══════════

   The Disputes page needs rows, and the site has only totals. These rows are
   generated (seeded, so every visit sees the same list) so that they ADD UP
   to what the rest of the hero says:
     - the approved amounts resolved in each of the six months sum exactly to
       that month's MONTHLY figure, so all of them sum to TO_DATE;
     - this month: RESOLVED (139) decided, OPEN (47) still pending — the
       pending ones are the only open disputes, as Overview's "Open disputes"
       says.
   One carrier, FedEx — the hero's invoice is a US FedEx invoice — so Emil's
   copy ("Awaiting FedEx response") reads as he wrote it.

   Categories and their mix are Emil's demo data's (Tommy's Butcher, 1,304
   disputes); amounts are in the ranges each kind of error runs to. */

import { MONTHLY, OPEN, RESOLVED } from "./portalData";

export type Status = "PENDING" | "APPROVED" | "REJECTED";

export type Dispute = {
  tracking: string;
  category: string;
  claimed: number;
  status: Status;
  filed: Date;
  resolved: Date | null;
  notes: string;
};

/* Emil's categories, weighted by how often they appear in his demo data,
   with the claim range each one runs to. */
const CATS: [name: string, weight: number, lo: number, hi: number][] = [
  ["DIM Weight Error", 389, 8, 140],
  ["Contracted Rate Error", 247, 5, 220],
  ["Surcharge Error", 236, 2, 60],
  ["Residential Misclassification", 167, 4.5, 6.8],
  ["Late Delivery", 112, 12, 180],
  ["Duplicate Charge", 68, 15, 250],
  ["Address Correction", 58, 18, 23.5],
  ["Service Mismatch", 27, 10, 90],
];
const CAT_TOTAL = CATS.reduce((a, c) => a + c[1], 0);

/** A small seeded generator (mulberry32): the same list on every visit. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cents = (n: number) => Math.round(n * 100) / 100;
const DAY = 86400000;

/** Average approved claim: this month's recovered over this month's approved. */
const THIS_MONTH_APPROVED = 118; // of RESOLVED (139); the other 21 rejected
const AVG = MONTHLY[MONTHLY.length - 1] / THIS_MONTH_APPROVED;

export function makeDisputes(now = new Date()): Dispute[] {
  const r = rng(20261205);
  const pick = () => {
    let x = r() * CAT_TOTAL;
    for (const c of CATS) if ((x -= c[1]) < 0) return c;
    return CATS[0];
  };
  const raw = () => {
    const c = pick();
    return { category: c[0], claimed: c[2] + (c[3] - c[2]) * Math.pow(r(), 1.6) };
  };
  const tracking = () => `7${String(Math.floor(r() * 9e10) + 1e10).padStart(11, "0")}`;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const rows: Dispute[] = [];

  for (let m = 0; m < MONTHLY.length; m++) {
    const last = m === MONTHLY.length - 1;
    const start = new Date(now.getFullYear(), now.getMonth() - (MONTHLY.length - 1 - m), 1);
    const end = last ? today : new Date(start.getFullYear(), start.getMonth() + 1, 0);
    const span = Math.max(1, Math.round((end.getTime() - start.getTime()) / DAY) + 1);
    const resolvedOn = () => new Date(start.getTime() + Math.floor(r() * span) * DAY);

    const approved = last ? THIS_MONTH_APPROVED : Math.round(MONTHLY[m] / AVG);
    const rejected = last ? RESOLVED - THIS_MONTH_APPROVED : Math.round(approved * 0.18);

    /* approved: drawn, then scaled so the month adds up to MONTHLY[m] */
    const drawn = Array.from({ length: approved }, raw);
    const sum = drawn.reduce((a, d) => a + d.claimed, 0);
    let total = 0;
    drawn.forEach((d) => {
      d.claimed = Math.max(1, cents((d.claimed * MONTHLY[m]) / sum));
      total += d.claimed;
    });
    const big = drawn.reduce((a, d) => (d.claimed > a.claimed ? d : a), drawn[0]);
    big.claimed = cents(big.claimed + MONTHLY[m] - total);

    for (const d of drawn) {
      const res = resolvedOn();
      rows.push({
        tracking: tracking(),
        ...d,
        status: "APPROVED",
        filed: new Date(res.getTime() - (8 + Math.floor(r() * 19)) * DAY),
        resolved: res,
        notes: "",
      });
    }
    for (let i = 0; i < rejected; i++) {
      const d = raw();
      const res = resolvedOn();
      rows.push({
        tracking: tracking(),
        category: d.category,
        claimed: cents(d.claimed),
        status: "REJECTED",
        filed: new Date(res.getTime() - (8 + Math.floor(r() * 19)) * DAY),
        resolved: res,
        notes: "",
      });
    }
  }

  /* still with FedEx: filed in the last three weeks */
  for (let i = 0; i < OPEN; i++) {
    const d = raw();
    rows.push({
      tracking: tracking(),
      category: d.category,
      claimed: cents(d.claimed),
      status: "PENDING",
      filed: new Date(today.getTime() - Math.floor(r() * 21) * DAY),
      resolved: null,
      notes: i % 4 === 0 ? "Awaiting FedEx response." : "",
    });
  }

  return rows.sort((a, b) => b.filed.getTime() - a.filed.getTime());
}

/** The list, made once per day and shared by Disputes and Savings. */
let cache: { day: string; rows: Dispute[] } | null = null;
export function getDisputes(now = new Date()): Dispute[] {
  const day = now.toDateString();
  if (!cache || cache.day !== day) cache = { day, rows: makeDisputes(now) };
  return cache.rows;
}

/** "Oct 21, 2025" — the portal's date format. */
export const fdate = (d: Date | null) =>
  d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
