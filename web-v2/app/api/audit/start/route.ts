import { NextResponse } from "next/server";
import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import {
  MAX_BYTES,
  cleanDetails,
  clientIp,
  config,
  newUploadPrefix,
  rateLimited,
  s3,
  safeFileName,
  signToken,
} from "@/lib/auditUpload";

/* Step 1 of 3 — see lib/auditUpload.ts. Hands the browser a one-time S3 form
   for exactly one key, and a token that step 3 needs to finish the job. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  /* The honeypot: a field people never see, so only a bot fills it. It gets a
     success that does nothing, so it has no reason to try again. */
  if (body?.website) return NextResponse.json({ skip: true });

  if (rateLimited(clientIp(req))) {
    return NextResponse.json({ error: "rate-limited" }, { status: 429 });
  }

  const details = cleanDetails(body);
  const fileName = typeof body?.fileName === "string" ? body.fileName : "";
  const size = Number(body?.size);
  if (!details || !/\.csv$/i.test(fileName) || !(size > 0 && size <= MAX_BYTES)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  let c;
  try {
    c = config();
  } catch (e) {
    console.error("[audit] not configured:", (e as Error).message);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }

  const key = `${newUploadPrefix()}/${safeFileName(fileName)}`;
  /* The size cap and the content type are enforced by S3 itself against this
     policy — the browser's own checks are a courtesy, this is the rule. */
  const post = await createPresignedPost(s3(c), {
    Bucket: c.bucket,
    Key: key,
    Conditions: [
      ["content-length-range", 1, MAX_BYTES],
      ["eq", "$Content-Type", "text/csv"],
    ],
    Fields: { "Content-Type": "text/csv" },
    Expires: 15 * 60,
  });

  return NextResponse.json({
    url: post.url,
    fields: post.fields,
    token: signToken({ ...details, key, fileName: safeFileName(fileName) }),
  });
}
