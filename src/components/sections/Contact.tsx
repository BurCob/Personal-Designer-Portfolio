"use client";

import { useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import SectionLabel from "../ui/SectionLabel";
import Icon from "../ui/icon/Icon";
import { EMAIL_PATTERN } from "@/lib/inquiry";
import { socials } from "@/lib/site";

type FieldName = "name" | "email" | "need" | "budget" | "message";
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;

const initialValues: Values = {
  name: "",
  email: "",
  need: "",
  budget: "",
  message: "",
};

function FormField({
  label,
  required,
  className,
  children,
  feedback,
}: {
  label: string;
  required?: boolean;
  className: string;
  children: ReactNode;
  feedback: ReactNode;
}) {
  return (
    <label className={className}>
      {label}
      {required ? " *" : ""}
      {children}
      {feedback}
    </label>
  );
}

export default function Contact() {
  const t = useTranslations("Contact");
  const locale = useLocale();

  const [values, setValues] = useState<Values>(initialValues);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [focusedField, setFocusedField] = useState<FieldName | null>(null);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const hints: Record<FieldName, string> = {
    name: t("hints.name"),
    email: t("hints.email"),
    need: t("hints.need"),
    budget: t("hints.budget"),
    message: t("hints.message"),
  };

  function validateField(name: FieldName, value: string): string {
    if (name === "name" && !value.trim()) {
      return t("errors.nameRequired");
    }

    if (name === "email") {
      if (!value.trim()) return t("errors.emailRequired");

      if (!EMAIL_PATTERN.test(value)) {
        return t("errors.emailInvalid");
      }
    }

    if (name === "message" && !value.trim()) {
      return t("errors.messageRequired");
    }

    return "";
  }

  function handleChange(name: FieldName, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));

    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }

    setServerError("");
    setSent(false);
  }

  function handleBlur(name: FieldName) {
    setFocusedField(null);
    setTouched((prev) => ({ ...prev, [name]: true }));

    const error = validateField(name, values[name]);
    setErrors((prev) => ({ ...prev, [name]: error }));
  }

  function fieldClass(name: FieldName) {
    return [
      focusedField === name ? "is-focused" : "",
      values[name].trim() ? "is-filled" : "",
      errors[name] ? "is-error" : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  function fieldFeedback(name: FieldName) {
    if (errors[name]) {
      return (
        <span className="form__hint form__error" id={`${name}-error`}>
          <span aria-hidden="true">!</span>
          {errors[name]}
        </span>
      );
    }

    if (focusedField === name) {
      return (
        <span className="form__hint" id={`${name}-hint`}>
          {hints[name]}
        </span>
      );
    }

    return null;
  }

  function describedBy(name: FieldName) {
    if (errors[name]) return `${name}-error`;
    if (focusedField === name) return `${name}-hint`;
    return undefined;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const nextErrors: Errors = {};

    (Object.keys(initialValues) as FieldName[]).forEach((name) => {
      const error = validateField(name, values[name]);
      if (error) nextErrors[name] = error;
    });

    setTouched({
      name: true,
      email: true,
      need: true,
      budget: true,
      message: true,
    });

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = (Object.keys(initialValues) as FieldName[]).find(
        (name) => nextErrors[name]
      );

      if (firstInvalid) {
        document.getElementById(firstInvalid)?.focus();
      }

      return;
    }

    setSending(true);
    setServerError("");
    setSent(false);

    try {
      const response = await fetch("/api/send-inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept-Language": locale,
        },
        body: JSON.stringify({
          ...values,
          locale,
          company_website: honeypot,
          pageUrl: window.location.href,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setServerError(
          typeof data?.error === "string" ? data.error : t("serverError"),
        );
        return;
      }

      setSent(true);
      setValues(initialValues);
      setHoneypot("");
      setErrors({});
      setTouched({});
    } catch {
      setServerError(t("serverError"));
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="section section--lime contact" id="brief">
      <div className="contact__left">
        <SectionLabel>{t("sectionLabel")}</SectionLabel>

        <h2 className="h2">
          {t("title")}
        </h2>

        <p>{t("description")}</p>

        <ul className="socials">
          {socials.map((s) => {
            const isMail = s.href.startsWith("mailto:");

            return (
              <li key={s.name}>
                <a
                  href={s.href}
                  aria-label={s.name}
                  {...(isMail
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <span>
                    <Icon name={s.icon} />
                  </span>
                  {s.name}
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <form className="form" onSubmit={onSubmit} noValidate>
        <h3>{t("formTitle")}</h3>

        <div className="form__honey" aria-hidden="true">
          <label>
            Company website
            <input
              type="text"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </label>
        </div>

        <div className="form__row">
          <FormField
            label={t("fields.name")}
            required
            className={fieldClass("name")}
            feedback={fieldFeedback("name")}
          >
            <input
              id="name"
              name="name"
              required
              maxLength={100}
              placeholder={t("placeholders.name")}
              value={values.name}
              onFocus={() => setFocusedField("name")}
              onBlur={() => handleBlur("name")}
              onChange={(e) => handleChange("name", e.target.value)}
              aria-invalid={!!errors.name}
              aria-describedby={describedBy("name")}
            />
          </FormField>

          <FormField
            label={t("fields.email")}
            required
            className={fieldClass("email")}
            feedback={fieldFeedback("email")}
          >
            <input
              id="email"
              name="email"
              type="email"
              required
              maxLength={254}
              placeholder={t("placeholders.email")}
              value={values.email}
              onFocus={() => setFocusedField("email")}
              onBlur={() => handleBlur("email")}
              onChange={(e) => handleChange("email", e.target.value)}
              aria-invalid={!!errors.email}
              aria-describedby={describedBy("email")}
            />
          </FormField>
        </div>

        <FormField
          label={t("fields.need")}
          className={fieldClass("need")}
          feedback={fieldFeedback("need")}
        >
          <input
            id="need"
            name="need"
            maxLength={200}
            placeholder={t("placeholders.need")}
            value={values.need}
            onFocus={() => setFocusedField("need")}
            onBlur={() => handleBlur("need")}
            onChange={(e) => handleChange("need", e.target.value)}
          />
        </FormField>

        <FormField
          label={t("fields.budget")}
          className={fieldClass("budget")}
          feedback={fieldFeedback("budget")}
        >
          <input
            id="budget"
            name="budget"
            maxLength={100}
            placeholder={t("placeholders.budget")}
            value={values.budget}
            onFocus={() => setFocusedField("budget")}
            onBlur={() => handleBlur("budget")}
            onChange={(e) => handleChange("budget", e.target.value)}
          />
        </FormField>

        <FormField
          label={t("fields.message")}
          required
          className={fieldClass("message")}
          feedback={fieldFeedback("message")}
        >
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            maxLength={5000}
            placeholder={t("placeholders.message")}
            value={values.message}
            onFocus={() => setFocusedField("message")}
            onBlur={() => handleBlur("message")}
            onChange={(e) => handleChange("message", e.target.value)}
            aria-invalid={!!errors.message}
            aria-describedby={describedBy("message")}
          />
        </FormField>

        <button type="submit" className="form__submit" disabled={sending}>
          {sending
            ? t("sending")
            : sent
              ? t("successButton")
              : `${t("submit")}`}
        </button>

        {sent && (
          <p className="form__note" role="status">
            {t("successMessage")}
          </p>
        )}

        {serverError && (
          <p className="form__note form__server-error" role="alert">
            {serverError}
          </p>
        )}

        <p className="form__note">{t("formNote")}</p>
      </form>
    </section>
  );
}
