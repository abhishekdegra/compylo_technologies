"use client";

import { FormEvent, useState } from "react";
import { BotCheck, resetBotCheck } from "@/components/bot-check";
import { BrandSpinner } from "@/components/form-status";
import { Check } from "lucide-react";

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      setState(response.ok ? "success" : "error");
    } catch {
      setState("error");
    } finally {
      resetBotCheck(form);
    }
  }

  if (state === "success") return <p className="newsletter-success" role="status"><Check size={17} aria-hidden="true" /> You&apos;re on the list.</p>;
  return (
    <form method="post" className="newsletter-form" onSubmit={submit} data-submitting={state === "loading" || undefined}>
      <label className="sr-only" htmlFor="newsletter-email">Work email</label>
      {/* Browser form helpers can attach attributes before React hydrates these controls. */}
      <input id="newsletter-email" name="email" type="email" autoComplete="email"
        placeholder="Work email" required suppressHydrationWarning />
      <div className="honeypot" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <button type="submit" aria-label={state === "loading" ? "Subscribing" : "Join the Compylo Technologies newsletter"} disabled={state === "loading"} suppressHydrationWarning>
        {state === "loading" ? <BrandSpinner label="Subscribing" small /> : "Join"}
      </button>
      <BotCheck action="newsletter" />
      {state === "error" && <small role="alert">Couldn&apos;t subscribe right now.</small>}
    </form>
  );
}
