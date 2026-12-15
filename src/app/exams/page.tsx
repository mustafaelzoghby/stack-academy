import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";
import { getSessionUser } from "@/lib/auth";
import { Award, CheckCircle2, Clock, FileQuestion, PlayCircle, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ExamsBankPage() {
  await ensureSeeded();
  const user = await getSessionUser();

  const quizzes = await prisma.quiz.findMany({
    include: {
      course: {
        include: {
          stage: true,
          subject: true,
          teacher: { select: { name: true } },
        },
      },
      _count: { select: { questions: true, attempts: true } },
      attempts: user
        ? {
            where: { userId: user.id },
            orderBy: { percentage: "desc" },
            take: 1,
          }
        : false,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="bg-gradient-to-l from-indigo-950 via-blue-950 to-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 bg-amber-400/15 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            بنك الأسئلة والاختبارات الإلكترونية
          </span>
          <h1 className="text-2xl sm:text-4xl font-black">
            امتحانات نظام التابلت بتصحيح فوري وتفسير علمي
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            اختبر مستواك في مختلف المواد المصرية بمؤقت زمني حقيقي، واعرف إجاباتك الصحيحة والخاطئة مع شرح سبب كل إجابة فور التسليم.
          </p>
        </div>

        <div className="bg-white/10 border border-white/15 rounded-2xl px-6 py-4 text-center">
          <p className="text-3xl font-black text-amber-300">{quizzes.length}</p>
          <p className="text-xs font-bold text-slate-200">امتحان تفاعلي متاح</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((q) => {
          const bestAttempt = Array.isArray(q.attempts) ? q.attempts[0] : undefined;
          return (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                    {q.course.stage.name}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                    {q.course.subject.name}
                  </span>
                </div>

                <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
                  {q.title}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">{q.description}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-bold pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1">
                    <FileQuestion className="w-4 h-4 text-blue-600" />
                    {q._count.questions} أسئلة
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4 text-amber-600" />
                    {q.timeLimitMinutes} دقيقة
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-4 h-4 text-emerald-600" />
                    النجاح: {q.passingScore}%
                  </span>
                </div>

                {bestAttempt && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs font-extrabold text-emerald-800">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      أعلى نتيجة لك
                    </span>
                    <span>
                      {bestAttempt.score}/{bestAttempt.total} ({bestAttempt.percentage}%)
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-[11px] text-slate-500 font-semibold">
                  إعداد: {q.course.teacher.name}
                </p>
                <Link
                  href={`/quizzes/${q.id}`}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <PlayCircle className="w-4 h-4" />
                  {bestAttempt ? "إعادة الامتحان لتحسين درجتك" : "ابدأ الامتحان الآن"}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
