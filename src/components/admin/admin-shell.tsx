"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BriefcaseBusiness, FileText, Gauge, Inbox, Layers3, LayoutTemplate, LogOut, Menu, Settings, UsersRound, X } from "lucide-react";
import { Logo } from "@/components/logo";

const links = [
  ["/admin/dashboard", "Overview", Gauge], ["/admin/manage/services", "Services", Layers3], ["/admin/manage/projects", "Projects", BriefcaseBusiness],
  ["/admin/manage/team", "Team", UsersRound], ["/admin/manage/jobs", "Careers", BriefcaseBusiness], ["/admin/manage/pages", "Page content", FileText],
  ["/admin/website", "Website sections", LayoutTemplate], ["/admin/inbox", "Inbox", Inbox], ["/admin/settings", "Settings", Settings],
] as const;

export function AdminShell({ children, username, canManageSettings }: { children: React.ReactNode; username: string; canManageSettings: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/admin/login"); router.refresh(); }
  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${open ? "open" : ""}`}>
        <div className="admin-brand"><Logo /><button onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button></div>
        <nav>{links.filter(([href]) => canManageSettings || !["/admin/settings", "/admin/website"].includes(href)).map(([href, label, Icon]) => <Link href={href} key={href} className={pathname === href ? "active" : ""} onClick={() => setOpen(false)}><Icon size={18} />{label}</Link>)}</nav>
        <div className="admin-user"><span>{username.slice(0, 2).toUpperCase()}</span><div><strong>{username}</strong><small>Administrator</small></div><button onClick={logout} aria-label="Sign out"><LogOut size={17} /></button></div>
      </aside>
      <div className="admin-main"><header className="admin-topbar"><button onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button><div><small>Compylo CMS</small><a href="/" target="_blank">View website</a></div></header>{children}</div>
    </div>
  );
}
