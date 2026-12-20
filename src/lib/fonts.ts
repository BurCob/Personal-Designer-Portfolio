import { Inter, Manrope, Space_Grotesk } from "next/font/google";

export const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
});

export const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
});

export const manrope = Manrope({
  subsets: ["cyrillic"],
  variable: "--font-manrope",
});
