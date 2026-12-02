import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export function createOgImage(locale: string) {
  const uk = locale === "uk";
  const title = uk ? "Незалежна вебдизайнерка" : "Independent web designer";
  const line = uk
    ? "Продумані сайти та цифрові продукти"
    : "Thoughtful websites and digital products";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#101110",
          color: "#f2f1ea",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            letterSpacing: 4,
            color: "#dbff35",
          }}
        >
          TETIANA YASHCHYSHYNA
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 72, lineHeight: 1.05, fontWeight: 700 }}>
            {title}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "#dbff35" }}>
            {line}
          </div>
        </div>
      </div>
    ),
    { ...ogSize }
  );
}
