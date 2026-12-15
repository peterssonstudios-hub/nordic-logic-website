/* ═══════════ The audit upload — server pieces ═══════════

   2026-12-15 (Liam, with Emil): the file goes to Emil's own app on Render,
   and the two emails go out through his Gmail. History: S3 + SendGrid
   (2026-10-01, never had keys), then Drive + Gmail (2026-10-12, never merged).

   THE FLOW — one request, /api/audit/upload:
     1. The browser gzips the CSV (CompressionStream) and posts it with the
        sender's details. Gzip is what lets a 20 MB export fit under Vercel's
        4.5 MB request cap: invoice CSVs are repetitive text and shrink about
        tenfold. No chunking, so Emil's inbox stays one plain upload route.
     2. This server unzips it, checks it is a CSV, and passes it on to the
        Render inbox (RENDER_UPLOAD_URL) with the shared secret. The secret
        never reaches the browser.
     3. Two emails through Emil's Gmail: "new upload" to him, "your invoices
        arrived" to the sender.

   Deletion is on Render: the inbox removes anything older than 100 days on
   every upload. Nothing is stored here. */

export const RETENTION_DAYS = 100;
/** The CSV itself, after unzipping. */
export const MAX_BYTES = 20 * 1024 * 1024;
/** What one request may carry: under Vercel's 4.5 MB body cap, with room for
 *  the multipart framing. Must match MAX_SEND_BYTES in FinalCta.tsx. */
export const MAX_SEND_BYTES = 4_300_000;

function env(name: string, fallback?: string) {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env var ${name}`);
  return v;
}

export function config() {
  return {
    renderUrl: env("RENDER_UPLOAD_URL"),
    renderSecret: env("RENDER_UPLOAD_SECRET"),
    /* Emil's Google Workspace, through an Internal OAuth client allowed
       gmail.send and nothing else. Setup: UPLOAD-SETUP.md. */
    googleClientId: env("AUDIT_GOOGLE_CLIENT_ID"),
    googleClientSecret: env("AUDIT_GOOGLE_CLIENT_SECRET"),
    googleRefreshToken: env("AUDIT_GOOGLE_REFRESH_TOKEN"),
    notifyTo: env("AUDIT_NOTIFY_TO", "emil@nordiclogic.io"),
    from: env("AUDIT_FROM", "emil@nordiclogic.io"),
    /* Local testing only: point Google at a fake. Unset in Vercel. */
    googleTokenUrl: process.env.AUDIT_GOOGLE_TOKEN_URL,
    gmailUrl: process.env.AUDIT_GMAIL_URL,
  };
}

/* ── Validation ── */

export type Details = { name: string; company: string; email: string };

/* The name and the file name are the only words a visitor types that reach
   SOMEONE ELSE's inbox (the confirmation goes to whatever address was entered,
   from Emil's domain). A person's name never holds a link, nor does a
   carrier's export file name, so either one carrying a link is spam. */
export const looksLikeLink = (s: string) => /:\/\/|www\./i.test(s);

export function cleanDetails(get: (k: string) => unknown): Details | null {
  /* Line breaks and other control characters out: company is an email subject. */
  const pick = (k: string, max: number) => {
    const v = get(k);
    return typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "";
  };
  const d = { name: pick("name", 80), company: pick("company", 80), email: pick("email", 200) };
  if (!d.name || !d.company || looksLikeLink(d.name)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return null;
  return d;
}

/** Keeps the original name recognisable without letting it carry a path or
 *  anything a mail client would trip over. */
export function safeFileName(name: string) {
  const base = name
    .replace(/\.csv(\.gz)?$/i, "")
    .replace(/[^A-Za-z0-9._-]+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "");
  return `${base.slice(0, 80) || "invoices"}.csv`;
}

/* ── Is it a CSV? Server-side, on the bytes, not the file name ──
   No NUL bytes (rules out every binary format — spreadsheets saved as .xlsx
   and renamed included), and a delimiter on the first line. */
export function looksLikeCsv(head: Uint8Array) {
  if (head.length === 0 || head.includes(0)) return false;
  const text = new TextDecoder("utf-8", { fatal: false }).decode(head);
  const firstLine = text.split(/\r?\n/, 1)[0];
  return /[,;\t|]/.test(firstLine);
}

/* ── Rate limit: best effort ──
   Per server instance, in memory. It stops a burst from one address, not a
   determined attacker; every upload still costs them a real CSV. */
const hits = new Map<string, number[]>();
export function rateLimited(ip: string, max = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > max;
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/* ── Render: hand the file to Emil's inbox ── */

export async function sendToRender(c: ReturnType<typeof config>, d: Details, fileName: string, csv: Uint8Array<ArrayBuffer>) {
  const form = new FormData();
  form.append("name", d.name);
  form.append("company", d.company);
  form.append("email", d.email);
  form.append("file", new Blob([csv], { type: "text/csv" }), fileName);
  const res = await fetch(c.renderUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.renderSecret}` },
    body: form,
    /* Render's free and starter instances can take a while to wake. */
    signal: AbortSignal.timeout(50_000),
  });
  if (!res.ok) throw new Error(`Render ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as { ok: boolean; deleted_after?: string };
}

/* ── Email through Emil's own Gmail, plain fetch — no SDK needed ──
   Gmail already passes SPF, DKIM and DMARC for nordiclogic.io, he already
   pays for it, and both emails end up in his Sent folder. No tracking. */
let access: { token: string; until: number } | null = null;

async function googleToken(c: ReturnType<typeof config>) {
  if (access && access.until > Date.now() + 60_000) return access.token;
  const res = await fetch(c.googleTokenUrl ?? "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: c.googleClientId,
      client_secret: c.googleClientSecret,
      refresh_token: c.googleRefreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`Google token ${res.status}: ${await res.text()}`);
  const j = (await res.json()) as { access_token: string; expires_in: number };
  access = { token: j.access_token, until: Date.now() + j.expires_in * 1000 };
  return access.token;
}

/* Names and subjects carry company names, so anything outside ASCII goes out
   as an RFC 2047 encoded word; addresses never need it. */
const header = (v: string) =>
  /^[\x20-\x7e]*$/.test(v) ? v : `=?UTF-8?B?${Buffer.from(v).toString("base64")}?=`;
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ");

export async function sendMail(
  c: ReturnType<typeof config>,
  m: { to: string; replyTo?: string; subject: string; text: string; fromName: string },
) {
  const raw = [
    `From: ${header(oneLine(m.fromName))} <${c.from}>`,
    `To: ${oneLine(m.to)}`,
    ...(m.replyTo ? [`Reply-To: ${oneLine(m.replyTo)}`] : []),
    `Subject: ${header(oneLine(m.subject))}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(m.text).toString("base64").replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");

  const res = await fetch(c.gmailUrl ?? "https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${await googleToken(c)}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: Buffer.from(raw).toString("base64url") }),
  });
  if (!res.ok) throw new Error(`Gmail ${res.status}: ${await res.text()}`);
}
