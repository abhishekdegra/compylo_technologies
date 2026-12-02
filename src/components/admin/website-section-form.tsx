"use client";

import { useState, type FormEvent } from "react";
import { getSectionDefinition, type WebsiteSection, type WebsiteSectionKey } from "@/lib/website-sections";

export function WebsiteSectionForm({ sectionKey, initial }: { sectionKey: WebsiteSectionKey; initial: WebsiteSection }) {
  const definition = getSectionDefinition(sectionKey);
  const [visible, setVisible] = useState(initial.enabled);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? "");
    const display = fields.has("enabled");
    const payload: WebsiteSection = {
      enabled: display,
      title: value("title"),
      text: value("text"),
      items: (definition.items ?? []).map((_, index) => ({
        enabled: fields.has(`enabled-${index}`),
        title: value(`title-${index}`),
        text: value(`text-${index}`),
      })),
    };
    setSaving(true);
    setFeedback("");
    setError(false);
    try {
      const response = await fetch(`/api/admin/website/${sectionKey}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message ?? "Could not save this section.");
      }
      setVisible(display);
      setFeedback("Saved. Changes appear when the public page reloads.");
    } catch (failure) {
      setError(true);
      setFeedback(failure instanceof Error ? failure.message : "Could not save this section.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <details className="admin-panel admin-website-section">
      <summary><strong>{definition.label}</strong><span className={`status-pill${visible ? "" : " draft"}`}>{visible ? "Shown" : "Hidden"}</span></summary>
      <form method="post" className="admin-website-form" onSubmit={save}>
        <fieldset disabled={saving}>
          <label className="admin-website-check"><input type="checkbox" name="enabled" defaultChecked={initial.enabled} /> Show this section</label>
          {definition.title && <label>Heading<input name="title" defaultValue={initial.title} placeholder={definition.title} maxLength={180} /></label>}
          {definition.text && <label>Description<textarea name="text" defaultValue={initial.text} placeholder={definition.text} maxLength={1000} rows={3} /></label>}
          {(definition.items ?? []).map((item, index) => (
            <div key={index} className="admin-website-item">
              <label className="admin-website-check"><input type="checkbox" name={`enabled-${index}`} defaultChecked={initial.items[index].enabled} /> Show {item.title}</label>
              <label>Label<input name={`title-${index}`} defaultValue={initial.items[index].title} placeholder={item.title} maxLength={180} /></label>
              {item.text && <label>{sectionKey === "homeStats" ? "Display value" : "Description"}<textarea name={`text-${index}`} defaultValue={initial.items[index].text} placeholder={item.text} maxLength={1000} rows={2} /></label>}
            </div>
          ))}
        </fieldset>
        <div className="admin-website-actions">
          <button type="submit" className="button button-sm" disabled={saving}>{saving ? "Saving…" : "Save section"}</button>
          {feedback && <span role={error ? "alert" : "status"}>{feedback}</span>}
        </div>
      </form>
    </details>
  );
}
