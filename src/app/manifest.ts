import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tetiana Yashchyshyna — Independent web designer",
    short_name: "Tetiana",
    description:
      "Thoughtful websites and digital experiences by an independent web designer.",
    start_url: "/en",
    scope: "/",
    display: "standalone",
    background_color: "#101110",
    theme_color: "#101110",
    lang: "en",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
