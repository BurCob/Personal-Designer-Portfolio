import nodemailer from "nodemailer";
import {
  inquiryError,
  isInquiryLocale,
  localeFromHeader,
  oneLine,
  type InquiryError,
  type InquiryLocale,
} from "@/lib/inquiry";
import { rateLimit } from "@/lib/rate-limit";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_INQUIRY_TO = "admin@burcob.online";
const DEFAULT_SMTP_HOST = "smtp.zoho.eu";
const DEFAULT_SMTP_PORT = 465;

function inquiryRecipient() {
  const configured = process.env.INQUIRY_TO_EMAIL?.trim();
  return configured || DEFAULT_INQUIRY_TO;
}

function smtpSettings() {
  const host = process.env.SMTP_HOST?.trim() || DEFAULT_SMTP_HOST;
  const rawPort = process.env.SMTP_PORT?.trim();
  const port = rawPort ? Number(rawPort) : DEFAULT_SMTP_PORT;
  const user = process.env.SMTP_USER?.trim() || "";
  const pass = process.env.SMTP_PASSWORD || "";

  return { host, port, user, pass };
}

function errorResponse(
  locale: InquiryLocale,
  key: InquiryError,
  status: number,
  headers?: HeadersInit,
) {
  return Response.json(
    { error: inquiryError(locale, key) },
    { status, headers },
  );
}

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  const headerLocale = localeFromHeader(
    request.headers.get("accept-language"),
  );

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return errorResponse(headerLocale, "invalidJson", 400);
  }

  const locale =
    payload &&
    typeof payload === "object" &&
    isInquiryLocale((payload as { locale?: unknown }).locale)
      ? (payload as { locale: InquiryLocale }).locale
      : headerLocale;

  const limit = rateLimit(clientIp(request));

  if (!limit.ok) {
    return errorResponse(locale, "rateLimited", 429, {
      "Retry-After": String(limit.retryAfter),
    });
  }

  if (!payload || typeof payload !== "object") {
    return errorResponse(locale, "invalidForm", 400);
  }

  const body = payload as Record<string, unknown>;
  const honeypot = body.company_website;

  if (typeof honeypot === "string" && honeypot.trim()) {
    return Response.json({ success: true });
  }

  if (honeypot != null && typeof honeypot !== "string") {
    return errorResponse(locale, "invalidForm", 400);
  }

  const name = typeof body.name === "string" ? oneLine(body.name) : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const need = typeof body.need === "string" ? oneLine(body.need) : "";
  const budget = typeof body.budget === "string" ? oneLine(body.budget) : "";

  if (
    !name ||
    !email ||
    !message ||
    name.length > 100 ||
    email.length > 254 ||
    message.length > 5000
  ) {
    return errorResponse(locale, "invalidFields", 400);
  }

  if (!EMAIL_PATTERN.test(email)) {
    return errorResponse(locale, "invalidEmail", 400);
  }

  if (
    (body.need != null && typeof body.need !== "string") ||
    (body.budget != null && typeof body.budget !== "string") ||
    need.length > 200 ||
    budget.length > 100
  ) {
    return errorResponse(locale, "invalidForm", 400);
  }

  const smtp = smtpSettings();

  if (!smtp.user || !smtp.pass || !Number.isInteger(smtp.port)) {
    console.error(
      "Inquiry email error: SMTP_USER, SMTP_PASSWORD, or SMTP_PORT is missing or invalid.",
    );
    return errorResponse(locale, "unavailable", 500);
  }

  const recipient = inquiryRecipient();

  if (!EMAIL_PATTERN.test(recipient) || !EMAIL_PATTERN.test(smtp.user)) {
    console.error(
      "Inquiry email error: INQUIRY_TO_EMAIL or SMTP_USER is not a valid address.",
    );
    return errorResponse(locale, "unavailable", 500);
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      requireTLS: smtp.port === 587,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
    });

    await transporter.sendMail({
      from: {
        name: "Portfolio form",
        address: smtp.user,
      },
      to: recipient,
      replyTo: email,
      subject: `New project inquiry from ${name}`,
      text: `
NEW PROJECT INQUIRY

Name: ${name}
Email: ${email}

What do you need?
${need || "Not specified"}

Approximate budget:
${budget || "Not specified"}

PROJECT DESCRIPTION:
${message}
      `,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Inquiry email error:", error);
    return errorResponse(locale, "unavailable", 500);
  }
}
