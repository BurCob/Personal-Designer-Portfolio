"use client";

import { useTransition, useOptimistic } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export default function LanguageSwitcher({
  className,
}: {
  className?: string;
}) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("Language");

  const [pending, startTransition] = useTransition();
  const [activeLocale, setActiveLocale] = useOptimistic(locale);

  const locales = [...routing.locales].sort(
    (a, b) => Number(a === "en") - Number(b === "en"),
  );

  function change(next: string) {
    if (next === activeLocale || pending) return;

    startTransition(() => {
      setActiveLocale(next);

      router.replace(pathname, {
        locale: next as (typeof routing.locales)[number],
        scroll: false,
      });
    });
  }

  const short: Record<string, string> = {
    uk: t("ukShort"),
    en: t("enShort"),
  };

  const full: Record<string, string> = {
    uk: t("uk"),
    en: t("en"),
  };

  return (
    <div
      className={cn("lang", className)}
      role="group"
      aria-label={t("label")}
    >
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          className={cn("lang__btn", code === activeLocale && "is-active")}
          aria-pressed={code === activeLocale}
          aria-label={full[code] ?? code}
          disabled={pending}
          onClick={() => change(code)}
        >
          <span aria-hidden="true">{short[code] ?? code.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}
