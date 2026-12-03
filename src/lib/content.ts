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
import { normalizeSocialSettings } from "@/lib/social";
import { safeImageUrl, safePublicUrl } from "@/lib/validators";

const CMS_REVALIDATE_SECONDS = 300;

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

const readJobs = unstable_cache(
  () => prisma.job.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } }),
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
  const social = normalizeSocialSettings(value.social, value.linkedin, company.linkedin);
  return {
    ...company,
    ...value,
    phone,
    phoneHref: phone.replace(/[^+\d]/g, ""),
    showSocialLinks: typeof value.showSocialLinks === "boolean" ? value.showSocialLinks : company.showSocialLinks,
    social,
    linkedin: social.linkedin.enabled ? social.linkedin.url : "",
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
