import Link from "next/link";
import { redirect } from "next/navigation";
import { Mail } from "lucide-react";
import { InboxNav } from "@/components/admin/inbox-nav";
import { getAdminSession } from "@/lib/auth";
import { formatAdminDate, getInboxCounts } from "@/lib/inbox";
import { databaseEnabled, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const pageSize = 30;

async function getNewsletterSignups(requestedPage: string | string[] | undefined) {
  if (!databaseEnabled()) return null;
  const parsedPage = typeof requestedPage === "string" ? Number(requestedPage) : 1;
  try {
    const [total, activeTotal] = await Promise.all([
      prisma.newsletterSubscriber.count(),
      prisma.newsletterSubscriber.count({ where: { active: true } }),
    ]);
    const lastPage = Math.max(1, Math.ceil(total / pageSize));
    const page = Number.isSafeInteger(parsedPage) ? Math.max(1, Math.min(parsedPage, lastPage)) : 1;
    const subscribers = await prisma.newsletterSubscriber.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: { id: true, email: true, createdAt: true, active: true },
    });
    return { page, lastPage, total, activeTotal, subscribers };
  } catch {
    return null;
  }
}

export default async function NewsletterPage({ searchParams }: PageProps<"/admin-compylo-technology/newsletter">) {
  if (!(await getAdminSession())) redirect("/admin-compylo-technology/login");
  const query = await searchParams;
  const [counts, data] = await Promise.all([
    getInboxCounts(),
    getNewsletterSignups(query.page),
  ]);

  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div>
          <p>Inbox & Requests</p>
          <h1>Newsletter</h1>
          <span>Email subscribers opted in from the website footer.</span>
        </div>
      </div>
      <InboxNav active="newsletter" counts={counts} />

      <section className="admin-panel admin-newsletter" aria-labelledby="newsletter-subscribers-title">
        <div className="admin-panel-head">
          <div>
            <h2 id="newsletter-subscribers-title"><Mail aria-hidden="true" /> Subscriber directory</h2>
            {data && (
              <p>
                {data.total} {data.total === 1 ? "subscriber" : "subscribers"} ({data.activeTotal} active)
              </p>
            )}
          </div>
        </div>
        {data?.subscribers.length ? (
          <ul className="admin-subscriber-list">
            {data.subscribers.map(({ id, email, active, createdAt }) => (
              <li key={id}>
                <div>
                  <strong>{email}</strong>
                  <small>Joined <time dateTime={createdAt.toISOString()}>{formatAdminDate(createdAt)}</time></small>
                </div>
                <span className={`status-pill${active ? "" : " draft"}`}>{active ? "Active" : "Inactive"}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="admin-empty-panel">
            <p>{data ? "No newsletter signups yet." : "Newsletter signups could not be loaded."}</p>
          </div>
        )}
        {data && data.lastPage > 1 && (
          <nav className="admin-subscriber-pages" aria-label="Newsletter signup pages">
            {data.page > 1 && <Link href={`/admin-compylo-technology/newsletter?page=${data.page - 1}`}>Previous</Link>}
            <span>Page {data.page} of {data.lastPage}</span>
            {data.page < data.lastPage && <Link href={`/admin-compylo-technology/newsletter?page=${data.page + 1}`}>Next</Link>}
          </nav>
        )}
      </section>
    </div>
  );
}
