import { redirect } from "next/navigation";
import { SocialLinksManager } from "@/components/admin/social-links-manager";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";
import type { PublicSocialLink } from "@/lib/social";

export const dynamic = "force-dynamic";

export default async function AdminSocialLinksPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin-compylo-technology/login");
  const rows = databaseEnabled()
    ? await prisma.socialLink.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }).catch(() => [])
    : [];
  const initialItems: PublicSocialLink[] = rows.map(({ id, platform, label, url, sortOrder, isActive }) => ({
    id,
    platform,
    label,
    url,
    sortOrder,
    isActive,
  }));
  return <SocialLinksManager canDelete={session.role === "SUPER_ADMIN"} initialItems={initialItems} />;
}
