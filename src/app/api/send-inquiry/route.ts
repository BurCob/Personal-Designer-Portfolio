import nodemailer from "nodemailer";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_BODY = 20_000;
const hits = new Map<string, number[]>();

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (times.every((time) => now - time >= WINDOW_MS)) hits.delete(key);
    }
  }
  return recent.length > MAX_REQUESTS;
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const stripped = value.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  if (stripped.length > max) return null;
  return stripped;
}

export async function POST(request: Request) {
  if (isLimited(clientIp(request))) {
    return Response.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return Response.json({ error: "Invalid request." }, { status: 415 });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) {
      return Response.json({ error: "Invalid form data." }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;

  if (typeof payload.leave_blank === "string" && payload.leave_blank.trim()) {
    return Response.json({ success: true });
  }

  const name = clean(payload.name, 100);
  const email = clean(payload.email, 254);
  const message = clean(payload.message, 5000);
  const need = payload.need == null ? "" : clean(payload.need, 200);
  const budget = payload.budget == null ? "" : clean(payload.budget, 100);

  if (!name || !email || !message || need == null || budget == null) {
    return Response.json(
      { error: "Please check the required fields." },
      { status: 400 }
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { error: "Invalid email address." },
      { status: 400 }
    );
  }

  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.error("Inquiry email error: Gmail environment variables are missing.");
    return Response.json(
      { error: "Unable to send your inquiry. Please try again." },
      { status: 500 }
    );
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: process.env.GMAIL_USER,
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
    console.error(
      "Inquiry email error:",
      error instanceof Error ? error.message : "unknown"
    );

    return Response.json(
      { error: "Unable to send your inquiry. Please try again." },
      { status: 500 }
    );
  }
}
