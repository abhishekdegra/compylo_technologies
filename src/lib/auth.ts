import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = process.env.NODE_ENV === "production"
  ? "__Host-compylo_admin_session"
  : "compylo_admin_session";
const SESSION_DURATION = 60 * 60 * 8;

type AdminSession = JWTPayload & {
  sub: string;
  jti: string;
  username: string;
  role: "SUPER_ADMIN" | "EDITOR";
  sessionVersion: number;
};

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!authConfigured() || !secret) throw new Error("Configure a random AUTH_SECRET of at least 32 characters.");
  return new TextEncoder().encode(secret);
}

export function authConfigured() {
  const secret = process.env.AUTH_SECRET;
  return Boolean(secret && secret.length >= 32 && !/^(replace-with|local-development|generate-locally)/i.test(secret));
}

export async function createSessionToken(user: { id: string; username: string; role: "SUPER_ADMIN" | "EDITOR"; sessionVersion: number }) {
  const id = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION * 1000);
  await prisma.$transaction([
    prisma.adminSession.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    prisma.adminSession.create({ data: { id, adminUserId: user.id, expiresAt } }),
  ]);
  try {
    return await new SignJWT({ username: user.username, role: user.role, sessionVersion: user.sessionVersion })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setJti(id)
      .setIssuedAt()
      .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
      .sign(getSecret());
  } catch (error) {
    await prisma.adminSession.deleteMany({ where: { id } }).catch(() => {});
    throw error;
  }
}

export async function verifySessionToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    if (!payload.sub || !payload.jti || typeof payload.username !== "string" ||
      typeof payload.sessionVersion !== "number" ||
      (payload.role !== "SUPER_ADMIN" && payload.role !== "EDITOR")) return null;
    return payload as AdminSession;
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const claimed = token ? await verifySessionToken(token) : null;
  if (!claimed) return null;
  try {
    const session = await prisma.adminSession.findUnique({
      where: { id: claimed.jti },
      select: {
        expiresAt: true,
        adminUser: { select: { id: true, username: true, role: true, active: true, sessionVersion: true } },
      },
    });
    const user = session?.adminUser;
    if (!session || session.expiresAt.getTime() <= Date.now() || !user?.active || user.id !== claimed.sub ||
      user.sessionVersion !== claimed.sessionVersion) return null;
    return { ...claimed, username: user.username, role: user.role } as AdminSession;
  } catch {
    return null;
  }
}

export async function revokeCurrentSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const claimed = token ? await verifySessionToken(token) : null;
  if (claimed?.jti) await prisma.adminSession.deleteMany({ where: { id: claimed.jti } });
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_DURATION,
};
