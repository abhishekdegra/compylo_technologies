import { redirect } from "next/navigation";
import { InboxNav } from "@/components/admin/inbox-nav";
import { InboxRecords, type ClientInboxRecord } from "@/components/admin/inbox-records";
import { getAdminSession } from "@/lib/auth";
import { formatAdminDate, getInboxCounts } from "@/lib/inbox";
import { databaseEnabled, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AppointmentsPage() {
  if (!(await getAdminSession())) redirect("/admin-compylo-technology/login");

  const [counts, appointments] = await Promise.all([
    getInboxCounts(),
    databaseEnabled()
      ? prisma.appointment.findMany({ take: 100, orderBy: [{ preferredDate: "desc" }, { createdAt: "desc" }] }).catch(() => [])
      : Promise.resolve([]),
  ]);

  const records: ClientInboxRecord[] = appointments.map((item) => ({
    id: item.id,
    kind: "appointment",
    title: item.name,
    subtitle: `${item.service}${item.company ? ` · ${item.company}` : ""}`,
    email: item.email,
    phone: item.phone,
    tags: [
      `Call date: ${formatAdminDate(item.preferredDate)}`,
      `Slot: ${item.preferredTime} (${item.timezone})`,
      `Service: ${item.service}`,
    ],
    body: item.notes || "No additional agenda notes shared.",
    dateLabel: `${formatAdminDate(item.preferredDate)} · ${item.preferredTime}`,
    dateIso: item.preferredDate.toISOString(),
    status: item.status,
  }));

  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div>
          <p>Inbox & Requests</p>
          <h1>Appointments</h1>
          <span>Scheduled consultation calls, preferred time slots, and call agendas.</span>
        </div>
      </div>
      <InboxNav active="appointments" counts={counts} />
      <InboxRecords
        initialRecords={records}
        emptyLabel="No consultation appointments booked yet."
        searchPlaceholder="Search appointments by name, email, service, or slot…"
      />
    </div>
  );
}
