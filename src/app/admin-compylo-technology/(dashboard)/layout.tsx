import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect("/admin-compylo-technology/login");
  return <AdminShell username={session.username} canManageSettings={session.role === "SUPER_ADMIN"}>{children}</AdminShell>;
}
