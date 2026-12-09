import { useTranslations } from "next-intl";
import { navItems } from "@/data/navigation";

export default function Navigation({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const t = useTranslations("Navigation");
  const left = navItems.filter((item) => item.side === "left");
  const right = navItems.filter((item) => item.side === "right");

  return (
    <nav id="site-navigation" className="nav" aria-label={t("label")}>
      <ul>
        {left.map((item) => (
          <li key={item.href}>
            <a href={item.href} onClick={onNavigate}>
              {t(item.key)}
            </a>
          </li>
        ))}
      </ul>

      <span className="nav__spacer" aria-hidden="true" />

      <ul>
        {right.map((item) => (
          <li key={item.href}>
            <a href={item.href} onClick={onNavigate}>
              {t(item.key)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
