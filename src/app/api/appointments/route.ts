import { NextRequest, NextResponse } from "next/server";
import { prisma, databaseEnabled } from "@/lib/prisma";
import { isSameOrigin, isSpamTrap, readBody } from "@/lib/security";
import { checkBot } from "@/lib/bot";
import { appointmentSchema } from "@/lib/validators";
import { firstAppointmentDate, undecidedService } from "@/lib/booking";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  if (!databaseEnabled()) return NextResponse.json({ message: "Booking is being configured. Please call +91 95213 99708." }, { status: 503 });
  const body = await readBody(request, "json");
  if (body instanceof Response) return body;
  if (isSpamTrap(body.json)) return NextResponse.json({ ok: true });
  const parsed = appointmentSchema.safeParse(body.json);
  if (!parsed.success) return NextResponse.json({ message: "Please check your appointment details." }, { status: 400 });
  if (parsed.data.preferredDate < firstAppointmentDate()) {
    return NextResponse.json({ message: "Choose a date from tomorrow onwards (India Standard Time)." }, { status: 400 });
  }
  const blocked = await checkBot(body.json, "appointments");
  if (blocked) return blocked;
  const date = new Date(`${parsed.data.preferredDate}T12:00:00+05:30`);
  const { name, email, phone, company, service, preferredTime, notes } = parsed.data;
  await prisma.appointment.create({ data: { name, email, phone: phone || "", service: service || undecidedService, preferredTime, company: company || null, notes: notes || null, preferredDate: date } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
