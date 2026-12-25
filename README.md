# Tetiana Yashchyshyna — portfolio

Personal site for independent web designer Tetiana Yashchyshyna. One page in English (`/en`) and Ukrainian (`/uk`), with a project inquiry form.

Live site: [https://tetiana-yashchyshyna.burcob.online](https://tetiana-yashchyshyna.burcob.online)

## Screenshots

### Desktop hero — English

![Desktop English hero](docs/images/desktop-en-hero.png)

### Desktop hero — Ukrainian

![Desktop Ukrainian hero](docs/images/desktop-uk-hero.png)

### Mobile hero — Ukrainian

![Mobile Ukrainian hero](docs/images/mobile-uk-hero.png)

### Contact / brief

![Contact brief section](docs/images/contact-brief.png)

## Features

- Single-page portfolio: hero, about, services, works, before/after, process, FAQ, and brief
- English and Ukrainian editions with an `EN / UK` switcher that keeps the current section
- Inquiry form with client and server validation, honeypot, SMTP delivery, and optional CRM webhook forwarding
- Technical SEO for both locales: canonical URLs, hreflang, Open Graph, Twitter cards, JSON-LD, sitemap, and robots

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root path redirects to `/en`.

## Environment

Copy `.env.example` to `.env.local`. `.env*` files are gitignored.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SMTP_HOST` | no | SMTP server. Defaults to `smtp.zoho.eu` |
| `SMTP_PORT` | no | `465` (implicit TLS, the default) or `587` (STARTTLS) |
| `SMTP_USER` | yes, to send mail | Zoho mailbox login. This address is also the From address |
| `SMTP_PASSWORD` | yes, to send mail | Zoho app-specific password |
| `INQUIRY_TO_EMAIL` | no | Inbox that receives inquiries. Defaults to `admin@burcob.online` |
| `CRM_WEBHOOK_URL` | no | BurCob Workspace CRM inbound webhook URL, for example `https://kanban.burcob.online/api/crm/inbound/{sourceId}`. Used only on the server |
| `CRM_WEBHOOK_TOKEN` | no | Bearer token for the CRM inbound webhook. Used only on the server |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical origin for metadata, sitemap, and JSON-LD. Production uses `https://tetiana-yashchyshyna.burcob.online` |

On Vercel, set `SMTP_USER` and `SMTP_PASSWORD` for Production and Preview. Set `CRM_WEBHOOK_URL` and `CRM_WEBHOOK_TOKEN` together when CRM forwarding should run. Set `NEXT_PUBLIC_SITE_URL` to the live origin. Do not commit secrets, and do not expose the CRM variables to the browser.

Create the app password in Zoho Mail: My Account → Security → App Passwords. EU accounts send through `smtp.zoho.eu`.

Mail is sent with Nodemailer. `From` is `SMTP_USER` with the display name “Portfolio form”. The visitor’s address is `Reply-To`. SMTP stays the backup channel when CRM forwarding is enabled.

The form posts to `POST /api/send-inquiry`. It rejects broken JSON with 400, strips line breaks from the name, need, and budget fields, and ignores submissions that fill the hidden `company_website` field. A best-effort limit allows 5 submissions per IP per 30 minutes in the memory of one server instance.

When both `CRM_WEBHOOK_URL` and `CRM_WEBHOOK_TOKEN` are set, each valid inquiry is also posted server-to-server to the CRM webhook with a 7-second timeout. The payload includes `name`, `email`, `message`, `pageUrl` (from the form or `Referer`), `utm` when present, and extra fields such as `need`, `budget`, and `locale`. If either CRM variable is missing, forwarding is skipped. A CRM failure does not fail the form when email succeeds, and a CRM `201` still returns success when SMTP is unavailable or fails.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Typecheck |

## Project structure

```text
src/app/[locale]/     Localized pages, metadata, and JSON-LD
src/app/api/          Inquiry endpoint
src/components/       Layout, sections, and shared UI
src/i18n/             next-intl routing and request config
src/lib/              Fonts, site constants, inquiry helpers, CRM webhook, JSON-LD
src/styles/           Design tokens and base CSS
messages/             English and Ukrainian copy
public/               Icons, favicon, Open Graph image, portfolio media
docs/images/          README screenshots
```

## SEO and i18n

- `/en` uses `lang="en"` and `/uk` uses `lang="uk"`
- Bidirectional `hreflang` alternates for `en`, `uk`, and `x-default`
- Localized JSON-LD graph with `Person`, `WebSite`, and `ProfilePage`
- `sitemap.xml` lists both canonical URLs with a stable `lastmod` date
- `robots.txt` points at the sitemap
- `/favicon.ico` is served alongside the SVG and PNG icons
- Heading font stack is Space Grotesk, then Manrope for Cyrillic glyphs on `/uk`

## Stack

Next.js App Router, React, next-intl, and CSS. Fonts are Inter, Space Grotesk, and Manrope via `next/font`. Portfolio images in `public/portfolio` are WebP sources; Next.js Image serves AVIF or WebP at quality 75.

Security headers are set in `next.config.ts`. Content-Security-Policy is report-only so it does not block the page. `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `X-Content-Type-Options` are enforced. Vercel also sends HSTS.

## License

No license file is in this repository yet. The owner has not chosen one. All rights stay with the author until a license is added.
