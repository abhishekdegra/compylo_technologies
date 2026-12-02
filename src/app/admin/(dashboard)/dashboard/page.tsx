import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Inbox, Layers3, UsersRound } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!(await getAdminSession())) redirect("/admin/login");
  let stats = { leads: 0, appointments: 0, applications: 0, services: 0 };
  let recent: { id: string; name: string; email: string; createdAt: Date; status: string }[] = [];
  if (databaseEnabled()) {
    try {
      const [leads, appointments, applications, services, recentLeads] = await Promise.all([prisma.contactLead.count({ where: { status: "NEW" } }), prisma.appointment.count({ where: { status: "NEW" } }), prisma.jobApplication.count({ where: { status: "NEW" } }), prisma.service.count(), prisma.contactLead.findMany({ take: 5, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, createdAt: true, status: true } })]);
      stats = { leads, appointments, applications, services }; recent = recentLeads;
    } catch { /* setup state renders zeroes */ }
  }
  const cards = [["New enquiries", stats.leads, Inbox, "/admin/inbox"], ["Call requests", stats.appointments, CalendarDays, "/admin/inbox"], ["Applications", stats.applications, UsersRound, "/admin/inbox"], ["Services", stats.services, Layers3, "/admin/manage/services"]] as const;
  return <div className="admin-content"><div className="admin-page-head"><div><p>Website operations</p><h1>Overview</h1><span>Leads, content and hiring activity in one place.</span></div><Link href="/" className="button button-secondary" target="_blank">Open website <ArrowUpRight size={16} /></Link></div><div className="admin-stat-grid">{cards.map(([label, value, Icon, href]) => <Link href={href} className="admin-stat-card" key={label}><span><Icon size={19} /></span><strong>{value}</strong><p>{label}</p></Link>)}</div><div className="admin-panel"><div className="admin-panel-head"><div><h2>Recent enquiries</h2><p>Latest project conversations from the website.</p></div><Link href="/admin/inbox">View inbox</Link></div>{recent.length ? <div className="admin-mini-list">{recent.map((lead) => <div key={lead.id}><span>{lead.name.slice(0, 2).toUpperCase()}</span><div><strong>{lead.name}</strong><small>{lead.email}</small></div><time>{lead.createdAt.toLocaleDateString("en-IN")}</time></div>)}</div> : <div className="admin-empty-panel"><BriefcaseBusiness /><p>No enquiries yet. New submissions will appear here.</p></div>}</div></div>;
}
