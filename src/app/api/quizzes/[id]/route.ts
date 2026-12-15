import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const user = await getSessionUser();

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        course: {
          select: {
            id: true,
            slug: true,
            title: true,
            teacher: { select: { name: true } },
          },
        },
        questions: {
          select: {
            id: true,
            text: true,
            options: true,
          },
        },
      },
    });

    if (!quiz) {
      return NextResponse.json({ error: "الاختبار غير موجود" }, { status: 404 });
    }

    const attempts = user
      ? await prisma.quizAttempt.findMany({
          where: { userId: user.id, quizId: id },
          orderBy: { createdAt: "desc" },
          take: 5,
        })
      : [];

    return NextResponse.json({
      quiz: {
        ...quiz,
        questions: quiz.questions.map((q) => ({
          id: q.id,
          text: q.text,
          options: JSON.parse(q.options) as string[],
        })),
      },
      attempts,
    });
  } catch (err) {
    console.error("GET /api/quizzes/[id] error:", err);
    return NextResponse.json({ error: "تعذر تحميل الاختبار" }, { status: 500 });
  }
}
