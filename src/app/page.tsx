import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  CreditCard,
  FileText,
  Globe,
  GraduationCap,
  Landmark,
  PlayCircle,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Users,
  Video,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";
import HomeInteractiveCourses from "@/components/HomeInteractiveCourses";

export const dynamic = "force-dynamic";

const STAGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap,
  BookOpen,
  Sparkles,
  Landmark,
  Globe,
  Code2,
};

export default async function HomePage() {
  await ensureSeeded();

  const [stages, courses, teachers, liveSessions] = await Promise.all([
    prisma.stage.findMany({
      orderBy: { order: "asc" },
      include: { _count: { select: { courses: true } } },
    }),
    prisma.course.findMany({
      include: {
        stage: true,
        subject: true,
        teacher: {
          select: { id: true, name: true, specialty: true },
        },
        _count: { select: { modules: true, quizzes: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { studentsCount: "desc" }],
    }),
    prisma.user.findMany({
      where: { role: "TEACHER" },
      select: {
        id: true,
        name: true,
        specialty: true,
        yearsExp: true,
        rating: true,
        governorate: true,
        _count: { select: { taughtCourses: true } },
      },
      orderBy: { rating: "desc" },
      take: 6,
    }),
    prisma.liveSession.findMany({
      where: { status: { in: ["LIVE", "UPCOMING"] } },
      include: { teacher: { select: { name: true, specialty: true } } },
      orderBy: [{ status: "asc" }, { scheduledAt: "asc" }],
      take: 3,
    }),
  ]);

  const activeLive = liveSessions.find((s) => s.status === "LIVE");

  return (
    <div className="space-y-20 pb-10">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/25 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Hero Right Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs sm:text-sm font-bold text-amber-300">
                <Sparkles className="w-4 h-4" />
                <span>المنصة التعليمية الأولى في مصر • نظام 2026 المطور</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-[1.2] tracking-tight">
                طريقك للتفوق في{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-yellow-200 to-blue-300">
                  Stack Academy
                </span>{" "}
                يبدأ من هنا 🇪🇬
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                منصة مصرية متكاملة تجمع أقوى معلمي الجمهورية في{" "}
                <strong className="text-white">الثانوية العامة، الإعدادي، الابتدائي، الأزهر، والجامعات</strong>.
                حصص بجودة 4K، بث مباشر تفاعلي، مذكرات PDF، بنوك أسئلة بالذكاء، ودفع مرن بفودافون كاش وإنستاباي وأكواد السناتر.
              </p>

              {/* Quick Search Bar */}
              <form
                action="/courses"
                method="GET"
                className="flex flex-col sm:flex-row gap-2.5 max-w-2xl bg-white/10 p-2 rounded-2xl border border-white/15 backdrop-blur-md"
              >
                <div className="flex-1 flex items-center gap-2 px-3">
                  <Search className="w-5 h-5 text-slate-300 shrink-0" />
                  <input
                    type="text"
                    name="q"
                    placeholder="ابحث عن مادة، اسم مدرس، أو كورس (فيزياء، عربي، Next.js...)"
                    className="w-full bg-transparent text-white placeholder:text-slate-300 text-sm focus:outline-none py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition-all shrink-0 cursor-pointer"
                >
                  ابحث الآن
                </button>
              </form>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm shadow-lg shadow-blue-600/30 transition-all"
                >
                  <PlayCircle className="w-5 h-5" />
                  تصفح جميع الكورسات
                </Link>
                <Link
                  href="/activate"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-sm backdrop-blur-md transition-all"
                >
                  <Ticket className="w-5 h-5 text-amber-300" />
                  شحن كود / كارت السنتر
                </Link>
              </div>

              {/* Trust Stats */}
              <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg border-t border-white/10">
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-white">+120K</p>
                  <p className="text-xs text-slate-400 font-medium">طالب وطالبة في مصر</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-amber-300">+180</p>
                  <p className="text-xs text-slate-400 font-medium">معلم وخبير معتمد</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-emerald-400">98.4%</p>
                  <p className="text-xs text-slate-400 font-medium">نسبة رضا ونجاح</p>
                </div>
              </div>
            </div>

            {/* Hero Left Spotlight Card */}
            <div className="lg:col-span-5">
              <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl space-y-5">
                {activeLive ? (
                  <div className="flex items-center justify-between bg-rose-500/20 border border-rose-400/40 rounded-2xl px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500" />
                      </span>
                      <div>
                        <p className="text-xs font-extrabold text-rose-200">بث مباشر شغال الآن</p>
                        <p className="text-xs text-white font-bold line-clamp-1">
                          {activeLive.teacher.name} • {activeLive.viewersCount} طالب
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/live"
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shrink-0"
                    >
                      ادخل البث
                    </Link>
                  </div>
                ) : null}

                <div className="space-y-3">
                  <p className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                    لوحة الاختصارات الذكية
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/courses?bundle=true"
                      className="p-4 rounded-2xl bg-slate-900/70 hover:bg-slate-900 border border-white/10 transition-all group"
                    >
                      <Award className="w-7 h-7 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
                      <h3 className="text-sm font-extrabold text-white">باقات التوفير</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">خصم يصل لـ 45%</p>
                    </Link>

                    <Link
                      href="/activate"
                      className="p-4 rounded-2xl bg-slate-900/70 hover:bg-slate-900 border border-white/10 transition-all group"
                    >
                      <Ticket className="w-7 h-7 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                      <h3 className="text-sm font-extrabold text-white">تفعيل الكروت</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">كود الكورس أو الرصيد</p>
                    </Link>

                    <Link
                      href="/live"
                      className="p-4 rounded-2xl bg-slate-900/70 hover:bg-slate-900 border border-white/10 transition-all group"
                    >
                      <Radio className="w-7 h-7 text-rose-400 mb-2 group-hover:scale-110 transition-transform" />
                      <h3 className="text-sm font-extrabold text-white">حصص لايف</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">تفاعل مباشر مع المعلم</p>
                    </Link>

                    <Link
                      href="/login"
                      className="p-4 rounded-2xl bg-slate-900/70 hover:bg-slate-900 border border-white/10 transition-all group"
                    >
                      <GraduationCap className="w-7 h-7 text-sky-400 mb-2 group-hover:scale-110 transition-transform" />
                      <h3 className="text-sm font-extrabold text-white">تجربة المنصة</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">دخول بضغطة واحدة</p>
                    </Link>
                  </div>
                </div>

                <div className="bg-gradient-to-l from-blue-600/30 to-indigo-600/30 border border-blue-400/30 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-amber-300">جاهز للاختبار؟</p>
                    <p className="text-sm font-extrabold text-white mt-0.5">
                      امتحانات نظام التابلت بتصحيح فوري
                    </p>
                  </div>
                  <Link
                    href="/exams"
                    className="px-4 py-2 rounded-xl bg-white text-slate-950 font-extrabold text-xs hover:bg-amber-300 transition-colors shrink-0"
                  >
                    بنك الامتحانات
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EDUCATIONAL STAGES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              المراحل الدراسية في مصر
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              اختر مرحلتك الدراسية وابدأ التفوق
            </h2>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            عرض كل التخصصات
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {stages.map((stage) => {
            const Icon = STAGE_ICONS[stage.icon] || BookOpen;
            return (
              <Link
                key={stage.id}
                href={`/courses?stage=${stage.slug}`}
                className="group relative bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stage.color} flex items-center justify-center text-white shadow-md mb-4 group-hover:scale-110 transition-transform`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {stage.name}
                </h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  {stage.subtitle}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500">
                  <span>{stage._count.courses} كورسات متاحة</span>
                  <span className="text-blue-600 flex items-center gap-1">
                    استكشف
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* INTERACTIVE COURSES & BUNDLES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              مختارات ستاك أكاديمي 2026
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              أقوى الكورسات وباقات التوفير
            </h2>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            تصفح الكتالوج الكامل ({courses.length})
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <HomeInteractiveCourses courses={courses} stages={stages} />
      </section>

      {/* WHY STACK ACADEMY & LMS FEATURES */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-extrabold text-amber-300 bg-amber-400/15 border border-amber-400/30 px-3 py-1 rounded-full">
              ليه ستاك أكاديمي أقوى منصة في مصر؟
            </span>
            <h2 className="text-2xl sm:text-4xl font-black">
              تجربة تعلم احترافية متكاملة في مكان واحد
            </h2>
            <p className="text-sm text-slate-400">
              صممنا كل أداة لمساعدة الطالب المصري على الفهم، التطبيق، والمنافسة على المراكز الأولى.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Video,
                color: "text-blue-400 bg-blue-500/15",
                title: "مشغل حصص ذكي",
                desc: "جودة عالية مع التحكم في السرعة، تتبع نسبة الإنجاز، وأسئلة مباشرة أسفل كل فيديو.",
              },
              {
                icon: FileText,
                color: "text-emerald-400 bg-emerald-500/15",
                title: "مذكرات ودوسيات PDF",
                desc: "ملخصات ذهنية، بوسترات معادلات، وبنوك أسئلة منسقة وجاهزة للتحميل والطباعة.",
              },
              {
                icon: CheckCircle2,
                color: "text-amber-400 bg-amber-500/15",
                title: "امتحانات بابل شيت فورية",
                desc: "اختبارات موقوتة بنظام التابلت مع تصحيح تلقائي وشرح سبب كل إجابة صحيحة.",
              },
              {
                icon: CreditCard,
                color: "text-purple-400 bg-purple-500/15",
                title: "دفع مصري 100% + أكواد",
                desc: "اشترك عبر فودافون كاش، إنستاباي، فوري، الفيزا، أو بكروت الشحن من السناتر.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-6 space-y-3 hover:border-blue-500/50 transition-colors"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-extrabold text-white">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOP TEACHERS IN EGYPT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full">
              نخبة معلمي مصر
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              تعلّم مع أشهر أساتذة الجمهورية
            </h2>
          </div>
          <Link
            href="/teachers"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700"
          >
            كل المدرسين ({teachers.length})
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {teachers.map((teacher) => (
            <Link
              key={teacher.id}
              href={`/courses?teacherId=${teacher.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all flex items-start gap-4 group"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-xl flex items-center justify-center shrink-0 shadow-md">
                {teacher.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                    {teacher.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full shrink-0">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {teacher.rating}
                  </span>
                </div>
                <p className="text-xs font-bold text-blue-600">{teacher.specialty}</p>
                <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    خبرة {teacher.yearsExp} سنة
                  </span>
                  <span>• {teacher._count.taughtCourses} كورسات</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ACTIVATION CARD BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-amber-500 via-amber-400 to-yellow-400 text-slate-950 p-8 sm:p-12 shadow-xl">
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 text-amber-300 text-xs font-extrabold">
                <ShieldCheck className="w-4 h-4" />
                نظام كروت وأكواد الشحن السريع
              </span>
              <h2 className="text-2xl sm:text-4xl font-black">
                معاك كارت أو كود سنتر؟ فعّل حصصك في ثانيتين!
              </h2>
              <p className="text-sm sm:text-base text-slate-800 font-semibold leading-relaxed">
                أدخل كود البطاقة المكون من حروف وأرقام لفتح الكورس فوراً أو شحن رصيد محفظتك في ستاك أكاديمي بدون انتظار.
              </p>
            </div>
            <Link
              href="/activate"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-extrabold text-base shadow-xl transition-all shrink-0"
            >
              <Ticket className="w-5 h-5 text-amber-400" />
              فعّل الكود الآن
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
