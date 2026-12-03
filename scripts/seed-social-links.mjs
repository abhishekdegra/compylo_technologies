import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { defaultSocialSeeds, normalizeAndValidateSocialUrl } from "../src/lib/social.ts";

function loadEnvValue(file, key) {
  try {
    const content = readFileSync(file, "utf8");
    const line = content.split(/\r?\n/).find((item) => item.startsWith(`${key}=`));
    return line ? line.slice(key.length + 1).trim().replace(/^["']|["']$/g, "") : undefined;
  } catch {
    return undefined;
  }
}

const target = process.argv.includes("--target=neon") ? "neon" : "local";
const envFile = target === "neon" ? ".env.local" : ".env";
const databaseUrl = loadEnvValue(envFile, "DIRECT_URL") || loadEnvValue(envFile, "DATABASE_URL");
if (!databaseUrl) {
  console.error(`Missing DIRECT_URL or DATABASE_URL in ${envFile}`);
  process.exit(1);
}

const prisma = new PrismaClient({
  datasources: { db: { url: databaseUrl } },
});

try {
  // Preserve any existing LinkedIn URL configured in SiteSetting("company").
  const companySetting = await prisma.siteSetting.findUnique({ where: { key: "company" } });
  const rawValue =
    companySetting?.value && typeof companySetting.value === "object" && !Array.isArray(companySetting.value)
      ? companySetting.value
      : {};
  const legacySocialLinkedin =
    rawValue.social && typeof rawValue.social === "object" && rawValue.social.linkedin?.url
      ? rawValue.social.linkedin.url
      : undefined;
  const candidateLinkedin = legacySocialLinkedin || rawValue.linkedin;
  const validLinkedin = normalizeAndValidateSocialUrl("linkedin", candidateLinkedin);

  const rows = defaultSocialSeeds.map((seed) => {
    if (seed.platform === "linkedin" && validLinkedin.ok) {
      return { ...seed, url: validLinkedin.url };
    }
    return seed;
  });

  for (const row of rows) {
    await prisma.socialLink.upsert({
      where: { platform_url: { platform: row.platform, url: row.url } },
      update: {
        label: row.label,
        sortOrder: row.sortOrder,
        isActive: row.isActive,
      },
      create: row,
    });
  }

  const all = await prisma.socialLink.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { platform: true, label: true, url: true, sortOrder: true, isActive: true },
  });
  console.log(`Seeded ${rows.length} social links to ${target} database (total rows: ${all.length}).`);
  console.log(JSON.stringify(all, null, 2));
} finally {
  await prisma.$disconnect();
}
