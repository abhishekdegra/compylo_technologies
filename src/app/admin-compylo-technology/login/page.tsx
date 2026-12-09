import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin-compylo-technology/dashboard");
  return <div className="admin-login"><div className="admin-login-brand"><Logo /><small>Secure administration</small></div><LoginForm /><Link href="/">Return to website</Link></div>;
}
