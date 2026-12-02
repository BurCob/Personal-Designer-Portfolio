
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

export default function Header() {
  const [open, setOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const t = useTranslations("Header");
  const nav = useTranslations("Navigation");

  const menu = [
    { label: nav("about"), href: "#about" },
    { label: nav("services"), href: "#services" },
    { label: nav("works"), href: "#works" },
    { label: nav("process"), href: "#process" },
    { label: nav("faq"), href: "#faq" },
    { label: nav("brief"), href: "#brief" },
  ];

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    document.body.classList.toggle("menu-open", open);
    document.querySelector("main")?.toggleAttribute("inert", open);
    document.querySelector("footer")?.toggleAttribute("inert", open);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }

      if (!open || e.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const items = [
        ...panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ];
      if (!items.length) return;

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1200) setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("menu-open");
      document.querySelector("main")?.removeAttribute("inert");
      document.querySelector("footer")?.removeAttribute("inert");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const burger = burgerRef.current;
    panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();

    return () => {
      burger?.focus();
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
          onClick={() => setOpen((v) => !v)}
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
        id="mobile-menu"
        className={cn("mobile-menu", open && "is-open")}
      >
        <div
          className="mobile-menu__overlay"
          onClick={() => setOpen(false)}
        />

        <nav
          ref={panelRef}
          className="mobile-menu__panel"
          aria-label={nav("mobileLabel")}
        >
          <ul>
            {menu.map((m) => (
              <li key={m.href}>
                <a
                  href={m.href}
                  onClick={() => setOpen(false)}
                >
                  {m.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}





