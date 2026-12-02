export const profile = {
  email: "tetianayashchyshyna94@gmail.com",
  sameAs: [
    "https://www.behance.net/TetianaYashchyna",
    "https://www.linkedin.com/in/tetiana-yashchyshyna-299292380/uk",
    "https://t.me/y_taniart",
  ],
} as const;

export const socials = [
  { name: "Behance", icon: "behance", href: profile.sameAs[0] },
  { name: "LinkedIn", icon: "linkedin", href: profile.sameAs[1] },
  { name: "Gmail", icon: "google", href: `mailto:${profile.email}` },
  { name: "Telegram", icon: "telegram", href: profile.sameAs[2] },
] as const;
