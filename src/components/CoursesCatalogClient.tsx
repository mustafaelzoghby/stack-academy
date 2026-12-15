"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Sparkles } from "lucide-react";
import CourseCard, { CourseCardData } from "./CourseCard";

interface StageItem {
  id: string;
  slug: string;
  name: string;
}

interface SubjectItem {
  id: string;
  slug: string;
  name: string;
}

export default function CoursesCatalogClient({
  courses,
  stages,
  subjects,
  initialStage = "all",
  initialSubject = "all",
  initialTeacherId = "",
  initialBundle = false,
  initialQuery = "",
}: {
  courses: CourseCardData[];
  stages: StageItem[];
  subjects: SubjectItem[];
  initialStage?: string;
  initialSubject?: string;
  initialTeacherId?: string;
  initialBundle?: boolean;
  initialQuery?: string;
}) {
  const [stage, setStage] = useState(initialStage);
  const [subject, setSubject] = useState(initialSubject);
  const [teacherId, setTeacherId] = useState(initialTeacherId);
  const [onlyBundles, setOnlyBundles] = useState(initialBundle);
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<"popular" | "price-low" | "rating">("popular");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (stage !== "all" && c.stage.slug !== stage) return false;
      if (subject !== "all" && c.subject.slug !== subject) return false;
      if (teacherId && c.teacher.id !== teacherId) return false;
      if (onlyBundles && !c.isBundle) return false;
      if (q) {
        const hay = `${c.title} ${c.subtitle} ${c.teacher.name} ${c.stage.name} ${c.subject.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-low") {
      return [...list].sort(
        (a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price)
      );
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return [...list].sort((a, b) => b.studentsCount - a.studentsCount);
  }, [courses, stage, subject, teacherId, onlyBundles, query, sortBy]);

  const activeTeacherName = useMemo(() => {
    if (!teacherId) return "";
    return courses.find((c) => c.teacher.id === teacherId)?.teacher.name || "";
  }, [courses, teacherId]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم المادة، المدرس، أو المرحلة..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">كل المراحل الدراسية</option>
              {stages.map((s) => (
                <option key={s.id} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">كل المواد</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.slug}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "popular" | "price-low" | "rating")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="popular">الأكثر اشتراكاً</option>
              <option value="rating">الأعلى تقييماً</option>
              <option value="price-low">الأقل سعراً</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setOnlyBundles(!onlyBundles)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                onlyBundles
                  ? "bg-amber-500 text-slate-950 shadow-sm"
                  : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              باقات التوفير فقط
            </button>

            {activeTeacherName && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                المعلم: {activeTeacherName}
                <button
                  type="button"
                  onClick={() => setTeacherId("")}
                  className="text-blue-900 hover:text-rose-600 font-black cursor-pointer"
                >
                  ×
                </button>
              </span>
            )}

            {(stage !== "all" || subject !== "all" || teacherId || onlyBundles || query) && (
              <button
                onClick={() => {
                  setStage("all");
                  setSubject("all");
                  setTeacherId("");
                  setOnlyBundles(false);
                  setQuery("");
                }}
                className="text-xs font-bold text-rose-600 hover:underline px-2 py-1 cursor-pointer"
              >
                إعادة ضبط الفلاتر
              </button>
            )}
          </div>

          <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            عرض {filtered.length} من أصل {courses.length} كورس
          </p>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-3">
          <p className="text-lg font-extrabold text-slate-800">لم نجد كورسات مطابقة لبحثك</p>
          <p className="text-sm text-slate-500">جرّب تغيير المرحلة الدراسية أو مسح كلمات البحث.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
