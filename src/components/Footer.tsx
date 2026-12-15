import React from "react";
import Link from "next/link";
import { GraduationCap, Phone, Mail, MapPin, ShieldCheck, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-lg">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">Stack Academy</h3>
                <p className="text-xs text-blue-400 font-semibold">ستاك أكاديمي — مصر</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              المنصة التعليمية المصرية الأحدث للتعليم التفاعلي عن بُعد: من المرحلة الابتدائية حتى الثانوية العامة والأزهرية واللغات والجامعات.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {["فودافون كاش", "إنستاباي", "فوري", "Visa / Meeza", "كروت الشحن"].map((method) => (
                <span
                  key={method}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* Stages */}
          <div>
            <h4 className="text-white font-bold mb-4 text-base">المراحل الدراسية</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/courses?stage=thanawya" className="hover:text-blue-400 transition-colors">
                  الثانوية العامة المصرية
                </Link>
              </li>
              <li>
                <Link href="/courses?stage=prep" className="hover:text-blue-400 transition-colors">
                  المرحلة الإعدادية (1 - 3)
                </Link>
              </li>
              <li>
                <Link href="/courses?stage=primary" className="hover:text-blue-400 transition-colors">
                  المرحلة الابتدائية (4 - 6)
                </Link>
              </li>
              <li>
                <Link href="/courses?stage=azhar" className="hover:text-blue-400 transition-colors">
                  الثانوية الأزهرية
                </Link>
              </li>
              <li>
                <Link href="/courses?stage=universities" className="hover:text-blue-400 transition-colors">
                  الجامعات والبرمجة والمهارات
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-white font-bold mb-4 text-base">روابط سريعة</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/courses?bundle=true" className="hover:text-amber-400 transition-colors">
                  باقات التوفير 2026 🔥
                </Link>
              </li>
              <li>
                <Link href="/activate" className="hover:text-amber-400 transition-colors">
                  شحن كود / كارت السنتر
                </Link>
              </li>
              <li>
                <Link href="/live" className="hover:text-rose-400 transition-colors">
                  جداول البث المباشر
                </Link>
              </li>
              <li>
                <Link href="/teachers" className="hover:text-blue-400 transition-colors">
                  نخبة معلمي مصر
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-blue-400 transition-colors">
                  بوابة الطالب ومتابعة التقدم
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-white font-bold mb-4 text-base">تواصل معنا في مصر</h4>
            <div className="flex items-center gap-2.5 text-sm">
              <Phone className="w-4 h-4 text-blue-400 shrink-0" />
              <span dir="ltr">01063636663 / +20 109 342 1310</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <a
                href="https://wa.me/201063636663"
                target="_blank"
                rel="noreferrer"
                className="hover:text-emerald-400 transition-colors"
                dir="ltr"
              >
                WhatsApp: +20 106 363 6663
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <Mail className="w-4 h-4 text-blue-400 shrink-0" />
              <a href="mailto:mustafaelzoghby7@gmail.com" className="hover:text-blue-400">
                mustafaelzoghby7@gmail.com
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-sm">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
              <span>القاهرة والجيزة وجميع محافظات مصر 🇪🇬</span>
            </div>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-lg">
                <ShieldCheck className="w-4 h-4" />
                حماية كاملة للمحتوى والفيديوهات
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Stack Academy Egypt — جميع الحقوق محفوظة.</p>
          <p>
            تم التطوير والهندسة بواسطة{" "}
            <a
              href="https://mustafa-mahmoud.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="text-blue-400 hover:underline font-bold"
            >
              مصطفى محمود (Mustafa Mahmoud)
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
