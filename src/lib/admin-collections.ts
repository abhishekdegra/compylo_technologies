import "server-only";
import { databaseEnabled, prisma } from "@/lib/prisma";

export const allowedAdminCollections = new Set(["services", "projects", "team", "jobs", "pages"]);

export async function readAdminCollection(collection: string) {
  if (!databaseEnabled() || !allowedAdminCollections.has(collection)) return [];
  if (collection === "services") return prisma.service.findMany({ orderBy: { order: "asc" } });
  if (collection === "projects") return prisma.project.findMany({ orderBy: [{ featured: "desc" }, { order: "asc" }] });
  if (collection === "team") return prisma.teamMember.findMany({ orderBy: { order: "asc" } });
  if (collection === "jobs") return prisma.job.findMany({ orderBy: { createdAt: "desc" } });
  return prisma.pageContent.findMany({ orderBy: { slug: "asc" } });
}

