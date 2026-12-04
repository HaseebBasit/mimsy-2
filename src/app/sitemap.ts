import type { MetadataRoute } from "next";
import { fetchPublicPatternsApi } from "@/lib/api";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://mimsy-sable.vercel.app"
).replace(/\/$/, "");

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/patterns", changeFrequency: "daily", priority: 0.9 },
    { path: "/courses", changeFrequency: "weekly", priority: 0.9 },
    { path: "/free-resources", changeFrequency: "weekly", priority: 0.8 },
    { path: "/tutorials", changeFrequency: "weekly", priority: 0.8 },
    { path: "/about", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
    { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  ];

  let patternEntries: MetadataRoute.Sitemap = [];
  try {
    const patterns = await fetchPublicPatternsApi();
    patternEntries = patterns
      .filter((p) => Boolean(p?.slug))
      .map((p) => ({
        url: `${SITE_URL}/patterns/${encodeURIComponent(p.slug)}`,
        lastModified: p.createdAt ? new Date(p.createdAt) : lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
  } catch {
    patternEntries = [];
  }

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...patternEntries,
  ];
}
