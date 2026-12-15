# Audit upload — setup

How the form on every page works. The code is in `lib/auditUpload.ts` and
`app/api/audit/upload/route.ts`.

- **The file** goes to Emil's own app on Render (`/api/website-upload`), which saves it on the
  Render disk and deletes it 100 days later. Guide for that side: `Render upload inbox for
  Emil.md` in the project folder.
- **The two emails** go out through Emil's Gmail: "New audit upload" to him, "Your invoices
  arrived" to the sender.

Until every setting below is in Vercel, the form shows "Your invoices didn't send" and
nothing is stored.

## 1. Render (done, 2026-12-15)

In Vercel already, Production and Preview:

| Name | Value |
|---|---|
| `RENDER_UPLOAD_URL` | `https://nordic-logic-audit.onrender.com/api/website-upload` |
| `RENDER_UPLOAD_SECRET` | the same key as `WEBSITE_UPLOAD_SECRET` on Render |

## 2. Google (Emil, signed in as emil@nordiclogic.io, about 15 minutes)

The site only ever gets one permission: `gmail.send`, which can send as
emil@nordiclogic.io but cannot read his mail. Nothing changes in DNS. Google's SPF, DKIM and
DMARC records are already in place.

1. [console.cloud.google.com](https://console.cloud.google.com) → create a project, for example
   `nordiclogic-website`.
2. APIs & Services → Library → enable **Gmail API**.
3. Google Auth Platform (the OAuth consent screen) → Get started:
   - App name: `Nordic Logic website`, support email: emil@nordiclogic.io
   - Audience: **Internal**. This keeps it to his own domain, with no Google review and no
     7-day token expiry.
   - Data access → Add scopes → `https://www.googleapis.com/auth/gmail.send`, nothing else.
4. Clients → Create client → **Web application**, name `website`.
   Authorized redirect URI: `https://developers.google.com/oauthplayground`.
   Copy the **Client ID** and **Client secret**.
5. The refresh token, at [developers.google.com/oauthplayground](https://developers.google.com/oauthplayground):
   - Gear icon (top right) → tick **Use your own OAuth credentials** → paste the ID and secret.
   - Step 1: paste `https://www.googleapis.com/auth/gmail.send` → Authorize APIs →
     choose emil@nordiclogic.io → Allow.
   - Step 2: **Exchange authorization code for tokens** → copy the **Refresh token**.

To cut the site off later: myaccount.google.com → Security → Your connections to third-party
apps → Nordic Logic website → remove access.

## 3. Vercel environment variables

nordic-logic → Settings → Environment Variables, for Production and Preview, marked Sensitive.

| Name | Value |
|---|---|
| `AUDIT_GOOGLE_CLIENT_ID` | from 2.4 |
| `AUDIT_GOOGLE_CLIENT_SECRET` | from 2.4 |
| `AUDIT_GOOGLE_REFRESH_TOKEN` | from 2.5 |
| `AUDIT_NOTIFY_TO` | optional: where new uploads are announced (default `emil@nordiclogic.io`) |
| `AUDIT_FROM` | optional: the sender (default `emil@nordiclogic.io`; must be the account that made the token, or one of its Gmail aliases) |

Redeploy after adding them.

## 4. Check it end to end, on a preview link

- Send a small CSV and a big one (around 15 MB) through the form. Both say "That is everything we need."
- Emil gets "New audit upload: …" for each, and the sender gets "Your invoices arrived" from
  emil@nordiclogic.io.
- In Gmail, "Show original" on the confirmation shows **SPF, DKIM and DMARC: PASS**.
- A renamed .xlsx or .zip is refused with "That is not a CSV", and nothing reaches Render.
- Both files are on the Render disk under `website-uploads/`, each with a `details.json`.

**Big files:** the browser gzips the CSV before sending, because Vercel takes 4.5 MB per
request. Invoice exports shrink about tenfold, so the 20 MB limit fits. A file that still
won't fit is refused with "That file is too big to send here", and nothing is stored.

**Deleting on request:** delete the folder for that upload from the Render disk. Otherwise the
inbox removes it 100 days after upload.
