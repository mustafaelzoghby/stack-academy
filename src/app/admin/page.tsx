"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Copy,
  DollarSign,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatEGP, PAYMENT_METHOD_LABELS } from "@/lib/utils";

interface AdminOverviewData {
  stats: {
    totalUsers: number;
    studentsCount: number;
    teachersCount: number;
    coursesCount: number;
    enrollmentsCount: number;
    totalRevenue: number;
    activeCodesCount: number;
  };
  users: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    governorate: string | null;
    walletBalance: number;
  }[];
  courses: {
    id: string;
    title: string;
    price: number;
    discountPrice: number | null;
    teacher: { name: string };
  }[];
  orders: {
    id: string;
    type: string;
    amount: number;
    paymentMethod: string;
    referenceNumber: string | null;
    status: string;
    createdAt: string;
    user: { name: string; email: string };
    course: { title: string } | null;
  }[];
  codes: {
    id: string;
    code: string;
    type: string;
    value: number;
    batchName: string | null;
    isUsed: boolean;
    course: { title: string } | null;
    usedBy: { name: string } | null;
  }[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"codes" | "orders" | "users">("codes");

  // Code Generator form
  const [codeType, setCodeType] = useState<"COURSE" | "WALLET">("COURSE");
  const [codeCourseId, setCodeCourseId] = useState("");
  const [codeValue, setCodeValue] = useState("500");
  const [codeCount, setCodeCount] = useState("5");
  const [batchName, setBatchName] = useState("دفعة سناتر القاهرة 2026");
  const [genMsg, setGenMsg] = useState("");

  const loadAdmin = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        router.push("/login?redirect=/admin");
        return;
      }
      if (res.ok) {
        const json: AdminOverviewData = await res.json();
        setData(json);
        if (json.courses[0] && !codeCourseId) {
          setCodeCourseId(json.courses[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [router, codeCourseId]);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "ADMIN") {
        router.push("/login?redirect=/admin");
      } else {
        loadAdmin();
      }
    }
  }, [authLoading, user, loadAdmin, router]);

  async function handleGenerateCodes(e: React.FormEvent) {
    e.preventDefault();
    setGenMsg("");
    const res = await fetch("/api/codes/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: codeType,
        courseId: codeType === "COURSE" ? codeCourseId : null,
        value: Number(codeValue),
        count: Number(codeCount),
        batchName,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setGenMsg(`تم توليد ${json.codes.length} كود شحن جديد بنجاح!`);
      await loadAdmin();
    } else {
      setGenMsg(json.error || "تعذر توليد الأكواد");
    }
  }

  async function handleApproveOrder(orderId: string, status: string) {
    await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_ORDER", orderId, status }),
    });
    await loadAdmin();
  }

  async function handleRoleChange(targetUserId: string, role: string) {
    await fetch("/api/admin/overview", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPDATE_USER_ROLE", targetUserId, role }),
    });
    await loadAdmin();
  }

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 font-bold">
        جاري تحميل مركز تحكم الإدارة...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-l from-slate-950 via-blue-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-300 bg-amber-400/15 px-3 py-1 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            مركز إدارة المنصة الكامل
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-2">
            لوحة تحكم Stack Academy Egypt
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            توليد بطاقات وأكواد الشحن، اعتماد التحويلات المالية، وإدارة المدرسين والطلاب.
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900">
              {formatEGP(data.stats.totalRevenue)}
            </p>
            <p className="text-xs text-slate-500 font-bold">إجمالي المبيعات</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900">
              {data.stats.studentsCount} طالب • {data.stats.teachersCount} معلم
            </p>
            <p className="text-xs text-slate-500 font-bold">إجمالي الحسابات</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900">
              {data.stats.coursesCount} كورس • {data.stats.enrollmentsCount} اشتراك
            </p>
            <p className="text-xs text-slate-500 font-bold">النشاط التعليمي</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xl font-black text-slate-900">{data.stats.activeCodesCount}</p>
            <p className="text-xs text-slate-500 font-bold">أكواد جاهزة للتفعيل</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "codes", label: "مولد أكواد وكروت الشحن" },
          { id: "orders", label: "المدفوعات والتحويلات" },
          { id: "users", label: "المستخدمون والصلاحيات" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-5 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
              tab === t.id
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* CODES GENERATOR & TABLE */}
      {tab === "codes" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleGenerateCodes}
            className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 h-fit shadow-sm"
          >
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              توليد دفعة أكواد جديدة
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCodeType("COURSE")}
                className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  codeType === "COURSE"
                    ? "bg-blue-50 border-blue-600 text-blue-700"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                كود تفعيل كورس
              </button>
              <button
                type="button"
                onClick={() => setCodeType("WALLET")}
                className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  codeType === "WALLET"
                    ? "bg-emerald-50 border-emerald-600 text-emerald-700"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                كارت شحن رصيد
              </button>
            </div>

            {codeType === "COURSE" ? (
              <select
                value={codeCourseId}
                onChange={(e) => setCodeCourseId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold"
              >
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                value={codeValue}
                onChange={(e) => setCodeValue(e.target.value)}
                placeholder="قيمة الشحن (ج.م)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold"
              />
            )}

            <input
              type="text"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder="اسم الدفعة أو السنتر"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
            />

            <input
              type="number"
              min={1}
              max={50}
              value={codeCount}
              onChange={(e) => setCodeCount(e.target.value)}
              placeholder="عدد الأكواد"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold"
            />

            {genMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">
                {genMsg}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-slate-950 hover:bg-blue-700 text-white text-xs font-extrabold cursor-pointer"
            >
              توليد الأكواد فوراً
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto shadow-sm">
            <h2 className="text-base font-black text-slate-900 mb-4">سجل أكواد الشحن</h2>
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-2">الكود</th>
                  <th className="py-2.5 px-2">النوع / الكورس</th>
                  <th className="py-2.5 px-2">القيمة</th>
                  <th className="py-2.5 px-2">الدفعة</th>
                  <th className="py-2.5 px-2">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.codes.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-2 font-mono font-black text-blue-700" dir="ltr">
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(c.code)}
                        className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                        title="نسخ الكود"
                      >
                        <Copy className="w-3 h-3 text-slate-400" />
                        {c.code}
                      </button>
                    </td>
                    <td className="py-3 px-2 font-bold text-slate-800">
                      {c.type === "WALLET" ? "شحن محفظة" : c.course?.title || "كورس"}
                    </td>
                    <td className="py-3 px-2 font-bold">{formatEGP(c.value)}</td>
                    <td className="py-3 px-2 text-slate-500">{c.batchName}</td>
                    <td className="py-3 px-2">
                      {c.isUsed ? (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
                          مستخدم ({c.usedBy?.name})
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">
                          متاح
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto shadow-sm">
          <h2 className="text-base font-black text-slate-900 mb-4">سجل طلبات الدفع والتحويلات</h2>
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 px-2">الطالب</th>
                <th className="py-2.5 px-2">الطلب</th>
                <th className="py-2.5 px-2">الوسيلة والمرجع</th>
                <th className="py-2.5 px-2">المبلغ</th>
                <th className="py-2.5 px-2">الحالة</th>
                <th className="py-2.5 px-2">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-2">
                    <p className="font-bold text-slate-900">{o.user.name}</p>
                    <p className="text-slate-500">{o.user.email}</p>
                  </td>
                  <td className="py-3 px-2 font-bold">
                    {o.type === "WALLET_TOPUP" ? "شحن محفظة" : o.course?.title}
                  </td>
                  <td className="py-3 px-2">
                    <p className="font-bold">
                      {PAYMENT_METHOD_LABELS[o.paymentMethod] || o.paymentMethod}
                    </p>
                    <p className="text-slate-500 font-mono">{o.referenceNumber}</p>
                  </td>
                  <td className="py-3 px-2 font-black text-blue-700">{formatEGP(o.amount)}</td>
                  <td className="py-3 px-2">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold ${
                        o.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {o.status === "COMPLETED" ? "مكتمل" : "معلق"}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    {o.status !== "COMPLETED" && (
                      <button
                        onClick={() => handleApproveOrder(o.id, "COMPLETED")}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        اعتماد وتفعيل
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* USERS */}
      {tab === "users" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto shadow-sm">
          <h2 className="text-base font-black text-slate-900 mb-4">إدارة المستخدمين</h2>
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 px-2">الاسم</th>
                <th className="py-2.5 px-2">البريد والموبايل</th>
                <th className="py-2.5 px-2">المحافظة</th>
                <th className="py-2.5 px-2">الرصيد</th>
                <th className="py-2.5 px-2">الدور / الصلاحية</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-2 font-extrabold text-slate-900">{u.name}</td>
                  <td className="py-3 px-2">
                    <p>{u.email}</p>
                    <p className="text-slate-500">{u.phone}</p>
                  </td>
                  <td className="py-3 px-2">{u.governorate || "مصر"}</td>
                  <td className="py-3 px-2 font-bold text-emerald-700">
                    {formatEGP(u.walletBalance)}
                  </td>
                  <td className="py-3 px-2">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-bold"
                    >
                      <option value="STUDENT">طالب</option>
                      <option value="TEACHER">معلم</option>
                      <option value="ADMIN">مدير</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
