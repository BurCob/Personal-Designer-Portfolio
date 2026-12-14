"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import Navigation from "./Navigation";
import Button from "../ui/Button";
import { CatHead } from "../ui/Cat";
import { cn } from "@/lib/utils";
import Image from "next/image";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import { navItems } from "@/data/navigation";
import { lockPageScroll, unlockPageScroll } from "@/lib/scroll-lock";

function focusable(root: ParentNode) {
  return Array.from(
    root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
  ).filter((element) => element.tabIndex !== -1);
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const pendingScroll = useRef<string | null>(null);
  const touchY = useRef(0);

  const t = useTranslations("Header");
  const nav = useTranslations("Navigation");

  useEffect(() => {
  const onScroll = () => setScrolled(window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
  }, []);
  
  useEffect(() => {
  if (!open) return;

  const elements = document.querySelectorAll<HTMLElement>(
    ".skip-link, .header__logo, .header__cta, .header__lang, #site-navigation, main, .footer"
  );

  const previous = Array.from(elements, (element) => ({
    element,
    inert: element.inert,
  }));

  elements.forEach((element) => {
    element.inert = true;
  });

  return () => {
    previous.forEach(({ element, inert }) => {
      element.inert = inert;
    });
  };
}, [open]);

  useEffect(() => {
    if (open) {
      lockPageScroll();
    } else {
      unlockPageScroll();
      const target = pendingScroll.current;
      pendingScroll.current = null;
      if (target) {
        requestAnimationFrame(() => {
          document.getElementById(target)?.scrollIntoView();
        });
      }
    }

    document.body.classList.toggle("menu-open", open);

    if (open) {
      const firstLink = menuRef.current?.querySelector<HTMLElement>(
        ".mobile-menu__panel a",
      );
      firstLink?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      burgerRef.current?.focus({ preventScroll: true });
    }

    wasOpen.current = open;

    const panelOf = (target: EventTarget | null) => {
      if (!(target instanceof Node)) return null;
      const panel = menuRef.current?.querySelector(".mobile-menu__panel");
      if (!(panel instanceof HTMLElement) || !panel.contains(target)) return null;
      return panel;
    };

    const panelCanScroll = (panel: HTMLElement, delta: number) => {
      if (panel.scrollHeight <= panel.clientHeight + 1) return false;
      if (delta < 0 && panel.scrollTop <= 0) return false;
      if (
        delta > 0 &&
        panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1
      ) {
        return false;
      }
      return true;
    };

    const onKey = (event: KeyboardEvent) => {
      if (
        open &&
        event.key === " " &&
        event.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (
        open &&
        (event.key === " " ||
          event.key === "PageDown" ||
          event.key === "PageUp" ||
          event.key === "ArrowDown" ||
          event.key === "ArrowUp" ||
          event.key === "Home" ||
          event.key === "End")
      ) {
        const delta =
          event.key === "ArrowUp" || event.key === "PageUp" || event.key === "Home"
            ? -1
            : 1;
        const panel = panelOf(event.target);
        if (!(panel && panelCanScroll(panel, delta))) {
          event.preventDefault();
        }
      }

      if (!open || event.key !== "Tab" || !menuRef.current) return;

      const items = [
        burgerRef.current,
        ...focusable(menuRef.current),
      ].filter((item): item is HTMLElement => Boolean(item));

      if (!items.length) return;

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      const inside = items.includes(active as HTMLElement);

      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (!open) return;
      const panel = panelOf(event.target);
      if (panel && panelCanScroll(panel, event.deltaY)) return;
      event.preventDefault();
    };

    const onTouchStart = (event: TouchEvent) => {
      touchY.current = event.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!open) return;
      const nextY = event.touches[0]?.clientY ?? touchY.current;
      const delta = touchY.current - nextY;
      touchY.current = nextY;
      const panel = panelOf(event.target);
      if (panel && panelCanScroll(panel, delta)) return;
      event.preventDefault();
    };

    window.addEventListener("keydown", onKey);
    if (open) {
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
    }

    const onResize = () => {
      if (window.innerWidth >= 1200) setOpen(false);
    };

    window.addEventListener("resize", onResize);

    return () => {
      unlockPageScroll();
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <header className={cn("header", scrolled && "is-scrolled")}>
        <button
          ref={burgerRef}
          type="button"
          className="header__burger"
          aria-label={open ? t("closeMenu") : t("openMenu")}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 5l14 14M19 5L5 19"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M3 6h18M3 12h18M3 18h18"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            </svg>
          )}
        </button>

        <Link
          href="#top"
          className="header__logo"
          aria-label={t("logoLabel")}
        >
          <Image
            src="/icons/logo.svg"
            alt=""
            width={36}
            height={36}
            priority
          />
          <span>Tetiana Yashchyshyna</span>
        </Link>

        <Navigation />

        <CatHead className="header__cat" />

        <Button href="#brief" icon className="header__cta">
          {t("create")}
        </Button>
        <LanguageSwitcher className="header__lang" />
      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        className={cn("mobile-menu", open && "is-open")}
        inert={!open}
      >
        <nav
          className="mobile-menu__panel"
          aria-label={nav("mobileLabel")}
        >
          <ul>
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(event) => {
                    if (item.href.startsWith("#")) {
                      event.preventDefault();
                      pendingScroll.current = item.href.slice(1);
                    }
                    setOpen(false);
                  }}
                >
                  {nav(item.key)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="mobile-menu__overlay"
          aria-label={t("closeMenu")}
          onClick={() => setOpen(false)}
        />
      </div>
    </>
  );
}
