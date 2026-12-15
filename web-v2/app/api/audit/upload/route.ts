import { NextResponse } from "next/server";
import { gunzipSync } from "node:zlib";
import {
  MAX_BYTES,
  MAX_SEND_BYTES,
  RETENTION_DAYS,
  cleanDetails,
  clientIp,
  config,
  looksLikeCsv,
  looksLikeLink,
  rateLimited,
  safeFileName,
  sendMail,
  sendToRender,
} from "@/lib/auditUpload";

/* The whole upload in one request — see lib/auditUpload.ts for the why. */
export const maxDuration = 60;

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length")) > MAX_SEND_BYTES + 64_000) {
    return NextResponse.json({ error: "too-big" }, { status: 413 });
  }
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "invalid" }, { status: 400 });

  /* The honeypot: a bot that fills every field is told it worked and sent
     nowhere, so it has no reason to try again. */
  if (form.get("website")) return NextResponse.json({ ok: true });

  if (rateLimited(clientIp(req))) {
    return NextResponse.json({ error: "rate-limited" }, { status: 429 });
  }

  const details = cleanDetails((k) => form.get(k));
  const file = form.get("file");
  const originalName = typeof form.get("fileName") === "string" ? (form.get("fileName") as string) : "";
  if (!details || !(file instanceof Blob) || !/\.csv$/i.test(originalName) || looksLikeLink(originalName)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  let c;
  try {
    c = config();
  } catch (e) {
    console.error("[audit] not configured:", (e as Error).message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  /* Gzipped by the browser where it can be; sent as-is where it can't. */
  let csv: Uint8Array<ArrayBuffer>;
  try {
    const sent = new Uint8Array(await file.arrayBuffer());
    csv = form.get("encoding") === "gzip" ? new Uint8Array(gunzipSync(sent, { maxOutputLength: MAX_BYTES })) : sent;
  } catch {
    /* Unzipping past MAX_BYTES throws too: a 4 MB zip can hide far more. */
    return NextResponse.json({ error: "too-big" }, { status: 413 });
  }
  if (csv.length > MAX_BYTES) return NextResponse.json({ error: "too-big" }, { status: 413 });
  if (!looksLikeCsv(csv.subarray(0, 8192))) return NextResponse.json({ error: "not-csv" }, { status: 422 });

  const fileName = safeFileName(originalName);
  let deletedAfter: string | undefined;
  try {
    deletedAfter = (await sendToRender(c, details, fileName, csv)).deleted_after;
  } catch (e) {
    console.error("[audit] Render upload failed:", (e as Error).message);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }

  const deletes = deletedAfter ? new Date(deletedAfter) : new Date(Date.now() + RETENTION_DAYS * 86_400_000);
  const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const size = csv.length < 1024 * 1024 ? `${Math.ceil(csv.length / 1024)} KB` : `${(csv.length / 1024 / 1024).toFixed(1)} MB`;

  /* The file is safe on Render from here on, so neither email failing is the
     sender's problem: both are logged, neither is shown. Emil's goes first
     because a file he never hears about is a prospect lost. */
  await sendMail(c, {
    to: c.notifyTo,
    replyTo: details.email,
    fromName: "Nordic Logic website",
    subject: `New audit upload: ${details.company}`,
    text: [
      `${details.name} at ${details.company} sent invoices for an audit.`,
      "",
      `Name:     ${details.name}`,
      `Company:  ${details.company}`,
      `Email:    ${details.email}`,
      `File:     ${fileName} (${size})`,
      "",
      "It is in the website uploads on Render.",
      `It is deleted automatically on ${day(deletes)}, ${RETENTION_DAYS} days after upload.`,
      "",
      "Reply to this email to answer them directly.",
    ].join("\n"),
  }).catch((e) => console.error("[audit] notification failed:", (e as Error).message));

  await sendMail(c, {
    to: details.email,
    replyTo: c.from,
    fromName: "Emil at Nordic Logic",
    subject: "Your invoices arrived",
    text: [
      `Hi ${details.name},`,
      "",
      `Thanks, your invoices arrived (${fileName}).`,
      "",
      "I'll go through them and email your breakdown within a week. If anything in the file is unclear, I'll reply here first.",
      "",
      "Emil",
      "Nordic Logic",
    ].join("\n"),
  }).catch((e) => console.error("[audit] confirmation failed:", (e as Error).message));

  return NextResponse.json({ ok: true });
}
