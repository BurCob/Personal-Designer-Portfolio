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

function focusable(root: ParentNode) {
  return Array.from(
    root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
  ).filter((element) => element.tabIndex !== -1);
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const t = useTranslations("Header");
  const nav = useTranslations("Navigation");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    document.body.classList.toggle("menu-open", open);

    if (open) {
      const firstLink = menuRef.current?.querySelector<HTMLElement>(
        ".mobile-menu__panel a",
      );
      firstLink?.focus();
    } else if (wasOpen.current) {
      burgerRef.current?.focus();
    }

    wasOpen.current = open;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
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

    window.addEventListener("keydown", onKey);

    const onResize = () => {
      if (window.innerWidth >= 1200) setOpen(false);
    };

    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <header className="header">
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
                <a href={item.href} onClick={() => setOpen(false)}>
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
