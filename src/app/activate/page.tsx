"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ticket, CheckCircle2, AlertCircle, Sparkles, Copy, Check } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const DEMO_CODES = [
  { code: "STACK-PHYS-2026", label: "تفعيل كورس الفيزياء (ثانوية عامة)" },
  { code: "STACK-ARAB-2026", label: "تفعيل كورس اللغة العربية (ثانوية عامة)" },
  { code: "STACK-CHEM-2026", label: "تفعيل كورس الكيمياء والعضوية" },
  { code: "STACK-BUNDLE-VIP", label: "تفعيل الباقة الماسية VIP (4 مواد)" },
  { code: "STACK-WALLET-500", label: "شحن رصيد المحفظة +500 ج.م" },
  { code: "STACK-WALLET-1000", label: "شحن رصيد المحفظة +1000 ج.م" },
];

export default function ActivateCodePage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState("");
  const [result, setResult] = useState<{
    ok: boolean;
    message: string;
    courseSlug?: string;
  } | null>(null);

  async function handleRedeem(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push("/login?redirect=/activate");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/codes/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ ok: false, message: data.error || "الكود غير صالح" });
      } else {
        setResult({
          ok: true,
          message: data.message,
          courseSlug: data.courseSlug,
        });
        setCode("");
        await refreshUser();
      }
    } catch {
      setResult({ ok: false, message: "حدث خطأ في الاتصال بالخادم" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-gradient-to-l from-amber-500 via-amber-400 to-yellow-400 p-8 text-slate-950 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-slate-950 text-amber-300 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              شحن الكروت والأكواد الفوري
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">تفعيل كود الكورس أو كارت الشحن</h1>
            <p className="text-sm font-semibold text-slate-800">
              أدخل الكود الموجود على كارت السنتر أو بطاقة ستاك أكاديمي لتفعيل المادة أو شحن المحفظة فوراً.
            </p>
          </div>
          <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-slate-950 text-amber-400 items-center justify-center shrink-0 shadow-lg">
            <Ticket className="w-8 h-8" />
          </div>
        </div>

        <form onSubmit={handleRedeem} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-extrabold text-slate-700">
              كود التفعيل (Activation Code)
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="STACK-XXXX-XXXX"
              dir="ltr"
              required
              className="w-full px-5 py-4 rounded-2xl border-2 border-slate-200 focus:border-blue-600 focus:outline-none text-center font-mono text-lg font-black tracking-widest uppercase bg-slate-50"
            />
          </div>

          {!user && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-800 flex items-center justify-between gap-3">
              <span>يرجى تسجيل الدخول أولاً ليتم ربط الكود بحسابك الشخصي.</span>
              <Link
                href="/login?redirect=/activate"
                className="px-4 py-2 rounded-xl bg-blue-600 text-white shrink-0"
              >
                تسجيل الدخول
              </Link>
            </div>
          )}

          {result && (
            <div
              className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
                result.ok
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              <div className="flex items-center gap-2.5 text-sm font-bold">
                {result.ok ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                )}
                <span>{result.message}</span>
              </div>
              {result.courseSlug && (
                <Link
                  href={`/learn/${result.courseSlug}`}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shrink-0"
                >
                  ابدأ المذاكرة ←
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-blue-700 text-white font-extrabold text-base shadow-lg transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? "جاري التحقق من الكود..." : "تفعيل الكود الآن"}
          </button>
        </form>
      </div>

      {/* Demo Codes Box */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-4 border border-slate-800">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-amber-300">
              أكواد جاهزة لتجربة المنصة فوراً (Demo Codes)
            </h2>
            <p className="text-xs text-slate-400">
              اضغط على أي كود لنسخه وتعبئته تلقائياً — ويمكنك أيضاً توليد أكواد جديدة من لوحة الإدارة.
            </p>
          </div>
          <Link
            href="/admin"
            className="text-xs font-bold text-blue-400 hover:underline"
          >
            توليد أكواد من الإدارة ←
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DEMO_CODES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                setCode(item.code);
                setCopiedCode(item.code);
                navigator.clipboard?.writeText(item.code);
              }}
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-right transition-colors cursor-pointer"
            >
              <div>
                <p className="font-mono font-black text-sm text-amber-300" dir="ltr">
                  {item.code}
                </p>
                <p className="text-xs text-slate-300 mt-0.5">{item.label}</p>
              </div>
              {copiedCode === item.code ? (
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Copy className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
