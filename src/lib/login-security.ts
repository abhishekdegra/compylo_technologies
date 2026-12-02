import "server-only";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

const FAILURE_LIMIT = 5;
const FAILURE_WINDOW_MS = 30 * 60_000;
const FIRST_LOCK_MS = 30 * 60_000;
const ESCALATED_LOCK_MS = 24 * 60 * 60_000;
const PENALTY_RETENTION_MS = 7 * 24 * 60 * 60_000;

function trustedClientIp(request: NextRequest) {
  const header = process.env.TRUSTED_CLIENT_IP_HEADER?.trim().toLowerCase();
  if (!header || !/^[a-z0-9-]{1,64}$/.test(header)) return null;
  const value = request.headers.get(header)?.trim();
  return value && isIP(value) ? value : null;
}

export function loginThrottleKey(request: NextRequest) {
  const ip = trustedClientIp(request);
  if (!ip) return "ip:shared-untrusted-proxy";
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required for login throttling.");
  return `ip:${createHmac("sha256", secret).update(ip).digest("base64url")}`;
}

export async function getLoginLockSeconds(key: string) {
  const state = await prisma.loginThrottle.findUnique({ where: { key }, select: { lockedUntil: true } });
  if (!state?.lockedUntil) return 0;
  return Math.max(0, Math.ceil((state.lockedUntil.getTime() - Date.now()) / 1000));
}

export async function clearLoginFailures(key: string) {
  await prisma.loginThrottle.deleteMany({ where: { key } });
}

export async function recordLoginFailure(key: string) {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    await tx.loginThrottle.deleteMany({ where: { expiresAt: { lte: now }, key: { not: key } } });
    await tx.loginThrottle.upsert({
      where: { key },
      create: { key, failures: 0, penaltyLevel: 0, windowStartedAt: now, expiresAt: new Date(now.getTime() + PENALTY_RETENTION_MS) },
      update: { failures: { increment: 0 } },
    });
    await tx.$queryRaw`SELECT "key" FROM "LoginThrottle" WHERE "key" = ${key} FOR UPDATE`;
    const current = await tx.loginThrottle.findUniqueOrThrow({ where: { key } });
    if (current.lockedUntil && current.lockedUntil > now) {
      return Math.ceil((current.lockedUntil.getTime() - now.getTime()) / 1000);
    }

    const penaltyExpired = current.expiresAt <= now;
    const previousLockFinished = Boolean(current.lockedUntil && current.lockedUntil <= now);
    const windowExpired = now.getTime() - current.windowStartedAt.getTime() > FAILURE_WINDOW_MS;
    const failures = (penaltyExpired || previousLockFinished || windowExpired ? 0 : current.failures) + 1;
    const penaltyLevel = penaltyExpired ? 0 : current.penaltyLevel;

    if (failures >= FAILURE_LIMIT) {
      const duration = penaltyLevel >= 1 ? ESCALATED_LOCK_MS : FIRST_LOCK_MS;
      const lockedUntil = new Date(now.getTime() + duration);
      await tx.loginThrottle.update({
        where: { key },
        data: {
          failures: 0,
          penaltyLevel: Math.min(2, penaltyLevel + 1),
          windowStartedAt: now,
          lockedUntil,
          expiresAt: new Date(lockedUntil.getTime() + PENALTY_RETENTION_MS),
        },
      });
      return Math.ceil(duration / 1000);
    }

    await tx.loginThrottle.update({
      where: { key },
      data: {
        failures,
        penaltyLevel,
        windowStartedAt: penaltyExpired || previousLockFinished || windowExpired ? now : current.windowStartedAt,
        lockedUntil: null,
        expiresAt: new Date(now.getTime() + PENALTY_RETENTION_MS),
      },
    });
    return 0;
  });
}
