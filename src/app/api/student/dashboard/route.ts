import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "غير مسجل الدخول" }, { status: 401 });
  }

  const [enrollments, quizAttempts, orders, upcomingLives] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId: user.id },
      include: {
        course: {
          include: {
            stage: true,
            subject: true,
            teacher: { select: { id: true, name: true, specialty: true } },
            _count: { select: { modules: true, quizzes: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.quizAttempt.findMany({
      where: { userId: user.id },
      include: {
        quiz: {
          include: {
            course: { select: { id: true, slug: true, title: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      include: { course: { select: { id: true, title: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.liveSession.findMany({
      where: { status: { in: ["LIVE", "UPCOMING"] } },
      include: { teacher: { select: { name: true } } },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
  ]);

  return NextResponse.json({
    user,
    enrollments,
    quizAttempts,
    orders,
    upcomingLives,
  });
}
