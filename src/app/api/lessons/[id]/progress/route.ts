import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول" }, { status: 401 });
    }

    const { id: lessonId } = await context.params;
    const { completed } = await req.json();

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { module: { include: { course: true } } },
    });

    if (!lesson) {
      return NextResponse.json({ error: "الدرس غير موجود" }, { status: 404 });
    }

    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      update: { completed: Boolean(completed) },
      create: { userId: user.id, lessonId, completed: Boolean(completed) },
    });

    const courseId = lesson.module.courseId;
    const totalLessons = await prisma.lesson.count({
      where: { module: { courseId } },
    });
    const completedCount = await prisma.lessonProgress.count({
      where: {
        userId: user.id,
        completed: true,
        lesson: { module: { courseId } },
      },
    });

    const progressPercent =
      totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    await prisma.enrollment.updateMany({
      where: { userId: user.id, courseId },
      data: { progressPercent },
    });

    return NextResponse.json({
      completed: Boolean(completed),
      progressPercent,
      completedCount,
      totalLessons,
    });
  } catch (err) {
    console.error("POST /api/lessons/[id]/progress error:", err);
    return NextResponse.json({ error: "تعذر تحديث التقدم" }, { status: 500 });
  }
}
