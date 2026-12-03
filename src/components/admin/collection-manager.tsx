"use client";

import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { AdminCollection } from "@/lib/admin-config";

type Item = Record<string, unknown> & { id: string };

export function CollectionManager({ name, config, canDelete }: { name: string; config: AdminCollection; canDelete: boolean }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");

  async function load() { setLoading(true); const response = await fetch(`/api/admin/collections/${name}`); if (response.ok) setItems((await response.json()).items); setLoading(false); }
  useEffect(() => {
    let active = true;
    void (async () => {
      const response = await fetch(`/api/admin/collections/${name}`);
      if (response.ok && active) setItems((await response.json()).items);
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, [name]);

  function open(item?: Item) { setEditing(item || null); setShowForm(true); setMessage(""); }
  function close() { setEditing(null); setShowForm(false); setMessage(""); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const data: Record<string, unknown> = {};
    for (const field of config.fields) {
      if (field.type === "checkbox") data[field.key] = form.get(field.key) === "on";
      else if (field.type === "number") data[field.key] = Number(form.get(field.key) || 0);
      else if (field.type === "list") data[field.key] = String(form.get(field.key) || "").split("\n").map((value) => value.trim()).filter(Boolean);
      else data[field.key] = String(form.get(field.key) || "").trim() || null;
    }
    const response = await fetch(`/api/admin/collections/${name}`, { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editing?.id, data }) });
    const result = await response.json(); setSaving(false);
    if (!response.ok) return setMessage(result.message || "Could not save this item.");
    close(); await load();
  }

  async function remove(item: Item) {
    if (!confirm(`Delete this ${config.singular}? This cannot be undone.`)) return;
    const response = await fetch(`/api/admin/collections/${name}?id=${item.id}`, { method: "DELETE" });
    if (response.ok) await load(); else alert("Could not delete this item.");
  }

  const filtered = items.filter((item) => JSON.stringify(item).toLowerCase().includes(query.toLowerCase()));
  return <div className="admin-content"><div className="admin-page-head"><div><p>Content collection</p><h1>{config.label}</h1><span>{config.description}</span></div><button className="button" onClick={() => open()}><Plus size={17} /> Add {config.singular}</button></div><div className="admin-toolbar"><div><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${config.label.toLowerCase()}…`} /></div><span>{items.length} total</span></div>{loading ? <div className="admin-loading"><LoaderCircle className="spin" /> Loading content…</div> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{config.singular}</th><th>Status</th><th>Last updated</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><strong>{String(item[config.titleKey] || "Untitled")}</strong><small>{String(item.slug || item.role || item.location || "")}</small></td><td><span className={`status-pill ${item.published === false ? "draft" : "live"}`}>{item.published === false ? "Draft" : "Live"}</span></td><td>{item.updatedAt ? new Date(String(item.updatedAt)).toLocaleDateString("en-IN") : "—"}</td><td><div className="admin-actions"><button onClick={() => open(item)} aria-label="Edit"><Pencil size={16} /></button>{canDelete && <button onClick={() => remove(item)} aria-label="Delete"><Trash2 size={16} /></button>}</div></td></tr>)}{!filtered.length && <tr><td colSpan={4} className="admin-empty">No matching content.</td></tr>}</tbody></table></div>}
    {showForm && <div className="admin-modal" role="dialog" aria-modal="true"><div className="admin-modal-card"><div className="admin-modal-head"><div><small>{editing ? "Edit" : "Create"}</small><h2>{editing ? String(editing[config.titleKey]) : `New ${config.singular}`}</h2></div><button onClick={close} aria-label="Close"><X /></button></div><form method="post" onSubmit={save} className="admin-edit-form">{config.fields.map((field) => field.type === "checkbox" ? <label className="admin-check" key={field.key}><input type="checkbox" name={field.key} defaultChecked={Boolean(editing?.[field.key])} />{field.label}</label> : <label key={field.key}>{field.label}{field.type === "textarea" || field.type === "list" ? <textarea name={field.key} required={field.required} defaultValue={field.type === "list" && Array.isArray(editing?.[field.key]) ? (editing?.[field.key] as string[]).join("\n") : String(editing?.[field.key] || "")} placeholder={field.type === "list" ? "One item per line" : field.placeholder} /> : <input name={field.key} type={field.key === "imageUrl" ? "text" : field.type === "url" ? "url" : field.type} required={field.required} defaultValue={String(editing?.[field.key] ?? (field.type === "number" ? 0 : ""))} placeholder={field.placeholder} />}</label>)}{message && <div className="form-message error">{message}</div>}<div className="admin-form-actions"><button type="button" className="button button-secondary" onClick={close}>Cancel</button><button className="button" disabled={saving}>{saving && <LoaderCircle className="spin" size={16} />} Save changes</button></div></form></div></div>}
  </div>;
}
