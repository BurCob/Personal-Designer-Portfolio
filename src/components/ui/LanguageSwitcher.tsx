"use client";

import { useLayoutEffect, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getPathname, usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const SCROLL_KEY = "portfolio:locale-target-v3";
type Target = { locale: string; pathname: string; hash: string; time: number };
let pendingTarget: Target | null = null;

function saveTarget(locale: string, pathname: string, hash: string) {
  pendingTarget = hash ? { locale, pathname, hash, time: Date.now() } : null;
  try {
    if (pendingTarget) sessionStorage.setItem(SCROLL_KEY, JSON.stringify(pendingTarget));
    else sessionStorage.removeItem(SCROLL_KEY);
  } catch { /* In-memory target still works on client navigation. */ }
}

function visibleSections() {
  return Array.from(document.querySelectorAll<HTMLElement>("main section[id]"))
    .filter((section) => section.getClientRects().length > 0 &&
      section.getBoundingClientRect().height > 0);
}

function headerHeight() {
  const header = Array.from(document.querySelectorAll<HTMLElement>(".header"))
    .find((element) => element.getClientRects().length > 0);
  return header?.getBoundingClientRect().height ?? 0;
}

function currentAnchor() {
  const sections = visibleSections();
  if (!sections.length) return window.location.hash;
  if (window.scrollY < 20) return "#top";

  const line = headerHeight() + 12;
  const linked = sections.find((section) => `#${section.id}` === window.location.hash);
  if (linked) {
    const rect = linked.getBoundingClientRect();
    if (rect.top <= line + 48 && rect.bottom > line) return `#${linked.id}`;
  }

  const current = sections.find((section) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= line && rect.bottom > line;
  }) ?? sections.find((section) => section.getBoundingClientRect().bottom > line);
  return current ? `#${current.id}` : window.location.hash;
}

export default function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Language");
  const [pending, startTransition] = useTransition();
  const locales = [...routing.locales].sort(
    (a, b) => Number(a === "en") - Number(b === "en"),
  );

  useLayoutEffect(() => {
    let target = pendingTarget;
    if (!target) {
      try {
        const saved = sessionStorage.getItem(SCROLL_KEY);
        if (saved) target = JSON.parse(saved) as Target;
      } catch { /* Storage may be unavailable. */ }
    }
    if (!target || target.locale !== locale ||
        target.pathname !== window.location.pathname ||
        Date.now() - target.time > 30000) return;

    const savedTarget = target;
    const root = document.documentElement;
    const oldAnchor = root.style.overflowAnchor;
    root.style.overflowAnchor = "none";
    let frame = 0;
    let stopped = false;
    let fontsReady = false;
    const startedAt = performance.now();
    let lastMove = startedAt;
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

    function stop(consume: boolean) {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(frame);
      root.style.overflowAnchor = oldAnchor;
      events.forEach((event) => window.removeEventListener(event, onInteraction));
      if (consume) {
        if (pendingTarget?.time === savedTarget.time) pendingTarget = null;
        try {
          const raw = sessionStorage.getItem(SCROLL_KEY);
          if (raw && (JSON.parse(raw) as Target).time === savedTarget.time) {
            sessionStorage.removeItem(SCROLL_KEY);
          }
        } catch { /* Ignore storage errors. */ }
      }
    }

    function onInteraction() { stop(true); }

    function restore() {
      if (stopped) return false;
      const section = visibleSections().find(
        (element) => `#${element.id}` === savedTarget.hash,
      );
      if (!section) return false;
      const desired = savedTarget.hash === "#top" ? 0 :
        section.getBoundingClientRect().top + window.scrollY - headerHeight();
      const y = Math.max(0, Math.min(desired, root.scrollHeight - window.innerHeight));
      if (Math.abs(window.scrollY - y) > 1) {
        window.scrollTo({ top: y, behavior: "instant" });
        lastMove = performance.now();
      }
      if (window.location.hash !== savedTarget.hash) {
        window.history.replaceState(window.history.state, "",
          `${window.location.pathname}${window.location.search}${savedTarget.hash}`);
      }
      return true;
    }

    function tick(now: number) {
      const found = restore();
      if (now - startedAt > 2500 ||
          (found && fontsReady && now - startedAt > 600 && now - lastMove > 250)) {
        stop(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    }

    events.forEach((event) => window.addEventListener(event, onInteraction, { passive: true }));
    // Restore synchronously after the new locale commits, before browser paint.
    restore();
    frame = requestAnimationFrame(tick);
    void document.fonts.ready.then(() => { fontsReady = true; });
    return () => stop(false);
  }, [locale]);

  function change(next: (typeof routing.locales)[number]) {
    if (next === locale || pending) return;
    const hash = currentAnchor();
    const search = window.location.search;
    const targetPath = getPathname({ href: pathname, locale: next });
    saveTarget(next, targetPath, hash);
    startTransition(() => {
      router.replace(`${pathname}${search}${hash}`, { locale: next, scroll: false });
    });
  }

  const short: Record<string, string> = { uk: t("ukShort"), en: t("enShort") };
  const full: Record<string, string> = { uk: t("uk"), en: t("en") };

  return (
    <div className={cn("lang", className)} role="group" aria-label={t("label")}>
      {locales.map((code) => (
        <button key={code} type="button" lang={code}
          className={cn("lang__btn", code === locale && "is-active")}
          aria-pressed={code === locale} aria-label={full[code] ?? code}
          disabled={pending} onClick={() => change(code)}>
          <span aria-hidden="true">{short[code] ?? code.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}
