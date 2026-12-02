import { SettingsForm } from "@/components/admin/settings-form";
import { company } from "@/lib/constants";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "SUPER_ADMIN") redirect("/admin/dashboard");
  let values = company;
  if (databaseEnabled()) {
    try { const setting = await prisma.siteSetting.findUnique({ where: { key: "company" } }); if (setting?.value && typeof setting.value === "object") values = { ...company, ...(setting.value as Partial<typeof company>) }; } catch { /* setup state */ }
  }
  return <div className="admin-content"><div className="admin-page-head"><div><p>Website configuration</p><h1>Settings</h1><span>Primary company details used by the CMS.</span></div></div><SettingsForm initial={values} /></div>;
}
