"use client";

import { useRef, useState, type FormEvent } from "react";
import { getSectionDefinition, type WebsiteSection, type WebsiteSectionKey } from "@/lib/website-sections";
import { hasEditableOfferings, maxWorkOfferings } from "@/lib/work-offerings";

export function WebsiteSectionForm({ sectionKey, initial }: { sectionKey: WebsiteSectionKey; initial: WebsiteSection }) {
  const definition = getSectionDefinition(sectionKey);
  const editable = hasEditableOfferings(sectionKey);
  const [rows, setRows] = useState(() => initial.items.map((item, id) => ({ ...item, id })));
  const nextId = useRef(initial.items.length);
  const [visible, setVisible] = useState(initial.enabled);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState(false);

  function moveRow(index: number, direction: -1 | 1) {
    setRows((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? "");
    const display = fields.has("enabled");
    const payload: WebsiteSection = {
      enabled: display,
      title: value("title"),
      text: value("text"),
      items: rows.map((_, index) => ({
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
          {rows.map((row, index) => (
            <div key={row.id} className="admin-website-item">
              <label className="admin-website-check"><input type="checkbox" name={`enabled-${index}`} defaultChecked={row.enabled} /> {editable ? `Show offering ${index + 1}` : `Show ${definition.items?.[index]?.title}`}</label>
              <label>{editable ? "Offering title" : "Label"}<input name={`title-${index}`} defaultValue={row.title} placeholder={definition.items?.[index]?.title} maxLength={180} required={editable} /></label>
              {(editable || definition.items?.[index]?.text) && <label>{sectionKey === "homeStats" ? "Display value" : "Description"}<textarea name={`text-${index}`} defaultValue={row.text} placeholder={definition.items?.[index]?.text} maxLength={1000} rows={2} required={editable} /></label>}
              {editable && <div className="admin-website-actions">
                <button type="button" className="button button-secondary button-sm" disabled={index === 0} onClick={() => moveRow(index, -1)} aria-label={`Move offering ${index + 1} up`}>Move up</button>
                <button type="button" className="button button-secondary button-sm" disabled={index === rows.length - 1} onClick={() => moveRow(index, 1)} aria-label={`Move offering ${index + 1} down`}>Move down</button>
                <button type="button" className="button button-secondary button-sm" onClick={() => setRows((current) => current.filter(({ id }) => id !== row.id))} aria-label={`Remove offering ${index + 1}`}>Remove</button>
              </div>}
            </div>
          ))}
          {editable && <div className="admin-website-actions">
            <button type="button" className="button button-secondary button-sm" disabled={rows.length >= maxWorkOfferings} onClick={() => {
              const id = nextId.current++;
              setRows((current) => [...current, { id, enabled: true, title: "", text: "" }]);
            }}>Add offering</button>
            <span>{rows.length} of {maxWorkOfferings} slots used</span>
          </div>}
        </fieldset>
        <div className="admin-website-actions">
          <button type="submit" className="button button-sm" disabled={saving}>{saving ? "Saving…" : "Save section"}</button>
          {feedback && <span role={error ? "alert" : "status"}>{feedback}</span>}
        </div>
      </form>
    </details>
  );
}
