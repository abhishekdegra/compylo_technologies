import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Metadata } from "next";
import { databaseEnabled, prisma } from "@/lib/prisma";
import {
  fallbackJobs,
  fallbackServices,
  type PublicJob,
  type PublicProject,
  type PublicService,
  type PublicTeamMember,
} from "@/lib/fallback-data";
import { company, websiteServiceTitle } from "@/lib/constants";
import { defaultSocialSeeds, normalizeAndValidateSocialUrl, type PublicSocialLink } from "@/lib/social";
import { safeImageUrl, safePublicUrl } from "@/lib/validators";

const CMS_REVALIDATE_SECONDS = 3600;

async function safeQuery<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  if (!databaseEnabled()) return fallback;
  try {
    return await query();
  } catch {
    console.warn("Database content query failed; using safe fallback.");
    return fallback;
  }
}

const readServices = unstable_cache(
  async (): Promise<PublicService[]> => {
    const services = await prisma.service.findMany({ where: { published: true }, orderBy: { order: "asc" } });
    return services.map((service) =>
      service.slug === "web-engineering" && service.title === "Web Engineering"
        ? { ...service, title: websiteServiceTitle }
        : service,
    );
  },
  ["cms-services"],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ["cms", "cms-services"] },
);

export const getServices = cache(function getServices(): Promise<PublicService[]> {
  return safeQuery(() => readServices(), fallbackServices);
});

function jobPriority(job: PublicJob): number {
  const title = job.title.toLowerCase();
  if (title.includes("full stack") || title.includes("engineer") || title.includes("developer")) return 0;
  if (title.includes("design") || title.includes("ux")) return 1;
  if (job.type.toLowerCase().includes("full")) return 2;
  return 3;
}

const readJobs = unstable_cache(
  async () => {
    const jobs = await prisma.job.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } });
    return [...jobs].sort((a, b) => jobPriority(a) - jobPriority(b));
  },
  ["cms-jobs"],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ["cms", "cms-jobs"] },
);

export const getJobs = cache(function getJobs(): Promise<PublicJob[]> {
  return safeQuery(() => readJobs(), fallbackJobs);
});

const readProjects = unstable_cache(
  async (): Promise<PublicProject[]> =>
    (await prisma.project.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { order: "asc" }] }))
      .map((project) => ({ ...project, imageUrl: safeImageUrl(project.imageUrl), projectUrl: safePublicUrl(project.projectUrl) })),
  ["cms-projects"],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ["cms", "cms-projects"] },
);

export const getProjects = cache(function getProjects(): Promise<PublicProject[]> {
  return safeQuery(() => readProjects(), []);
});

const readTeam = unstable_cache(
  async (): Promise<PublicTeamMember[]> =>
    (await prisma.teamMember.findMany({ where: { published: true }, orderBy: { order: "asc" } }))
      .map((member) => ({ ...member, imageUrl: safeImageUrl(member.imageUrl), linkedinUrl: safePublicUrl(member.linkedinUrl) })),
  ["cms-team"],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ["cms", "cms-team"] },
);

export const getTeam = cache(function getTeam(): Promise<PublicTeamMember[]> {
  return safeQuery(() => readTeam(), []);
});

export type PageCopy = { slug: string; eyebrow: string; headline: string; accent: string | null; description: string; seoTitle?: string | null; seoDescription?: string | null };

const readPageCopy = unstable_cache(
  (slug: string) => prisma.pageContent.findUnique({ where: { slug } }),
  ["cms-pages"],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ["cms", "cms-pages"] },
);

export const getSavedPageCopy = cache((slug: string) =>
  safeQuery(() => readPageCopy(slug), null),
);

export async function getPageCopy(slug: string, fallback: PageCopy): Promise<PageCopy> {
  return (await getSavedPageCopy(slug)) ?? fallback;
}

export async function getPublicMetadata(slug: string, fallback: Metadata = {}): Promise<Metadata> {
  const page = await getSavedPageCopy(slug);
  return {
    ...fallback,
    ...(page?.seoTitle ? { title: page.seoTitle } : {}),
    ...(page?.seoDescription ? { description: page.seoDescription } : {}),
  };
}

export type CompanySettings = typeof company;

export function mergeCompanySettings(raw: unknown): CompanySettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return company;
  const value = raw as Partial<CompanySettings>;
  const phone = value.phone || company.phone;
  return {
    ...company,
    ...value,
    phone,
    phoneHref: phone.replace(/[^+\d]/g, ""),
  };
}

const readCompanySettings = unstable_cache(
  async (): Promise<CompanySettings> => {
    const setting = await prisma.siteSetting.findUnique({ where: { key: "company" } });
    return mergeCompanySettings(setting?.value);
  },
  ["cms-company"],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ["cms", "cms-company"] },
);

export const getCompanySettings = cache(function getCompanySettings(): Promise<CompanySettings> {
  return safeQuery(() => readCompanySettings(), company);
});

const fallbackSocialLinks: PublicSocialLink[] = defaultSocialSeeds.map((item, index) => ({
  id: `fallback-${item.platform}-${index}`,
  ...item,
}));

const readActiveSocialLinks = unstable_cache(
  async (): Promise<PublicSocialLink[]> => {
    const rows = await prisma.socialLink.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return rows.flatMap((row) => {
      const checked = normalizeAndValidateSocialUrl(row.platform, row.url);
      if (!checked.ok) return [];
      return [{
        id: row.id,
        platform: row.platform,
        label: row.label,
        url: checked.url,
        sortOrder: row.sortOrder,
        isActive: row.isActive,
      }];
    });
  },
  ["cms-social"],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ["cms", "cms-social"] },
);

export const getActiveSocialLinks = cache(function getActiveSocialLinks(): Promise<PublicSocialLink[]> {
  return safeQuery(() => readActiveSocialLinks(), fallbackSocialLinks);
});
