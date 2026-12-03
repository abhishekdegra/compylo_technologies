import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { isSameOrigin, readBody } from "@/lib/security";
import { companySettingsSchema } from "@/lib/validators";

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (session.role !== "SUPER_ADMIN") return NextResponse.json({ message: "Administrator permission required." }, { status: 403 });
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Invalid request." }, { status: 403 });
  if (!databaseEnabled()) return NextResponse.json({ message: "Database is not configured." }, { status: 503 });
  const body = await readBody(request, "json");
  if (body instanceof Response) return body;
  const parsed = companySettingsSchema.safeParse(body.json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Check the company details." }, { status: 400 });
  }
  await prisma.siteSetting.upsert({
    where: { key: "company" },
    update: { value: parsed.data },
    create: { key: "company", value: parsed.data },
  });
  revalidateTag("cms", { expire: 0 });
  revalidateTag("cms-company", { expire: 0 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
