import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";
import { Star, Users, BookOpen, Radio, MapPin, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function TeachersPage() {
  await ensureSeeded();

  const teachers = await prisma.user.findMany({
    where: { role: "TEACHER" },
    include: {
      taughtCourses: {
        include: { stage: true, subject: true },
      },
      _count: { select: { taughtCourses: true, liveSessions: true } },
    },
    orderBy: { rating: "desc" },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="bg-gradient-to-l from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl">
        <span className="text-xs font-extrabold text-amber-300 bg-amber-400/15 px-3 py-1 rounded-full">
          نخبة التعليم في مصر 🇪🇬
        </span>
        <h1 className="text-2xl sm:text-4xl font-black mt-3">معلمو وخبراء Stack Academy</h1>
        <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
          تعلّم على يد نخبة من أشهر أساتذة الثانوية العامة والأزهرية والجامعات في مصر بخبرات تتجاوز 15 عاماً في تبسيط المناهج الحديثة.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teachers.map((teacher) => {
          const totalStudents = teacher.taughtCourses.reduce(
            (sum, c) => sum + c.studentsCount,
            0
          );
          return (
            <div
              key={teacher.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-2xl flex items-center justify-center shadow-md shrink-0">
                      {teacher.name.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">{teacher.name}</h2>
                      <p className="text-xs font-bold text-blue-600">{teacher.specialty}</p>
                      {teacher.governorate && (
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {teacher.governorate} • خبرة {teacher.yearsExp} سنة
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {teacher.rating}
                  </span>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{teacher.bio}</p>

                <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <div>
                    <p className="text-sm font-black text-slate-900">
                      {totalStudents.toLocaleString("ar-EG")}
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                      <Users className="w-3 h-3" /> طالب
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900">
                      {teacher._count.taughtCourses}
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                      <BookOpen className="w-3 h-3" /> كورسات
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900">
                      {teacher._count.liveSessions}
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                      <Radio className="w-3 h-3" /> لايف
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <Link
                  href={`/courses?teacherId=${teacher.id}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors"
                >
                  عرض كورسات المعلم
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
