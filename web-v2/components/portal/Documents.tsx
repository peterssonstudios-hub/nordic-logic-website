"use client";

import { useMemo } from "react";
import { Icon } from "./icons";
import p from "./Portal.module.css";
import s from "./Documents.module.css";
import { MONTHLY } from "./portalData";
import { getDisputes } from "./portalDisputes";

/* ═══ Documents — Emil's portal documents page (templates/portal/documents.html) ═══

   Copy as Emil wrote it. Nothing is generated or downloaded: the selects
   open and change, the buttons hover and do nothing.

   What the hero's client has, worked out from the same six months as the
   rest of the hero (so it stays true as the months move on):
   - a quarterly report for every quarter that falls wholly inside those
     months and has ended (generated two days after it closes);
   - a tax package for a year only once January 2nd of the next year has
     passed — Emil's packages are made then. Until that day the page shows
     his own empty state. */

const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];

const pad = (n: number) => String(n).padStart(2, "0");

export function Documents() {
  const now = new Date();
  /* Emil: years = this year and the three before it */
  const years = [0, 1, 2, 3].map((i) => now.getFullYear() - i);

  const { reports, packages } = useMemo(() => {
    const today = new Date();
    const first = new Date(today.getFullYear(), today.getMonth() - (MONTHLY.length - 1), 1);
    const disputes = getDisputes(today);

    /* quarterly reports, newest first */
    const reports: { label: string; generated: string; size: string }[] = [];
    for (let y = today.getFullYear(); y >= first.getFullYear(); y--) {
      for (let q = 3; q >= 0; q--) {
        const start = new Date(y, q * 3, 1);
        const end = new Date(y, q * 3 + 3, 1); // the day after it closes
        const made = new Date(y, q * 3 + 3, 2, 9, 14);
        if (start < first || made > today) continue;
        const n = disputes.filter((d) => d.filed >= start && d.filed < end).length;
        reports.push({
          label: `${QUARTERS[q]} ${y}`,
          generated: `${made.getFullYear()}-${pad(made.getMonth() + 1)}-${pad(made.getDate())} 09:14`,
          size: (96 + n * 0.42).toFixed(1),
        });
      }
    }

    /* tax packages: made on January 2nd for the year before */
    const packages: { year: number; size: string }[] = [];
    for (let y = today.getFullYear() - 1; y >= first.getFullYear(); y--) {
      if (new Date(y + 1, 0, 2) <= today) {
        const n = disputes.filter((d) => d.status === "APPROVED" && d.resolved!.getFullYear() === y).length;
        packages.push({ year: y, size: (180 + n * 0.31).toFixed(1) });
      }
    }
    return { reports, packages };
  }, []);

  return (
    <div className={s.stack}>
      {/* ── Quarterly Reports ── */}
      <section className={p.card}>
        <h2 className={p.cardTitle}>Quarterly Reports</h2>
        <p className={s.lede}>
          A complete quarterly PDF showing <strong>every dispute filed</strong> — approved and rejected — with
          rejection analysis, 5-quarter performance trends, and our formal transparency commitment. Suitable for
          board or CFO review.
        </p>
        <ul className={s.list}>
          <li>Executive summary with 6 key metrics and quarter-on-quarter comparison</li>
          <li>Complete dispute log — every tracking number, amount, and outcome</li>
          <li>Rejection analysis with FedEx reasons and recurring pattern flags</li>
          <li>5-quarter approval rate trend with plain-English performance assessment</li>
        </ul>

        <div className={s.form}>
          <div className={s.field}>
            <label className={p.fieldLabel} htmlFor="hp-r-quarter">
              Quarter
            </label>
            <select className={p.fieldSelect} id="hp-r-quarter" defaultValue={QUARTERS[0]}>
              {QUARTERS.map((q) => (
                <option key={q}>{q}</option>
              ))}
            </select>
          </div>
          <div className={s.field}>
            <label className={p.fieldLabel} htmlFor="hp-r-year">
              Year
            </label>
            <select className={p.fieldSelect} id="hp-r-year" defaultValue={years[0]}>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </div>
          <button type="button" aria-disabled="true" className={`${p.btn} ${p.btnPrimary}`}>
            <Icon name="download" />
            <span>Generate &amp; Download PDF</span>
          </button>
        </div>
        <p className={s.note}>
          The report is generated fresh each time — it includes the latest dispute data and is saved to your account
          history below.
        </p>

        <h3 className={s.subhd}>Previously Generated Reports</h3>
        {reports.length ? (
          <div className={p.tableWrap}>
            <table className={p.table}>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Generated</th>
                  <th className={s.num}>Size</th>
                  <th>
                    <span className={p.srOnly}>Download</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.label}>
                    <td className={s.period}>{r.label}</td>
                    <td className={s.muted}>{r.generated} UTC</td>
                    <td className={`${s.num} ${s.muted}`}>{r.size}&thinsp;KB</td>
                    <td className={s.actions}>
                      <button type="button" aria-disabled="true" className={`${p.btn} ${p.btnSecondary} ${p.btnSm}`}>
                        <Icon name="download" />
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={s.empty}>No reports generated yet. Use the form above to download your first quarterly report.</p>
        )}
      </section>

      {/* ── Year-End Tax Packages ── */}
      <section className={p.card}>
        <h2 className={p.cardTitle}>Year-End Tax Packages</h2>
        <p className={s.lede}>
          Each package contains a complete set of accounting-ready documents for the tax year, including a Recovery
          Income Summary PDF, transaction log CSV, formal service letter, and quarterly recovery certificates.
          Suitable for direct use by your accountants.
        </p>
        <p className={`${p.alertWarn} ${s.disclaimer}`}>
          <strong>Disclaimer:</strong> This documentation is provided for accounting reference purposes. Please
          consult your tax advisor regarding the treatment of freight expense recoveries in your jurisdiction.
        </p>

        <h3 className={s.subhd}>Available Packages</h3>
        {packages.length ? (
          <div className={p.tableWrap}>
            <table className={p.table}>
              <thead>
                <tr>
                  <th>Tax Year</th>
                  <th className={s.contents}>Contents</th>
                  <th className={s.num}>Size</th>
                  <th>
                    <span className={p.srOnly}>Download</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.year}>
                    <td className={s.year}>{pkg.year}</td>
                    <td className={s.contents}>
                      Recovery Income Summary (PDF) &middot; Transaction Log (CSV) &middot; Service Letter (PDF)
                      &middot; Quarterly Certificates (PDF)
                    </td>
                    <td className={`${s.num} ${s.muted}`}>{pkg.size} KB</td>
                    <td className={s.actions}>
                      <button type="button" aria-disabled="true" className={`${p.btn} ${p.btnPrimary} ${p.btnSm}`}>
                        <Icon name="download" />
                        Download ZIP
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={s.empty}>
            No tax packages available yet. Tax documentation packages are automatically generated on January 2nd each
            year. Contact your account manager to request a package for a specific year.
          </p>
        )}

        <details className={s.more}>
          <summary>What&rsquo;s included in each package</summary>
          <div className={`${p.tableWrap} ${s.moreWrap}`}>
            <table className={p.table}>
              <tbody>
                <tr>
                  <td className={s.file}>recovery_summary.pdf</td>
                  <td>
                    Total recovered, quarterly breakdown, accounting category classification, monthly activity table —
                    suitable for your accountants.
                  </td>
                </tr>
                <tr>
                  <td className={s.file}>transaction_log.csv</td>
                  <td>
                    Every approved dispute with date, tracking number, amount, accounting category, and GL account —
                    importable into QuickBooks or Xero.
                  </td>
                </tr>
                <tr>
                  <td className={s.file}>service_summary_letter.pdf</td>
                  <td>
                    Formal letter for auditors confirming total invoices reviewed, disputes filed and approved, and
                    total recovered.
                  </td>
                </tr>
                <tr>
                  <td className={s.file}>quarterly_certificates.pdf</td>
                  <td>
                    Four one-page certificates (Q1–Q4) showing disputes, approval rates, and amounts per quarter —
                    suitable for quarterly management accounts.
                  </td>
                </tr>
                <tr>
                  <td className={s.file}>cover_index.txt</td>
                  <td>
                    Plain-text index of all included documents with reference number and accounting treatment
                    statement.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </div>
  );
}
