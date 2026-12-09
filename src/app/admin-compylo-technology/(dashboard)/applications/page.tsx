import { redirect } from "next/navigation";
import { InboxNav } from "@/components/admin/inbox-nav";
import { InboxRecords, type ClientInboxRecord } from "@/components/admin/inbox-records";
import { getAdminSession } from "@/lib/auth";
import { formatAdminDate, getInboxCounts } from "@/lib/inbox";
import { databaseEnabled, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage() {
  if (!(await getAdminSession())) redirect("/admin-compylo-technology/login");

  const [counts, applications] = await Promise.all([
    getInboxCounts(),
    databaseEnabled()
      ? prisma.jobApplication.findMany({ take: 100, orderBy: { createdAt: "desc" }, omit: { resumeData: true } }).catch(() => [])
      : Promise.resolve([]),
  ]);

  const records: ClientInboxRecord[] = applications.map((item) => ({
    id: item.id,
    kind: "application",
    title: item.name,
    subtitle: `Applied for ${item.position}`,
    email: item.email,
    phone: item.phone,
    tags: [
      `Role: ${item.position}`,
      `Experience: ${item.experience}`,
      item.resumeName ? `Résumé attached: ${item.resumeName}` : "No résumé file",
    ],
    body: item.message || "No cover note provided by the candidate.",
    dateLabel: formatAdminDate(item.createdAt),
    dateIso: item.createdAt.toISOString(),
    status: item.status,
    downloadUrl: item.resumeName ? `/api/admin/applications/${item.id}/resume` : undefined,
    downloadLabel: item.resumeName ? `Download résumé (${item.resumeName})` : undefined,
  }));

  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div>
          <p>Inbox & Requests</p>
          <h1>Job Applications</h1>
          <span>Candidate applications, experience profiles, and downloadable PDF résumés.</span>
        </div>
      </div>
      <InboxNav active="applications" counts={counts} />
      <InboxRecords
        initialRecords={records}
        emptyLabel="No job applications submitted yet."
        searchPlaceholder="Search candidates by name, role, experience, or email…"
      />
    </div>
  );
}
