"use client";

import React, { useState } from "react";
import CourseCard, { CourseCardData } from "./CourseCard";

interface StageItem {
  id: string;
  slug: string;
  name: string;
}

export default function HomeInteractiveCourses({
  courses,
  stages,
}: {
  courses: CourseCardData[];
  stages: StageItem[];
}) {
  const [selectedStage, setSelectedStage] = useState<string>("all");

  const filtered =
    selectedStage === "all"
      ? courses
      : selectedStage === "bundles"
      ? courses.filter((c) => c.isBundle)
      : courses.filter((c) => c.stage.slug === selectedStage);

  const visibleCourses = filtered.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSelectedStage("all")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            selectedStage === "all"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
              : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
          }`}
        >
          جميع المراحل
        </button>
        <button
          onClick={() => setSelectedStage("bundles")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            selectedStage === "bundles"
              ? "bg-amber-500 text-slate-950 shadow-md"
              : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
          }`}
        >
          باقات التوفير 🔥
        </button>
        {stages.map((st) => (
          <button
            key={st.id}
            onClick={() => setSelectedStage(st.slug)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              selectedStage === st.slug
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            {st.name}
          </button>
        ))}
      </div>

      {/* Courses Grid */}
      {visibleCourses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 font-semibold">
          لا توجد كورسات مطابقة حالياً في هذا التصنيف.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
