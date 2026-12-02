import { NextRequest, NextResponse } from "next/server";
import { prisma, databaseEnabled } from "@/lib/prisma";
import { isSameOrigin, isSpamTrap, readBody } from "@/lib/security";
import { checkBot } from "@/lib/bot";
import { contactSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  if (!databaseEnabled()) return NextResponse.json({ message: "The enquiry system is being configured. Please email support@compylotechnologies.in." }, { status: 503 });
  const body = await readBody(request, "json");
  if (body instanceof Response) return body;
  if (isSpamTrap(body.json)) return NextResponse.json({ ok: true });
  const parsed = contactSchema.safeParse(body.json);
  if (!parsed.success) return NextResponse.json({ message: "Please review your form details and try again." }, { status: 400 });
  const blocked = await checkBot(body.json, "contact");
  if (blocked) return blocked;
  const data = { ...parsed.data };
  delete data.website;
  await prisma.contactLead.create({ data: { ...data, phone: data.phone || null, company: data.company || null, service: data.service || null, budget: data.budget || null } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
