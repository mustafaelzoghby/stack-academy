import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await ensureSeeded();
    const { slug } = await context.params;
    const user = await getSessionUser();

    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        stage: true,
        subject: true,
        teacher: {
          select: {
            id: true,
            name: true,
            specialty: true,
            bio: true,
            yearsExp: true,
            rating: true,
          },
        },
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              include: {
                comments: {
                  orderBy: { createdAt: "desc" },
                  include: {
                    user: { select: { id: true, name: true, role: true } },
                  },
                },
              },
            },
          },
        },
        quizzes: {
          include: {
            _count: { select: { questions: true } },
          },
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { id: true, name: true, grade: true } },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "الكورس غير موجود" }, { status: 404 });
    }

    let enrollment = null;
    let completedLessonIds: string[] = [];

    if (user) {
      enrollment = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
      });

      const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
      const progresses = await prisma.lessonProgress.findMany({
        where: {
          userId: user.id,
          lessonId: { in: lessonIds },
          completed: true,
        },
      });
      completedLessonIds = progresses.map((p) => p.lessonId);
    }

    return NextResponse.json({
      course,
      isEnrolled: Boolean(enrollment || user?.role === "ADMIN" || user?.id === course.teacherId),
      enrollment,
      completedLessonIds,
    });
  } catch (err) {
    console.error("GET /api/courses/[slug] error:", err);
    return NextResponse.json({ error: "حدث خطأ أثناء تحميل الكورس" }, { status: 500 });
  }
}
