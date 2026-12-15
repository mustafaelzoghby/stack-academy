import React from "react";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";
import LearnPlayerClient from "@/components/LearnPlayerClient";

export const dynamic = "force-dynamic";

export default async function LearnCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;
  const user = await getSessionUser();

  if (!user) {
    redirect(`/login?redirect=/learn/${slug}`);
  }

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      teacher: { select: { name: true, specialty: true } },
      modules: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
            include: {
              comments: {
                orderBy: { createdAt: "desc" },
                include: { user: { select: { id: true, name: true, role: true } } },
              },
            },
          },
        },
      },
      quizzes: {
        include: { _count: { select: { questions: true } } },
      },
    },
  });

  if (!course) {
    notFound();
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId: course.id } },
  });

  const hasAccess =
    Boolean(enrollment) || user.role === "ADMIN" || user.id === course.teacherId;

  if (!hasAccess) {
    return (
      <div className="max-w-xl mx-auto my-20 bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4 shadow-lg">
        <h1 className="text-xl font-black text-slate-900">هذا الكورس غير مفعّل في حسابك</h1>
        <p className="text-sm text-slate-600">
          اشترك في الكورس أو قم بتفعيل كود السنتر لفتح جميع الحصص والمذكرات.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href={`/courses/${course.slug}`}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
          >
            الذهاب لصفحة الاشتراك
          </Link>
          <Link
            href="/activate"
            className="px-5 py-2.5 rounded-xl bg-amber-100 text-amber-800 text-sm font-bold"
          >
            تفعيل كود
          </Link>
        </div>
      </div>
    );
  }

  const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const completedRows = await prisma.lessonProgress.findMany({
    where: { userId: user.id, lessonId: { in: lessonIds }, completed: true },
  });

  return (
    <LearnPlayerClient
      course={course}
      studentName={user.name}
      initialCompletedIds={completedRows.map((r) => r.lessonId)}
      initialProgressPercent={enrollment?.progressPercent ?? 0}
    />
  );
}
