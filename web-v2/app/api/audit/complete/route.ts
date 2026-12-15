import { NextResponse } from "next/server";
import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  LINK_SECONDS,
  MAX_BYTES,
  RETENTION_DAYS,
  config,
  looksLikeCsv,
  s3,
  sendMail,
  verifyToken,
} from "@/lib/auditUpload";

/* Step 3 of 3 — see lib/auditUpload.ts. The file is in the bucket; this checks
   it, files the details beside it, and sends the two emails. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const claims = verifyToken(body?.token);
  if (!claims) return NextResponse.json({ error: "invalid" }, { status: 400 });

  let c;
  try {
    c = config();
  } catch (e) {
    console.error("[audit] not configured:", (e as Error).message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  const client = s3(c);
  const { key } = claims;

  const head = await client.send(new HeadObjectCommand({ Bucket: c.bucket, Key: key })).catch(() => null);
  const size = head?.ContentLength ?? 0;
  if (!head || size < 1 || size > MAX_BYTES) {
    return NextResponse.json({ error: "missing" }, { status: 400 });
  }

  /* The first 8 KB is enough to tell text from binary and find a delimiter. */
  const first = await client.send(new GetObjectCommand({ Bucket: c.bucket, Key: key, Range: "bytes=0-8191" }));
  const bytes = await first.Body!.transformToByteArray();
  if (!looksLikeCsv(bytes)) {
    await client.send(new DeleteObjectCommand({ Bucket: c.bucket, Key: key }));
    return NextResponse.json({ error: "not-csv" }, { status: 422 });
  }

  const uploaded = new Date();
  const deletes = new Date(uploaded.getTime() + RETENTION_DAYS * 86_400_000);
  const linkExpires = new Date(uploaded.getTime() + LINK_SECONDS * 1000);
  const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  /* Emil: submissions go to this storage and to his email, nowhere else — so
     the contact details live beside the file and share its deletion date. */
  await client.send(
    new PutObjectCommand({
      Bucket: c.bucket,
      Key: key.replace(/[^/]+$/, "details.json"),
      ContentType: "application/json",
      Body: JSON.stringify(
        {
          name: claims.name,
          company: claims.company,
          email: claims.email,
          file: claims.fileName,
          bytes: size,
          uploaded: uploaded.toISOString(),
          deletedAutomaticallyOn: deletes.toISOString().slice(0, 10),
        },
        null,
        2,
      ),
    }),
  );

  const link = await getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: c.bucket,
      Key: key,
      ResponseContentDisposition: `attachment; filename="${claims.fileName}"`,
    }),
    { expiresIn: LINK_SECONDS },
  );

  /* Emil's email first, and it has to land: a file he never hears about is a
     prospect lost. If it fails, the sender sees an error and can send again. */
  try {
    await sendMail({
      to: c.notifyTo,
      replyTo: claims.email,
      fromName: "Nordic Logic website",
      subject: `New audit upload: ${claims.company}`,
      text: [
        `${claims.name} at ${claims.company} sent invoices for an audit.`,
        "",
        `Name:     ${claims.name}`,
        `Company:  ${claims.company}`,
        `Email:    ${claims.email}`,
        `File:     ${claims.fileName} (${size < 1024 * 1024 ? `${Math.ceil(size / 1024)} KB` : `${(size / 1024 / 1024).toFixed(1)} MB`})`,
        "",
        `Download (link works until ${day(linkExpires)}):`,
        link,
        "",
        `The file and these details are deleted automatically on ${day(deletes)}, ${RETENTION_DAYS} days after upload.`,
        `In S3: ${key}`,
        "",
        "Reply to this email to answer them directly.",
      ].join("\n"),
    });
  } catch (e) {
    console.error("[audit] notification failed:", (e as Error).message);
    return NextResponse.json({ error: "notify-failed" }, { status: 502 });
  }

  /* The confirmation is a courtesy: the file is safe and Emil knows, so a
     failure here is logged, not shown. */
  await sendMail({
    to: claims.email,
    replyTo: c.from,
    fromName: "Emil at Nordic Logic",
    subject: "Your invoices arrived",
    text: [
      `Hi ${claims.name},`,
      "",
      `Thanks, your invoices arrived (${claims.fileName}).`,
      "",
      "I'll go through them and email your breakdown within a week. If anything in the file is unclear, I'll reply here first.",
      "",
      "Emil",
      "Nordic Logic",
    ].join("\n"),
  }).catch((e) => console.error("[audit] confirmation failed:", (e as Error).message));

  return NextResponse.json({ ok: true });
}
