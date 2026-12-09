"use client";

import { type FormEvent, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { SocialIcon } from "@/components/social-icon";
import {
  MAX_SOCIAL_LABEL_LENGTH,
  MAX_SOCIAL_LINKS,
  MAX_SOCIAL_URL_LENGTH,
  type PublicSocialLink,
  socialMeta,
  socialPlatforms,
  type SocialPlatform,
} from "@/lib/social";

export function SocialLinksManager({
  canDelete,
  initialItems,
}: {
  canDelete: boolean;
  initialItems?: PublicSocialLink[];
}) {
  const [items, setItems] = useState<PublicSocialLink[]>(initialItems ?? []);
  const [loading, setLoading] = useState(!initialItems);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<PublicSocialLink | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [platform, setPlatform] = useState<SocialPlatform>("linkedin");
  const [label, setLabel] = useState(socialMeta.linkedin.label);
  const [url, setUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [message, setMessage] = useState("");
  const [banner, setBanner] = useState("");

  useEffect(() => {
    if (initialItems) return;
    let active = true;
    void (async () => {
      const response = await fetch("/api/admin/social-links");
      if (response.ok && active) {
        const result = await response.json();
        setItems(result.items ?? []);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [initialItems]);

  useEffect(() => {
    if (!showForm) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeForm();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showForm]);

  function openForm(item?: PublicSocialLink) {
    setMessage("");
    setBanner("");
    if (item) {
      setEditing(item);
      setPlatform(item.platform);
      setLabel(item.label);
      setUrl(item.url);
      setIsActive(item.isActive);
    } else {
      setEditing(null);
      setPlatform("instagram");
      setLabel(socialMeta.instagram.label);
      setUrl("");
      setIsActive(true);
    }
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditing(null);
    setMessage("");
  }

  function handlePlatformChange(nextPlatform: SocialPlatform) {
    const previousDefault = socialMeta[platform].label;
    setPlatform(nextPlatform);
    if (!label.trim() || label === previousDefault) {
      setLabel(socialMeta[nextPlatform].label);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const response = await fetch("/api/admin/social-links", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing?.id,
        data: { platform, label: label.trim(), url: url.trim(), isActive },
      }),
    });
    const result = await response.json().catch(() => null);
    setSaving(false);
    if (!response.ok || !result?.item) {
      setMessage(result?.message || "Could not save social link.");
      return;
    }
    const saved = result.item as PublicSocialLink;
    setItems((current) =>
      editing
        ? current.map((row) => (row.id === editing.id ? saved : row))
        : [...current, saved].sort((a, b) => a.sortOrder - b.sortOrder),
    );
    closeForm();
    setBanner(editing ? "Social link updated." : "Social link added.");
  }

  async function toggleActive(item: PublicSocialLink) {
    setBusyId(item.id);
    setBanner("");
    const response = await fetch("/api/admin/social-links", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        action: "toggle",
        isActive: !item.isActive,
      }),
    });
    const result = await response.json().catch(() => null);
    setBusyId(null);
    if (response.ok && result?.item) {
      const updated = result.item as PublicSocialLink;
      setItems((current) => current.map((row) => (row.id === item.id ? updated : row)));
      setBanner(
        !item.isActive
          ? `${item.label} enabled on website.`
          : `${item.label} hidden from website.`,
      );
    } else {
      setBanner("Could not update link visibility.");
    }
  }

  async function reorder(item: PublicSocialLink, direction: "up" | "down") {
    setBusyId(item.id);
    setBanner("");
    const response = await fetch("/api/admin/social-links", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, action: "reorder", direction }),
    });
    setBusyId(null);
    if (response.ok) {
      const result = await response.json();
      setItems(result.items ?? []);
      setBanner("Display order updated.");
    } else {
      setBanner("Could not reorder links.");
    }
  }

  async function remove(item: PublicSocialLink) {
    if (!confirm(`Delete "${item.label}" social link? This cannot be undone.`)) return;
    setBusyId(item.id);
    setBanner("");
    const response = await fetch(`/api/admin/social-links?id=${encodeURIComponent(item.id)}`, {
      method: "DELETE",
    });
    setBusyId(null);
    if (response.ok) {
      setItems((current) =>
        current
          .filter((row) => row.id !== item.id)
          .map((row, index) => ({ ...row, sortOrder: index })),
      );
      setBanner("Social link deleted.");
    } else {
      alert("Could not delete this social link.");
    }
  }

  const activeCount = items.filter((item) => item.isActive).length;
  const atLimit = items.length >= MAX_SOCIAL_LINKS;

  return (
    <div className="admin-content">
      <div className="admin-page-head">
        <div>
          <p>Brand presence</p>
          <h1>Social links</h1>
          <span>
            Manage profile URLs, display order, and active visibility across the footer, contact page, and JSON-LD schema.
          </span>
        </div>
        <button
          type="button"
          className="button"
          onClick={() => openForm()}
          disabled={atLimit}
          title={atLimit ? `Maximum of ${MAX_SOCIAL_LINKS} social links allowed` : undefined}
        >
          <Plus size={17} aria-hidden="true" /> Add social link
        </button>
      </div>

      <div className="admin-toolbar">
        <span role="status" aria-live="polite">
          {banner || `${activeCount} active on website · ${items.length}/${MAX_SOCIAL_LINKS} total`}
        </span>
        <span>Max {MAX_SOCIAL_LINKS} links</span>
      </div>

      {loading ? (
        <div className="admin-loading">
          <LoaderCircle className="spin" aria-hidden="true" /> Loading social links…
        </div>
      ) : (
        <div className="admin-table-wrap" tabIndex={0} role="region" aria-label="Social links">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Platform & Label</th>
                <th>Destination URL</th>
                <th>Status</th>
                <th>Order & Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const isBusy = busyId === item.id;
                return (
                  <tr key={item.id}>
                    <td data-label="Platform">
                      <div className="admin-social-row">
                        <span className="admin-social-badge" aria-hidden="true">
                          <SocialIcon platform={item.platform} size={18} />
                        </span>
                        <div>
                          <strong>{item.label}</strong>
                          <small>
                            {socialMeta[item.platform].label}
                            {item.platform === "other" ? " (External HTTPS host)" : ""}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td data-label="URL">
                      <div className="admin-social-url-cell">
                        <span className="admin-social-url-text">{item.url}</span>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-social-test-link"
                          aria-label={`Open ${item.label} link in new tab`}
                        >
                          Open <ExternalLink size={13} aria-hidden="true" />
                        </a>
                      </div>
                    </td>
                    <td data-label="Status">
                      <label className="admin-switch">
                        <input
                          type="checkbox"
                          checked={item.isActive}
                          disabled={isBusy}
                          onChange={() => toggleActive(item)}
                        />
                        <span>{item.isActive ? "Active" : "Disabled"}</span>
                      </label>
                    </td>
                    <td data-label="Actions">
                      <div className="admin-actions">
                        <button
                          type="button"
                          onClick={() => reorder(item, "up")}
                          disabled={isBusy || index === 0}
                          aria-label={`Move ${item.label} up`}
                          title="Move up"
                        >
                          <ArrowUp size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorder(item, "down")}
                          disabled={isBusy || index === items.length - 1}
                          aria-label={`Move ${item.label} down`}
                          title="Move down"
                        >
                          <ArrowDown size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openForm(item)}
                          disabled={isBusy}
                          aria-label={`Edit ${item.label}`}
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => remove(item)}
                            disabled={isBusy}
                            aria-label={`Delete ${item.label}`}
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!items.length && (
                <tr>
                  <td colSpan={4} className="admin-empty">
                    No social links added yet. Click &ldquo;Add social link&rdquo; to add LinkedIn, Instagram, Facebook, or another channel.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div
          className="admin-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="social-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div className="admin-modal-card">
            <div className="admin-modal-head">
              <div>
                <small>{editing ? "Edit social link" : "Add social link"}</small>
                <h2 id="social-modal-title">
                  {editing ? editing.label : "New social profile"}
                </h2>
              </div>
              <button type="button" onClick={closeForm} aria-label="Close">
                <X />
              </button>
            </div>
            <form method="post" onSubmit={save} className="admin-edit-form">
              <div className="admin-social-preview">
                <span className="admin-social-badge" aria-hidden="true">
                  <SocialIcon platform={platform} size={20} />
                </span>
                <div>
                  <strong>{label.trim() || socialMeta[platform].label}</strong>
                  <small>Allowed host: {socialMeta[platform].hostHint}</small>
                </div>
              </div>
              <label>
                Platform
                <select
                  name="platform"
                  value={platform}
                  onChange={(event) => handlePlatformChange(event.currentTarget.value as SocialPlatform)}
                >
                  {socialPlatforms.map((key) => (
                    <option key={key} value={key}>
                      {socialMeta[key].label}
                      {key === "other" ? " (Any public HTTPS host)" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Display label
                <input
                  name="label"
                  type="text"
                  required
                  maxLength={MAX_SOCIAL_LABEL_LENGTH}
                  value={label}
                  onChange={(event) => setLabel(event.currentTarget.value)}
                  placeholder={socialMeta[platform].label}
                />
              </label>
              <label>
                HTTPS profile URL
                <input
                  name="url"
                  type="url"
                  required
                  maxLength={MAX_SOCIAL_URL_LENGTH}
                  value={url}
                  onChange={(event) => setUrl(event.currentTarget.value)}
                  placeholder={socialMeta[platform].placeholder}
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </label>
              <label className="admin-check">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.currentTarget.checked)}
                />
                Show publicly on footer, contact page &amp; schema
              </label>
              {message && <div className="form-message error" role="alert">{message}</div>}
              <div className="admin-form-actions">
                <button type="button" className="button button-secondary" onClick={closeForm}>
                  Cancel
                </button>
                <button className="button" disabled={saving}>
                  {saving && <LoaderCircle className="spin" size={16} aria-hidden="true" />} Save link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
