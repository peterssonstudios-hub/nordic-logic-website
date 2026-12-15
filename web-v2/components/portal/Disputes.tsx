"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import p from "./Portal.module.css";
import s from "./Disputes.module.css";
import { money } from "./portalData";
import { fdate, getDisputes, type Dispute } from "./portalDisputes";

/* ═══ Disputes — Emil's portal Dispute Tracker (templates/portal/disputes.html) ═══

   Currently Active beside Track Record, then the whole list with its filters.
   Everything on it works, because none of it sends anything: the period
   switch, the status filter, the search, Clear.

   NO RATES (Liam, 2026-12-05): Track Record's middle box, "Approval Rate", is
   "Rejected" — a count, like the two beside it. The rows are made from the
   site's figures in portalDisputes.ts. One carrier (FedEx), so Emil's copy
   stands as written. No follow-up flags: nothing has been pending 30 days. */

type Period = "all" | "year" | "3months";

export function Disputes({ query, onQueryUsed }: { query: string; onQueryUsed: () => void }) {
  const rows = useMemo(() => getDisputes(), []);
  const [period, setPeriod] = useState<Period>("all");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState(query);
  const tableRef = useRef<HTMLDivElement>(null);
  /* ~700 rows is ~5,000 nodes: one 75ms block on the click. The first rows
     come with the page, the rest a slice per frame after it has painted. */
  const [limit, setLimit] = useState(40);
  useEffect(() => {
    if (limit >= rows.length) return;
    const raf = requestAnimationFrame(() => setLimit((l) => l + 120));
    return () => cancelAnimationFrame(raf);
  }, [limit, rows.length]);

  /* The top bar's search lands here, on the results (as ?q= does in Emil's). */
  useEffect(() => {
    if (!query) return;
    setSearch(query);
    /* the portal's own scroll, not the page's: scrollIntoView would move the
       whole site too. offsetTop is layout px, so the hero's scale is moot. */
    const el = tableRef.current;
    const box = el?.closest<HTMLElement>("[data-native-scroll]");
    if (el && box) box.scrollTop = el.offsetTop - 16;
    onQueryUsed();
  }, [query, onQueryUsed]);

  const pending = rows.filter((d) => d.status === "PENDING");
  const beingClaimed = pending.reduce((a, d) => a + d.claimed, 0);

  const record = useMemo(() => {
    const now = new Date();
    const cut = new Date(now);
    cut.setMonth(cut.getMonth() - 3);
    let won = 0;
    let lost = 0;
    for (const d of rows) {
      if (!d.resolved) continue;
      const ok =
        period === "all" ||
        (period === "year" && d.resolved.getFullYear() === now.getFullYear()) ||
        (period === "3months" && d.resolved >= cut);
      if (!ok) continue;
      if (d.status === "APPROVED") won++;
      else lost++;
    }
    return { won, lost, total: won + lost };
  }, [rows, period]);

  const q = search.trim().toLowerCase();
  const shown = rows.filter(
    (d: Dispute) =>
      (!status || d.status === status) &&
      (!q || `${d.tracking} ${d.category}`.toLowerCase().includes(q)),
  );
  const n = rows.length.toLocaleString("en-US");

  return (
    <div>
      <div className={s.summary}>
        {/* ── Currently Active ── */}
        <section>
          <div className={s.hdRow}>
            <h2 className={p.cardTitle}>Currently Active</h2>
          </div>
          <div className={s.grid2}>
            <div className={p.stat}>
              <p className={p.statLabel}>In Progress</p>
              <p className={p.statValue}>{pending.length.toLocaleString("en-US")}</p>
              <p className={p.sub}>Awaiting FedEx response</p>
            </div>
            <div className={p.stat}>
              <p className={p.statLabel}>Being Claimed</p>
              <p className={p.statValue}>{money(beingClaimed)}</p>
              <p className={p.sub}>Total pending with FedEx</p>
            </div>
          </div>
          <p className={s.note}>
            These disputes are with FedEx now and typically resolve within 2 to 4 weeks. It is normal for recently
            filed disputes to show as pending.
          </p>
        </section>

        {/* ── Track Record ── */}
        <section>
          <div className={s.hdRow}>
            <h2 className={p.cardTitle}>Track Record</h2>
            <label className="sr-only" htmlFor="hp-track">
              Track record period
            </label>
            <select
              id="hp-track"
              className={s.select}
              value={period}
              onChange={(e) => setPeriod(e.target.value as Period)}
            >
              <option value="all">All Time</option>
              <option value="year">This Year</option>
              <option value="3months">Last 3 Months</option>
            </select>
          </div>
          <div className={s.grid3} aria-live="polite">
            <div className={p.stat}>
              <p className={p.statLabel}>Disputes Won</p>
              <p className={p.statValue}>{record.won.toLocaleString("en-US")}</p>
              <p className={p.sub}>Approved by FedEx</p>
            </div>
            <div className={p.stat}>
              <p className={p.statLabel}>Rejected</p>
              <p className={p.statValue}>{record.lost.toLocaleString("en-US")}</p>
              <p className={p.sub}>Declined by FedEx</p>
            </div>
            <div className={p.stat}>
              <p className={p.statLabel}>Total Reviewed</p>
              <p className={p.statValue}>{record.total.toLocaleString("en-US")}</p>
              <p className={p.sub}>Decided disputes</p>
            </div>
          </div>
        </section>
      </div>

      {/* ── The table, in one card with its filters ── */}
      <div ref={tableRef} className={`${p.card} ${s.tableCard}`}>
        <div className={s.filters}>
          <label className="sr-only" htmlFor="hp-status">
            Status
          </label>
          <select id="hp-status" className={s.select} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <label className="sr-only" htmlFor="hp-search">
            Search disputes
          </label>
          <input
            id="hp-search"
            type="search"
            className={s.search}
            placeholder="Search tracking # or category…"
            autoComplete="off"
            spellCheck={false}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            type="button"
            className={s.clear}
            onClick={() => {
              setStatus("");
              setSearch("");
            }}
          >
            Clear
          </button>
          <span className={s.count} aria-live="polite">
            {shown.length === rows.length
              ? `${n} disputes`
              : `Showing ${shown.length.toLocaleString("en-US")} of ${n}`}
          </span>
        </div>

        <table className={s.table}>
          <thead>
            <tr>
              <th>Tracking #</th>
              <th>Category</th>
              <th className={s.right}>Claimed</th>
              <th>Status</th>
              <th>Filed</th>
              <th>Resolved</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {shown.slice(0, limit).map((d) => (
              <tr key={d.tracking}>
                <td className={s.tracking}>{d.tracking}</td>
                <td className={s.nowrap}>{d.category}</td>
                <td className={s.amount}>{money(d.claimed)}</td>
                <td>
                  <span className={`${s.badge} ${s[d.status]}`}>{d.status}</span>
                </td>
                <td className={s.date}>{fdate(d.filed)}</td>
                <td className={s.date}>{fdate(d.resolved)}</td>
                <td className={s.notes} title={d.notes || undefined}>
                  {d.notes || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className={s.none}>No disputes match these filters.</p>}
      </div>
    </div>
  );
}
