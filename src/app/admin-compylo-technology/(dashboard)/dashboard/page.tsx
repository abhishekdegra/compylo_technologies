import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, FileUser, Inbox, Mail } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!(await getAdminSession())) redirect("/admin-compylo-technology/login");
  let stats = { leads: 0, appointments: 0, applications: 0, newsletter: 0 };
  let recent: { id: string; name: string; email: string; createdAt: Date; status: string }[] = [];
  if (databaseEnabled()) {
    try {
      const [leads, appointments, applications, newsletter, recentLeads] = await Promise.all([
        prisma.contactLead.count({ where: { status: "NEW" } }),
        prisma.appointment.count({ where: { status: "NEW" } }),
        prisma.jobApplication.count({ where: { status: "NEW" } }),
        prisma.newsletterSubscriber.count({ where: { active: true } }),
        prisma.contactLead.findMany({ take: 5, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, createdAt: true, status: true } }),
      ]);
      stats = { leads, appointments, applications, newsletter };
      recent = recentLeads;
    } catch { /* setup state renders zeroes */ }
  }
  const cards = [
    ["New enquiries", stats.leads, Inbox, "/admin-compylo-technology/inbox"],
    ["Call requests", stats.appointments, CalendarDays, "/admin-compylo-technology/appointments"],
    ["Job applications", stats.applications, FileUser, "/admin-compylo-technology/applications"],
    ["Newsletter", stats.newsletter, Mail, "/admin-compylo-technology/newsletter"],
  ] as const;

  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div>
          <p>Website operations</p>
          <h1>Overview</h1>
          <span>Project leads, call bookings, hiring activity and subscribers at a glance.</span>
        </div>
        <Link href="/" className="button button-secondary" target="_blank">Open website <ArrowUpRight size={16} /></Link>
      </div>
      <div className="admin-stat-grid">
        {cards.map(([label, value, Icon, href]) => (
          <Link href={href} className="admin-stat-card" key={label}>
            <span><Icon size={19} aria-hidden="true" /></span>
            <strong>{value}</strong>
            <p>{label}</p>
          </Link>
        ))}
      </div>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Recent enquiries</h2>
            <p>Latest project conversations from the website.</p>
          </div>
          <Link href="/admin-compylo-technology/inbox">Open enquiries</Link>
        </div>
        {recent.length ? (
          <div className="admin-mini-list">
            {recent.map((lead) => (
              <div key={lead.id}>
                <span>{lead.name.slice(0, 2).toUpperCase()}</span>
                <div>
                  <strong>{lead.name}</strong>
                  <small>{lead.email}</small>
                </div>
                <time dateTime={lead.createdAt.toISOString()}>{lead.createdAt.toLocaleDateString("en-IN")}</time>
              </div>
            ))}
          </div>
        ) : (
          <div className="admin-empty-panel">
            <BriefcaseBusiness />
            <p>No enquiries yet. New submissions will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
