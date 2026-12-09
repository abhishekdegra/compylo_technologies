import { NextRequest, NextResponse } from "next/server";
import { prisma, databaseEnabled } from "@/lib/prisma";
import { applicationSchema } from "@/lib/validators";
import { isSameOrigin, isSpamTrap, maxResumeBytes, readBody } from "@/lib/security";
import { checkBot } from "@/lib/bot";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  if (!databaseEnabled()) return NextResponse.json({ message: "Applications are being configured. Please email your résumé to support@compylotechnologies.in." }, { status: 503 });
  const body = await readBody(request, "multipart");
  if (body instanceof Response) return body;
  const form = body.form!;
  const resume = form.get("resume");
  const fields = Object.fromEntries(form);
  if (isSpamTrap(fields)) return NextResponse.json({ ok: true });
  const parsed = applicationSchema.safeParse(fields);
  if (!parsed.success) return NextResponse.json({ message: "Please complete all required fields." }, { status: 400 });
  if (!(resume instanceof File) || !resume.size) return NextResponse.json({ message: "Please attach your résumé." }, { status: 400 });
  if (resume.size > maxResumeBytes) return NextResponse.json({ message: "Résumé must be under 4 MB." }, { status: 413 });
  const bytes = Buffer.from(await resume.arrayBuffer());
  const pdfHeader = /^%PDF-[12]\.\d(?:\r\n|\n|\r)/.test(bytes.subarray(0, 16).toString("ascii"));
  const pdfTrailer = /%%EOF[\t\r\n ]*$/.test(bytes.subarray(-1024).toString("ascii"));
  if (resume.type !== "application/pdf" || !/\.pdf$/i.test(resume.name) || !pdfHeader || !pdfTrailer) {
    return NextResponse.json({ message: "Please attach a valid PDF résumé." }, { status: 400 });
  }
  if (/\/(?:JavaScript|JS|Launch|OpenAction|RichMedia|EmbeddedFile)\b/i.test(bytes.toString("latin1"))) {
    return NextResponse.json({ message: "PDF contains unsupported active or embedded content." }, { status: 400 });
  }
  const blocked = await checkBot(fields, "applications");
  if (blocked) return blocked;
  const position = parsed.data.position;
  const job = position === "General application" ? null : await prisma.job.findFirst({
    where: { title: position, published: true }, select: { id: true, title: true },
  });
  if (position !== "General application" && !job) {
    return NextResponse.json({ message: "Please select an open role." }, { status: 400 });
  }
  await prisma.jobApplication.create({
    data: {
      ...parsed.data,
      jobId: job?.id || null,
      message: parsed.data.message || null,
      resumeName: resume.name.replace(/[^a-zA-Z0-9_. -]/g, "_").slice(0, 175).replace(/\.pdf$/i, "") + ".pdf",
      resumeType: "application/pdf",
      resumeData: bytes,
    },
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
