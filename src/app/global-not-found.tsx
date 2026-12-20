import type { Metadata } from "next";
import Link from "next/link";
import { grotesk, inter, manrope } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 — Tetiana Yashchyshyna",
  description: "This page does not exist. / Цієї сторінки немає.",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${grotesk.variable} ${manrope.variable}`}
    >
      <body>
        <div className="not-found not-found--global">
          <p className="not-found__code">404</p>
          <div className="not-found__langs">
            <section lang="uk">
              <h1>Сторінку не знайдено</h1>
              <p>Цієї сторінки немає або її переміщено.</p>
              <Link href="/uk">На головну</Link>
            </section>
            <section lang="en">
              <h1>Page not found</h1>
              <p>This page does not exist or has moved.</p>
              <Link href="/en">Back to the homepage</Link>
            </section>
          </div>
        </div>
      </body>
    </html>
  );
}
