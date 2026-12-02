import { NextResponse } from "next/server";

export async function checkBot(payload: unknown, action: string) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!siteKey && !secret) return null;

  const unavailable = () => NextResponse.json({ message: "Human verification is temporarily unavailable." }, { status: 503 });
  if (!siteKey || !secret) return unavailable();
  const token = payload && typeof payload === "object" && "challengeToken" in payload ? payload.challengeToken : null;
  const rejected = () => NextResponse.json({ message: "Please complete the human verification and try again." }, { status: 400 });
  if (typeof token !== "string" || !token || token.length > 2048) return rejected();

  try {
    const hostname = new URL(process.env.APP_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").hostname;
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) return unavailable();
    const result = await response.json();
    return result.success === true && result.hostname === hostname && result.action === action ? null : rejected();
  } catch {
    return unavailable();
  }
}
