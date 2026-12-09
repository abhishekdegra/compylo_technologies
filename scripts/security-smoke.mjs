import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const database = new URL(process.env.DATABASE_URL || "http://unconfigured");
const identity = process.env.ADMIN_USERNAME;
const password = process.env.ADMIN_PASSWORD;
assert.equal(database.hostname, "127.0.0.1", "Use an isolated loopback test database.");
assert.equal(database.username, "compylo_security_test", "Use the fixture database identity.");
assert(database.port && database.port !== "5432", "Use an isolated test port.");
assert(identity && password && process.env.AUTH_SECRET, "Seed the test administrator and set AUTH_SECRET.");

const port = process.env.SECURITY_TEST_PORT || "3467";
const origin = `http://127.0.0.1:${port}`;
const prisma = new PrismaClient();
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port], {
  stdio: ["ignore", "inherit", "inherit"],
  env: { ...process.env, APP_ORIGIN: origin, NEXT_PUBLIC_SITE_URL: origin, TRUSTED_CLIENT_IP_HEADER: "",
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: "", TURNSTILE_SECRET_KEY: "" },
});
let cookie;
const suffix = randomUUID();
const slug = `security-check-${suffix}`;
const email = `${suffix}@example.test`;
const editorIdentity = `editor-${suffix}`;

async function request(path, status, { method = "GET", json, body, headers = {}, admin = false } = {}) {
  const response = await fetch(origin + path, {
    method,
    redirect: "manual",
    headers: {
      ...(method !== "GET" ? { Origin: origin } : {}),
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(admin ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : body,
  });
  assert.equal(response.status, status, `${method} ${path}`);
  return response;
}

try {
  let ready = false;
  for (let attempt = 0; attempt < 60 && server.exitCode === null; attempt++) {
    try { ready = (await fetch(origin + "/robots.txt")).ok; } catch { /* starting */ }
    if (ready) break;
    await delay(250);
  }
  assert(ready, "The local production server started.");
  const home = await request("/", 200);
  const policy = home.headers.get("content-security-policy");
  const nonce = policy.match(/'nonce-([^']+)'/)[1];
  const markup = await home.text();
  const scripts = [...markup.matchAll(/<script\b[^>]*>/g)].map(([tag]) => tag);
  assert(scripts.length > 0 && scripts.every((tag) => tag.includes(`nonce="${nonce}"`)));
  assert(!policy.includes("unsafe-eval") && !policy.match(/script-src[^;]+unsafe-inline/));
  assert.match(policy, /frame-ancestors 'none'/);
  assert.equal(home.headers.get("x-content-type-options"), "nosniff");
  assert.match(home.headers.get("strict-transport-security"), /max-age=/);
  assert(!(await request("/", 200)).headers.get("content-security-policy").includes(nonce));
  console.log("PASS production headers, script nonces and nonce rotation");

  const collection = "/api/admin/collections/services";
  await request("/admin-compylo-technology/dashboard", 307);
  await request(collection, 401);
  await request(collection, 401, { method: "POST", json: { data: {} } });
  await request("/api/auth/login", 401, { method: "POST", json: { identity, password: "invalid-test-password" } });
  const signIn = await request("/api/auth/login", 200, { method: "POST", json: { identity, password } });
  const setCookie = signIn.headers.get("set-cookie");
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /;\s*Secure/i);
  assert.match(setCookie, /SameSite=Strict/i);
  cookie = setCookie.split(";")[0];
  assert.match((await request(collection, 200, { admin: true })).headers.get("cache-control"), /no-store/);
  console.log("PASS unauthenticated access, invalid login and valid cookie settings");

  const data = { title: "<b>Security fixture</b>", slug, summary: "Fixture", description: "Fixture",
    published: true, order: 0 };
  await request(collection, 403, { method: "POST", json: { data }, admin: true, headers: { Origin: "https://example.test" } });
  await request(collection, 400, { method: "POST", json: { data: { ...data, published: "false", role: "EDITOR" } }, admin: true });
  const created = await (await request(collection, 201, { method: "POST", json: { data }, admin: true })).json();
  const rendered = await (await request("/services", 200)).text();
  assert(rendered.includes("&lt;b&gt;Security fixture&lt;/b&gt;") && !rendered.includes("<b>Security fixture</b>"));
  await prisma.adminUser.create({ data: {
    username: editorIdentity, email: `${editorIdentity}@example.test`,
    passwordHash: await bcrypt.hash(password, 12), role: "EDITOR",
  } });
  const editor = await request("/api/auth/login", 200, { method: "POST", json: { identity: editorIdentity, password } });
  const editorCookie = { Cookie: editor.headers.get("set-cookie").split(";")[0] };
  await request(`${collection}?id=${created.item.id}`, 403, { method: "DELETE", headers: editorCookie });
  await request("/api/admin/settings", 403, { method: "PUT", json: {}, headers: editorCookie });
  await request("/api/auth/logout", 200, { method: "POST", json: {}, headers: editorCookie });
  await request(collection, 401, { headers: editorCookie });
  await request(`${collection}?id=${created.item.id}`, 200, { method: "DELETE", admin: true });
  assert.equal(await prisma.service.count({ where: { slug } }), 0);
  console.log("PASS origin enforcement, CMS validation, HTML escaping, CRUD and session revocation");

  const lead = { name: "Security fixture", email, message: "A test enquiry for security verification" };
  await request("/api/contact", 403, { method: "POST", json: lead, headers: { Origin: "null" } });
  await request("/api/contact", 413, { method: "POST", json: { ...lead, message: "a".repeat(50_000) } });
  await request("/api/contact", 415, { method: "POST", body: "fixture" });
  await request("/api/contact", 200, { method: "POST", json: { ...lead, website: "bot-filled" } });
  assert.equal(await prisma.contactLead.count({ where: { email } }), 0);
  await request("/api/contact", 201, { method: "POST", json: lead });
  assert.equal(await prisma.contactLead.count({ where: { email } }), 1);
  const upload = new FormData();
  for (const [key, value] of Object.entries({ ...lead, phone: "+919000000000", position: "General application", experience: "0–1 year" })) {
    upload.set(key, value);
  }
  upload.set("resume", new File(["plain text"], "fixture.pdf", { type: "application/pdf" }));
  await request("/api/applications", 400, { method: "POST", body: upload });
  assert.equal(await prisma.jobApplication.count({ where: { email } }), 0);
  await request("/api/newsletter", 201, { method: "POST", json: { email } });
  assert.equal(await prisma.newsletterSubscriber.count({ where: { email } }), 1);
  await request("/api/appointments", 201, { method: "POST", json: {
    name: lead.name, email, phone: "+919000000000", service: "Web Engineering",
    preferredDate: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
    preferredTime: "10:00 AM – 11:00 AM",
  } });
  assert.equal(await prisma.appointment.count({ where: { email } }), 1);
  console.log("PASS request limits, content types, spam trap and résumé validation");

  for (let index = 0; index < 4; index++) {
    await request("/api/auth/login", 401, { method: "POST", json: {}, headers: { "X-Forwarded-For": `192.0.2.${index + 1}` } });
  }
  const throttled = await request("/api/auth/login", 429, { method: "POST", json: {}, headers: { "X-Forwarded-For": "192.0.2.4" } });
  assert(Number(throttled.headers.get("retry-after")) >= 29 * 60);
  await prisma.loginThrottle.update({
    where: { key: "ip:shared-untrusted-proxy" },
    data: { lockedUntil: new Date(Date.now() - 1000) },
  });
  for (let index = 0; index < 4; index++) {
    await request("/api/auth/login", 401, { method: "POST", json: {} });
  }
  const escalated = await request("/api/auth/login", 429, { method: "POST", json: {} });
  assert(Number(escalated.headers.get("retry-after")) >= 23 * 60 * 60);
  console.log("PASS spoofed forwarding headers ignored and persistent 30-minute/24-hour locks enforced");
} finally {
  server.kill();
  await prisma.service.deleteMany({ where: { slug } });
  await prisma.contactLead.deleteMany({ where: { email } });
  await prisma.appointment.deleteMany({ where: { email } });
  await prisma.newsletterSubscriber.deleteMany({ where: { email } });
  await prisma.adminUser.deleteMany({ where: { username: editorIdentity } });
  await prisma.loginThrottle.deleteMany({ where: { key: "ip:shared-untrusted-proxy" } });
  await prisma.$disconnect();
}
