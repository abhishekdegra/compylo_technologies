"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Check, LoaderCircle, Share2 } from "lucide-react";
import type { CompanySettings } from "@/lib/content";

export function SettingsForm({ initial }: { initial: CompanySettings }) {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");
    setErrorMessage("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      location: String(form.get("location") ?? "").trim(),
      linkedin: initial.linkedin,
    };

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setErrorMessage(result?.message || "Could not save changes.");
        setState("error");
        return;
      }
      setState("success");
    } catch {
      setErrorMessage("Could not reach the server. Please try again.");
      setState("error");
    }
  }

  return (
    <form method="post" className="admin-settings-form" onSubmit={save}>
      <div className="admin-panel-head">
        <div>
          <h2>Company information</h2>
          <p>Keep public contact details current across the header, footer, and contact page.</p>
        </div>
      </div>
      <div className="admin-settings-grid">
        <label>
          Company name
          <input name="name" defaultValue={initial.name} required />
        </label>
        <label>
          Public email
          <input name="email" type="email" defaultValue={initial.email} autoCorrect="off" autoCapitalize="none" spellCheck={false} required />
        </label>
        <label>
          Phone number
          <input name="phone" type="tel" defaultValue={initial.phone} required />
        </label>
        <label>
          Location
          <input name="location" defaultValue={initial.location} required />
        </label>
      </div>

      <div className="admin-social-callout">
        <div className="admin-social-brand">
          <span className="admin-social-badge" aria-hidden="true">
            <Share2 size={18} />
          </span>
          <div>
            <strong>Social media profiles</strong>
            <small>
              Add, edit, toggle, reorder, or delete public social icons from the dedicated Social links manager.
            </small>
          </div>
        </div>
        <Link href="/admin-compylo-technology/social" className="button button-secondary">
          Manage social links
        </Link>
      </div>

      <div className="admin-form-actions">
        <button className="button" disabled={state === "loading"}>
          {state === "loading" && <LoaderCircle className="spin" size={16} />} Save settings
        </button>
        {state === "success" && <span role="status"><Check size={16} /> Settings saved.</span>}
        {state === "error" && <span role="alert" className="is-error">{errorMessage}</span>}
      </div>
    </form>
  );
}
