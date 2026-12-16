import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 'PARENT_LOGIN'::"OtpPurpose", "tokenHash", "demoAt", "parentQuote", "sharePhoto", "confirmedAt" FROM "ParentSession", "Match" LIMIT 0`;
    return NextResponse.json({ ok: true, database: "connected" });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        database: "unavailable",
        message: "Database or portal schema unavailable",
      },
      { status: 503 }
    );
  }
}
