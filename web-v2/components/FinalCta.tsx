"use client";

import { useRef, useState } from "react";
import posthog from "posthog-js";
import { Button, Container, Heading } from "./ui";
import { Reveal } from "./Reveal";
import { LogoMark } from "./Logo";

type Fields = { name: string; company: string; email: string };
type Errors = Partial<Record<keyof Fields, string>>;

/* ────────────────────────────────────────────────────────────────
   THE REAL UPLOAD, 2026-10-01 — it was a stub that sent nothing.
   Three requests: /api/audit/start hands back a one-time S3 form, the CSV
   goes from the browser straight to EU storage (too big to pass through a
   Vercel function), and /api/audit/complete checks it and sends the emails.
   The why of each step is in lib/auditUpload.ts.
   ──────────────────────────────────────────────────────────────── */
type Outcome = "ok" | "not-csv" | "failed";

async function submitAudit(fields: Fields, file: File, website: string): Promise<Outcome> {
  const post = (url: string, body: unknown) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  try {
    const start = await post("/api/audit/start", {
      ...fields,
      fileName: file.name,
      size: file.size,
      website,
    });
    if (!start.ok) return "failed";
    const s = await start.json();
    if (s.skip) return "ok";

    const form = new FormData();
    for (const [k, v] of Object.entries(s.fields as Record<string, string>)) form.append(k, v);
    form.append("file", file); // S3 ignores every field after the file, so it goes last
    const put = await fetch(s.url, { method: "POST", body: form });
    if (!put.ok) return "failed";

    const done = await post("/api/audit/complete", { token: s.token });
    if (done.status === 422) return "not-csv";
    return done.ok ? "ok" : "failed";
  } catch {
    return "failed";
  }
}

const MAX_BYTES = 20 * 1024 * 1024;
const NOT_CSV = "That is not a CSV. Export your invoices as CSV and try again.";

export default function FinalCta() {
  const [fields, setFields] = useState<Fields>({
    name: "",
    company: "",
    email: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<"form" | "done">("form");
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [website, setWebsite] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  function validate(f: Fields): Errors {
    const e: Errors = {};
    if (!f.name.trim())
      e.name = "Enter your name so we know who we are replying to.";
    if (!f.company.trim()) e.company = "Enter your company name.";
    if (!f.email.trim())
      e.email = "Enter your work email so we can send the breakdown.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email))
      e.email = "That does not look like a valid email address.";
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate(fields);
    setErrors(e);
    const missingFile = !file;
    if (missingFile) setFileError("Choose a CSV to upload.");
    if (Object.keys(e).length || missingFile) {
      posthog.capture("audit_request_validation_failed");
      /* After the re-render, not now: aria-invalid is written by the render
         the setState calls above schedule, so querying immediately found
         nothing and focus never moved — true of the two-step form too. */
      requestAnimationFrame(() =>
        formRef.current
          ?.querySelector<HTMLInputElement>("[aria-invalid='true']")
          ?.focus(),
      );
      return;
    }
    setSending(true);
    setSendError(false);
    const outcome = await submitAudit(fields, file!, website);
    setSending(false);
    if (outcome === "not-csv") {
      setFile(null);
      setFileError(NOT_CSV);
      posthog.capture("audit_request_rejected_not_csv");
      requestAnimationFrame(() => document.getElementById("csv")?.focus());
      return;
    }
    if (outcome === "failed") {
      setSendError(true);
      posthog.capture("audit_request_failed");
      return;
    }
    posthog.capture("audit_request_submitted");
    setStep("done");
  }

  function onFile(f: File | null) {
    setFileError(null);
    if (!f) return;
    if (!/\.csv$/i.test(f.name)) {
      setFileError(NOT_CSV);
      return;
    }
    if (f.size > MAX_BYTES) {
      setFileError(
        "That file is over 20 MB. Split it and send the parts separately.",
      );
      return;
    }
    setFile(f);
    posthog.capture("audit_csv_selected");
  }

  const field = (
    key: keyof Fields,
    label: string,
    type: string,
    autoComplete: string,
    placeholder: string,
  ) => {
    const err = errors[key];
    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={key} className="text-[14.5px] text-ink">
          {label}
        </label>
        <input
          id={key}
          name={key}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={fields[key]}
          aria-invalid={err ? "true" : undefined}
          aria-describedby={err ? `${key}-error` : undefined}
          onChange={(e) => setFields((s) => ({ ...s, [key]: e.target.value }))}
          onBlur={() => setErrors(validate(fields))}
          /* Read off the frame's `Field / Text` component: 44px tall, corner
             radius 24 (a pill at this height, the same figure the Button
             carries), daylight fill and a frost hairline — an inset on the
             white card, not another white box. It was rounded-sm (4px) with a
             paper fill and a steel border: invisible against the card it sits
             on, and far too dark an edge. */
          className={`h-11 rounded-xl border bg-daylight px-3 text-[15px] text-ink placeholder:text-placeholder focus:border-signal ${
            err ? "border-flag" : "border-frost"
          }`}
        />
        {err ? (
          <p id={`${key}-error`} role="alert" className="text-[13px] text-flag">
            {err}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    /* The third and last dark chapter — hero, Why, and the close. Putting the
       white form on the darkest ground on the page makes it the highest-contrast
       object at the exact moment the reader has to act. See DESIGN.md §25. */
    <section id="audit" className="scroll-mt-20 py-16 md:py-24">
      <Container>
        <div
          className="rounded-xl p-6 md:p-16"
          style={{ background: "var(--surface-dark-rich)" }}
        >
          <Reveal className="grid gap-10 lg:grid-cols-[1fr_460px] lg:gap-16">
            {/* ⚠️ THE LOGO IS PINNED, THE HEADING IS CENTRED — Liam,
                2026-09-20. Since the breakdown moved out from under it
                (sections.tsx, LineByLine), the mark and the heading were one
                block floating in the middle of the frame with nothing holding
                its top. The column now stretches the frame's full height: the
                mark sits at the top corner, and the heading takes the rest and
                centres in it, against the middle of the form. */}
            <div className="grid grid-rows-[auto_1fr] self-stretch">
              {/* The closing sign-off: the mark alone, no wordmark, at every
                  width. "Nordic Logic" is already set in the nav and again in
                  the footer a few hundred pixels below, so the wordmark here was
                  the third reading of the same two words on one screen.

                  40px, comfortably clear of the mark-alone floor — that floor is
                  20px measured on the MARK, not the lockup's 14px measured on
                  the wordmark. At the previous stacked size the mark was
                  computing to 15.4px, which is under the 16px point where the
                  bars close and the void is lost.

                  aria-hidden, deliberately: the brand name is announced twice
                  already, and a third is noise for a screen reader.
                  KNOCKOUT comes from currentColor inheriting text-paper. */}
              <div className="text-paper">
                <LogoMark height={40} />
              </div>
              <div className="flex items-center py-10">
                <Heading
                  tone="paper"
                  lead="Send your invoices."
                  quiet="Get a free full breakdown."
                />
              </div>
              {/* ⚠️ THE BREAKDOWN LEFT, 2026-09-20 — it is under the hero now
                  (sections.tsx, LineByLine), where it answers "what is this?"
                  on the first scroll. It is NOT also here: the site says a
                  thing once. */}
              {/* THE TWO REASSURANCE LINES WENT, 2026-09-19 — Liam: the consent line
                  under the button does this job. Their content moved there
                  rather than being dropped: no setup and no access to grant,
                  used only for the audit, deleted on request, and never needs
                  names, addresses or contents. */}
            </div>

            <div className="rounded-xl bg-paper p-6">
              {step === "done" ? (
                <div role="status">
                  <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-ink">
                    That is everything we need.
                  </h3>
                  <p className="mt-3 text-[14.5px] text-slate">
                    We will email your breakdown to {fields.email}. If anything is unclear in the file, Emil will reply
                    directly first.
                  </p>
                </div>
              ) : (
                /* ── ONE FORM, AND NOTHING IN IT BUT THE FIELDS — 2026-09-19 ──
                 Liam's call. It was two steps — details, then invoices — with a
                 step counter, a paragraph on where to export the CSV, and a
                 "What the audit reads" panel in the invoices step. All of that
                 went; what is left is four inputs, the button, and the consent
                 line with the privacy policy, UNDER the button.

                 ⚠️ TWO CLAIMS LEFT THE SITE WITH IT, flagged rather than
                 silently dropped:
                   · "83 of our 84 checks run on this alone" — its only rendered
                     home. CHECKS_WITHOUT_CONTRACT is still exported by
                     Checks.tsx if it is wanted back somewhere.
                   · Where to find the CSV export (FedEx Billing Online, MyDHL+,
                     the UPS Billing Centre) — also its only home.
                 The "What the audit reads" columns survive in the FAQ's first
                 answer.

                 ALSO LOST: the two-step form captured the email BEFORE the
                 upload, so a reader who dropped off at the file still left a
                 contact behind. One form submits everything or nothing. */
                <form
                  ref={formRef}
                  onSubmit={onSubmit}
                  noValidate
                  className="flex flex-col gap-4"
                >
                  {field("name", "Your name", "text", "name", "Alex Berg")}
                  {field(
                    "company",
                    "Company",
                    "text",
                    "organization",
                    "Northbound Retail",
                  )}
                  {field(
                    "email",
                    "Work email",
                    "email",
                    "email",
                    "you@company.com",
                  )}
                  <div className="flex flex-col gap-2">
                    {/* The drop zone IS the file input's label, so its text is
                      the field's own — nothing added around it. */}
                    <span className="text-[14.5px] text-ink">
                      Your invoices
                    </span>
                    {/* ⚠️ NOT RED ON ERROR, 2026-09-19 — Liam: the red dashed
                      stroke read as "broken", not as "choose a file". The
                      zone now reads as a CONTROL at rest — signal-dashed edge,
                      the upload mark, the action in signal like a link — and
                      an error is carried by the message below it (text plus
                      colour, and focus moves to the input), never by
                      restyling the zone into an alarm. */}
                    <label
                      htmlFor="csv"
                      className={`group flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-5 py-6 text-center transition-colors duration-150 hover:border-solid hover:bg-haze ${
                        file
                          ? "border-signal/60 bg-haze"
                          : "border-signal/45 bg-daylight"
                      }`}
                    >
                      {file ? (
                        <>
                          <span className="font-mono text-sm text-ink">
                            {file.name}
                          </span>
                          <span className="text-xs text-slate">
                            {(file.size / 1024 / 1024).toFixed(1)} MB · choose
                            another
                          </span>
                        </>
                      ) : (
                        <>
                          {/* Material "upload" — the same glyph as "Send your
                            invoices" in the first-audit flow. */}
                          <svg
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            focusable="false"
                            className="h-6 w-6 text-signal"
                            fill="currentColor"
                          >
                            <path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z" />
                          </svg>
                          <span className="text-[15px] font-medium text-signal group-hover:underline group-hover:underline-offset-4">
                            Choose a CSV
                          </span>
                          <span className="text-xs text-slate">
                            Up to 20 MB
                          </span>
                        </>
                      )}
                    </label>
                    <input
                      id="csv"
                      type="file"
                      accept=".csv,text/csv"
                      className="sr-only"
                      aria-invalid={fileError ? "true" : undefined}
                      aria-describedby={fileError ? "csv-error" : undefined}
                      onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                    />
                    {fileError ? (
                      <p
                        id="csv-error"
                        role="alert"
                        className="text-[13px] text-flag"
                      >
                        {fileError}
                      </p>
                    ) : null}
                  </div>
                  {/* The honeypot. Off-screen and out of the tab order, so a
                    person never fills it; a bot filling every field does,
                    and /api/audit/start quietly does nothing with it. */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="mt-2 w-full" disabled={sending}>
                    {sending ? "Sending…" : "Send my invoices"}
                  </Button>
                  {sendError ? (
                    <p role="alert" className="text-[13px] text-flag">
                      Your invoices didn&rsquo;t send. Try again in a few
                      minutes, or write to{" "}
                      <a href="mailto:emil@nordiclogic.io" className="underline underline-offset-2">
                        emil@nordiclogic.io
                      </a>
                      .
                    </p>
                  ) : null}
                  {/* "They stay inside the EU" CUT 2026-09-13 on Liam's
                    instruction — LAUNCH-CHECKLIST records this form as a stub
                    that stores nothing, so there is no storage to locate. Goes
                    back when Emil confirms the infrastructure. */}
                  {/* The consent line now also carries what the two
                    reassurance lines beside the heading used to say — see
                    the note there. */}
                  <p className="text-xs leading-relaxed text-slate">
                    Nothing to set up and no access to grant. Nordic Logic uses
                    your invoices only to produce your audit — never shared,
                    deleted on request. The audit works without names, addresses
                    or contents, so you can strip those columns first. See the{" "}
                    <a
                      href="/privacy"
                      className="text-signal underline underline-offset-2"
                    >
                      privacy policy
                    </a>
                    .
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
