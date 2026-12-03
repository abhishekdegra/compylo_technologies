import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { leadStatuses } from "@/lib/inbox";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { isSameOrigin, readBody } from "@/lib/security";

const updateSchema = z.strictObject({
  kind: z.enum(["lead", "appointment", "application"]),
  id: z.string().trim().min(1).max(50),
  status: z.enum(leadStatuses),
});

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  if (!databaseEnabled()) return NextResponse.json({ message: "Database is not configured." }, { status: 503 });

  const input = await readBody(request, "json");
  if (input instanceof Response) return input;

  const parsed = updateSchema.safeParse(input.json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid status update payload." }, { status: 400 });
  }

  const { kind, id, status } = parsed.data;
  try {
    if (kind === "lead") {
      await prisma.contactLead.update({ where: { id }, data: { status } });
    } else if (kind === "appointment") {
      await prisma.appointment.update({ where: { id }, data: { status } });
    } else {
      await prisma.jobApplication.update({ where: { id }, data: { status } });
    }
    return NextResponse.json({ ok: true, status });
  } catch {
    return NextResponse.json({ message: "Record could not be updated." }, { status: 404 });
  }
}
