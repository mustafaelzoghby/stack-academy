"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  FileText,
  HelpCircle,
  Lock,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Star,
  Ticket,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import CourseThumbnail from "./CourseThumbnail";
import { formatEGP } from "@/lib/utils";

interface LessonItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes: number;
  isFreePreview: boolean;
  pdfTitle: string | null;
}

interface ModuleItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

interface QuizItem {
  id: string;
  title: string;
  timeLimitMinutes: number;
  _count: { questions: number };
}

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string | Date;
  user: { name: string; grade: string | null };
}

interface CourseDetailData {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  thumbnail: string;
  price: number;
  discountPrice: number | null;
  level: string;
  durationHours: number;
  badge: string | null;
  rating: number;
  studentsCount: number;
  stage: { name: string; slug: string };
  subject: { name: string };
  teacher: {
    id: string;
    name: string;
    specialty: string | null;
    bio: string | null;
    yearsExp: number;
    rating: number;
  };
  modules: ModuleItem[];
  quizzes: QuizItem[];
  reviews: ReviewItem[];
}

export default function CourseDetailClient({
  course,
  initialIsEnrolled,
}: {
  course: CourseDetailData;
  initialIsEnrolled: boolean;
}) {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [isEnrolled, setIsEnrolled] = useState(initialIsEnrolled);
  const [openModuleIds, setOpenModuleIds] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    if (course.modules[0]) map[course.modules[0].id] = true;
    return map;
  });

  const [previewLesson, setPreviewLesson] = useState<LessonItem | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<
    "WALLET" | "VODAFONE_CASH" | "INSTAPAY" | "FAWRY" | "CARD" | "CODE"
  >("VODAFONE_CASH");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>(course.reviews);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const finalPrice = course.discountPrice ?? course.price;
  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);

  async function handleCheckout() {
    setErrorMsg("");
    setSuccessMsg("");

    if (!user) {
      router.push(`/login?redirect=/courses/${course.slug}`);
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === "CODE") {
        const res = await fetch("/api/codes/redeem", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: activationCode }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || "الكود غير صالح");
        } else {
          setSuccessMsg(data.message);
          setIsEnrolled(true);
          await refreshUser();
          setTimeout(() => {
            setCheckoutOpen(false);
            router.push(`/learn/${course.slug}`);
          }, 1200);
        }
      } else {
        const res = await fetch("/api/enroll", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId: course.id,
            paymentMethod,
            referenceNumber,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || "تعذر إتمام الدفع");
        } else {
          setSuccessMsg(data.message);
          setIsEnrolled(true);
          await refreshUser();
          setTimeout(() => {
            setCheckoutOpen(false);
            router.push(`/learn/${course.slug}`);
          }, 1200);
        }
      }
    } catch {
      setErrorMsg("حدث خطأ غير متوقع، حاول مرة أخرى");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddReview(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push(`/login?redirect=/courses/${course.slug}`);
      return;
    }
    if (!newComment.trim()) return;
    setReviewLoading(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          rating: newRating,
          comment: newComment,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews([data.review, ...reviews]);
        setNewComment("");
      }
    } finally {
      setReviewLoading(false);
    }
  }

  return (
    <div className="pb-16">
      {/* Dark Hero Header */}
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30">
                {course.stage.name}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-slate-200">
                {course.subject.name}
              </span>
              {course.badge && (
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-extrabold">
                  {course.badge}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black leading-snug">{course.title}</h1>
            <p className="text-base text-slate-300 leading-relaxed">{course.subtitle}</p>

            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-300 pt-2">
              <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                {course.rating} تقييم الطلاب
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-400" />
                {course.studentsCount.toLocaleString("ar-EG")} طالب مشترك
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-400" />
                {course.durationHours} ساعة • {totalLessons} حصة
              </span>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center font-black text-lg">
                {course.teacher.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-extrabold text-white">{course.teacher.name}</p>
                <p className="text-xs text-blue-300">{course.teacher.specialty}</p>
              </div>
            </div>
          </div>

          {/* Floating Enrollment Card */}
          <div className="lg:col-span-4 bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <CourseThumbnail
              variant={course.thumbnail}
              badge={course.badge}
              teacherName={course.teacher.name}
            />
            <div className="p-6 space-y-5">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-black text-blue-700">
                    {formatEGP(finalPrice)}
                  </span>
                  {course.discountPrice && course.discountPrice < course.price && (
                    <span className="text-sm text-slate-400 line-through mr-2">
                      {formatEGP(course.price)}
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  وصول طوال العام
                </span>
              </div>

              {isEnrolled ? (
                <Link
                  href={`/learn/${course.slug}`}
                  className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <PlayCircle className="w-5 h-5" />
                  ادخل قاعة الدرس والمذاكرة الآن
                </Link>
              ) : (
                <div className="space-y-2.5">
                  <button
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
                  >
                    <CreditCard className="w-5 h-5" />
                    اشترك الآن في الكورس
                  </button>
                  <button
                    onClick={() => {
                      setPaymentMethod("CODE");
                      setCheckoutOpen(true);
                    }}
                    className="w-full py-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-extrabold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Ticket className="w-4 h-4" />
                    تفعيل بكود / كارت السنتر
                  </button>
                </div>
              )}

              <ul className="space-y-2.5 text-xs text-slate-600 font-semibold pt-2 border-t border-slate-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {totalLessons} حصة فيديو بجودة عالية + إعادة غير محدودة
                </li>
                <li className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  مذكرات وملخصات PDF قابلة للتحميل والطباعة
                </li>
                <li className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-purple-600 shrink-0" />
                  {course.quizzes.length} امتحانات تفاعلية بتصحيح فوري
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  إمكانية طرح الأسئلة للمعلم أسفل كل درس
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-10">
          {/* About Course */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-xl font-black text-slate-900">عن هذا الكورس</h2>
            <p className="text-sm text-slate-700 leading-loose">{course.description}</p>
          </div>

          {/* Curriculum */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">محتوى الكورس والمنهج</h2>
              <span className="text-xs font-bold text-slate-500">
                {course.modules.length} وحدات • {totalLessons} حصص
              </span>
            </div>

            <div className="space-y-3">
              {course.modules.map((mod) => {
                const isOpen = Boolean(openModuleIds[mod.id]);
                return (
                  <div
                    key={mod.id}
                    className="border border-slate-200 rounded-2xl overflow-hidden"
                  >
                    <button
                      onClick={() =>
                        setOpenModuleIds((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                      }
                      className="w-full px-5 py-4 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-right cursor-pointer"
                    >
                      <span className="font-extrabold text-sm text-slate-900">{mod.title}</span>
                      <span className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                        {mod.lessons.length} دروس
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-slate-100">
                        {mod.lessons.map((lesson) => {
                          const canWatch = isEnrolled || lesson.isFreePreview;
                          return (
                            <div
                              key={lesson.id}
                              className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-blue-50/40"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {canWatch ? (
                                  <PlayCircle className="w-5 h-5 text-blue-600 shrink-0" />
                                ) : (
                                  <Lock className="w-5 h-5 text-slate-400 shrink-0" />
                                )}
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-slate-800 truncate">
                                    {lesson.title}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {lesson.durationMinutes} دقيقة
                                    {lesson.pdfTitle ? ` • مرفق: ${lesson.pdfTitle}` : ""}
                                  </p>
                                </div>
                              </div>

                              {lesson.isFreePreview && !isEnrolled ? (
                                <button
                                  onClick={() => setPreviewLesson(lesson)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold hover:bg-emerald-100 shrink-0 cursor-pointer"
                                >
                                  معاينة مجانية
                                </button>
                              ) : isEnrolled ? (
                                <Link
                                  href={`/learn/${course.slug}`}
                                  className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 shrink-0"
                                >
                                  مشاهدة
                                </Link>
                              ) : (
                                <span className="text-[11px] font-bold text-slate-400 shrink-0">
                                  للمشتركين
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quizzes */}
          {course.quizzes.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-xl font-black text-slate-900">الامتحانات التفاعلية وبنك الأسئلة</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {course.quizzes.map((quiz) => (
                  <div
                    key={quiz.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">{quiz.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {quiz._count.questions} أسئلة • {quiz.timeLimitMinutes} دقيقة
                      </p>
                    </div>
                    <Link
                      href={`/quizzes/${quiz.id}`}
                      className="inline-flex items-center justify-center py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                    >
                      ابدأ الامتحان التجريبي
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Teacher Bio */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-2xl flex items-center justify-center shrink-0">
              {course.teacher.name.charAt(0)}
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-900">{course.teacher.name}</h3>
              <p className="text-xs font-bold text-blue-600">
                {course.teacher.specialty} • خبرة {course.teacher.yearsExp} سنة
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">{course.teacher.bio}</p>
            </div>
          </div>

          {/* Reviews */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
            <h2 className="text-xl font-black text-slate-900">
              آراء وتقييمات الطلاب ({reviews.length})
            </h2>

            <form onSubmit={handleAddReview} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700">أضف تقييمك للكورس:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setNewRating(num)}
                      className="cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          num <= newRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="شارك تجربتك مع الكورس والمعلم..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  disabled={reviewLoading}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  إرسال
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">{rev.user.name}</p>
                      {rev.user.grade && (
                        <p className="text-[11px] text-slate-500">{rev.user.grade}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Free Preview Video Modal */}
      {previewLesson && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 text-white rounded-3xl max-w-3xl w-full overflow-hidden border border-slate-800 shadow-2xl">
            <div className="px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div>
                <span className="text-[11px] font-bold text-emerald-400">معاينة مجانية</span>
                <h3 className="text-base font-extrabold">{previewLesson.title}</h3>
              </div>
              <button
                onClick={() => setPreviewLesson(null)}
                className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <video
                src={previewLesson.videoUrl}
                controls
                autoPlay
                className="w-full h-full"
              />
            </div>
            <div className="p-5 flex items-center justify-between bg-slate-900">
              <p className="text-xs text-slate-300">{previewLesson.description}</p>
              <button
                onClick={() => {
                  setPreviewLesson(null);
                  setCheckoutOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold shrink-0 cursor-pointer"
              >
                اشترك لفتح المنهج كاملاً
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Egyptian Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold">إتمام الاشتراك — بوابة الدفع المصرية</h3>
                <p className="text-xs text-slate-300 truncate max-w-xs">{course.title}</p>
              </div>
              <button
                onClick={() => setCheckoutOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-blue-50 border border-blue-100">
                <span className="text-sm font-bold text-slate-700">الإجمالي المطلوب:</span>
                <span className="text-xl font-black text-blue-700">{formatEGP(finalPrice)}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: "VODAFONE_CASH", label: "فودافون كاش", icon: Smartphone },
                  { id: "INSTAPAY", label: "إنستاباي", icon: CreditCard },
                  { id: "FAWRY", label: "فوري", icon: CreditCard },
                  { id: "WALLET", label: "محفظتي", icon: Wallet },
                  { id: "CARD", label: "فيزا / ميزة", icon: CreditCard },
                  { id: "CODE", label: "كود / كارت", icon: Ticket },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      setPaymentMethod(
                        m.id as
                          | "WALLET"
                          | "VODAFONE_CASH"
                          | "INSTAPAY"
                          | "FAWRY"
                          | "CARD"
                          | "CODE"
                      )
                    }
                    className={`p-3 rounded-xl border text-xs font-extrabold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === m.id
                        ? "border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-600/20"
                        : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <m.icon className="w-4 h-4" />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>

              {paymentMethod === "WALLET" && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold">
                  رصيد محفظتك الحالي: {user ? formatEGP(user.walletBalance) : "يرجى تسجيل الدخول"}
                </div>
              )}

              {(paymentMethod === "VODAFONE_CASH" ||
                paymentMethod === "INSTAPAY" ||
                paymentMethod === "FAWRY") && (
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                  <p className="font-bold text-slate-700">
                    {paymentMethod === "VODAFONE_CASH"
                      ? "حوّل المبلغ على رقم فودافون كاش: 01063636663"
                      : paymentMethod === "INSTAPAY"
                      ? "حوّل عبر InstaPay إلى: stackacademy@instapay (01063636663)"
                      : "ادفع بكود الخدمة على ماكينة فوري: 78420"}
                  </p>
                  <input
                    type="text"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    placeholder="أدخل رقم المرجع أو رقم المحفظة المحول منها (اختياري للتجربة)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              )}

              {paymentMethod === "CODE" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={activationCode}
                    onChange={(e) => setActivationCode(e.target.value.toUpperCase())}
                    placeholder="مثال: STACK-PHYS-2026"
                    dir="ltr"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center font-mono font-bold text-sm uppercase focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <p className="text-[11px] text-slate-500 text-center">
                    جرّب كود تجريبي: <code className="font-bold text-amber-700">STACK-PHYS-2026</code>
                  </p>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                  {successMsg}
                </div>
              )}

              <button
                onClick={handleCheckout}
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-lg transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? "جاري التأكيد..."
                  : user
                  ? "تأكيد وتفعيل الكورس فوراً"
                  : "تسجيل الدخول لإتمام الاشتراك"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
