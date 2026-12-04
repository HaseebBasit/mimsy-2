import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://mimsy-sable.vercel.app"
).replace(/\/$/, "");

/**
 * Safely serializes JSON-LD payloads for inline script tags without
 * allowing raw `<` script breakouts.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  imageUrl?: string;
}

/**
 * Shared SEO metadata builder ensuring canonical URLs, Open Graph,
 * and Twitter Card metadata across public routes.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
  imageUrl = "/images/hero-crochet.jpg",
  absoluteTitle = false,
}: PageMetadataOptions & { absoluteTitle?: boolean }): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      url: path,
      title,
      description,
      siteName: "MIMSY Crochet",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 675,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
