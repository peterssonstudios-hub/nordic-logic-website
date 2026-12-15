import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { S3Client } from "@aws-sdk/client-s3";

/* ═══════════ The audit upload — shared server pieces ═══════════

   2026-10-01, Emil's answers: files go to EU storage that deletes them by
   itself, Emil gets an email when one arrives, the sender gets a confirmation
   from emil@nordiclogic.io. Never email attachments — a mailbox does not
   delete anything on its own.

   THE FLOW, and why it is three requests and not one:
     1. /api/audit/start    — checks the details, returns a one-time S3 upload
                              form scoped to one key, ≤ 20 MB, and a signed token.
     2. browser → S3        — the CSV goes straight to Stockholm. Vercel caps a
                              function's request body at 4.5 MB; the form allows
                              20, so the file cannot pass through our server.
     3. /api/audit/complete — checks the object really is a CSV, saves the
                              details beside it, emails Emil a 7-day link and
                              the sender a confirmation.

   The token carries the details from 1 to 3, signed, so step 3 cannot be
   pointed at a key or an address step 1 did not issue.

   Every account here is Emil's (Liam, 2026-10-01). Setup: UPLOAD-SETUP.md. */

/** S3's lifecycle rule deletes everything under uploads/ this many days after
 *  upload. Emil: prospects' files go 90 days after the breakdown, which is sent
 *  within a week, so 100 from upload covers it. The rule itself lives on the
 *  bucket (UPLOAD-SETUP.md); this figure is only what the emails state. */
export const RETENTION_DAYS = 100;
export const MAX_BYTES = 20 * 1024 * 1024;
/** SigV4's ceiling for a presigned URL. */
export const LINK_SECONDS = 7 * 24 * 60 * 60;

/* Vercel reserves the AWS_* names for its own use, hence the AUDIT_ prefix. */
function env(name: string, fallback?: string) {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env var ${name}`);
  return v;
}

export function config() {
  return {
    bucket: env("AUDIT_S3_BUCKET"),
    region: env("AUDIT_S3_REGION", "eu-north-1"),
    accessKeyId: env("AUDIT_S3_ACCESS_KEY_ID"),
    secretAccessKey: env("AUDIT_S3_SECRET_ACCESS_KEY"),
    /** only for testing against a local S3 stand-in */
    endpoint: process.env.AUDIT_S3_ENDPOINT,
    sendgridKey: env("SENDGRID_API_KEY"),
    /** https://api.eu.sendgrid.com for an EU-pinned SendGrid subuser */
    sendgridBase: env("SENDGRID_API_BASE", "https://api.sendgrid.com"),
    notifyTo: env("AUDIT_NOTIFY_TO", "emil@nordiclogic.io"),
    from: env("AUDIT_FROM", "emil@nordiclogic.io"),
  };
}

export function s3(c = config()) {
  return new S3Client({
    region: c.region,
    endpoint: c.endpoint,
    forcePathStyle: Boolean(c.endpoint),
    credentials: { accessKeyId: c.accessKeyId, secretAccessKey: c.secretAccessKey },
  });
}

/* ── Validation, shared by both routes ── */

export type Details = { name: string; company: string; email: string };

export function cleanDetails(body: unknown): Details | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const pick = (k: string) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, 200) : "");
  const d = { name: pick("name"), company: pick("company"), email: pick("email") };
  if (!d.name || !d.company) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return null;
  return d;
}

/** Keeps the original name recognisable in the bucket without letting it
 *  carry a path or anything S3 or a mail client would trip over. */
export function safeFileName(name: string) {
  const base = name.replace(/\.csv$/i, "").replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+|[-.]+$/g, "");
  return `${base.slice(0, 80) || "invoices"}.csv`;
}

export function newUploadPrefix() {
  return `uploads/${new Date().toISOString().slice(0, 10)}/${randomUUID()}`;
}

/* ── The token: details + key, signed, short-lived ── */

type Claims = Details & { key: string; fileName: string; exp: number };

/* Derived from the S3 secret rather than a separate env var — one secret less
   for Emil to create, and it rotates with the key it protects. */
function signingKey() {
  return createHash("sha256").update(`audit-token:${config().secretAccessKey}`).digest();
}

export function signToken(claims: Omit<Claims, "exp">, ttlSeconds = 60 * 60) {
  const body = Buffer.from(JSON.stringify({ ...claims, exp: Date.now() + ttlSeconds * 1000 })).toString("base64url");
  const sig = createHmac("sha256", signingKey()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyToken(token: unknown): Claims | null {
  if (typeof token !== "string") return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const want = createHmac("sha256", signingKey()).update(body).digest();
  const got = Buffer.from(sig, "base64url");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  const claims = JSON.parse(Buffer.from(body, "base64url").toString()) as Claims;
  return claims.exp > Date.now() ? claims : null;
}

/* ── Is it a CSV? Server-side, on the bytes, not the file name ──
   No NUL bytes (rules out every binary format — executables, archives,
   spreadsheets saved as .xlsx and renamed), and a delimiter on the first
   line. Full antivirus scanning would add a processor to the privacy policy;
   a file that passes this is plain text, and Emil opens it in his own audit
   tool, not a spreadsheet macro host. */
export function looksLikeCsv(head: Uint8Array) {
  if (head.length === 0 || head.includes(0)) return false;
  const text = new TextDecoder("utf-8", { fatal: false }).decode(head);
  const firstLine = text.split(/\r?\n/, 1)[0];
  return /[,;\t|]/.test(firstLine);
}

/* ── Rate limit: best effort ──
   Per server instance, in memory. Serverless instances come and go, so this
   stops a burst from one address, not a determined attacker — the presigned
   form's 20 MB cap and the bucket's lifecycle rule bound the damage either way. */
const hits = new Map<string, number[]>();
export function rateLimited(ip: string, max = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > max;
}

/* ── Email through SendGrid's v3 API, plain fetch — no SDK needed for one call ──
   Click and open tracking OFF: click tracking would rewrite the presigned
   download link through SendGrid's servers, and neither belongs on a
   confirmation email under a privacy policy that does not mention them. */
export async function sendMail(m: { to: string; replyTo?: string; subject: string; text: string; fromName: string }) {
  const c = config();
  const res = await fetch(`${c.sendgridBase}/v3/mail/send`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.sendgridKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: m.to }] }],
      from: { email: c.from, name: m.fromName },
      ...(m.replyTo ? { reply_to: { email: m.replyTo } } : {}),
      subject: m.subject,
      content: [{ type: "text/plain", value: m.text }],
      tracking_settings: {
        click_tracking: { enable: false, enable_text: false },
        open_tracking: { enable: false },
      },
    }),
  });
  if (!res.ok) throw new Error(`SendGrid ${res.status}: ${await res.text()}`);
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
