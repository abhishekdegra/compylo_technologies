import type { MetadataRoute } from "next";
import { getProjects, getServices } from "@/lib/content";
import { fallbackServices } from "@/lib/fallback-data";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const staticRoutes: { path: string; changeFrequency: "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/services", changeFrequency: "weekly", priority: 0.9 },
  { path: "/work", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/team", changeFrequency: "monthly", priority: 0.7 },
  { path: "/careers", changeFrequency: "weekly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { path: "/book", changeFrequency: "monthly", priority: 0.8 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  let services = fallbackServices;
  let projectSlugs: string[] = [];
  try {
    const [loadedServices, loadedProjects] = await Promise.all([getServices(), getProjects()]);
    if (loadedServices.length) services = loadedServices;
    projectSlugs = loadedProjects.map(({ slug }) => slug);
  } catch {
    services = fallbackServices;
    projectSlugs = [];
  }

  return [
    ...staticRoutes.map(({ path, changeFrequency, priority }) => ({
      url: absoluteUrl(path),
      lastModified,
      changeFrequency,
      priority,
    })),
    ...services.map((service) => ({
      url: absoluteUrl(`/services/${service.slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    ...projectSlugs.map((slug) => ({
      url: absoluteUrl(`/work/${slug}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
  ];
}
