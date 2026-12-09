import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";

export function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || request.headers.get("sec-fetch-site") === "cross-site") return false;
  try {
    const expected = new URL(process.env.APP_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin);
    if (process.env.NODE_ENV === "production" && !["127.0.0.1", "localhost", "[::1]"].includes(expected.hostname)) {
      if (expected.protocol !== "https:" || !(process.env.APP_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL)) return false;
    }
    return origin === expected.origin;
  } catch {
    return false;
  }
}

const buckets = new Map<string, { count: number; resetAt: number }>();
const maxBuckets = 4096;
let nextCleanup = 0;

function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (now >= nextCleanup) {
    for (const [bucket, value] of buckets) {
      if (value.resetAt <= now) buckets.delete(bucket);
    }
    nextCleanup = now + 60_000;
  }
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    if (!current && buckets.size >= maxBuckets) return 60;
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return 0;
  }
  if (current.count >= limit) {
    return Math.ceil((current.resetAt - now) / 1000);
  }
  current.count += 1;
  return 0;
}

const formLimits: Record<string, number> = {
  "/api/auth/login": 12,
  "/api/contact": 5,
  "/api/appointments": 4,
  "/api/newsletter": 3,
  "/api/applications": 3,
};

export function getClientIp(request: NextRequest): string | null {
  const configured = process.env.TRUSTED_CLIENT_IP_HEADER;
  if (configured !== undefined) {
    const header = configured.trim().toLowerCase();
    if (!header || !/^[a-z0-9-]{1,64}$/.test(header)) return null;
    const value = request.headers.get(header)?.split(",")[0]?.trim();
    return value && isIP(value) ? value : null;
  }
  if (process.env.NODE_ENV !== "production") return null;
  for (const header of ["x-nf-client-connection-ip", "cf-connecting-ip"]) {
    const value = request.headers.get(header)?.split(",")[0]?.trim();
    if (value && isIP(value)) return value;
  }
  return null;
}

export function checkApiRate(request: NextRequest) {
  if (request.method === "OPTIONS") return 0;
  const path = request.nextUrl.pathname.replace(/\/$/, "");
  const limit = formLimits[path];
  if (!limit || request.method !== "POST") return rateLimit("other-api", 240, 60_000);
  const ip = getClientIp(request);
  const windowMs = path === "/api/applications" ? 30 * 60_000 : path === "/api/newsletter" ? 15 * 60_000 : 10 * 60_000;
  const globalLimit = rateLimit(path, limit * 16, windowMs);
  if (globalLimit) return globalLimit;
  if (ip) return rateLimit(`${path}:${ip}`, limit, windowMs);
  return path === "/api/auth/login" ? rateLimit(`${path}:shared`, limit, windowMs) : 0;
}

export const maxResumeBytes = 4 * 1024 * 1024;

export async function readBody(request: NextRequest, format: "json" | "multipart") {
  const multipart = format === "multipart";
  const max = multipart ? maxResumeBytes + 32 * 1024 : 48 * 1024;
  const contentType = request.headers.get("content-type") || "";
  const expected = multipart ? "multipart/form-data" : "application/json";
  if (contentType.split(";")[0].trim().toLowerCase() !== expected) {
    return NextResponse.json({ message: "Unsupported request content type." }, { status: 415 });
  }
  const tooLarge = () => NextResponse.json({ message: "Request is too large." }, { status: 413 });
  if (Number(request.headers.get("content-length")) > max) return tooLarge();
  if (!request.body) return NextResponse.json({ message: "Missing request body." }, { status: 400 });

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > max) {
        void reader.cancel().catch(() => {});
        return tooLarge();
      }
      chunks.push(chunk.value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const body = new Response(bytes, { headers: { "Content-Type": contentType } });
    return multipart
      ? { form: await body.formData(), json: null }
      : { form: null, json: await body.json() as unknown };
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  } finally {
    reader.releaseLock();
  }
}

export function isSpamTrap(value: unknown) {
  return Boolean(value && typeof value === "object" && "website" in value
    && value.website !== "" && value.website !== undefined);
}

export function cleanText(value: unknown, max = 1000) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}
