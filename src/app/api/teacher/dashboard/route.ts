import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user || (user.role !== "TEACHER" && user.role !== "ADMIN")) {
    return NextResponse.json({ error: "صلاحيات المعلم مطلوبة" }, { status: 403 });
  }

  const whereCourse = user.role === "ADMIN" ? {} : { teacherId: user.id };

  const [courses, stages, subjects, liveSessions] = await Promise.all([
    prisma.course.findMany({
      where: whereCourse,
      include: {
        stage: true,
        subject: true,
        modules: {
          orderBy: { order: "asc" },
          include: { lessons: { orderBy: { order: "asc" } } },
        },
        quizzes: { include: { _count: { select: { questions: true, attempts: true } } } },
        _count: { select: { enrollments: true, reviews: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.stage.findMany({ orderBy: { order: "asc" } }),
    prisma.subject.findMany(),
    prisma.liveSession.findMany({
      where: user.role === "ADMIN" ? {} : { teacherId: user.id },
      orderBy: { scheduledAt: "desc" },
    }),
  ]);

  const totalStudents = courses.reduce((acc, c) => acc + c.studentsCount, 0);
  const estimatedRevenue = courses.reduce(
    (acc, c) => acc + (c.discountPrice ?? c.price) * Math.max(c._count.enrollments, 1),
    0
  );

  return NextResponse.json({
    user,
    courses,
    stages,
    subjects,
    liveSessions,
    stats: {
      coursesCount: courses.length,
      totalStudents,
      estimatedRevenue,
      liveCount: liveSessions.length,
    },
  });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "TEACHER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "صلاحيات المعلم مطلوبة" }, { status: 403 });
    }

    const body = await req.json();
    const { action } = body;

    if (action === "ADD_LESSON") {
      const { courseId, moduleTitle, lessonTitle, description, videoUrl, durationMinutes, pdfTitle, pdfSummary, isFreePreview } =
        body;
      if (!courseId || !lessonTitle) {
        return NextResponse.json({ error: "بيانات الدرس غير مكتملة" }, { status: 400 });
      }

      let mod = await prisma.module.findFirst({
        where: { courseId: String(courseId) },
        orderBy: { order: "desc" },
      });

      if (!mod || (moduleTitle && mod.title !== moduleTitle)) {
        const modCount = await prisma.module.count({ where: { courseId: String(courseId) } });
        mod = await prisma.module.create({
          data: {
            courseId: String(courseId),
            title: String(moduleTitle || `الوحدة ${modCount + 1}`),
            order: modCount + 1,
          },
        });
      }

      const lessonCount = await prisma.lesson.count({ where: { moduleId: mod.id } });
      const lesson = await prisma.lesson.create({
        data: {
          moduleId: mod.id,
          title: String(lessonTitle),
          description: String(description || "شرح تفصيلي وتطبيقات عملية على الدرس."),
          videoUrl: String(
            videoUrl ||
              "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
          ),
          durationMinutes: Number(durationMinutes) || 35,
          order: lessonCount + 1,
          isFreePreview: Boolean(isFreePreview),
          pdfTitle: pdfTitle ? String(pdfTitle) : `ملخص ${lessonTitle} PDF`,
          pdfSummary: pdfSummary
            ? String(pdfSummary)
            : "ملخص القوانين والنقاط الأساسية المرفق بالدرس.",
        },
      });

      return NextResponse.json({ lesson }, { status: 201 });
    }

    if (action === "ADD_QUIZ") {
      const { courseId, title, timeLimitMinutes, questionText, options, correctIndex, explanation } =
        body;
      if (!courseId || !title || !questionText || !Array.isArray(options) || options.length < 2) {
        return NextResponse.json({ error: "بيانات الاختبار غير مكتملة" }, { status: 400 });
      }

      const quiz = await prisma.quiz.create({
        data: {
          courseId: String(courseId),
          title: String(title),
          description: "اختبار تفاعلي مضاف من لوحة المعلم.",
          timeLimitMinutes: Number(timeLimitMinutes) || 15,
          passingScore: 60,
          questions: {
            create: {
              text: String(questionText),
              options: JSON.stringify(options.map(String)),
              correctIndex: Number(correctIndex) || 0,
              explanation: String(explanation || "راجع شرح الدرس للتأكد من الإجابة النموذجية."),
            },
          },
        },
        include: { questions: true },
      });

      return NextResponse.json({ quiz }, { status: 201 });
    }

    return NextResponse.json({ error: "إجراء غير معروف" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/teacher/dashboard error:", err);
    return NextResponse.json({ error: "تعذر حفظ البيانات" }, { status: 500 });
  }
}
