"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  PlayCircle,
  PlusCircle,
  Radio,
  Receipt,
  Ticket,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatEGP, PAYMENT_METHOD_LABELS } from "@/lib/utils";
import CourseThumbnail from "@/components/CourseThumbnail";

interface DashboardData {
  user: {
    id: string;
    name: string;
    email: string;
    grade: string | null;
    governorate: string | null;
    walletBalance: number;
  };
  enrollments: {
    id: string;
    progressPercent: number;
    activatedVia: string;
    course: {
      id: string;
      slug: string;
      title: string;
      thumbnail: string;
      badge: string | null;
      stage: { name: string };
      teacher: { name: string };
    };
  }[];
  quizAttempts: {
    id: string;
    score: number;
    total: number;
    percentage: number;
    passed: boolean;
    createdAt: string;
    quiz: { id: string; title: string; course: { title: string; slug: string } };
  }[];
  orders: {
    id: string;
    type: string;
    amount: number;
    paymentMethod: string;
    referenceNumber: string | null;
    status: string;
    createdAt: string;
    course: { title: string } | null;
  }[];
  upcomingLives: {
    id: string;
    title: string;
    status: string;
    scheduledAt: string;
    teacher: { name: string };
  }[];
}

export default function StudentDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const [topupOpen, setTopupOpen] = useState(false);
  const [topupAmount, setTopupAmount] = useState("500");
  const [topupMethod, setTopupMethod] = useState("VODAFONE_CASH");
  const [topupRef, setTopupRef] = useState("");
  const [topupMsg, setTopupMsg] = useState("");

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/student/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login?redirect=/dashboard");
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/login?redirect=/dashboard");
      } else {
        fetchDashboard();
      }
    }
  }, [authLoading, user, fetchDashboard, router]);

  async function handleTopup(e: React.FormEvent) {
    e.preventDefault();
    setTopupMsg("");
    const res = await fetch("/api/wallet/topup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(topupAmount),
        paymentMethod: topupMethod,
        referenceNumber: topupRef,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setTopupMsg(json.message);
      await refreshUser();
      await fetchDashboard();
      setTimeout(() => {
        setTopupOpen(false);
        setTopupMsg("");
      }, 1000);
    } else {
      setTopupMsg(json.error || "تعذر الشحن");
    }
  }

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 font-bold">
        جاري تحميل بوابة الطالب...
      </div>
    );
  }

  const avgScore =
    data.quizAttempts.length > 0
      ? Math.round(
          data.quizAttempts.reduce((acc, q) => acc + q.percentage, 0) /
            data.quizAttempts.length
        )
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Profile & Wallet Hero */}
      <div className="bg-gradient-to-l from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-2xl font-black shadow-lg">
            {data.user.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black">أهلاً يا {data.user.name} 👋</h1>
            <p className="text-xs sm:text-sm text-blue-200 mt-1">
              {data.user.grade || "طالب في ستاك أكاديمي"} •{" "}
              {data.user.governorate || "مصر"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-3 flex items-center gap-3">
            <Wallet className="w-6 h-6 text-emerald-400" />
            <div>
              <p className="text-[11px] text-slate-300 font-bold">رصيد المحفظة</p>
              <p className="text-lg font-black text-white">
                {formatEGP(data.user.walletBalance)}
              </p>
            </div>
          </div>

          <button
            onClick={() => setTopupOpen(true)}
            className="px-4 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            شحن المحفظة
          </button>

          <Link
            href="/activate"
            className="px-4 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
          >
            <Ticket className="w-4 h-4" />
            تفعيل كود
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{data.enrollments.length}</p>
            <p className="text-xs text-slate-500 font-bold">كورسات مفعلة</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{data.quizAttempts.length}</p>
            <p className="text-xs text-slate-500 font-bold">امتحانات مجتازة</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{avgScore}%</p>
            <p className="text-xs text-slate-500 font-bold">متوسط درجاتك</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{data.upcomingLives.length}</p>
            <p className="text-xs text-slate-500 font-bold">حصص لايف متاحة</p>
          </div>
        </div>
      </div>

      {/* Enrolled Courses */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900">كورساتي ومكتبة المذاكرة</h2>
          <Link href="/courses" className="text-xs font-bold text-blue-600 hover:underline">
            استكشاف المزيد ←
          </Link>
        </div>

        {data.enrollments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <p className="text-base font-extrabold text-slate-800">لم تشترك في أي كورس بعد</p>
            <Link
              href="/courses"
              className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              تصفح الكورسات الآن
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.enrollments.map((enr) => (
              <div
                key={enr.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <CourseThumbnail
                  variant={enr.course.thumbnail}
                  badge={enr.course.badge}
                  teacherName={enr.course.teacher.name}
                />
                <div className="p-5 space-y-4">
                  <div>
                    <span className="text-[11px] font-bold text-blue-600">
                      {enr.course.stage.name}
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900 mt-1">
                      {enr.course.title}
                    </h3>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500">تقدمك في الكورس</span>
                      <span className="text-emerald-600">{enr.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${enr.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <Link
                    href={`/learn/${enr.course.slug}`}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold flex items-center justify-center gap-2"
                  >
                    <PlayCircle className="w-4 h-4" />
                    استكمال المذاكرة
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quiz Attempts & Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-black text-slate-900">سجل نتائج الامتحانات</h2>
          {data.quizAttempts.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">لم تقم بحل اختبارات بعد.</p>
          ) : (
            <div className="space-y-3">
              {data.quizAttempts.map((att) => (
                <div
                  key={att.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{att.quiz.title}</p>
                    <p className="text-[11px] text-slate-500">{att.quiz.course.title}</p>
                  </div>
                  <div className="text-left shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-black ${
                        att.passed
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {att.score}/{att.total} ({att.percentage}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-blue-600" />
            سجل المعاملات والاشتراكات
          </h2>
          {data.orders.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">لا توجد معاملات مالية بعد.</p>
          ) : (
            <div className="space-y-3">
              {data.orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-extrabold text-slate-900">
                      {ord.type === "WALLET_TOPUP"
                        ? "شحن رصيد المحفظة"
                        : ord.course?.title || "اشتراك كورس"}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {PAYMENT_METHOD_LABELS[ord.paymentMethod] || ord.paymentMethod} •{" "}
                      {ord.referenceNumber}
                    </p>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="text-sm font-black text-blue-700">{formatEGP(ord.amount)}</p>
                    <span className="text-[10px] font-bold text-emerald-600">
                      {ord.status === "COMPLETED" ? "مكتمل" : "قيد المراجعة"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top-up Modal */}
      {topupOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">شحن محفظة ستاك أكاديمي</h3>
              <button onClick={() => setTopupOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleTopup} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700">المبلغ (بالجنيه المصري)</label>
                <input
                  type="number"
                  min={50}
                  max={20000}
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700">طريقة الدفع</label>
                <select
                  value={topupMethod}
                  onChange={(e) => setTopupMethod(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
                >
                  <option value="VODAFONE_CASH">فودافون كاش (01063636663)</option>
                  <option value="INSTAPAY">إنستاباي (stackacademy@instapay)</option>
                  <option value="FAWRY">فوري (كود 78420)</option>
                  <option value="CARD">بطاقة بنكية (Visa / Meeza)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700">
                  رقم العملية / التحويل (اختياري)
                </label>
                <input
                  type="text"
                  value={topupRef}
                  onChange={(e) => setTopupRef(e.target.value)}
                  placeholder="مثال: VFC-992104"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                />
              </div>

              {topupMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">
                  {topupMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm cursor-pointer"
              >
                تأكيد الشحن الآن
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
