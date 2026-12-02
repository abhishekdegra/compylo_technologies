"use client";

import { FormEvent, useState } from "react";
import { Check, LoaderCircle } from "lucide-react";

export function SettingsForm({ initial }: { initial: Record<string, unknown> }) {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  async function save(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setState("loading"); const data = Object.fromEntries(new FormData(event.currentTarget)); const response = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); setState(response.ok ? "success" : "error"); }
  return <form method="post" className="admin-settings-form" onSubmit={save}><div className="admin-panel-head"><div><h2>Company information</h2><p>Keep public contact and social details current.</p></div></div><div className="admin-settings-grid"><label>Company name<input name="name" defaultValue={String(initial.name || "")} required /></label><label>Public email<input name="email" type="email" defaultValue={String(initial.email || "")} required /></label><label>Phone number<input name="phone" defaultValue={String(initial.phone || "")} required /></label><label>Location<input name="location" defaultValue={String(initial.location || "")} required /></label><label className="full">LinkedIn URL<input name="linkedin" type="url" defaultValue={String(initial.linkedin || "")} /></label></div><div className="admin-form-actions"><button className="button" disabled={state === "loading"}>{state === "loading" ? <LoaderCircle className="spin" size={16} /> : state === "success" ? <Check size={16} /> : null} Save settings</button>{state === "error" && <span>Could not save changes.</span>}</div></form>;
}
