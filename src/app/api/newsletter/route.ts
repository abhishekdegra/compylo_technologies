import { NextRequest, NextResponse } from "next/server";
import { prisma, databaseEnabled } from "@/lib/prisma";
import { isSameOrigin, isSpamTrap, readBody } from "@/lib/security";
import { checkBot } from "@/lib/bot";
import { newsletterSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Invalid request." }, { status: 403 });
  if (!databaseEnabled()) return NextResponse.json({ message: "Newsletter unavailable." }, { status: 503 });
  const body = await readBody(request, "json");
  if (body instanceof Response) return body;
  if (isSpamTrap(body.json)) return NextResponse.json({ ok: true });
  const parsed = newsletterSchema.safeParse(body.json);
  if (!parsed.success) return NextResponse.json({ message: "Enter a valid email." }, { status: 400 });
  const blocked = await checkBot(body.json, "newsletter");
  if (blocked) return blocked;
  await prisma.newsletterSubscriber.upsert({ where: { email: parsed.data.email.toLowerCase() }, update: { active: true }, create: { email: parsed.data.email.toLowerCase() } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
