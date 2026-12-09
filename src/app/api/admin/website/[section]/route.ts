import { type NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { isSameOrigin, readBody } from "@/lib/security";
import { getSectionDefinition, isWebsiteSection } from "@/lib/website-sections";
import { websiteSectionKey, websiteSectionSchema } from "@/lib/website-settings";
import { hasEditableOfferings } from "@/lib/work-offerings";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ section: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (session.role !== "SUPER_ADMIN") return NextResponse.json({ message: "Administrator permission required." }, { status: 403 });
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Invalid request." }, { status: 403 });
  if (!databaseEnabled()) return NextResponse.json({ message: "Database is not configured." }, { status: 503 });

  const { section } = await params;
  if (!isWebsiteSection(section)) return NextResponse.json({ message: "Unknown website section." }, { status: 404 });

  const body = await readBody(request, "json");
  if (body instanceof Response) return body;
  const parsed = websiteSectionSchema.safeParse(body.json);
  const expectedItems = getSectionDefinition(section).items?.length ?? 0;
  if (!parsed.success) {
    return NextResponse.json({ message: "Check the field lengths, then try again." }, { status: 400 });
  }
  if (hasEditableOfferings(section)) {
    if (parsed.data.items.some(({ title, text }) => !title || !text)) {
      return NextResponse.json({ message: "Give each offering a title and description." }, { status: 400 });
    }
  } else if (parsed.data.items.length !== expectedItems) {
    return NextResponse.json({ message: "Check the section items, then try again." }, { status: 400 });
  }

  const key = websiteSectionKey(section);
  const value = parsed.data;
  try {
    await prisma.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
    revalidateTag("cms", { expire: 0 });
    revalidateTag("cms-website", { expire: 0 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ message: "The section could not be saved. Try again." }, { status: 503 });
  }
}
