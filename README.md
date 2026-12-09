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
| `GMAIL_USER` | yes, to send mail | Gmail address used as the SMTP sender. It is not the inbox that receives inquiries |
| `GMAIL_APP_PASSWORD` | yes, to send mail | Google app password for that account. Not your normal Gmail password |
| `INQUIRY_TO_EMAIL` | no | Inbox that receives inquiries. Defaults to `admin@burcob.online` |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical origin for metadata, sitemap and JSON-LD. Defaults to `https://personal-designer-portfolio.vercel.app` |

On Vercel, set `GMAIL_USER` and `GMAIL_APP_PASSWORD` for Production and Preview. Set `INQUIRY_TO_EMAIL` only if the recipient should not be `admin@burcob.online`. Do not commit them.

Mail is sent through Gmail SMTP. The visitor's address is `Reply-To`, so a reply from the admin mailbox goes back to them. Gmail may show the authenticated `GMAIL_USER` as the From address.

The form posts to `POST /api/send-inquiry`. It rejects broken JSON with 400, strips line breaks from the name, need and budget fields, and ignores submissions that fill the hidden `company_website` field. A best-effort limit allows 5 submissions per IP per 30 minutes. That counter lives in the memory of one server instance: on Vercel a cold start or another isolate does not share it, so it slows casual spam and does not replace a shared store or a captcha if abuse continues.

## Stack

Next.js App Router, React, next-intl, and CSS. Fonts are Inter and Space Grotesk via `next/font`. Portfolio images in `public/portfolio` are WebP sources; Next.js Image serves AVIF or WebP at quality 75.

Security headers are set in `next.config.ts`. Content-Security-Policy is report-only so it does not block the page. `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `X-Content-Type-Options` are enforced. Vercel also sends HSTS.

## License

No license file is in this repository yet. The owner has not chosen one. All rights stay with the author until a license is added.
