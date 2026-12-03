"use client";

import { BotCheck, resetBotCheck } from "@/components/bot-check";
import { BrandSpinner, FormResultBanner, FormSubmittingPanel } from "@/components/form-status";

import { FormEvent, useState } from "react";
import { ChevronDown, Send } from "lucide-react";
import styles from "./form-flow.module.css";

type Status = { type: "idle" | "loading" | "success" | "error"; message?: string };

export function ContactForm({ serviceTitles, defaultService = "", projectGoal }: {
  serviceTitles: string[];
  defaultService?: string;
  projectGoal?: { title: string; prompt: string };
}) {
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [service, setService] = useState(defaultService);
  const goalPrefix = projectGoal ? `Project goal: ${projectGoal.title}\n\n` : "";
  const options = [...new Set([...serviceTitles, "Something else"])];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ type: "loading" });
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    if (goalPrefix && typeof payload.message === "string" && payload.message.trim().length >= 10) {
      payload.message = goalPrefix + payload.message;
    }
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Please check your details and try again.");
      form.reset();
      setService(defaultService);
      setStatus({ type: "success", message: "Brief received. Our team will review it and reply by email with a suggested next step or any questions." });
    } catch (error) {
      setStatus({ type: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    } finally {
      resetBotCheck(form);
    }
  }

  const isLoading = status.type === "loading";

  return (
    <form method="post" className="form-card form-card-compact" onSubmit={submit} data-submitting={isLoading || undefined}>
      <h2>Send a quick project brief.</h2>
      <p>A few lines about what you want to build or improve are enough to get started.</p>
      {projectGoal && <p className="brief-goal"><strong>Project goal</strong> {projectGoal.title}</p>}
      {service && <p className="brief-goal"><strong>Service</strong> {service}</p>}
      <div className="form-grid">
        <div className="field"><label htmlFor="name">Your name *</label><input id="name" name="name" autoComplete="name" placeholder="Full name" minLength={2} maxLength={100} required /></div>
        <div className="field"><label htmlFor="email">Email *</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" maxLength={160} required /></div>
        <div className="field full"><label htmlFor="message">Project brief *</label><textarea id="message" name="message"
          placeholder={projectGoal?.prompt ?? "What are you building, who is it for, and what would success look like?"} minLength={10}
          maxLength={3000 - goalPrefix.length} required /></div>
      </div>
      <details className={styles.extra}>
        <summary>Add more details <small>Optional</small><ChevronDown size={17} aria-hidden="true" /></summary>
        <div className="form-grid">
          <div className="field"><label htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+91" maxLength={20} /></div>
          <div className="field"><label htmlFor="company">Company</label><input id="company" name="company" autoComplete="organization" maxLength={120} /></div>
          <div className="field">
            <label htmlFor="service">What can we help with?</label>
            <select id="service" name="service" value={service} onChange={(event) => setService(event.currentTarget.value)}>
              <option value="">No preference</option>
              {options.map((option) => <option key={option}>{option}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="budget">Approximate budget</label>
            <select id="budget" name="budget" defaultValue=""><option value="">Select a range</option><option>Under ₹1 lakh</option><option>₹1–3 lakh</option><option>₹3–8 lakh</option><option>₹8–15 lakh</option><option>₹15 lakh+</option><option>Not sure yet</option></select>
          </div>
        </div>
      </details>
      <div className="honeypot" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <BotCheck action="contact" />
      <div className="form-footer">
        <button className="button comp-submit-btn" disabled={isLoading} data-submitting={isLoading || undefined}>
          {isLoading ? <BrandSpinner label="Sending brief" small /> : <Send size={16} aria-hidden="true" />}
          {isLoading ? "Sending brief…" : "Send project brief"}
        </button>
        <small>We only use your details to respond to this enquiry.</small>
      </div>
      {isLoading && <FormSubmittingPanel label="Sending your project brief…" detail="Validating and saving your enquiry securely." />}
      {status.type === "success" && status.message && <FormResultBanner type="success" message={status.message} />}
      {status.type === "error" && status.message && <FormResultBanner type="error" message={status.message} />}
    </form>
  );
}
