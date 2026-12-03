import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { cleanText, isSameOrigin, readBody } from "@/lib/security";
import { MAX_SOCIAL_LINKS } from "@/lib/social";
import { validateSocialLinkInput } from "@/lib/validators";

function invalidateSocialCache() {
  revalidateTag("cms", { expire: 0 });
  revalidateTag("cms-social", { expire: 0 });
  revalidatePath("/", "layout");
}

async function guard(request: NextRequest, mutation = false, requiresOwner = false) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  }
  if (requiresOwner && session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ message: "Administrator permission required." }, { status: 403 });
  }
  if (mutation && !isSameOrigin(request)) {
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  }
  if (!databaseEnabled()) {
    return NextResponse.json({ message: "Database is not configured." }, { status: 503 });
  }
  return null;
}

async function hasDuplicateUrl(
  platform: string,
  normalizedUrl: string,
  excludeId?: string,
) {
  const samePlatform = await prisma.socialLink.findMany({
    where: { platform: platform as never },
    select: { id: true, url: true },
  });
  const target = normalizedUrl.toLowerCase();
  return samePlatform.some(
    (row) => row.id !== excludeId && row.url.toLowerCase() === target,
  );
}

export async function GET(request: NextRequest) {
  const denied = await guard(request);
  if (denied) return denied;
  const items = await prisma.socialLink.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const denied = await guard(request, true);
  if (denied) return denied;

  const input = await readBody(request, "json");
  if (input instanceof Response) return input;
  const body = input.json as { data?: unknown } | null;

  const validated = validateSocialLinkInput(body?.data);
  if (!validated.ok) {
    return NextResponse.json({ message: validated.message }, { status: 400 });
  }

  const count = await prisma.socialLink.count();
  if (count >= MAX_SOCIAL_LINKS) {
    return NextResponse.json(
      { message: `Maximum of ${MAX_SOCIAL_LINKS} social links reached.` },
      { status: 400 },
    );
  }

  if (await hasDuplicateUrl(validated.data.platform, validated.data.url)) {
    return NextResponse.json(
      { message: "This URL is already saved for the selected platform." },
      { status: 400 },
    );
  }

  const last = await prisma.socialLink.findFirst({
    orderBy: [{ sortOrder: "desc" }],
    select: { sortOrder: true },
  });
  const nextOrder =
    typeof validated.data.sortOrder === "number"
      ? validated.data.sortOrder
      : (last?.sortOrder ?? -1) + 1;

  try {
    const item = await prisma.socialLink.create({
      data: {
        platform: validated.data.platform,
        label: validated.data.label,
        url: validated.data.url,
        isActive: validated.data.isActive,
        sortOrder: nextOrder,
      },
    });
    invalidateSocialCache();
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { message: "Could not save social link. Check platform, label, and URL." },
      { status: 400 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const denied = await guard(request, true);
  if (denied) return denied;

  const input = await readBody(request, "json");
  if (input instanceof Response) return input;
  const body = input.json as { id?: unknown; data?: unknown } | null;
  const id = cleanText(body?.id, 50);
  if (!id) {
    return NextResponse.json({ message: "Missing social link id." }, { status: 400 });
  }

  const validated = validateSocialLinkInput(body?.data);
  if (!validated.ok) {
    return NextResponse.json({ message: validated.message }, { status: 400 });
  }

  if (await hasDuplicateUrl(validated.data.platform, validated.data.url, id)) {
    return NextResponse.json(
      { message: "This URL is already saved for the selected platform." },
      { status: 400 },
    );
  }

  try {
    const item = await prisma.socialLink.update({
      where: { id },
      data: {
        platform: validated.data.platform,
        label: validated.data.label,
        url: validated.data.url,
        isActive: validated.data.isActive,
        ...(typeof validated.data.sortOrder === "number"
          ? { sortOrder: validated.data.sortOrder }
          : {}),
      },
    });
    invalidateSocialCache();
    return NextResponse.json({ item });
  } catch {
    return NextResponse.json({ message: "Could not update social link." }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const denied = await guard(request, true);
  if (denied) return denied;

  const input = await readBody(request, "json");
  if (input instanceof Response) return input;
  const body = input.json as {
    id?: unknown;
    action?: unknown;
    isActive?: unknown;
    direction?: unknown;
  } | null;

  const id = cleanText(body?.id, 50);
  if (!id) {
    return NextResponse.json({ message: "Missing social link id." }, { status: 400 });
  }

  if (body?.action === "toggle") {
    if (typeof body.isActive !== "boolean") {
      return NextResponse.json({ message: "Invalid active state." }, { status: 400 });
    }
    try {
      const item = await prisma.socialLink.update({
        where: { id },
        data: { isActive: body.isActive },
      });
      invalidateSocialCache();
      return NextResponse.json({ item });
    } catch {
      return NextResponse.json({ message: "Could not update status." }, { status: 400 });
    }
  }

  if (body?.action === "reorder") {
    if (body.direction !== "up" && body.direction !== "down") {
      return NextResponse.json({ message: "Invalid reorder direction." }, { status: 400 });
    }
    const items = await prisma.socialLink.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      return NextResponse.json({ message: "Social link not found." }, { status: 404 });
    }
    const swapIndex = body.direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= items.length) {
      return NextResponse.json({ items });
    }
    const reordered = [...items];
    [reordered[index], reordered[swapIndex]] = [reordered[swapIndex], reordered[index]];

    await prisma.$transaction(
      reordered.map((item, order) =>
        prisma.socialLink.update({
          where: { id: item.id },
          data: { sortOrder: order },
        }),
      ),
    );
    invalidateSocialCache();
    const updated = await prisma.socialLink.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ items: updated });
  }

  return NextResponse.json({ message: "Unsupported action." }, { status: 400 });
}

export async function DELETE(request: NextRequest) {
  const denied = await guard(request, true, true);
  if (denied) return denied;

  const id = cleanText(request.nextUrl.searchParams.get("id"), 50);
  if (!id) {
    return NextResponse.json({ message: "Missing social link id." }, { status: 400 });
  }

  try {
    await prisma.socialLink.delete({ where: { id } });
    const remaining = await prisma.socialLink.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true },
    });
    await prisma.$transaction(
      remaining.map((item, order) =>
        prisma.socialLink.update({ where: { id: item.id }, data: { sortOrder: order } }),
      ),
    );
    invalidateSocialCache();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ message: "Could not delete social link." }, { status: 400 });
  }
}
