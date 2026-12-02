"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function resetBotCheck(form: HTMLFormElement) {
  form.dispatchEvent(new Event("reset-bot-check"));
}

export function BotCheck({ action }: { action: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = container.current;
    const turnstile = (window as Window & { turnstile?: Turnstile }).turnstile;
    if (!element || !turnstile || !siteKey || !ready) return;
    const form = element.closest("form");
    const id = turnstile.render(element, {
      sitekey: siteKey,
      action,
      size: "flexible",
      "response-field": false,
      callback: (value: string) => { setToken(value); setFailed(false); },
      "expired-callback": () => setToken(""),
      "error-callback": () => { setToken(""); setFailed(true); },
    });
    const reset = () => { setToken(""); turnstile.reset(id); };
    form?.addEventListener("reset-bot-check", reset);
    return () => {
      form?.removeEventListener("reset-bot-check", reset);
      turnstile.remove(id);
    };
  }, [action, ready]);

  if (!siteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)} onError={() => setFailed(true)} />
      <div ref={container} className="bot-check" />
      <input type="hidden" name="challengeToken" value={token} />
      {failed && <p role="status">Human verification could not load. Refresh and try again.</p>}
    </>
  );
}
