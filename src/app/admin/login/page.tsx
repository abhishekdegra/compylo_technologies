import { redirect } from "next/navigation";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/auth";

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin/dashboard");
  return <div className="admin-login"><div className="admin-login-brand"><Logo /><small>Secure administration</small></div><LoginForm /><Link href="/">Return to website</Link></div>;
}
