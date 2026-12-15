import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";
import QuizEngineClient from "@/components/QuizEngineClient";

export const dynamic = "force-dynamic";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await ensureSeeded();
  const { id } = await params;

  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      course: {
        select: {
          slug: true,
          title: true,
          teacher: { select: { name: true } },
        },
      },
      questions: {
        select: { id: true, text: true, options: true },
      },
    },
  });

  if (!quiz) {
    notFound();
  }

  return (
    <QuizEngineClient
      quiz={{
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        timeLimitMinutes: quiz.timeLimitMinutes,
        passingScore: quiz.passingScore,
        course: quiz.course,
        questions: quiz.questions.map((q) => ({
          id: q.id,
          text: q.text,
          options: JSON.parse(q.options) as string[],
        })),
      }}
    />
  );
}
