# Tetiana Yashchyshyna — portfolio

Personal site for independent web designer Tetiana Yashchyshyna. One page in English (`/en`) and Ukrainian (`/uk`), with a project inquiry form.

Live site: [https://personal-designer-portfolio.vercel.app](https://personal-designer-portfolio.vercel.app)

## Scripts

```bash
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). The root path redirects to `/en`.

## Environment

Copy these into `.env.local` for the inquiry form. `.env*` files are gitignored.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SMTP_HOST` | no | SMTP server. Defaults to `smtp.zoho.eu` (Zoho EU). Other regions use a different host, for example `smtp.zoho.com` |
| `SMTP_PORT` | no | `465` (implicit TLS, the default) or `587` (STARTTLS) |
| `SMTP_USER` | yes, to send mail | Zoho mailbox login, for example `admin@burcob.online`. This address is also the From address |
| `SMTP_PASSWORD` | yes, to send mail | Zoho app-specific password, not the normal mailbox password |
| `INQUIRY_TO_EMAIL` | no | Inbox that receives inquiries. Defaults to `admin@burcob.online` |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical origin for metadata, sitemap and JSON-LD. Defaults to `https://personal-designer-portfolio.vercel.app` |

Copy `.env.example` to `.env.local`. On Vercel, set `SMTP_USER` and `SMTP_PASSWORD` for Production and Preview. Set `SMTP_HOST` only if the mailbox is not on Zoho EU. Do not commit secrets.

Create the app password in Zoho Mail: My Account → Security → App Passwords. EU accounts send through `smtp.zoho.eu`.

Mail is sent with Nodemailer. `From` is `SMTP_USER` with the display name “Portfolio form” (Zoho rejects a different From address). The visitor’s address is `Reply-To`, so a reply from the admin mailbox goes back to them.

The form posts to `POST /api/send-inquiry`. It rejects broken JSON with 400, strips line breaks from the name, need and budget fields, and ignores submissions that fill the hidden `company_website` field. A best-effort limit allows 5 submissions per IP per 30 minutes. That counter lives in the memory of one server instance: on Vercel a cold start or another isolate does not share it, so it slows casual spam and does not replace a shared store or a captcha if abuse continues.

## Stack

Next.js App Router, React, next-intl, and CSS. Fonts are Inter and Space Grotesk via `next/font`. Portfolio images in `public/portfolio` are WebP sources; Next.js Image serves AVIF or WebP at quality 75.

Security headers are set in `next.config.ts`. Content-Security-Policy is report-only so it does not block the page. `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `X-Content-Type-Options` are enforced. Vercel also sends HSTS.

## License

No license file is in this repository yet. The owner has not chosen one. All rights stay with the author until a license is added.
