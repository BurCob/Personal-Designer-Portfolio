const CRM_TIMEOUT_MS = 7000;
const CRM_MAX_BODY_BYTES = 32 * 1024;
const PAGE_URL_MAX_LENGTH = 2000;
const UTM_VALUE_MAX_LENGTH = 200;
const PHONE_MAX_LENGTH = 50;

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type CrmLeadInput = {
  name: string;
  email: string;
  phone?: string;
  message: string;
  pageUrl?: string;
  utm?: Record<string, string>;
  fields?: Record<string, string>;
};

function crmConfig() {
  const url = process.env.CRM_WEBHOOK_URL?.trim() || "";
  const token = process.env.CRM_WEBHOOK_TOKEN?.trim() || "";
  return { url, token };
}

export function isCrmWebhookConfigured() {
  const { url, token } = crmConfig();
  return Boolean(url && token);
}

function isHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function resolvePageUrl(
  payloadPageUrl: unknown,
  referer: string | null,
) {
  const candidates = [
    typeof payloadPageUrl === "string" ? payloadPageUrl.trim() : "",
    referer?.trim() || "",
  ];

  for (const candidate of candidates) {
    if (
      candidate &&
      candidate.length <= PAGE_URL_MAX_LENGTH &&
      isHttpUrl(candidate)
    ) {
      return candidate;
    }
  }

  return undefined;
}

export function resolvePhone(value: unknown) {
  if (typeof value !== "string") return undefined;
  const phone = value.trim();
  if (!phone || phone.length > PHONE_MAX_LENGTH) return undefined;
  return phone;
}

function addUtmValue(
  utm: Record<string, string>,
  key: string,
  value: string,
) {
  const trimmed = value.trim();
  if (!trimmed) return;
  utm[key] = trimmed.slice(0, UTM_VALUE_MAX_LENGTH);
}

export function collectUtm(
  body: Record<string, unknown>,
  pageUrl?: string,
) {
  const utm: Record<string, string> = {};

  if (body.utm && typeof body.utm === "object" && !Array.isArray(body.utm)) {
    for (const [key, value] of Object.entries(
      body.utm as Record<string, unknown>,
    )) {
      if (typeof value === "string") addUtmValue(utm, key, value);
    }
  }

  for (const key of UTM_KEYS) {
    const value = body[key];
    if (typeof value === "string") addUtmValue(utm, key, value);
  }

  if (pageUrl) {
    try {
      const params = new URL(pageUrl).searchParams;
      for (const key of UTM_KEYS) {
        if (utm[key]) continue;
        const value = params.get(key);
        if (value) addUtmValue(utm, key, value);
      }
    } catch {
      // pageUrl was already validated; ignore unexpected parse failures.
    }
  }

  return Object.keys(utm).length ? utm : undefined;
}

function hasLeadContent(payload: Record<string, unknown>) {
  return Object.values(payload).some((value) => {
    if (typeof value === "string") return Boolean(value.trim());
    if (value && typeof value === "object") {
      return Object.keys(value as object).length > 0;
    }
    return false;
  });
}

export async function forwardInquiryToCrm(lead: CrmLeadInput) {
  const { url, token } = crmConfig();
  if (!url || !token) return false;

  if (!isHttpUrl(url)) {
    console.error("CRM webhook error: webhook URL is invalid.");
    return false;
  }

  const payload: Record<string, unknown> = {};
  if (lead.name) payload.name = lead.name;
  if (lead.email) payload.email = lead.email;
  if (lead.phone) payload.phone = lead.phone;
  if (lead.message) payload.message = lead.message;
  if (lead.pageUrl) payload.pageUrl = lead.pageUrl;
  if (lead.utm) payload.utm = lead.utm;
  if (lead.fields && Object.keys(lead.fields).length > 0) {
    payload.fields = lead.fields;
  }

  if (!hasLeadContent(payload)) {
    console.error("CRM webhook error: lead payload was empty.");
    return false;
  }

  const body = JSON.stringify(payload);
  if (Buffer.byteLength(body, "utf8") > CRM_MAX_BODY_BYTES) {
    console.error("CRM webhook error: payload exceeded 32 KiB.");
    return false;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CRM_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body,
      signal: controller.signal,
    });

    if (response.status === 201) {
      return true;
    }

    console.error(`CRM webhook error: HTTP ${response.status}.`);
    return false;
  } catch (error) {
    const timedOut =
      (error instanceof Error && error.name === "AbortError") ||
      (typeof DOMException !== "undefined" &&
        error instanceof DOMException &&
        error.name === "AbortError");
    console.error(
      timedOut
        ? "CRM webhook error: timed out."
        : "CRM webhook error: request failed.",
    );
    return false;
  } finally {
    clearTimeout(timeout);
  }
}
