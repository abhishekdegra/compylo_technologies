import Link from "next/link";
import { CalendarDays, FileUser, Inbox, Mail } from "lucide-react";
import type { InboxCounts } from "@/lib/inbox";

type InboxSectionKey = keyof InboxCounts;

const items: { key: InboxSectionKey; href: string; label: string; Icon: typeof Inbox }[] = [
  { key: "enquiries", href: "/admin-compylo-technology/inbox", label: "Enquiries", Icon: Inbox },
  { key: "appointments", href: "/admin-compylo-technology/appointments", label: "Appointments", Icon: CalendarDays },
  { key: "applications", href: "/admin-compylo-technology/applications", label: "Job Applications", Icon: FileUser },
  { key: "newsletter", href: "/admin-compylo-technology/newsletter", label: "Newsletter", Icon: Mail },
];

export function InboxNav({ active, counts }: { active: InboxSectionKey; counts: InboxCounts }) {
  return (
    <nav className="admin-inbox-nav" aria-label="Inbox categories">
      {items.map(({ key, href, label, Icon }) => {
        const isCurrent = active === key;
        return (
          <Link
            key={key}
            href={href}
            className={`admin-inbox-tab${isCurrent ? " is-active" : ""}`}
            aria-current={isCurrent ? "page" : undefined}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
            <span className="admin-count-badge">{counts[key]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
