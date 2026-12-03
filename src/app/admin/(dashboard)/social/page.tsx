import { redirect } from "next/navigation";
import { SocialLinksManager } from "@/components/admin/social-links-manager";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminSocialLinksPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return <SocialLinksManager canDelete={session.role === "SUPER_ADMIN"} />;
}
