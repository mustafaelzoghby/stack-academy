"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GraduationCap,
  Menu,
  X,
  Ticket,
  Wallet,
  Radio,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  BookOpenCheck,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { formatEGP } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "الرئيسية" },
    { href: "/courses", label: "الكورسات والباقات" },
    { href: "/teachers", label: "المدرسون" },
    { href: "/exams", label: "الامتحانات" },
    { href: "/live", label: "البث المباشر", live: true },
    { href: "/activate", label: "تفعيل كود شحن", highlight: true },
  ];

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "TEACHER"
      ? "/teacher"
      : "/dashboard";

  const dashboardLabel =
    user?.role === "ADMIN"
      ? "لوحة الإدارة"
      : user?.role === "TEACHER"
      ? "استوديو المعلم"
      : "بوابة الطالب";

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top Promo Bar */}
      <div className="bg-gradient-to-l from-slate-950 via-blue-950 to-slate-950 text-white text-xs sm:text-sm py-2 px-4 border-b border-blue-900/50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-bold">
              <Sparkles className="w-3 h-3" />
              مصر 2026
            </span>
            <p className="text-slate-200 font-medium truncate">
              باقة الثانوية العامة الماسية بخصم 45% + كروت شحن السناتر متاحة الآن!
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4 text-xs text-slate-300">
            <span>الدفع: فودافون كاش • إنستاباي • فوري • فيزا</span>
            <Link
              href="/activate"
              className="text-amber-400 hover:text-amber-300 font-bold underline underline-offset-4"
            >
              معاك كود؟ فعّله فوراً ←
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-600/25 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Stack <span className="text-blue-600">Academy</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                ستاك أكاديمي • مصر
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${
                    item.highlight
                      ? "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                      : active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:text-blue-700 hover:bg-slate-100"
                  }`}
                >
                  {item.live && (
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600" />
                    </span>
                  )}
                  {item.highlight && <Ticket className="w-4 h-4 text-amber-600" />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Auth / Wallet Controls */}
          <div className="hidden lg:flex items-center gap-2.5">
            {loading ? (
              <div className="h-9 w-36 bg-slate-100 animate-pulse rounded-xl" />
            ) : user ? (
              <>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors"
                  title="رصيد المحفظة"
                >
                  <Wallet className="w-4 h-4" />
                  <span>{formatEGP(user.walletBalance)}</span>
                </Link>

                <Link
                  href={dashboardHref}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition-all"
                >
                  {user.role === "ADMIN" ? (
                    <ShieldCheck className="w-4 h-4" />
                  ) : user.role === "TEACHER" ? (
                    <BookOpenCheck className="w-4 h-4" />
                  ) : (
                    <LayoutDashboard className="w-4 h-4" />
                  )}
                  <span>{dashboardLabel}</span>
                </Link>

                {user.role === "ADMIN" && (
                  <Link
                    href="/teacher"
                    className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                  >
                    استوديو المعلم
                  </Link>
                )}

                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="تسجيل الخروج"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
                >
                  <UserCircle2 className="w-4 h-4" />
                  تسجيل الدخول
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-600/25 transition-all"
                >
                  ابدأ مجاناً
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
              >
                <span className="flex items-center gap-2">
                  {item.live && <Radio className="w-4 h-4 text-rose-600" />}
                  {item.highlight && <Ticket className="w-4 h-4 text-amber-600" />}
                  {item.label}
                </span>
              </Link>
            ))}

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <>
                  <div className="flex items-center justify-between px-4 py-2 bg-slate-50 rounded-xl text-xs font-bold">
                    <span>مرحباً، {user.name}</span>
                    <span className="text-emerald-700">{formatEGP(user.walletBalance)}</span>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
                  >
                    {dashboardLabel}
                  </Link>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                    className="w-full text-center py-2 rounded-xl bg-rose-50 text-rose-600 text-sm font-bold"
                  >
                    تسجيل الخروج
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="text-center py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
                  >
                    تسجيل الدخول
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="text-center py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
                  >
                    حساب جديد
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
