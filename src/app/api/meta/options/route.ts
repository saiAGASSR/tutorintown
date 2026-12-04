import { NextResponse } from "next/server";
import {
  ACADEMIC_BOARDS,
  CLASS_GRADES,
  DAY_OPTIONS,
  HYDERABAD_LOCALITIES,
  LANGUAGE_OPTIONS,
  SUBJECT_OPTIONS,
  TEACHING_MODE_OPTIONS,
  TIME_SLOT_OPTIONS,
} from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export async function GET() {
  let localities: {
    city: string;
    zone: string;
    locality: string;
    slug: string;
  }[] = HYDERABAD_LOCALITIES.map((l) => ({
    city: "Hyderabad",
    zone: l.zone,
    locality: l.locality,
    slug: l.slug,
  }));

  try {
    const dbAreas = await prisma.serviceArea.findMany({
      where: { isActive: true },
      orderBy: { locality: "asc" },
      select: { city: true, zone: true, locality: true, slug: true },
    });
    if (dbAreas.length > 0) {
      localities = dbAreas;
    }
  } catch {
    // Fallback to constants if DB unavailable
  }

  return NextResponse.json({
    cities: Array.from(new Set(localities.map((l) => l.city))),
    localities,
    classGrades: CLASS_GRADES,
    boards: ACADEMIC_BOARDS,
    subjects: SUBJECT_OPTIONS,
    teachingModes: TEACHING_MODE_OPTIONS,
    days: DAY_OPTIONS,
    timeSlots: TIME_SLOT_OPTIONS,
    languages: LANGUAGE_OPTIONS,
  });
}
