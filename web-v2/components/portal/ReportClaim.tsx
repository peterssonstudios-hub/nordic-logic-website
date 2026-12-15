"use client";

import { Icon } from "./icons";
import p from "./Portal.module.css";
import s from "./Claim.module.css";

/* ═══ Report a claim — Emil's portal page (templates/portal/report_claim.html) ═══

   Copy as Emil wrote it. Nothing is sent and nothing is uploaded: the text
   fields are read-only, the selects open and change, the photo box and the
   submit button hover and do nothing. The carrier fold-outs work.

   Filing windows are Emil's (carrier.py CLAIM_WINDOWS, in words as his
   claim_window_text writes them). */

const CARRIERS: { name: string; items: string[] }[] = [
  {
    name: "FedEx",
    items: [
      "FedEx online claim form",
      "Proof of value — commercial invoice or purchase receipt",
      "For damage: photos of damaged item and original packaging",
      "Retain original packaging — FedEx may inspect",
      "Loss: file within 9 months of ship date",
      "Concealed damage: file within 21 days of delivery",
    ],
  },
  {
    name: "UPS",
    items: [
      "UPS online claim form",
      "Proof of value — commercial invoice or purchase receipt",
      "For damage: photos of damaged item and original packaging",
      "Retain original packaging — UPS may inspect",
      "Loss: file within 9 months of ship date",
      "Damage: file within 60 days of ship date",
    ],
  },
  {
    name: "DHL Express",
    items: [
      "DHL online claim form",
      "Proof of value — commercial invoice",
      "Original waybill / tracking number",
      "For damage: photos of damaged item and original packaging",
      "Loss: file within 30 days of ship date",
      "Damage: file within 21 days of ship date",
    ],
  },
];

const Req = () => (
  <span className={p.required} aria-hidden="true">
    *
  </span>
);

export function ReportClaim() {
  return (
    <div className={s.grid}>
      <section className={p.card}>
        <h2 className={p.cardTitle}>Report a Lost or Damaged Parcel</h2>

        <div className={s.notice}>
          <Icon name="claim" />
          <div>
            <strong>Important — manual review required</strong>
            All loss and damage claims are reviewed by your account team before being submitted to the carrier. These
            claims are scrutinised more closely than billing errors and require supporting documentation. Do not
            discard original packaging or labels — the carrier may request an inspection.
          </div>
        </div>

        <div className={s.row}>
          <div className={s.field}>
            <label className={p.fieldLabel} htmlFor="hp-tracking">
              Tracking Number
              <Req />
            </label>
            <input
              id="hp-tracking"
              className={p.fieldInput}
              type="text"
              readOnly
              placeholder="e.g. 1Z999AA10123456784"
            />
          </div>
          <div className={s.field}>
            <label className={p.fieldLabel} htmlFor="hp-carrier">
              Carrier
            </label>
            <select id="hp-carrier" className={p.fieldSelect} defaultValue="">
              <option value="">— select —</option>
              <option value="FEDEX">FedEx</option>
              <option value="UPS">UPS</option>
              <option value="DHL">DHL Express</option>
            </select>
          </div>
        </div>

        <div className={s.row}>
          <div className={s.field}>
            <label className={p.fieldLabel} htmlFor="hp-issue">
              Issue Type
              <Req />
            </label>
            <select id="hp-issue" className={p.fieldSelect} defaultValue="lost">
              <option value="lost">Lost — parcel never delivered</option>
              <option value="damaged">Damaged — parcel arrived damaged</option>
            </select>
          </div>
          <div className={s.field}>
            <label className={p.fieldLabel} htmlFor="hp-value">
              Declared Value (£ / $)
            </label>
            <input
              id="hp-value"
              className={p.fieldInput}
              type="text"
              inputMode="decimal"
              readOnly
              placeholder="Leave blank if unknown"
            />
            <p className={p.fieldHint}>If left blank, the carrier liability cap applies (typically £100 / $100).</p>
          </div>
        </div>

        <div className={s.field}>
          <label className={p.fieldLabel} htmlFor="hp-description">
            Description of Issue
            <Req />
          </label>
          <textarea
            id="hp-description"
            className={p.fieldTextarea}
            readOnly
            placeholder="Describe what happened — e.g. parcel not delivered after 7 days, or item arrived with visible crush damage to top-left corner…"
          />
        </div>

        <div className={s.field}>
          <span className={p.fieldLabel}>Damage Photo (optional — for damaged parcels)</span>
          <div className={s.drop}>
            <span className={s.dropIcon}>
              <Icon name="upload" />
            </span>
            <span className={s.dropText}>
              <span className={s.dropCta}>Choose a file</span>
              <span className={s.dropName}>No file chosen</span>
            </span>
          </div>
          <p className={p.fieldHint}>
            Upload a photo of the damaged item or packaging. JPEG, PNG, or PDF. Max 10 MB. For loss claims, leave
            blank.
          </p>
        </div>

        <div className={s.actions}>
          <button type="button" aria-disabled="true" className={`${p.btn} ${p.btnPrimary}`}>
            <Icon name="send" />
            <span>Submit Claim Report</span>
          </button>
        </div>
      </section>

      {/* Carrier documentation requirements */}
      <section className={`${p.card} ${s.docs}`}>
        <h2 className={p.cardTitle}>What Documentation is Needed?</h2>
        <p className={s.lede}>
          Your account team will request these documents once your claim is reviewed. Gathering them in advance speeds
          up the process.
        </p>
        <div className={p.folds}>
          {CARRIERS.map((c) => (
            <details key={c.name} className={p.fold}>
              <summary>{c.name}</summary>
              <ul className={s.list}>
                {c.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
