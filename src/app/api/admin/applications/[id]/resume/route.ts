import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { cleanText } from "@/lib/security";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  if (!databaseEnabled()) return NextResponse.json({ message: "Database is not configured." }, { status: 503 });

  const id = cleanText((await params).id, 50);
  if (!id) return NextResponse.json({ message: "Missing application id." }, { status: 400 });

  let application;
  try {
    application = await prisma.jobApplication.findUnique({
      where: { id },
      select: { resumeName: true, resumeType: true, resumeData: true },
    });
  } catch {
    return NextResponse.json({ message: "Could not load résumé." }, { status: 503 });
  }
  if (!application?.resumeData) {
    return NextResponse.json({ message: "Résumé not found." }, { status: 404 });
  }

  const fileName = (application.resumeName || "resume.pdf").replace(/[^a-zA-Z0-9_. -]/g, "_");
  return new NextResponse(new Uint8Array(application.resumeData), {
    headers: {
      "Content-Type": application.resumeType === "application/pdf" ? "application/pdf" : "application/octet-stream",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
