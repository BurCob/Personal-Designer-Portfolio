import Image from "next/image";
import { useTranslations } from "next-intl";
import { navItems } from "@/data/navigation";

export default function Footer() {
  const t = useTranslations("Navigation");
  const header = useTranslations("Header");
  const footer = useTranslations("Footer");

  return (
    <footer className="footer">
      <a
        href="#top"
        className="footer__logo"
        aria-label={header("logoLabel")}
      >
        <Image src="/icons/logo.svg" alt="" width={56} height={56} />
      </a>

      <div className="footer__body">
        <ul>
          {navItems.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{t(item.key)}</a>
            </li>
          ))}
        </ul>

        <div className="footer__meta">
          <p>{footer("copyright")}</p>
          <p className="footer__credit">
            {footer.rich("poweredBy", {
              brand: (chunks) => (
                <a
                  href="https://burcob.online"
                  target="_blank"
                  rel="noopener"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>
      </div>
    </footer>
  );
}
