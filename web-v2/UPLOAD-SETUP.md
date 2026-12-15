# Audit upload — setup

How the form on every page gets to work. The code is in `lib/auditUpload.ts` and
`app/api/audit/`. Until the settings below exist in Vercel, the form shows
"Your invoices didn't send" and stores nothing.

Both accounts are Emil's, because he is responsible for the data.

## 1. AWS S3 (storage, Stockholm)

1. Create a bucket in **eu-north-1 (Stockholm)**, for example `nordiclogic-audit-uploads`.
   Keep "Block all public access" ON. Default encryption (SSE-S3) is on by default; leave it.
2. **Lifecycle rule** (Management → Create lifecycle rule):
   - Name: `delete-uploads-after-100-days`
   - Prefix: `uploads/`
   - Action: "Expire current versions of objects" after **100** days.

   This rule is what deletes files. The site only states the date in Emil's email.
3. **CORS** (Permissions → CORS). This lets the browser upload straight to the bucket:

   ```json
   [
     {
       "AllowedOrigins": [
         "https://nordic-logic.vercel.app",
         "https://nordic-logic-*.vercel.app",
         "https://nordiclogic.io",
         "https://www.nordiclogic.io"
       ],
       "AllowedMethods": ["POST"],
       "AllowedHeaders": ["*"]
     }
   ]
   ```
4. **IAM user** for the website, with programmatic access only and this policy and nothing else:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
         "Resource": "arn:aws:s3:::nordiclogic-audit-uploads/uploads/*"
       }
     ]
   }
   ```
   Then create an access key for it.

**Deleting on request:** each upload is one folder, `uploads/<date>/<id>/`, holding the CSV and
`details.json`. Delete that folder in the S3 console.

## 2. SendGrid (email)

1. Settings → Sender Authentication → **Authenticate Your Domain**:
   - DNS host: Other (Porkbun)
   - Domain: `nordiclogic.io`
   - Automated security: ON

   SendGrid then shows **three CNAME records**. Add them at Porkbun, then click Verify.
   - They only add SendGrid as an authorised sender (DKIM, plus its own bounce subdomain).
   - Google Workspace mail, the MX record and the existing SPF record stay exactly as they are.
2. Settings → API Keys → Create, with **Restricted Access** and only **Mail Send** on.
3. Click and open tracking are switched off in every message the site sends, so there is
   nothing to change there.

## 3. Vercel environment variables

The project is nordic-logic → Settings → Environment Variables, for Production and Preview.

| Name | Value |
|---|---|
| `AUDIT_S3_BUCKET` | the bucket name |
| `AUDIT_S3_REGION` | `eu-north-1` (the default; can be left out) |
| `AUDIT_S3_ACCESS_KEY_ID` | the IAM user's access key |
| `AUDIT_S3_SECRET_ACCESS_KEY` | its secret |
| `SENDGRID_API_KEY` | the Mail Send key |
| `AUDIT_NOTIFY_TO` | where new uploads are announced (default `emil@nordiclogic.io`) |
| `AUDIT_FROM` | the sender address (default `emil@nordiclogic.io`) |

The names start with `AUDIT_`, not `AWS_`, because Vercel reserves the `AWS_` names for itself.
Redeploy after adding them.

## 4. Check it end to end

On the preview link, send a small CSV through the form. Then check all four:

- The CSV and `details.json` are in the bucket, under `uploads/<today>/`.
- Emil gets "New audit upload: …" with a download link that works.
- The sender gets "Your invoices arrived" from emil@nordiclogic.io.
- In Gmail, "Show original" on that confirmation shows **SPF, DKIM and DMARC: PASS**.
