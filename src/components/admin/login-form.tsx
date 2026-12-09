"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { BotCheck, resetBotCheck } from "@/components/bot-check";

export function LoginForm() {
  const router = useRouter();
  const [status, setStatus] = useState<{ loading: boolean; error?: string }>({ loading: false });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setStatus({ loading: true });
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        resetBotCheck(form);
        setStatus({ loading: false, error: result?.message || "Sign-in is temporarily unavailable. Try again shortly." });
        return;
      }
      router.replace("/admin-compylo-technology/dashboard");
      router.refresh();
    } catch {
      resetBotCheck(form);
      setStatus({ loading: false, error: "Could not reach the server. Check your connection and try again." });
    }
  }
  return <form method="post" action="/api/auth/login" className="admin-login-card" onSubmit={submit}><div className="admin-login-icon"><LockKeyhole /></div><h1>Welcome back.</h1><p>Sign in to manage Compylo&apos;s website and enquiries.</p><label>Username or email<input name="identity" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" minLength={8} required /></label><BotCheck action="admin_login" /><button className="button" disabled={status.loading}>{status.loading ? <LoaderCircle className="spin" size={17} /> : "Sign in securely"}</button>{status.error && <div className="form-message error">{status.error}</div>}</form>;
}
