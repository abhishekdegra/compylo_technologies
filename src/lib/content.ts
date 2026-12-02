import { cache } from "react";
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
import { safeImageUrl, safePublicUrl } from "@/lib/validators";

async function safeQuery<T>(query: () => Promise<T>, fallback: T): Promise<T> {
  if (!databaseEnabled()) return fallback;
  try {
    return await query();
  } catch {
    console.warn("Database content query failed; using safe fallback.");
    return fallback;
  }
}

export const getServices = cache(function getServices(): Promise<PublicService[]> {
  return safeQuery(
    async () => {
      const services = await prisma.service.findMany({ where: { published: true }, orderBy: { order: "asc" } });
      return services.map((service) =>
        service.slug === "web-engineering" && service.title === "Web Engineering"
          ? { ...service, title: websiteServiceTitle }
          : service,
      );
    },
    fallbackServices,
  );
});

export function getJobs(): Promise<PublicJob[]> {
  return safeQuery(
    () => prisma.job.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } }),
    fallbackJobs,
  );
}

export function getProjects(): Promise<PublicProject[]> {
  return safeQuery(
    async () => (await prisma.project.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { order: "asc" }] }))
      .map((project) => ({ ...project, imageUrl: safeImageUrl(project.imageUrl), projectUrl: safePublicUrl(project.projectUrl) })),
    [],
  );
}

export function getTeam(): Promise<PublicTeamMember[]> {
  return safeQuery(
    async () => (await prisma.teamMember.findMany({ where: { published: true }, orderBy: { order: "asc" } }))
      .map((member) => ({ ...member, imageUrl: safeImageUrl(member.imageUrl), linkedinUrl: safePublicUrl(member.linkedinUrl) })),
    [],
  );
}

export type PageCopy = { slug: string; eyebrow: string; headline: string; accent: string | null; description: string; seoTitle?: string | null; seoDescription?: string | null };

const getSavedPageCopy = cache((slug: string) =>
  safeQuery(() => prisma.pageContent.findUnique({ where: { slug } }), null),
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

export const getCompanySettings = cache(function getCompanySettings(): Promise<typeof company> {
  return safeQuery(
    async () => {
      const setting = await prisma.siteSetting.findUnique({ where: { key: "company" } });
      if (!setting?.value || typeof setting.value !== "object") return company;
      const value = setting.value as Partial<typeof company>;
      const phone = value.phone || company.phone;
      return { ...company, ...value, phone, phoneHref: phone.replace(/[^+\d]/g, ""), linkedin: safePublicUrl(value.linkedin) || company.linkedin };
    },
    company,
  );
});
