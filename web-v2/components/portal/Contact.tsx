"use client";

import { Icon } from "./icons";
import p from "./Portal.module.css";
import s from "./Contact.module.css";

/* ═══ Contact — Emil's portal page (templates/portal/contact.html) ═══

   Copy as Emil wrote it, with one cut: the "When are disputes filed?"
   answer drops "typically within 48 hours of receiving your invoice". The
   website promises no turnaround in the hero, and its own (a week) is not
   48 hours. Filing windows are Emil's US ones (carrier.py FILING_WINDOWS).

   The account team card is Emil's default for a client with no named
   manager: his fallback name, and no email link. Nothing is sent: the
   fields are read-only and Send Message does nothing. The questions fold. */

const FAQ: { q: string; a: string }[] = [
  {
    q: "How do I send you my invoices?",
    a: "Share your FedEx or UPS invoice files (CSV or PDF) with your account manager via email or the secure upload method they set up for your account. We audit each invoice as soon as we receive it and prepare your claims within the window.",
  },
  {
    q: "When should I send my claims?",
    a: "As soon as they appear on your Disputes page. Filing deadlines are strict — FedEx: 15 days for late deliveries, 60 days for other overcharges; UPS: 15 days for late deliveries, 180 days for other overcharges — so we prepare every claim promptly after each audit.",
  },
  {
    q: "How long do disputes take to resolve?",
    a: "FedEx and UPS typically respond within 2 to 4 weeks of a dispute being filed. You can track the status of every dispute on your Disputes page. It is completely normal for recently filed disputes to show as Pending — this does not mean anything is wrong.",
  },
  {
    q: "How do I read my savings?",
    a: "Your Savings page shows the cumulative total we have recovered for you, broken down by month and by overcharge type. The All-Time Recovered figure is the total money returned to your account since your first audit. Use the Monthly Recovery chart to see which periods were most active.",
  },
  {
    q: "When will I see recovered money in my account?",
    a: "FedEx and UPS credit approved refunds directly to your freight account — either as a credit on a future invoice or as a payment reversal. The timing depends on their billing cycle, usually within one to two billing periods after approval. We record the exact amount recovered for each dispute on your Disputes page.",
  },
];

export function Contact() {
  return (
    <>
      <div className={s.grid}>
        {/* ── Send a Message ── */}
        <section className={p.card}>
          <h2 className={p.cardTitle}>Send Us a Message</h2>
          <div className={s.field}>
            <label className={p.fieldLabel} htmlFor="hp-subject">
              Subject
            </label>
            <input
              id="hp-subject"
              className={p.fieldInput}
              type="text"
              readOnly
              placeholder="e.g. Question about my latest dispute"
            />
          </div>
          <div className={s.field}>
            <label className={p.fieldLabel} htmlFor="hp-message">
              Message
            </label>
            <textarea id="hp-message" className={p.fieldTextarea} readOnly placeholder="Write your message here…" />
          </div>
          <div className={s.actions}>
            <button type="button" aria-disabled="true" className={`${p.btn} ${p.btnPrimary}`}>
              <Icon name="send" />
              <span>Send Message</span>
            </button>
          </div>
        </section>

        {/* ── Account Team ── */}
        <section className={`${p.card} ${s.team}`}>
          <h2 className={p.cardTitle}>Your Account Team</h2>
          <div className={s.person}>
            <span className={s.avatar}>
              <Icon name="person" />
            </span>
            <p className={s.name}>Your Nordic Logic Account Manager</p>
          </div>
          <p className={s.response}>We typically respond within one business day.</p>
        </section>
      </div>

      {/* ── Common Questions ── */}
      <section className={p.card}>
        <h2 className={p.cardTitle}>Common Questions</h2>
        <div className={p.folds}>
          {FAQ.map((f) => (
            <details key={f.q} className={p.fold}>
              <summary>{f.q}</summary>
              <div className={s.body}>{f.a}</div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
