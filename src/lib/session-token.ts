import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export const SESSION_COOKIE = process.env.NODE_ENV === "production"
  ? "__Host-compylo_admin_session"
  : "compylo_admin_session";
export const SESSION_DURATION = 60 * 60 * 8;

export type AdminSession = JWTPayload & {
  sub: string;
  jti: string;
  username: string;
  role: "SUPER_ADMIN" | "EDITOR";
  sessionVersion: number;
};

export function authConfigured() {
  const secret = process.env.AUTH_SECRET;
  return Boolean(secret && secret.length >= 32 && !/^(replace-with|local-development|generate-locally)/i.test(secret));
}

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!authConfigured() || !secret) throw new Error("Configure a random AUTH_SECRET of at least 32 characters.");
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(user: {
  id: string;
  username: string;
  role: "SUPER_ADMIN" | "EDITOR";
  sessionVersion: number;
}, sessionId: string, expiresAt: Date) {
  return new SignJWT({ username: user.username, role: user.role, sessionVersion: user.sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setJti(sessionId)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getSecret());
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
