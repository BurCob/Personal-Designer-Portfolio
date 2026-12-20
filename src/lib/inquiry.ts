import { routing } from "@/i18n/routing";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type InquiryLocale = (typeof routing.locales)[number];

const messages = {
  en: {
    invalidJson: "The form data could not be read. Please try again.",
    invalidFields: "Please check the required fields.",
    invalidEmail: "Enter a valid email address.",
    invalidForm: "Invalid form data.",
    rateLimited: "Too many inquiries. Please try again in a little while.",
    unavailable: "Unable to send your inquiry. Please try again.",
  },
  uk: {
    invalidJson: "Не вдалося прочитати дані форми. Спробуйте ще раз.",
    invalidFields: "Перевірте обов'язкові поля.",
    invalidEmail: "Введіть коректну адресу електронної пошти.",
    invalidForm: "Некоректні дані форми.",
    rateLimited: "Забагато заявок. Спробуйте трохи пізніше.",
    unavailable: "Не вдалося надіслати заявку. Спробуйте ще раз.",
  },
} as const;

export type InquiryError = keyof (typeof messages)["en"];

export function isInquiryLocale(value: unknown): value is InquiryLocale {
  return (
    typeof value === "string" &&
    (routing.locales as readonly string[]).includes(value)
  );
}

export function localeFromHeader(header: string | null): InquiryLocale {
  if (!header) return "en";
  const tags = header
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase())
    .filter(Boolean);

  for (const tag of tags) {
    if (tag.startsWith("uk") || tag.startsWith("ua")) return "uk";
    if (tag.startsWith("en")) return "en";
  }

  return "en";
}

export function inquiryError(locale: InquiryLocale, key: InquiryError) {
  return messages[locale][key];
}

export function oneLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").replace(/[ \t]{2,}/g, " ").trim();
}
