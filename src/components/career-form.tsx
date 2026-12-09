"use client";

import { BotCheck, resetBotCheck } from "@/components/bot-check";
import { BrandSpinner, FormResultBanner, FormSubmittingPanel } from "@/components/form-status";
import { FragmentScroll } from "@/components/fragment-scroll";

import { FormEvent, useState } from "react";
import { FileUp } from "lucide-react";
import type { PublicJob } from "@/lib/fallback-data";

export function CareerForm({ jobs, defaultPosition = "" }: { jobs: PublicJob[]; defaultPosition?: string }) {
  const [state, setState] = useState<{ type: "idle" | "loading" | "success" | "error"; message?: string }>({ type: "idle" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ type: "loading" });
    const form = event.currentTarget;
    try {
      const formData = new FormData(form);
      const resume = formData.get("resume");
      if (resume instanceof File && resume.size > 4 * 1024 * 1024) {
        throw new Error("Résumé must be under 4 MB.");
      }
      const response = await fetch("/api/applications", { method: "POST", body: formData });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || (response.status === 413 ? "Résumé must be under 4 MB." : "Could not submit your application."));
      form.reset();
      setState({ type: "success", message: "Application received. If your profile matches, our team will contact you." });
    } catch (error) {
      setState({ type: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    } finally {
      resetBotCheck(form);
    }
  }

  const isLoading = state.type === "loading";

  return (
    <form method="post" encType="multipart/form-data" className="form-card form-card-compact" onSubmit={submit} aria-labelledby="apply-title" data-submitting={isLoading || undefined}>
      <FragmentScroll id="apply" />
      <div className="form-grid">
        <div className="field full"><label htmlFor="position">Position *</label><select id="position" name="position" required defaultValue={defaultPosition}><option value="" disabled>Choose a role</option>{jobs.map((job) => <option key={job.id} value={job.title}>{job.title}</option>)}<option>General application</option></select></div>
        <div className="field"><label htmlFor="candidate-name">Full name *</label><input id="candidate-name" name="name" autoComplete="name" minLength={2} maxLength={100} required /></div>
        <div className="field"><label htmlFor="candidate-email">Email *</label><input id="candidate-email" name="email" type="email" autoComplete="email" maxLength={160} required /></div>
        <div className="field"><label htmlFor="candidate-phone">Phone *</label><input id="candidate-phone" name="phone" type="tel" autoComplete="tel" maxLength={20} required /></div>
        <div className="field"><label htmlFor="experience">Experience *</label><select id="experience" name="experience" defaultValue="" required><option value="" disabled>Select experience</option><option>0–1 year</option><option>1–3 years</option><option>3–5 years</option><option>5+ years</option></select></div>
        <div className="field full"><label htmlFor="resume">Résumé (PDF, max 4 MB) *</label><input id="resume" name="resume" type="file" accept=".pdf,application/pdf" required /></div>
        <div className="honeypot" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
        <div className="field full"><label htmlFor="candidate-message">A short note (optional)</label><textarea id="candidate-message" name="message" placeholder="Tell us what kind of work excites you." maxLength={1500} /></div>
      </div>
      <BotCheck action="applications" />
      <div className="form-footer">
        <button className="button comp-submit-btn" disabled={isLoading} data-submitting={isLoading || undefined}>
          {isLoading ? <BrandSpinner label="Submitting application" small /> : <FileUp size={17} aria-hidden="true" />}
          {isLoading ? "Uploading résumé…" : "Submit application"}
        </button>
      </div>
      {isLoading && <FormSubmittingPanel label="Uploading PDF & saving application…" detail="Verifying your résumé and sending it to our hiring team." />}
      {state.type === "success" && state.message && <FormResultBanner type="success" message={state.message} />}
      {state.type === "error" && state.message && <FormResultBanner type="error" message={state.message} />}
    </form>
  );
}
