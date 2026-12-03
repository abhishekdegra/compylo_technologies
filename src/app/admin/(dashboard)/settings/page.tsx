import { SettingsForm } from "@/components/admin/settings-form";
import { company } from "@/lib/constants";
import { mergeCompanySettings } from "@/lib/content";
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
    try {
      const setting = await prisma.siteSetting.findUnique({ where: { key: "company" } });
      values = mergeCompanySettings(setting?.value);
    } catch { /* setup state */ }
  }
  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div>
          <p>Website configuration</p>
          <h1>Settings & Social Handles</h1>
          <span>Manage primary company details, social media URLs, and which social icons appear publicly.</span>
        </div>
      </div>
      <SettingsForm initial={values} />
    </div>
  );
}
