import React from "react";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";
import CoursesCatalogClient from "@/components/CoursesCatalogClient";

export const dynamic = "force-dynamic";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{
    stage?: string;
    subject?: string;
    teacherId?: string;
    bundle?: string;
    q?: string;
  }>;
}) {
  await ensureSeeded();
  const params = await searchParams;

  const [courses, stages, subjects] = await Promise.all([
    prisma.course.findMany({
      include: {
        stage: true,
        subject: true,
        teacher: { select: { id: true, name: true, specialty: true } },
        _count: { select: { modules: true, quizzes: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { studentsCount: "desc" }],
    }),
    prisma.stage.findMany({ orderBy: { order: "asc" } }),
    prisma.subject.findMany(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-gradient-to-l from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg">
        <span className="text-xs font-extrabold text-amber-300 bg-white/10 px-3 py-1 rounded-full">
          دليل ستاك أكاديمي الشامل • 2026
        </span>
        <h1 className="text-2xl sm:text-4xl font-black mt-3">
          استكشف جميع الكورسات وباقات التفوق
        </h1>
        <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
          اختر مرحلتك الدراسية والمادة، وشاهد الدروس التجريبية المجانية قبل الاشتراك. متاح الدفع بالمحفظة وفودافون كاش وإنستاباي وأكواد الشحن.
        </p>
      </div>

      <CoursesCatalogClient
        courses={courses}
        stages={stages}
        subjects={subjects}
        initialStage={params.stage || "all"}
        initialSubject={params.subject || "all"}
        initialTeacherId={params.teacherId || ""}
        initialBundle={params.bundle === "true"}
        initialQuery={params.q || ""}
      />
    </div>
  );
}
