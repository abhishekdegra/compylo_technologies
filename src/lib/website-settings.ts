import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { navItems } from "@/lib/constants";
import { hasEditableOfferings, maxWorkOfferings } from "@/lib/work-offerings";
import { isWebsiteSection, sectionDefaults, websiteSectionKeys, type WebsiteSectionKey, type WebsiteSections } from "@/lib/website-sections";

export const websiteSectionPrefix = "website-section:";
const item = { enabled: z.boolean(), title: z.string().trim().max(180), text: z.string().trim().max(1000) };
export const websiteSectionSchema = z.strictObject({ ...item, items: z.array(z.strictObject(item)).max(maxWorkOfferings) });

function defaultWebsiteSections(): WebsiteSections {
  return Object.fromEntries(websiteSectionKeys.map((key) => [key, sectionDefaults(key)])) as WebsiteSections;
}

const readWebsiteSections = unstable_cache(
  async (): Promise<WebsiteSections> => {
    const sections = defaultWebsiteSections();
    const saved = await prisma.siteSetting.findMany({ where: { key: { startsWith: websiteSectionPrefix } } });
    for (const row of saved) {
      const key = row.key.slice(websiteSectionPrefix.length);
      const parsed = websiteSectionSchema.safeParse(row.value);
      if (!isWebsiteSection(key) || !parsed.success) continue;

      const defaults = sections[key];
      const { enabled, title, text, items } = parsed.data;
      sections[key] = {
        enabled,
        title: title || defaults.title,
        text: text || defaults.text,
        items: hasEditableOfferings(key) ? items.filter(({ title, text }) => title && text) : defaults.items.map((fallback, index) => {
          const value = items[index];
          return value ? { enabled: value.enabled, title: value.title || fallback.title, text: value.text || fallback.text } : fallback;
        }),
      };
    }
    return sections;
  },
  ["cms-website", ...websiteSectionKeys],
  { revalidate: 3600, tags: ["cms", "cms-website"] },
);

export const getWebsiteSections = cache(async (): Promise<WebsiteSections> => {
  if (!databaseEnabled()) return defaultWebsiteSections();
  try {
    return await readWebsiteSections();
  } catch {
    console.warn("Website section settings are unavailable. Using defaults.");
    return defaultWebsiteSections();
  }
});

export function websiteSectionKey(key: WebsiteSectionKey) {
  return websiteSectionPrefix + key;
}

export function publicNavigation(section: WebsiteSections["navigation"]) {
  if (!section.enabled) return { links: [], bookLabel: undefined };
  const links = navItems.flatMap(({ href }, index) => {
    const item = section.items[index];
    return item.enabled ? [{ href, label: item.title }] : [];
  });
  const booking = section.items[navItems.length];
  return { links, bookLabel: booking.enabled ? booking.title : undefined };
}
