import "server-only";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: { client: PrismaClient; databaseUrl?: string } };

function getDatabaseUrl() {
  const value = process.env.DATABASE_URL;
  if (!value || process.env.NODE_ENV !== "production") return value;
  const url = new URL(value);
  if (!["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) || url.searchParams.has("host")) {
    url.searchParams.set("sslmode", "require");
    url.searchParams.set("sslaccept", "strict");
  }
  return url.toString();
}

const databaseUrl = getDatabaseUrl();
const existing = globalForPrisma.prisma;
export const prisma = existing && existing.databaseUrl === databaseUrl
  ? existing.client
  : new PrismaClient({ datasourceUrl: databaseUrl });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = { client: prisma, databaseUrl };

export function databaseEnabled() {
  return Boolean(process.env.DATABASE_URL);
}
