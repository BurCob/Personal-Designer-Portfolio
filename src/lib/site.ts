export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://personal-designer-portfolio.vercel.app"
).replace(/\/$/, "");

export const person = {
  name: "Tetiana Yashchyshyna",
  email: "tetianayashchyshyna94@gmail.com",
  sameAs: [
    "https://www.behance.net/TetianaYashchyna",
    "https://www.linkedin.com/in/tetiana-yashchyshyna-299292380/uk",
    "https://t.me/y_taniart",
  ],
} as const;

export const socials = [
  { name: "Behance", icon: "behance", href: person.sameAs[0] },
  { name: "LinkedIn", icon: "linkedin", href: person.sameAs[1] },
  { name: "Gmail", icon: "google", href: `mailto:${person.email}` },
  { name: "Telegram", icon: "telegram", href: person.sameAs[2] },
] as const;
