import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, FileUser, Inbox, Mail } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";
import type { JobApplication } from "@prisma/client";

export const dynamic = "force-dynamic";

const newsletterPageSize = 30;
const signupDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

async function getNewsletterSignups(requestedPage: string | string[] | undefined) {
  if (!databaseEnabled()) return null;
  const parsedPage = typeof requestedPage === "string" ? Number(requestedPage) : 1;
  try {
    const total = await prisma.newsletterSubscriber.count();
    const lastPage = Math.max(1, Math.ceil(total / newsletterPageSize));
    const page = Number.isSafeInteger(parsedPage) ? Math.max(1, Math.min(parsedPage, lastPage)) : 1;
    const subscribers = await prisma.newsletterSubscriber.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * newsletterPageSize,
      take: newsletterPageSize,
      select: { id: true, email: true, createdAt: true, active: true },
    });
    return { page, lastPage, total, subscribers };
  } catch {
    return null;
  }
}

export default async function InboxPage({ searchParams }: PageProps<"/admin/inbox">) {
  if (!(await getAdminSession())) redirect("/admin/login");

  const newsletter = getNewsletterSignups((await searchParams).newsletterPage);
  let leads: Awaited<ReturnType<typeof prisma.contactLead.findMany>> = [];
  let appointments: Awaited<ReturnType<typeof prisma.appointment.findMany>> = [];
  let applications: Omit<JobApplication, "resumeData">[] = [];
  if (databaseEnabled()) {
    try {
      [leads, appointments, applications] = await Promise.all([
        prisma.contactLead.findMany({ take: 50, orderBy: { createdAt: "desc" } }),
        prisma.appointment.findMany({ take: 50, orderBy: { createdAt: "desc" } }),
        prisma.jobApplication.findMany({ take: 50, orderBy: { createdAt: "desc" }, omit: { resumeData: true } }),
      ]);
    } catch { /* setup state */ }
  }
  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div><p>Incoming activity</p><h1>Inbox</h1><span>Project leads, call requests, job applications and newsletter signups.</span></div>
        <a href="#newsletter-subscribers" className="button button-secondary button-sm"><Mail size={16} aria-hidden="true" /> Newsletter signups</a>
      </div>
      <div className="admin-inbox-grid">
        <InboxSection title="Project enquiries" icon={<Inbox />} items={leads.map((item) => ({
          id: item.id, title: item.name, meta: `${item.email}${item.company ? ` · ${item.company}` : ""}`, body: item.message, date: item.createdAt,
        }))} />
        <InboxSection title="Appointments" icon={<CalendarDays />} items={appointments.map((item) => ({
          id: item.id, title: `${item.name} · ${item.service}`, meta: `${item.email} · ${item.preferredTime}`, body: item.notes || "No additional notes.", date: item.preferredDate,
        }))} />
        <InboxSection title="Job applications" icon={<FileUser />} items={applications.map((item) => ({
          id: item.id, title: `${item.name} · ${item.position}`, meta: `${item.email} · ${item.experience}`, body: item.message || "No cover note.", date: item.createdAt,
          downloadUrl: item.resumeName ? `/api/admin/applications/${item.id}/resume` : undefined,
          downloadLabel: item.resumeName ? `Download résumé (${item.resumeName})` : undefined,
        }))} />
        <NewsletterSignups data={await newsletter} />
      </div>
    </div>
  );
}

function NewsletterSignups({ data }: { data: Awaited<ReturnType<typeof getNewsletterSignups>> }) {
  return (
    <section className="admin-panel admin-inbox-section admin-newsletter" id="newsletter-subscribers" aria-labelledby="newsletter-subscribers-title">
      <div className="admin-panel-head">
        <div>
          <h2 id="newsletter-subscribers-title"><Mail aria-hidden="true" /> Newsletter signups</h2>
          {data && <p>{data.total} {data.total === 1 ? "subscriber" : "subscribers"}</p>}
        </div>
      </div>
      {data?.subscribers.length ? (
        <ul className="admin-subscriber-list">
          {data.subscribers.map(({ id, email, active, createdAt }) => (
            <li key={id}>
              <strong>{email}</strong>
              <div>
                <span className={`status-pill${active ? "" : " draft"}`}>{active ? "Active" : "Inactive"}</span>
                <span>Joined <time dateTime={createdAt.toISOString()}>{signupDate.format(createdAt)}</time></span>
              </div>
            </li>
          ))}
        </ul>
      ) : <div className="admin-empty-panel"><p>{data ? "No newsletter signups yet." : "Newsletter signups could not be loaded."}</p></div>}
      {data && data.lastPage > 1 && (
        <nav className="admin-subscriber-pages" aria-label="Newsletter signup pages">
          {data.page > 1 && <Link href={`/admin/inbox?newsletterPage=${data.page - 1}#newsletter-subscribers`}>Previous</Link>}
          <span>Page {data.page} of {data.lastPage}</span>
          {data.page < data.lastPage && <Link href={`/admin/inbox?newsletterPage=${data.page + 1}#newsletter-subscribers`}>Next</Link>}
        </nav>
      )}
    </section>
  );
}

function InboxSection({ title, icon, items }: { title: string; icon: React.ReactNode; items: { id: string; title: string; meta: string; body: string; date: Date; downloadUrl?: string; downloadLabel?: string }[] }) {
  return <section className="admin-panel admin-inbox-section"><div className="admin-panel-head"><div><h2>{icon}{title}</h2><p>{items.length} recent records</p></div></div>{items.length ? <div className="admin-message-list">{items.map((item) => <details key={item.id}><summary><div><strong>{item.title}</strong><small>{item.meta}</small></div><time>{item.date.toLocaleDateString("en-IN")}</time></summary><p>{item.body}</p>{item.downloadUrl && <div className="admin-message-actions"><a href={item.downloadUrl} className="button button-secondary button-sm">{item.downloadLabel || "Download résumé"}</a></div>}</details>)}</div> : <div className="admin-empty-panel"><p>No records yet.</p></div>}</section>;
}
