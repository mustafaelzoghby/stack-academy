import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureSeeded();
  const teachers = await prisma.user.findMany({
    where: { role: "TEACHER" },
    select: {
      id: true,
      name: true,
      specialty: true,
      bio: true,
      yearsExp: true,
      rating: true,
      governorate: true,
      taughtCourses: {
        include: {
          stage: true,
          subject: true,
        },
      },
      _count: {
        select: { taughtCourses: true, liveSessions: true },
      },
    },
    orderBy: { rating: "desc" },
  });

  return NextResponse.json({ teachers });
}
