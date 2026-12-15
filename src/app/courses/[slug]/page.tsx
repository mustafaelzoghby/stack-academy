import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";
import CourseDetailClient from "@/components/CourseDetailClient";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;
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
          lessons: { orderBy: { order: "asc" } },
        },
      },
      quizzes: {
        include: { _count: { select: { questions: true } } },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true, grade: true } },
        },
      },
    },
  });

  if (!course) {
    notFound();
  }

  let isEnrolled = false;
  if (user) {
    if (user.role === "ADMIN" || user.id === course.teacherId) {
      isEnrolled = true;
    } else {
      const enr = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: course.id } },
      });
      isEnrolled = Boolean(enr);
    }
  }

  return <CourseDetailClient course={course} initialIsEnrolled={isEnrolled} />;
}
