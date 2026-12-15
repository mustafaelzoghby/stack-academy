import React from "react";
import Link from "next/link";
import { Clock, Star, Users, BookOpen, ArrowLeft } from "lucide-react";
import CourseThumbnail from "./CourseThumbnail";
import { formatEGP } from "@/lib/utils";

export interface CourseCardData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  level: string;
  durationHours: number;
  isBundle: boolean;
  badge: string | null;
  rating: number;
  studentsCount: number;
  stage: { name: string; slug: string };
  subject: { name: string; slug: string };
  teacher: { id: string; name: string; specialty: string | null };
  _count?: { modules: number; quizzes: number };
}

export default function CourseCard({ course }: { course: CourseCardData }) {
  const finalPrice = course.discountPrice ?? course.price;
  const hasDiscount = course.discountPrice !== null && course.discountPrice < course.price;
  const discountPercent = hasDiscount
    ? Math.round(((course.price - finalPrice) / course.price) * 100)
    : 0;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
      <Link href={`/courses/${course.slug}`} className="block">
        <CourseThumbnail
          variant={course.thumbnail}
          badge={course.badge}
          teacherName={course.teacher.name}
        />
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100">
              {course.stage.name}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
              {course.level}
            </span>
          </div>

          <Link href={`/courses/${course.slug}`}>
            <h3 className="text-base font-extrabold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
              {course.title}
            </h3>
          </Link>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {course.subtitle}
          </p>
        </div>

        <div className="space-y-3 pt-3 border-t border-slate-100">
          {/* Meta row */}
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              {course.durationHours} ساعة
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              {course._count?.modules ?? 2} وحدات
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-indigo-600" />
              {course.studentsCount.toLocaleString("ar-EG")}
            </span>
            <span className="flex items-center gap-0.5 text-amber-500 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {course.rating}
            </span>
          </div>

          {/* Price & CTA */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-blue-700">
                  {formatEGP(finalPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-600">
                    خصم {discountPercent}%
                  </span>
                )}
              </div>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through block">
                  {formatEGP(course.price)}
                </span>
              )}
            </div>

            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 transition-colors"
            >
              <span>التفاصيل</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
