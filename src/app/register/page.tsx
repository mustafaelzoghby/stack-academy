"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, Sparkles } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { EGYPT_GOVERNORATES, STUDENT_GRADES } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [role, setRole] = useState<"STUDENT" | "TEACHER">("STUDENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState(STUDENT_GRADES[0]);
  const [governorate, setGovernorate] = useState(EGYPT_GOVERNORATES[0]);
  const [specialty, setSpecialty] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          role,
          grade,
          governorate,
          specialty,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "تعذر إنشاء الحساب");
        return;
      }
      await refreshUser();
      router.push(role === "TEACHER" ? "/teacher" : "/dashboard");
    } catch {
      setError("حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl p-8 sm:p-10 space-y-6">
        <div className="space-y-2 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            هدية التسجيل: 200 ج.م في محفظتك للطلاب الجدد!
          </span>
          <h1 className="text-2xl font-black text-slate-900">إنشاء حساب جديد على Stack Academy</h1>
          <p className="text-xs text-slate-500">انضم لأكبر مجتمع تعليمي في مصر</p>
        </div>

        {/* Role Switch */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100">
          <button
            type="button"
            onClick={() => setRole("STUDENT")}
            className={`py-2.5 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
              role === "STUDENT" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"
            }`}
          >
            أنا طالب
          </button>
          <button
            type="button"
            onClick={() => setRole("TEACHER")}
            className={`py-2.5 rounded-xl text-sm font-extrabold transition-all cursor-pointer ${
              role === "TEACHER" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"
            }`}
          >
            أنا معلم / محاضر
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700">الاسم الكامل</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: يوسف محمد أحمد"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700">رقم الموبايل (واتساب)</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="010xxxxxxxx"
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700">كلمة المرور</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6 أحرف على الأقل"
                dir="ltr"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700">المحافظة</label>
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {EGYPT_GOVERNORATES.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov}
                  </option>
                ))}
              </select>
            </div>

            {role === "STUDENT" ? (
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700">المرحلة / الصف الدراسي</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {STUDENT_GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700">التخصص الدراسي</label>
                <input
                  type="text"
                  required
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="مثال: أستاذ الفيزياء للثانوية العامة"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" />
            {loading ? "جاري إنشاء الحساب..." : "إنشاء الحساب والبدء فوراً"}
          </button>
        </form>

        <p className="text-xs text-center text-slate-500 font-semibold">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="text-blue-600 font-extrabold hover:underline">
            سجل دخولك هنا
          </Link>
        </p>
      </div>
    </div>
  );
}
