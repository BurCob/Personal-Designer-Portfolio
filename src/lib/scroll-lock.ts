import { ScrollTrigger } from "gsap/ScrollTrigger";

let locked = false;
let scrollY = 0;
let bodyPaddingRight = "";
let htmlScrollBehavior = "";
let headerTransform = "";

function pauseScrollTriggers() {
  ScrollTrigger.getAll().forEach((trigger) => trigger.disable(false));
}

function resumeScrollTriggers() {
  ScrollTrigger.getAll().forEach((trigger) => trigger.enable());
  ScrollTrigger.update();
}

function headerEl() {
  return document.querySelector<HTMLElement>(".header");
}

export function lockPageScroll() {
  if (locked || typeof document === "undefined") return;

  const body = document.body;
  const html = document.documentElement;
  scrollY = window.scrollY || window.pageYOffset || 0;
  const scrollbarGap = Math.max(0, window.innerWidth - html.clientWidth);

  pauseScrollTriggers();

  bodyPaddingRight = body.style.paddingRight;
  htmlScrollBehavior = html.style.scrollBehavior;

  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overflow = "hidden";
  body.style.overscrollBehavior = "none";
  if (scrollbarGap > 0) {
    body.style.paddingRight = `${scrollbarGap}px`;
  }

  html.style.overflow = "hidden";
  html.style.overscrollBehavior = "none";
  html.classList.add("menu-open");

  const header = headerEl();
  if (header && scrollY > 0) {
    headerTransform = header.style.transform;
    header.style.transform = `translate3d(0, ${scrollY}px, 0)`;
  }

  locked = true;
}

export function unlockPageScroll() {
  if (!locked || typeof document === "undefined") return;

  const body = document.body;
  const html = document.documentElement;
  const y = scrollY;

  body.style.position = "";
  body.style.top = "";
  body.style.left = "";
  body.style.right = "";
  body.style.width = "";
  body.style.overflow = "";
  body.style.overscrollBehavior = "";
  body.style.paddingRight = bodyPaddingRight;

  html.style.overflow = "";
  html.style.overscrollBehavior = "";
  html.classList.remove("menu-open");

  const header = headerEl();
  if (header) header.style.transform = headerTransform;
  headerTransform = "";

  html.style.scrollBehavior = "auto";
  window.scrollTo(0, y);
  html.style.scrollBehavior = htmlScrollBehavior;

  resumeScrollTriggers();
  locked = false;
}
