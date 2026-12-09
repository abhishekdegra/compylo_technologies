import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { authConfigured, createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { prisma, databaseEnabled } from "@/lib/prisma";
import { isSameOrigin, readBody } from "@/lib/security";
import { loginSchema } from "@/lib/validators";
import { checkBot } from "@/lib/bot";
import { clearLoginFailures, getLoginLockSeconds, loginThrottleKey, recordLoginFailure } from "@/lib/login-security";

const dummyHash = "$2b$12$zr94y9nn0ZCBKcVbeCVEq.9SVHCxzQlQxNRcjQpE6BAP7mlFW.ATK";

function locked(seconds: number) {
  return NextResponse.json({ message: "Too many failed sign-in attempts. Try again after the security lock expires." }, {
    status: 429,
    headers: { "Retry-After": String(seconds), "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  if (!databaseEnabled() || !authConfigured()) return NextResponse.json({ message: "Sign-in is unavailable." }, { status: 503 });
  const throttleKey = loginThrottleKey(request);
  const body = await readBody(request, "json");
  if (body instanceof Response) return body;

  try {
    const lockSeconds = await getLoginLockSeconds(throttleKey);
    if (lockSeconds) return locked(lockSeconds);
    const blocked = await checkBot(body.json, "admin_login");
    if (blocked) return blocked;
    const parsed = loginSchema.safeParse(body.json);
    if (!parsed.success) {
      const seconds = await recordLoginFailure(throttleKey);
      return seconds ? locked(seconds) : NextResponse.json({ message: "Invalid credentials." }, { status: 401 });
    }
    const identity = parsed.data.identity.toLowerCase();
    const user = await prisma.adminUser.findFirst({ where: { OR: [{ username: identity }, { email: identity }] } });
    const valid = await bcrypt.compare(parsed.data.password, user?.passwordHash || dummyHash);
    if (!valid || !user?.active) {
      const seconds = await recordLoginFailure(throttleKey);
      return seconds ? locked(seconds) : NextResponse.json({ message: "Invalid credentials." }, { status: 401 });
    }
    await clearLoginFailures(throttleKey);
    const token = await createSessionToken({ id: user.id, username: user.username, role: user.role, sessionVersion: user.sessionVersion });
    await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    return response;
  } catch (error) {
    console.error("Admin sign-in database error:", error);
    const message = process.env.NODE_ENV !== "production"
      ? "Database is unreachable. Start PostgreSQL (npm run db:local:up) and try again."
      : "Sign-in is temporarily unavailable. Try again shortly.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
