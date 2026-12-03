import "server-only";
import { databaseEnabled, prisma } from "@/lib/prisma";

export const leadStatuses = ["NEW", "IN_REVIEW", "CONTACTED", "CLOSED", "ARCHIVED"] as const;
export type LeadStatusValue = (typeof leadStatuses)[number];

export type InboxCounts = {
  enquiries: number;
  appointments: number;
  applications: number;
  newsletter: number;
};

export type InboxRecord = {
  id: string;
  kind: "lead" | "appointment" | "application";
  title: string;
  subtitle: string;
  email: string;
  phone?: string | null;
  tags: string[];
  body: string;
  dateLabel: string;
  dateIso: string;
  status: LeadStatusValue;
  downloadUrl?: string;
  downloadLabel?: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

export function formatAdminDate(value: Date): string {
  return dateFormatter.format(value);
}

export async function getInboxCounts(): Promise<InboxCounts> {
  if (!databaseEnabled()) {
    return { enquiries: 0, appointments: 0, applications: 0, newsletter: 0 };
  }
  try {
    const [enquiries, appointments, applications, newsletter] = await Promise.all([
      prisma.contactLead.count(),
      prisma.appointment.count(),
      prisma.jobApplication.count(),
      prisma.newsletterSubscriber.count(),
    ]);
    return { enquiries, appointments, applications, newsletter };
  } catch {
    return { enquiries: 0, appointments: 0, applications: 0, newsletter: 0 };
  }
}
