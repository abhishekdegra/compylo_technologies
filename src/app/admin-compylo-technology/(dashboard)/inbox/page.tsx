import { redirect } from "next/navigation";
import { InboxNav } from "@/components/admin/inbox-nav";
import { InboxRecords, type ClientInboxRecord } from "@/components/admin/inbox-records";
import { getAdminSession } from "@/lib/auth";
import { formatAdminDate, getInboxCounts } from "@/lib/inbox";
import { databaseEnabled, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function InboxPage({ searchParams }: PageProps<"/admin-compylo-technology/inbox">) {
  if (!(await getAdminSession())) redirect("/admin-compylo-technology/login");
  const query = await searchParams;
  if (typeof query.newsletterPage === "string") {
    redirect(`/admin-compylo-technology/newsletter?page=${encodeURIComponent(query.newsletterPage)}`);
  }

  const [counts, leads] = await Promise.all([
    getInboxCounts(),
    databaseEnabled()
      ? prisma.contactLead.findMany({ take: 100, orderBy: { createdAt: "desc" } }).catch(() => [])
      : Promise.resolve([]),
  ]);

  const records: ClientInboxRecord[] = leads.map((item) => ({
    id: item.id,
    kind: "lead",
    title: item.name,
    subtitle: item.company ? `${item.company} · Project enquiry` : "Direct project enquiry",
    email: item.email,
    phone: item.phone,
    tags: [
      item.service ? `Service: ${item.service}` : null,
      item.budget ? `Budget: ${item.budget}` : null,
      `Source: ${item.source}`,
    ].filter((tag): tag is string => Boolean(tag)),
    body: item.message,
    dateLabel: formatAdminDate(item.createdAt),
    dateIso: item.createdAt.toISOString(),
    status: item.status,
  }));

  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div>
          <p>Inbox & Requests</p>
          <h1>Project Enquiries</h1>
          <span>All project briefs and contact form submissions in one dedicated workspace.</span>
        </div>
      </div>
      <InboxNav active="enquiries" counts={counts} />
      <InboxRecords
        initialRecords={records}
        emptyLabel="No project enquiries received yet."
        searchPlaceholder="Search enquiries by name, email, company, or message…"
      />
    </div>
  );
}
