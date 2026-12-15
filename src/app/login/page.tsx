"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GraduationCap, LogIn, ShieldCheck, BookOpenCheck, UserCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function doLogin(targetEmail: string, targetPass: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "بيانات الدخول غير صحيحة");
        return;
      }
      await refreshUser();
      if (redirect) {
        router.push(redirect);
      } else if (data.user.role === "ADMIN") {
        router.push("/admin");
      } else if (data.user.role === "TEACHER") {
        router.push("/teacher");
      } else {
        router.push("/dashboard");
      }
    } catch {
      setError("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
        {/* Form Side */}
        <div className="lg:col-span-7 p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900">تسجيل الدخول إلى Stack Academy</h1>
              <p className="text-xs text-slate-500">أهلاً بك مجدداً في رحلتك نحو التفوق</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              doLogin(email, password);
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                dir="ltr"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700">كلمة المرور</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                dir="ltr"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              {loading ? "جاري الدخول..." : "دخول للمنصة"}
            </button>
          </form>

          <p className="text-xs text-center text-slate-500 font-semibold">
            ليس لديك حساب بعد؟{" "}
            <Link href="/register" className="text-blue-600 font-extrabold hover:underline">
              أنشئ حساباً مجانياً واحصل على 200 ج.م رصيد ترحيبي
            </Link>
          </p>
        </div>

        {/* 1-Click Demo Logins Side */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[11px] font-extrabold text-amber-300 bg-amber-400/15 px-3 py-1 rounded-full">
              دخول تجريبي بضغطة واحدة
            </span>
            <h2 className="text-lg font-black mt-2">جرّب المنصة بكل الصلاحيات فوراً</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              اختر الدور الذي تريد اختباره وسيتم تسجيل دخولك تلقائياً:
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => doLogin("student@stackacademy.eg", "Student123!")}
              disabled={loading}
              className="w-full p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-right flex items-center gap-3 transition-all cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold">حساب طالب (عمر خالد)</p>
                <p className="text-[11px] text-slate-300">
                  ثانوية عامة • محفظة 1,250 ج.م • كورسات مفعّلة
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => doLogin("physics@stackacademy.eg", "Teacher123!")}
              disabled={loading}
              className="w-full p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-right flex items-center gap-3 transition-all cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                <BookOpenCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold">حساب معلم (م. أحمد المنشاوي)</p>
                <p className="text-[11px] text-slate-300">
                  إضافة حصص، اختبارات، وجدولة البث المباشر
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => doLogin("admin@stackacademy.eg", "StackAdmin123!")}
              disabled={loading}
              className="w-full p-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-right flex items-center gap-3 transition-all cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold">حساب الإدارة (مصطفى محمود)</p>
                <p className="text-[11px] text-slate-300">
                  توليد أكواد الشحن، الطلبات، وإدارة المنصة
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">جاري التحميل...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
