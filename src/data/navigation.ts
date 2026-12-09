export const navItems = [
  { key: "about", href: "#about", side: "left" },
  { key: "services", href: "#services", side: "left" },
  { key: "works", href: "#works", side: "left" },
  { key: "process", href: "#process", side: "right" },
  { key: "faq", href: "#faq", side: "right" },
  { key: "brief", href: "#brief", side: "right" },
] as const;

export type NavKey = (typeof navItems)[number]["key"];
