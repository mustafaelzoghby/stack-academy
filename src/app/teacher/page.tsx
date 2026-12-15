"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  DollarSign,
  FilePlus2,
  HelpCircle,
  PlusCircle,
  Radio,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatEGP } from "@/lib/utils";

interface TeacherDashboardData {
  user: { id: string; name: string; specialty: string | null };
  stats: {
    coursesCount: number;
    totalStudents: number;
    estimatedRevenue: number;
    liveCount: number;
  };
  courses: {
    id: string;
    slug: string;
    title: string;
    price: number;
    discountPrice: number | null;
    studentsCount: number;
    stage: { name: string };
    subject: { name: string };
    modules: { id: string; title: string; lessons: { id: string; title: string }[] }[];
    quizzes: { id: string; title: string }[];
  }[];
  stages: { id: string; name: string }[];
  subjects: { id: string; name: string; stageId: string }[];
  liveSessions: { id: string; title: string; status: string; scheduledAt: string }[];
}

export default function TeacherStudioPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"courses" | "create-course" | "add-lesson" | "add-quiz" | "live">("courses");
  const [statusMsg, setStatusMsg] = useState("");

  // Create Course state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [price, setPrice] = useState("450");
  const [stageId, setStageId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [firstLessonTitle, setFirstLessonTitle] = useState("");

  // Add Lesson state
  const [targetCourseId, setTargetCourseId] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDesc, setLessonDesc] = useState("");
  const [pdfSummary, setPdfSummary] = useState("");

  // Add Quiz state
  const [quizCourseId, setQuizCourseId] = useState("");
  const [quizTitle, setQuizTitle] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [opt1, setOpt1] = useState("");
  const [opt2, setOpt2] = useState("");
  const [opt3, setOpt3] = useState("");
  const [opt4, setOpt4] = useState("");
  const [correctIndex, setCorrectIndex] = useState("0");

  // Schedule Live state
  const [liveTitle, setLiveTitle] = useState("");
  const [liveTopic, setLiveTopic] = useState("");
  const [liveStatus, setLiveStatus] = useState("LIVE");

  const loadTeacherData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/teacher/dashboard", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        router.push("/login?redirect=/teacher");
        return;
      }
      if (res.ok) {
        const json: TeacherDashboardData = await res.json();
        setData(json);
        if (json.stages[0] && !stageId) setStageId(json.stages[0].id);
        if (json.subjects[0] && !subjectId) setSubjectId(json.subjects[0].id);
        if (json.courses[0]) {
          if (!targetCourseId) setTargetCourseId(json.courses[0].id);
          if (!quizCourseId) setQuizCourseId(json.courses[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [router, stageId, subjectId, targetCourseId, quizCourseId]);

  useEffect(() => {
    if (!authLoading) {
      if (!user || (user.role !== "TEACHER" && user.role !== "ADMIN")) {
        router.push("/login?redirect=/teacher");
      } else {
        loadTeacherData();
      }
    }
  }, [authLoading, user, loadTeacherData, router]);

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle,
        price: Number(price),
        stageId,
        subjectId,
        firstLessonTitle,
      }),
    });
    if (res.ok) {
      setStatusMsg("تم نشر الكورس الجديد بنجاح!");
      setTitle("");
      setSubtitle("");
      setFirstLessonTitle("");
      await loadTeacherData();
      setActiveTab("courses");
    }
  }

  async function handleAddLesson(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/teacher/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ADD_LESSON",
        courseId: targetCourseId,
        lessonTitle,
        description: lessonDesc,
        pdfSummary,
      }),
    });
    if (res.ok) {
      setStatusMsg("تمت إضافة الحصة والمذكرة بنجاح!");
      setLessonTitle("");
      setLessonDesc("");
      setPdfSummary("");
      await loadTeacherData();
    }
  }

  async function handleAddQuiz(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/teacher/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ADD_QUIZ",
        courseId: quizCourseId,
        title: quizTitle,
        questionText,
        options: [opt1, opt2, opt3, opt4],
        correctIndex: Number(correctIndex),
      }),
    });
    if (res.ok) {
      setStatusMsg("تم إنشاء الاختبار التفاعلي وإضافته للكورس!");
      setQuizTitle("");
      setQuestionText("");
      setOpt1("");
      setOpt2("");
      setOpt3("");
      setOpt4("");
      await loadTeacherData();
    }
  }

  async function handleCreateLive(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");
    const res = await fetch("/api/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: liveTitle,
        roomTopic: liveTopic,
        status: liveStatus,
      }),
    });
    if (res.ok) {
      setStatusMsg("تم فتح/جدولة قاعة البث المباشر بنجاح!");
      setLiveTitle("");
      setLiveTopic("");
      await loadTeacherData();
    }
  }

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 font-bold">
        جاري تحميل استوديو المعلم...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Studio Header */}
      <div className="bg-gradient-to-l from-indigo-950 via-blue-950 to-slate-900 text-white rounded-3xl p-8 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold text-amber-300 bg-amber-400/15 px-3 py-1 rounded-full">
            استوديو المعلم • Stack Academy
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-2">مرحباً، {data.user.name}</h1>
          <p className="text-xs text-blue-200 mt-1">{data.user.specialty}</p>
        </div>

        <Link
          href="/live"
          className="px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-2"
        >
          <Radio className="w-4 h-4" />
          فتح قاعة البث المباشر
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{data.stats.coursesCount}</p>
            <p className="text-xs text-slate-500 font-bold">كورساتك المنشورة</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">
              {data.stats.totalStudents.toLocaleString("ar-EG")}
            </p>
            <p className="text-xs text-slate-500 font-bold">إجمالي الطلاب</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">
              {formatEGP(data.stats.estimatedRevenue)}
            </p>
            <p className="text-xs text-slate-500 font-bold">عائد الاشتراكات</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{data.stats.liveCount}</p>
            <p className="text-xs text-slate-500 font-bold">حصص لايف</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "courses", label: "كورساتي", icon: BookOpen },
          { id: "create-course", label: "إنشاء كورس جديد", icon: PlusCircle },
          { id: "add-lesson", label: "إضافة حصة ومذكرة", icon: FilePlus2 },
          { id: "add-quiz", label: "إضافة امتحان تفاعلي", icon: HelpCircle },
          { id: "live", label: "جدولة بث مباشر", icon: Radio },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as typeof activeTab);
              setStatusMsg("");
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === tab.id
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-800">
          {statusMsg}
        </div>
      )}

      {/* Tab Content */}
      {activeTab === "courses" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.courses.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-blue-600">
                    {c.stage.name} • {c.subject.name}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 mt-1">{c.title}</h3>
                </div>
                <span className="text-sm font-black text-emerald-700">
                  {formatEGP(c.discountPrice ?? c.price)}
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500 font-bold">
                <span>{c.modules.length} وحدات</span>
                <span>{c.modules.reduce((a, m) => a + m.lessons.length, 0)} حصص</span>
                <span>{c.quizzes.length} امتحانات</span>
                <span>{c.studentsCount} طالب</span>
              </div>
              <div className="flex gap-2 pt-2">
                <Link
                  href={`/learn/${c.slug}`}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  معاينة قاعة الدرس
                </Link>
                <Link
                  href={`/courses/${c.slug}`}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  صفحة الكورس
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "create-course" && (
        <form
          onSubmit={handleCreateCourse}
          className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 max-w-2xl"
        >
          <h2 className="text-lg font-black text-slate-900">إطلاق كورس جديد على المنصة</h2>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان الكورس (مثال: المراجعة النهائية في الفيزياء)"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <input
            type="text"
            required
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="وصف مختصر للكورس"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              className="px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
            >
              {data.stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold"
            >
              {data.subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="السعر (ج.م)"
              className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
            />
          </div>
          <input
            type="text"
            value={firstLessonTitle}
            onChange={(e) => setFirstLessonTitle(e.target.value)}
            placeholder="عنوان الدرس الأول المجاني"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold cursor-pointer"
          >
            نشر الكورس الآن
          </button>
        </form>
      )}

      {activeTab === "add-lesson" && (
        <form
          onSubmit={handleAddLesson}
          className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 max-w-2xl"
        >
          <h2 className="text-lg font-black text-slate-900">إضافة حصة فيديو ومذكرة PDF</h2>
          <select
            value={targetCourseId}
            onChange={(e) => setTargetCourseId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
          >
            {data.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={lessonTitle}
            onChange={(e) => setLessonTitle(e.target.value)}
            placeholder="عنوان الحصة"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <input
            type="text"
            value={lessonDesc}
            onChange={(e) => setLessonDesc(e.target.value)}
            placeholder="وصف الحصة"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <textarea
            rows={4}
            value={pdfSummary}
            onChange={(e) => setPdfSummary(e.target.value)}
            placeholder="محتوى ملخص المذكرة (PDF Notes) القابل للتحميل والطباعة..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold cursor-pointer"
          >
            حفظ وإضافة الحصة
          </button>
        </form>
      )}

      {activeTab === "add-quiz" && (
        <form
          onSubmit={handleAddQuiz}
          className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 max-w-2xl"
        >
          <h2 className="text-lg font-black text-slate-900">إنشاء امتحان إلكتروني جديد</h2>
          <select
            value={quizCourseId}
            onChange={(e) => setQuizCourseId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
          >
            {data.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={quizTitle}
            onChange={(e) => setQuizTitle(e.target.value)}
            placeholder="عنوان الامتحان"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <input
            type="text"
            required
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="نص السؤال الأول"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={opt1}
              onChange={(e) => setOpt1(e.target.value)}
              placeholder="الاختيار الأول"
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
            />
            <input
              type="text"
              required
              value={opt2}
              onChange={(e) => setOpt2(e.target.value)}
              placeholder="الاختيار الثاني"
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
            />
            <input
              type="text"
              required
              value={opt3}
              onChange={(e) => setOpt3(e.target.value)}
              placeholder="الاختيار الثالث"
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
            />
            <input
              type="text"
              required
              value={opt4}
              onChange={(e) => setOpt4(e.target.value)}
              placeholder="الاختيار الرابع"
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
            />
          </div>
          <select
            value={correctIndex}
            onChange={(e) => setCorrectIndex(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
          >
            <option value="0">الإجابة الصحيحة: الاختيار الأول</option>
            <option value="1">الإجابة الصحيحة: الاختيار الثاني</option>
            <option value="2">الإجابة الصحيحة: الاختيار الثالث</option>
            <option value="3">الإجابة الصحيحة: الاختيار الرابع</option>
          </select>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold cursor-pointer"
          >
            حفظ الامتحان
          </button>
        </form>
      )}

      {activeTab === "live" && (
        <form
          onSubmit={handleCreateLive}
          className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 max-w-2xl"
        >
          <h2 className="text-lg font-black text-slate-900">جدولة أو بدء بث مباشر</h2>
          <input
            type="text"
            required
            value={liveTitle}
            onChange={(e) => setLiveTitle(e.target.value)}
            placeholder="عنوان الحصة اللايف"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <input
            type="text"
            required
            value={liveTopic}
            onChange={(e) => setLiveTopic(e.target.value)}
            placeholder="الموضوع العلمي (مثال: الفصل الثاني المغناطيسية)"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
          />
          <select
            value={liveStatus}
            onChange={(e) => setLiveStatus(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
          >
            <option value="LIVE">بدء البث المباشر الآن</option>
            <option value="UPCOMING">جدولة لبث قادم</option>
          </select>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-extrabold cursor-pointer"
          >
            إطلاق البث المباشر
          </button>
        </form>
      )}
    </div>
  );
}
