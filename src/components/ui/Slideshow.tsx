"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/a11y";
import "./Slideshow.css";
import { cn } from "@/lib/utils";
import type { Slide } from "@/data/projects";

type SlideGroup = Slide[];

function subscribeReduce(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

const getReduce = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function groupSlides(slides: Slide[]): SlideGroup[] {
  return slides.map((slide) =>
    slide.with?.length
      ? [
          { ...slide, fit: "contain" as const },
          ...slide.with.map((extra) => ({
            ...extra,
            fit: "contain" as const,
          })),
        ]
      : [slide]
  );
}

function GroupView({ group }: { group: SlideGroup }) {
  return (
    <div
      className={cn("slideshow__group", group.length >= 2 && "is-pair")}
      style={
        group.length >= 2
          ? {
              gridTemplateColumns: `repeat(${group.length}, minmax(0, 1fr))`,
            }
          : undefined
      }
    >
      {group.map((slide) => (
        <div className="slideshow__item" key={slide.src}>
          <Image
            className={cn(
              "slideshow__slide",
              slide.fit === "contain" && "is-contain"
            )}
            src={slide.src}
            alt={slide.alt}
            fill
            sizes={
              group.length >= 2
                ? `(max-width: 767px) ${Math.round(100 / group.length)}vw, ${Math.round(1312 / group.length)}px`
                : "(max-width: 767px) 100vw, 1312px"
            }
            quality={75}
          />
        </div>
      ))}
    </div>
  );
}

function Arrow({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 50 56" aria-hidden="true" focusable="false">
      <path
        d={dir === "prev" ? "M48 2 2 28l46 26z" : "M2 2l46 26L2 54z"}
        fill="currentColor"
      />
    </svg>
  );
}

function PlayPauseIcon({ playing }: { playing: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      {playing ? (
        <path
          d="M3 2h4v12H3zM9 2h4v12H9z"
          fill="currentColor"
        />
      ) : (
        <path
          d="M4 2l10 6-10 6z"
          fill="currentColor"
        />
      )}
    </svg>
  );
}

export default function Slideshow({
  slides,
  ratio = "16 / 9",
  interval = 4500,
  className,
  controls = false,
}: {
  slides: Slide[];
  ratio?: string;
  interval?: number;
  className?: string;
  controls?: boolean;
}) {

  const t = useTranslations("Slideshow");
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const reduce = useSyncExternalStore(subscribeReduce, getReduce, () => false);
  const [active, setActive] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [inView, setInView] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const swiperRef = useRef<SwiperType | null>(null);

  const groups = useMemo(() => groupSlides(slides), [slides]);

  const playing =
    groups.length > 1 && inView && !userPaused && !focused && !reduce;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);


useEffect(() => {
  const element = wrapRef.current;
  if (!element) return;

  const observer = new IntersectionObserver(
    ([entry]) => setInView(entry.isIntersecting),
    { threshold: 0.4 }
  );

  observer.observe(element);
  return () => observer.disconnect();
}, []);

useEffect(() => {
  const autoplay = swiperRef.current?.autoplay;
  if (!autoplay) return;

  if (playing) autoplay.start();
  else autoplay.stop();
}, [playing, mounted]);

  const activeGroup = groups[active] ?? groups[0] ?? [];
  const activeIsMulti = activeGroup.length >= 2;
  const showControls = controls && groups.length > 1;

  return (
    <div
      ref={wrapRef}
      className={cn("slideshow-wrap", className)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}>
      <div
        className="slideshow"
        style={{ aspectRatio: activeIsMulti && isMobile ? "4 / 3" : ratio }}
        aria-label={t("label")}
      >
        {mounted ? (
        <Swiper
          className="slideshow__swiper"
          modules={[A11y, Autoplay, Keyboard]}
          slidesPerView={1}
          speed={reduce ? 0 : 350}
          rewind
          grabCursor
          keyboard={{ enabled: true }}
          autoplay={
            groups.length > 1
              ? {
                  delay: interval,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: false,
                }
              : false
          }
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
              swiper.autoplay?.stop();
            }}
          onSlideChange={(swiper) => setActive(swiper.realIndex)}
        >
          {groups.map((group) => (
            <SwiperSlide key={group.map((slide) => slide.src).join("|")}>
              <GroupView group={group} />
            </SwiperSlide>
          ))}
        </Swiper>
        ) : (
          <div className="slideshow__swiper">
            {groups[0] && <GroupView group={groups[0]} />}
          </div>
        )}

      </div>

      {showControls && (
        <div className="slideshow__arrows">
          <button
            type="button"
            className="slideshow__arrow"
            aria-label={t("prev")}
            onClick={() => swiperRef.current?.slidePrev()}
          >
            <Arrow dir="prev" />
          </button>
          <button
            type="button"
            className="slideshow__arrow"
            aria-label={t("next")}
            onClick={() => swiperRef.current?.slideNext()}
          >
            <Arrow dir="next" />
          </button>
        </div>
      )}
      {showControls && !reduce && (
        <button type="button"
          className="slideshow__toggle"
          aria-label={userPaused ? t("play") : t("pause")}
          aria-pressed={userPaused}
          onClick={() => setUserPaused((value) => !value)}
        >
          <PlayPauseIcon playing={!userPaused} />
        </button>
      )}
    </div>
  );
}
