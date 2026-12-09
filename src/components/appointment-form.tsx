"use client";

import { BotCheck, resetBotCheck } from "@/components/bot-check";
import { BrandSpinner, FormResultBanner, FormSubmittingPanel } from "@/components/form-status";

import { FormEvent, useState } from "react";
import { CalendarCheck, ChevronDown } from "lucide-react";
import { appointmentWindows, undecidedService } from "@/lib/booking";
import styles from "./form-flow.module.css";

export function AppointmentForm({
  serviceTitles,
  minDate,
  quickDates = [],
}: {
  serviceTitles: string[];
  minDate: string;
  quickDates?: { iso: string; label: string }[];
}) {
  const [state, setState] = useState<{ type: "idle" | "loading" | "success" | "error"; message?: string }>({ type: "idle" });
  const [preferredDate, setPreferredDate] = useState("");
  const serviceOptions = [...new Set([undecidedService, ...serviceTitles])];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ type: "loading" });
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.message || "Could not request this slot.");
      form.reset();
      setPreferredDate("");
      setState({ type: "success", message: "Call request received. Our team will email you to confirm a 30-minute time or suggest an alternative." });
    } catch (error) {
      setState({ type: "error", message: error instanceof Error ? error.message : "Something went wrong." });
    } finally {
      resetBotCheck(form);
    }
  }

  const isLoading = state.type === "loading";

  return (
    <form method="post" className="form-card form-card-compact" onSubmit={submit} data-submitting={isLoading || undefined}>
      <h2>Request a free discovery call.</h2>
      <p>Choose a window for your 30-minute call. We’ll confirm the time by email.</p>
      <fieldset className={styles.timeChoice}>
        <legend><CalendarCheck size={16} aria-hidden="true" /> When works for you?</legend>
        {quickDates.length > 0 && (
          <div className={styles.quickDates} role="group" aria-label="Quick date options">
            {quickDates.map((item) => (
              <button
                key={item.iso}
                type="button"
                className={styles.quickDateBtn}
                aria-pressed={preferredDate === item.iso}
                onClick={() => setPreferredDate(item.iso)}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
        <div className={styles.timeFields}>
          <div className="field">
            <label htmlFor="appointment-date">Preferred date *</label>
            <input
              id="appointment-date"
              name="preferredDate"
              type="date"
              min={minDate}
              value={preferredDate}
              onChange={(event) => setPreferredDate(event.currentTarget.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="appointment-time">Preferred time (IST) *</label>
            <select id="appointment-time" name="preferredTime" required defaultValue="">
              <option value="" disabled>Select a window</option>
              {appointmentWindows.map((time) => <option key={time}>{time}</option>)}
            </select>
          </div>
        </div>
      </fieldset>
      <div className={`form-grid ${styles.contactFields}`}>
        <div className="field"><label htmlFor="appointment-name">Your name *</label><input id="appointment-name" name="name" autoComplete="name" minLength={2} maxLength={100} required /></div>
        <div className="field"><label htmlFor="appointment-email">Email *</label><input id="appointment-email" name="email" type="email" autoComplete="email" maxLength={160} required /></div>
      </div>
      <details className={styles.extra}>
        <summary>Add context <small>Optional</small><ChevronDown size={17} aria-hidden="true" /></summary>
        <div className="form-grid">
          <div className="field"><label htmlFor="appointment-phone">Phone</label><input id="appointment-phone" name="phone" type="tel" autoComplete="tel" maxLength={20} /></div>
          <div className="field"><label htmlFor="appointment-company">Company</label><input id="appointment-company" name="company" autoComplete="organization" maxLength={120} /></div>
          <div className="field full"><label htmlFor="appointment-service">What would you like to discuss?</label><select id="appointment-service" name="service" defaultValue={undecidedService}>{serviceOptions.map((title) => <option key={title}>{title}</option>)}</select></div>
          <div className="field full"><label htmlFor="appointment-notes">A little context</label><textarea id="appointment-notes" name="notes" maxLength={1500} placeholder="What would you like to get out of the call?" /></div>
        </div>
      </details>
      <div className="honeypot" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <BotCheck action="appointments" />
      <div className="form-footer">
        <button className="button comp-submit-btn" disabled={isLoading} data-submitting={isLoading || undefined}>
          {isLoading ? <BrandSpinner label="Sending request" small /> : <CalendarCheck size={17} aria-hidden="true" />}
          {isLoading ? "Sending request…" : "Request a free call"}
        </button>
      </div>
      {isLoading && <FormSubmittingPanel label="Booking your discovery call…" detail="Checking slot availability and reserving your window." />}
      {state.type === "success" && state.message && <FormResultBanner type="success" message={state.message} />}
      {state.type === "error" && state.message && <FormResultBanner type="error" message={state.message} />}
    </form>
  );
}
