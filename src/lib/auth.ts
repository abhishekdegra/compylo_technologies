import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import {
  authConfigured,
  SESSION_COOKIE,
  SESSION_DURATION,
  signSessionToken,
  verifySessionToken,
  type AdminSession,
} from "@/lib/session-token";

export { authConfigured, SESSION_COOKIE, verifySessionToken, type AdminSession };

export async function createSessionToken(user: { id: string; username: string; role: "SUPER_ADMIN" | "EDITOR"; sessionVersion: number }) {
  const id = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION * 1000);
  await prisma.$transaction([
    prisma.adminSession.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    prisma.adminSession.create({ data: { id, adminUserId: user.id, expiresAt } }),
  ]);
  try {
    return await signSessionToken(user, id, expiresAt);
  } catch (error) {
    await prisma.adminSession.deleteMany({ where: { id } }).catch(() => {});
    throw error;
  }
}

export const getAdminSession = cache(async function getAdminSession() {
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
});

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
