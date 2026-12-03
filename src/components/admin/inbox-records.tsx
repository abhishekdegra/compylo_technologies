"use client";

import { useMemo, useState } from "react";
import { Download, Mail, Phone, Search } from "lucide-react";

const statusOptions = [
  { value: "NEW", label: "New" },
  { value: "IN_REVIEW", label: "In review" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "CLOSED", label: "Closed" },
  { value: "ARCHIVED", label: "Archived" },
] as const;

type StatusValue = (typeof statusOptions)[number]["value"];

export type ClientInboxRecord = {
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
  status: StatusValue;
  downloadUrl?: string;
  downloadLabel?: string;
};

export function InboxRecords({
  initialRecords,
  emptyLabel,
  searchPlaceholder,
}: {
  initialRecords: ClientInboxRecord[];
  emptyLabel: string;
  searchPlaceholder: string;
}) {
  const [records, setRecords] = useState(initialRecords);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | StatusValue>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState("");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return records.filter((record) => {
      if (statusFilter !== "ALL" && record.status !== statusFilter) return false;
      if (!normalizedQuery) return true;
      return [record.title, record.subtitle, record.email, record.phone ?? "", record.body, ...record.tags]
        .some((field) => field.toLowerCase().includes(normalizedQuery));
    });
  }, [records, query, statusFilter]);

  async function changeStatus(record: ClientInboxRecord, nextStatus: StatusValue) {
    setUpdatingId(record.id);
    setStatusNotice("");
    try {
      const response = await fetch("/api/admin/inbox", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: record.kind, id: record.id, status: nextStatus }),
      });
      if (!response.ok) {
        setStatusNotice("Could not update status. Please try again.");
        return;
      }
      setRecords((prev) => prev.map((item) => (item.id === record.id ? { ...item, status: nextStatus } : item)));
      setStatusNotice(`Updated ${record.title} to ${statusOptions.find((opt) => opt.value === nextStatus)?.label ?? nextStatus}.`);
    } catch {
      setStatusNotice("Network error while updating status.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="admin-inbox-workspace">
      <div className="admin-inbox-controls">
        <search className="admin-search-box">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
          />
        </search>

        <div className="admin-filter-pills" role="group" aria-label="Filter by status">
          <button
            type="button"
            className={`admin-filter-pill${statusFilter === "ALL" ? " is-active" : ""}`}
            onClick={() => setStatusFilter("ALL")}
          >
            All ({records.length})
          </button>
          {statusOptions.map((option) => {
            const count = records.filter((item) => item.status === option.value).length;
            return (
              <button
                key={option.value}
                type="button"
                className={`admin-filter-pill${statusFilter === option.value ? " is-active" : ""}`}
                onClick={() => setStatusFilter(option.value)}
              >
                {option.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {statusNotice && (
        <p className="admin-inline-status" role="status">
          {statusNotice}
        </p>
      )}

      {filtered.length ? (
        <div className="admin-record-list">
          {filtered.map((record) => (
            <article key={record.id} className="admin-panel admin-record-card">
              <div className="admin-record-head">
                <div className="admin-record-title">
                  <div className="admin-record-headline">
                    <h2>{record.title}</h2>
                    <span className={`admin-lead-pill is-${record.status.toLowerCase()}`}>
                      {statusOptions.find((opt) => opt.value === record.status)?.label ?? record.status}
                    </span>
                  </div>
                  <p className="admin-record-subtitle">{record.subtitle}</p>
                </div>

                <div className="admin-record-meta-actions">
                  <time dateTime={record.dateIso}>{record.dateLabel}</time>
                  <label className="admin-status-select">
                    <span className="sr-only">Update status for {record.title}</span>
                    <select
                      value={record.status}
                      disabled={updatingId === record.id}
                      onChange={(event) => changeStatus(record, event.currentTarget.value as StatusValue)}
                    >
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>

              {record.tags.length > 0 && (
                <ul className="admin-record-tags">
                  {record.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}

              <p className="admin-record-body">{record.body}</p>

              <div className="admin-record-footer">
                <a href={`mailto:${record.email}`} className="admin-record-link">
                  <Mail size={15} aria-hidden="true" />
                  <span>{record.email}</span>
                </a>
                {record.phone && (
                  <a href={`tel:${record.phone.replace(/[^+\d]/g, "")}`} className="admin-record-link">
                    <Phone size={15} aria-hidden="true" />
                    <span>{record.phone}</span>
                  </a>
                )}
                {record.downloadUrl && (
                  <a href={record.downloadUrl} className="button button-secondary button-sm admin-resume-btn">
                    <Download size={15} aria-hidden="true" />
                    <span>{record.downloadLabel || "Download résumé"}</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-panel admin-empty-panel">
          <p>{records.length ? "No matching records for this filter." : emptyLabel}</p>
        </div>
      )}
    </div>
  );
}
