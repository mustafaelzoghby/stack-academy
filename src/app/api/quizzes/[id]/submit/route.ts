import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: quizId } = await context.params;
    const user = await getSessionUser();
    const { answers } = await req.json();

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true },
    });

    if (!quiz) {
      return NextResponse.json({ error: "الاختبار غير موجود" }, { status: 404 });
    }

    const submitted = (answers || {}) as Record<string, number>;
    let score = 0;

    const breakdown = quiz.questions.map((q, index) => {
      const selected =
        submitted[q.id] !== undefined
          ? Number(submitted[q.id])
          : submitted[String(index)] !== undefined
          ? Number(submitted[String(index)])
          : -1;
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) score++;

      return {
        questionId: q.id,
        text: q.text,
        options: JSON.parse(q.options) as string[],
        selectedIndex: selected,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const total = quiz.questions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = percentage >= quiz.passingScore;

    if (user) {
      await prisma.quizAttempt.create({
        data: {
          userId: user.id,
          quizId: quiz.id,
          score,
          total,
          percentage,
          passed,
          answers: JSON.stringify(submitted),
        },
      });
    }

    return NextResponse.json({
      score,
      total,
      percentage,
      passed,
      passingScore: quiz.passingScore,
      breakdown,
    });
  } catch (err) {
    console.error("POST /api/quizzes/[id]/submit error:", err);
    return NextResponse.json({ error: "تعذر تصحيح الاختبار" }, { status: 500 });
  }
}
