"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  FileUser,
  Gauge,
  Inbox,
  Layers3,
  LayoutTemplate,
  LogOut,
  Mail,
  Menu,
  Settings,
  Share2,
  UsersRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";

const navGroups = [
  {
    label: "Workspace",
    adminOnly: false,
    links: [["/admin-compylo-technology/dashboard", "Overview", Gauge]],
  },
  {
    label: "Inbox & Requests",
    adminOnly: false,
    links: [
      ["/admin-compylo-technology/inbox", "Enquiries", Inbox],
      ["/admin-compylo-technology/appointments", "Appointments", CalendarDays],
      ["/admin-compylo-technology/applications", "Applications", FileUser],
      ["/admin-compylo-technology/newsletter", "Newsletter", Mail],
    ],
  },
  {
    label: "Content",
    adminOnly: false,
    links: [
      ["/admin-compylo-technology/manage/services", "Services", Layers3],
      ["/admin-compylo-technology/manage/projects", "Projects", BriefcaseBusiness],
      ["/admin-compylo-technology/manage/team", "Team", UsersRound],
      ["/admin-compylo-technology/manage/jobs", "Careers", BriefcaseBusiness],
      ["/admin-compylo-technology/manage/pages", "Page content", FileText],
      ["/admin-compylo-technology/social", "Social links", Share2],
    ],
  },
  {
    label: "Configuration",
    adminOnly: true,
    links: [
      ["/admin-compylo-technology/website", "Website sections", LayoutTemplate],
      ["/admin-compylo-technology/settings", "Settings", Settings],
    ],
  },
] as const;

export function AdminShell({ children, username, canManageSettings }: { children: React.ReactNode; username: string; canManageSettings: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin-compylo-technology/login");
    router.refresh();
  }

  return (
    <div className="admin-shell">
      {open && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`admin-sidebar ${open ? "open" : ""}`}>
        <div className="admin-brand">
          <Logo />
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav aria-label="Admin navigation">
          {navGroups
            .filter((group) => canManageSettings || !group.adminOnly)
            .map((group) => (
              <div key={group.label} className="admin-nav-group">
                <p className="admin-nav-heading">{group.label}</p>
                {group.links.map(([href, label, Icon]) => {
                  const active = pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <Link
                      href={href}
                      key={href}
                      className={active ? "active" : ""}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
        </nav>
        <div className="admin-user">
          <span>{username.slice(0, 2).toUpperCase()}</span>
          <div>
            <strong>{username}</strong>
            <small>{canManageSettings ? "Super Admin" : "Editor"}</small>
          </div>
          <button type="button" onClick={logout} aria-label="Sign out"><LogOut size={17} /></button>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div>
            <small>Compylo Executive CMS</small>
            <a href="/" target="_blank" rel="noreferrer">View live website</a>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
