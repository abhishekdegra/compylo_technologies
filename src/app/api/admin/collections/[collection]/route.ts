import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { cleanText, isSameOrigin, readBody } from "@/lib/security";
import { adminCollections } from "@/lib/admin-config";
import { safeImageUrl, safePublicUrl } from "@/lib/validators";

const allowed = new Set(["services", "projects", "team", "jobs", "pages"]);

function slug(value: unknown) { return cleanText(value, 120).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function strings(value: unknown) { return Array.isArray(value) ? value.map((item) => cleanText(item, 120)).filter(Boolean).slice(0, 30) : []; }
function normalize(collection: string, raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const { fields } = adminCollections[collection];
  if (Object.keys(data).some((key) => !fields.some((field) => field.key === key))) return null;
  for (const field of fields) {
    const value = data[field.key];
    if (value == null) {
      if (field.required) return null;
      continue;
    }
    if (field.type === "checkbox") {
      if (typeof value !== "boolean") return null;
    } else if (field.type === "number") {
      if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 10000) return null;
    } else if (field.type === "list") {
      if (!Array.isArray(value) || value.length > 30 || value.some((item) => typeof item !== "string" || item.length > 120)) return null;
    } else {
      if (typeof value !== "string" || value.length > 5000 || (field.required && !cleanText(value))) return null;
      if (field.key === "slug" && (!slug(value) || value.length > 120)) return null;
      if (field.type === "url" && value && (value.length > 500 ||
        !(field.key === "imageUrl" ? safeImageUrl(value) : safePublicUrl(value)))) return null;
    }
  }
  if (collection === "services") return { title: cleanText(data.title, 120), slug: slug(data.slug || data.title), eyebrow: cleanText(data.eyebrow, 160) || null, summary: cleanText(data.summary, 500), description: cleanText(data.description, 3000), icon: cleanText(data.icon, 50) || "Code2", accent: cleanText(data.accent, 30) || "red", capabilities: strings(data.capabilities), order: Number(data.order) || 0, published: Boolean(data.published) };
  if (collection === "projects") return { title: cleanText(data.title, 140), slug: slug(data.slug || data.title), summary: cleanText(data.summary, 600), description: cleanText(data.description, 5000) || null, industry: cleanText(data.industry, 100), services: strings(data.services), imageUrl: safeImageUrl(data.imageUrl), projectUrl: safePublicUrl(data.projectUrl), featured: Boolean(data.featured), published: Boolean(data.published), order: Number(data.order) || 0 };
  if (collection === "team") return { name: cleanText(data.name, 120), role: cleanText(data.role, 120), bio: cleanText(data.bio, 1200), imageUrl: safeImageUrl(data.imageUrl), linkedinUrl: safePublicUrl(data.linkedinUrl), skills: strings(data.skills), order: Number(data.order) || 0, published: Boolean(data.published) };
  if (collection === "jobs") return { title: cleanText(data.title, 140), slug: slug(data.slug || data.title), location: cleanText(data.location, 100), type: cleanText(data.type, 80), experience: cleanText(data.experience, 80), summary: cleanText(data.summary, 600), description: cleanText(data.description, 5000), skills: strings(data.skills), published: Boolean(data.published) };
  if (collection === "pages") return { slug: slug(data.slug), eyebrow: cleanText(data.eyebrow, 120), headline: cleanText(data.headline, 240), accent: cleanText(data.accent, 160) || null, description: cleanText(data.description, 800), seoTitle: cleanText(data.seoTitle, 160) || null, seoDescription: cleanText(data.seoDescription, 320) || null };
  return null;
}

async function read(collection: string) {
  if (collection === "services") return prisma.service.findMany({ orderBy: { order: "asc" } });
  if (collection === "projects") return prisma.project.findMany({ orderBy: [{ featured: "desc" }, { order: "asc" }] });
  if (collection === "team") return prisma.teamMember.findMany({ orderBy: { order: "asc" } });
  if (collection === "jobs") return prisma.job.findMany({ orderBy: { createdAt: "desc" } });
  return prisma.pageContent.findMany({ orderBy: { slug: "asc" } });
}

async function create(collection: string, data: ReturnType<typeof normalize>) {
  if (!data) throw new Error("Invalid content.");
  if (collection === "services") return prisma.service.create({ data: data as Parameters<typeof prisma.service.create>[0]["data"] });
  if (collection === "projects") return prisma.project.create({ data: data as Parameters<typeof prisma.project.create>[0]["data"] });
  if (collection === "team") return prisma.teamMember.create({ data: data as Parameters<typeof prisma.teamMember.create>[0]["data"] });
  if (collection === "jobs") return prisma.job.create({ data: data as Parameters<typeof prisma.job.create>[0]["data"] });
  return prisma.pageContent.create({ data: data as Parameters<typeof prisma.pageContent.create>[0]["data"] });
}

async function update(collection: string, id: string, data: ReturnType<typeof normalize>) {
  if (!data) throw new Error("Invalid content.");
  if (collection === "services") return prisma.service.update({ where: { id }, data: data as Parameters<typeof prisma.service.update>[0]["data"] });
  if (collection === "projects") return prisma.project.update({ where: { id }, data: data as Parameters<typeof prisma.project.update>[0]["data"] });
  if (collection === "team") return prisma.teamMember.update({ where: { id }, data: data as Parameters<typeof prisma.teamMember.update>[0]["data"] });
  if (collection === "jobs") return prisma.job.update({ where: { id }, data: data as Parameters<typeof prisma.job.update>[0]["data"] });
  return prisma.pageContent.update({ where: { id }, data: data as Parameters<typeof prisma.pageContent.update>[0]["data"] });
}

async function remove(collection: string, id: string) {
  if (collection === "services") return prisma.service.delete({ where: { id } });
  if (collection === "projects") return prisma.project.delete({ where: { id } });
  if (collection === "team") return prisma.teamMember.delete({ where: { id } });
  if (collection === "jobs") return prisma.job.delete({ where: { id } });
  return prisma.pageContent.delete({ where: { id } });
}

async function guard(request: NextRequest, collection: string, mutation = false, requiresOwner = false) {
  if (!allowed.has(collection)) return NextResponse.json({ message: "Unknown collection." }, { status: 404 });
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (requiresOwner && session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ message: "Administrator permission required." }, { status: 403 });
  }
  if (mutation && !isSameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  if (!databaseEnabled()) return NextResponse.json({ message: "Database is not configured." }, { status: 503 });
  return null;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params; const denied = await guard(request, collection); if (denied) return denied;
  return NextResponse.json({ items: await read(collection) });
}

function invalidateCollectionCache(collection: string) {
  revalidateTag("cms", { expire: 0 });
  revalidateTag(`cms-${collection}`, { expire: 0 });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params; const denied = await guard(request, collection, true); if (denied) return denied;
  const input = await readBody(request, "json");
  if (input instanceof Response) return input;
  const body = input.json as { data?: unknown } | null;
  try {
    const item = await create(collection, normalize(collection, body?.data));
    invalidateCollectionCache(collection);
    return NextResponse.json({ item }, { status: 201 });
  }
  catch { return NextResponse.json({ message: "Could not create item. Check required fields, URLs and unique URL slug." }, { status: 400 }); }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params; const denied = await guard(request, collection, true); if (denied) return denied;
  const input = await readBody(request, "json");
  if (input instanceof Response) return input;
  const body = input.json as { id?: unknown; data?: unknown } | null;
  const id = cleanText(body?.id, 50);
  if (!id) return NextResponse.json({ message: "Missing item id." }, { status: 400 });
  try {
    const item = await update(collection, id, normalize(collection, body?.data));
    invalidateCollectionCache(collection);
    return NextResponse.json({ item });
  }
  catch { return NextResponse.json({ message: "Could not save item. Check required fields, URLs and unique URL slug." }, { status: 400 }); }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params; const denied = await guard(request, collection, true, true); if (denied) return denied;
  const id = cleanText(request.nextUrl.searchParams.get("id"), 50); if (!id) return NextResponse.json({ message: "Missing item id." }, { status: 400 });
  try {
    await remove(collection, id);
    invalidateCollectionCache(collection);
    return NextResponse.json({ ok: true });
  }
  catch { return NextResponse.json({ message: "Could not delete item." }, { status: 400 }); }
}
