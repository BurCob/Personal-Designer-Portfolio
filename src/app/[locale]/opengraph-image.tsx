import { createOgImage, ogContentType, ogSize } from "@/lib/og-image";

export const alt = "Tetiana Yashchyshyna";
export const size = ogSize;
export const contentType = ogContentType;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return createOgImage(locale);
}
