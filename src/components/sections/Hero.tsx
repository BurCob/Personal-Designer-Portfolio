"use client";

import { useRef } from "react";
import { useLocale, useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Button from "../ui/Button";
import CatArt, { CAT_FACE } from "../ui/Cat";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Hero() {
  const t = useTranslations("Hero");
  const locale = useLocale();

  const heroRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLSpanElement>(null);
  const frontRef = useRef<HTMLSpanElement>(null);
  const mainRef = useRef<HTMLSpanElement>(null);

  const words = t("accent").trim().split(/\s+/);
  const lastWord = words.pop() || "";
  const firstWords = words.join(" ");

  useGSAP(
    () => {
      const hero = heroRef.current;
      const back = backRef.current;
      const front = frontRef.current;
      const main = mainRef.current;

      if (!hero || !back || !front || !main) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 768px)",
          mobile: "(max-width: 767px)",
          reducedMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { mobile, reducedMotion } =
            context.conditions!;

          const maxScale = reducedMotion
            ? 1
            : mobile
              ? 1.22
              : 1.28;

          const originalFontSize = front.style.fontSize;

          let active = true;
          let lastWidth = hero.clientWidth;

      
          const fitAccent = () => {
            front.style.fontSize = originalFontSize;

            const baseSize = parseFloat(
              getComputedStyle(front).fontSize
            );

            const available = front.clientWidth - 8;
            const textWidth = main.offsetWidth;

            if (available > 0 && textWidth > 0) {
              front.style.fontSize = `${
                Math.min(
                  baseSize,
                  (baseSize * available) /
                    (textWidth * maxScale)
                )
              }px`;
            }
          };

          fitAccent();

          if (!reducedMotion) {
            const timeline = gsap.timeline({
              defaults: {
                ease: "none",
              },
              scrollTrigger: {
                trigger: hero,
                start: 0,
                end: () =>
                  `+=${Math.max(
                    180,
                    window.innerHeight * 0.4
                  )}`,
                scrub: 0.4,
                invalidateOnRefresh: true,
              },
            });

            timeline.fromTo(
              back,
              {
                y: 0,
                scale: 1,
              },
              {
                y: mobile ? 12 : 20,
                scale: mobile ? 1.12 : 1.17,
                transformOrigin: "left top",
                duration: 1,
              },
              0
            );

            timeline.fromTo(
              front,
              {
                y: 0,
                scale: 1,
              },
              {
                y: mobile ? 18 : 38,
                scale: maxScale,
                transformOrigin: "center top",
                duration: 1,
              },
              0
            );
          }

          const observer = new ResizeObserver(() => {
            if (hero.clientWidth === lastWidth) return;

            lastWidth = hero.clientWidth;

            fitAccent();
            ScrollTrigger.refresh();
          });

          observer.observe(hero);

          void document.fonts.ready.then(() => {
            if (!active) return;

            fitAccent();
            ScrollTrigger.refresh();
          });

          return () => {
            active = false;
            observer.disconnect();
            front.style.fontSize = originalFontSize;
          };
        }
      );

      return () => mm.revert();
    },
    {
      scope: heroRef,
      dependencies: [locale],
      revertOnUpdate: true,
    }
  );

  return (
    <section
      ref={heroRef}
      className="hero"
      id="top"
      data-locale={locale}
    >
      <ul className="hero__tags">
        <li>{t("tagline")}</li>

        <li>
          <span className="dot" />
          {t("status")}
        </li>
      </ul>

      <h1 className="hero__title">
        <span ref={backRef} className="hero__line">
          {t("headline")}
          <br />
          {t("headlineSecond")}
        </span>

        <span ref={frontRef} className="hero__accent">
          <span
            ref={mainRef}
            className="hero__accent-main"
          >
            {firstWords}
            {firstWords && " "}

            <span className="hero__accent-last">
              {lastWord}
            </span>
          </span>
        </span>
      </h1>

      <div className="hero__side">
        <p>{t("description")}</p>

        <Button
          href="#brief"
          icon
          className="btn--wide"
        >
          {t("create")}
        </Button>

        <Button
          href="#works"
          variant="outline"
          className="btn--wide"
        >
          {t("portfolio")}
        </Button>
      </div>

      <CatArt
        className="hero__cat"
        src="/images/cat.svg"
        {...CAT_FACE}
      />
    </section>
  );
}








