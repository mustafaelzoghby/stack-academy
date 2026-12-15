"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  FileText,
  HelpCircle,
  MessageSquare,
  MonitorPlay,
  PlayCircle,
  Send,
  Sparkles,
} from "lucide-react";

interface CommentItem {
  id: string;
  content: string;
  createdAt: string | Date;
  user: { id: string; name: string; role: string };
}

interface LessonItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  durationMinutes: number;
  pdfTitle: string | null;
  pdfSummary: string | null;
  comments: CommentItem[];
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

export default function LearnPlayerClient({
  course,
  studentName,
  initialCompletedIds,
  initialProgressPercent,
}: {
  course: {
    id: string;
    slug: string;
    title: string;
    teacher: { name: string; specialty: string | null };
    modules: ModuleItem[];
    quizzes: QuizItem[];
  };
  studentName?: string;
  initialCompletedIds: string[];
  initialProgressPercent: number;
}) {
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const [activeLessonId, setActiveLessonId] = useState<string>(allLessons[0]?.id || "");
  const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedIds);
  const [progressPercent, setProgressPercent] = useState<number>(initialProgressPercent);
  const [activeTab, setActiveTab] = useState<"notes" | "qa" | "quizzes">("notes");
  const [commentsByLesson, setCommentsByLesson] = useState<Record<string, CommentItem[]>>(() => {
    const map: Record<string, CommentItem[]> = {};
    for (const l of allLessons) map[l.id] = l.comments || [];
    return map;
  });
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [boardMode, setBoardMode] = useState(false);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!focusRunning) return;
    const t = setInterval(() => {
      setFocusSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [focusRunning]);

  const activeIndex = allLessons.findIndex((l) => l.id === activeLessonId);
  const activeLesson = activeIndex >= 0 ? allLessons[activeIndex] : allLessons[0];
  const prevLesson = activeIndex > 0 ? allLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex >= 0 && activeIndex < allLessons.length - 1
      ? allLessons[activeIndex + 1]
      : null;
  const isCompleted = activeLesson ? completedIds.includes(activeLesson.id) : false;

  function handlePrintCertificate() {
    const win = window.open("", "_blank", "width=900,height=650");
    if (!win) return;
    win.document.write(`
      <html dir="rtl" lang="ar">
        <head>
          <title>شهادة إتمام - Stack Academy</title>
          <style>
            body { font-family: Tahoma, Arial, sans-serif; padding: 40px; background: #f8fafc; }
            .cert { border: 10px double #1e3a8a; background: #fff; padding: 50px; text-align: center; border-radius: 20px; }
            h1 { color: #1e3a8a; font-size: 34px; margin-bottom: 10px; }
            h2 { color: #d97706; font-size: 28px; margin: 20px 0; }
            p { font-size: 18px; color: #334155; line-height: 1.8; }
            .sig { margin-top: 40px; display: flex; justify-content: space-around; font-weight: bold; color: #0f172a; }
          </style>
        </head>
        <body>
          <div class="cert">
            <p><strong>STACK ACADEMY EGYPT • ستاك أكاديمي</strong></p>
            <h1>شهادة تقدير وإتمام كورس</h1>
            <p>تشهد منصة ستاك أكاديمي بأن الطالب / الطالبة:</p>
            <h2>${studentName || "طالب متفوق"}</h2>
            <p>قد أتم بنجاح جميع دروس ومتطلبات كورس:</p>
            <p><strong>${course.title}</strong></p>
            <div class="sig">
              <div>إشراف: ${course.teacher.name}</div>
              <div>التاريخ: ${new Date().toLocaleDateString("ar-EG")}</div>
            </div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  }

  async function toggleLessonComplete(lessonId: string) {
    const nextState = !completedIds.includes(lessonId);
    const res = await fetch(`/api/lessons/${lessonId}/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: nextState }),
    });
    const data = await res.json();
    if (res.ok) {
      setCompletedIds((prev) =>
        nextState ? [...new Set([...prev, lessonId])] : prev.filter((id) => id !== lessonId)
      );
      setProgressPercent(data.progressPercent);
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!activeLesson || !commentText.trim()) return;
    setPostingComment(true);
    try {
      const res = await fetch(`/api/lessons/${activeLesson.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText }),
      });
      const data = await res.json();
      if (res.ok && data.comment) {
        setCommentsByLesson((prev) => ({
          ...prev,
          [activeLesson.id]: [data.comment, ...(prev[activeLesson.id] || [])],
        }));
        setCommentText("");
      }
    } finally {
      setPostingComment(false);
    }
  }

  function handleSpeedChange(rate: number) {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  }

  function handlePrintNote() {
    if (!activeLesson) return;
    const win = window.open("", "_blank", "width=800,height=600");
    if (!win) return;
    win.document.write(`
      <html dir="rtl" lang="ar">
        <head>
          <title>${activeLesson.pdfTitle || activeLesson.title}</title>
          <style>
            body { font-family: Tahoma, Arial, sans-serif; padding: 40px; line-height: 1.9; color: #0f172a; }
            h1 { color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; }
            .box { background: #f8fafc; border: 1px solid #cbd5e1; padding: 20px; border-radius: 12px; white-space: pre-wrap; }
            .footer { margin-top: 30px; font-size: 12px; color: #64748b; }
          </style>
        </head>
        <body>
          <h1>Stack Academy | ${course.title}</h1>
          <h2>${activeLesson.pdfTitle || activeLesson.title}</h2>
          <p><strong>المعلم:</strong> ${course.teacher.name}</p>
          <div class="box">${activeLesson.pdfSummary || activeLesson.description}</div>
          <p class="footer">تم التصدير من منصة ستاك أكاديمي — مصر</p>
          <script>window.print();</script>
        </body>
      </html>
    `);
    win.document.close();
  }

  if (!activeLesson) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center">
        لا توجد دروس مضافة لهذا الكورس حتى الآن.
      </div>
    );
  }

  const lessonComments = commentsByLesson[activeLesson.id] || [];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Top Classroom Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white bg-slate-800 px-3 py-1.5 rounded-xl shrink-0"
          >
            <ArrowRight className="w-4 h-4" />
            العودة للكورس
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold truncate">{course.title}</h1>
            <p className="text-[11px] text-blue-400">{course.teacher.name}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Focus Pomodoro Timer */}
          <button
            type="button"
            onClick={() => setFocusRunning(!focusRunning)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
              focusRunning
                ? "bg-amber-400 text-slate-950 border-amber-300"
                : "bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
            }`}
            title="مؤقت التركيز للمذاكرة (Pomodoro)"
          >
            <Clock className="w-3.5 h-3.5" />
            <span dir="ltr" className="font-mono">
              {String(Math.floor(focusSeconds / 60)).padStart(2, "0")}:
              {String(focusSeconds % 60).padStart(2, "0")}
            </span>
            <span>{focusRunning ? "إيقاف" : "مؤقت تركيز"}</span>
          </button>

          {progressPercent >= 100 && (
            <button
              type="button"
              onClick={handlePrintCertificate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              <Award className="w-4 h-4" />
              شهادة الإتمام
            </button>
          )}

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-bold">نسبة الإنجاز:</span>
            <div className="w-24 h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-emerald-400 to-blue-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-black text-emerald-400">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Video & Tabs Column */}
        <div className="lg:col-span-8 xl:col-span-9 p-4 sm:p-6 space-y-6">
          {/* Video Container */}
          <div className="rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-2xl">
            <div className="aspect-video bg-black relative">
              {boardMode ? (
                <div className="w-full h-full bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 p-8 flex flex-col justify-between overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-blue-600/30 border border-blue-400/30 text-blue-200 text-xs font-bold">
                      السبورة الذكية التفاعلية
                    </span>
                    <span className="text-xs text-slate-400">{course.teacher.name}</span>
                  </div>
                  <div className="my-auto max-w-2xl mx-auto space-y-3 text-center">
                    <h3 className="text-xl sm:text-2xl font-black text-amber-300">
                      {activeLesson.pdfTitle || activeLesson.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-200 leading-loose whitespace-pre-wrap bg-white/5 border border-white/10 rounded-2xl p-6 text-right">
                      {activeLesson.pdfSummary || activeLesson.description}
                    </p>
                  </div>
                  <div className="text-center text-[11px] text-slate-400">
                    اضغط على &quot;وضع الفيديو&quot; للعودة لشرح الفيديو في أي وقت
                  </div>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  key={activeLesson.id}
                  src={activeLesson.videoUrl}
                  controls
                  className="w-full h-full"
                />
              )}
            </div>

            {/* Video Toolbar */}
            <div className="bg-slate-900 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-white">
                  {activeLesson.title}
                </h2>
                <p className="text-xs text-slate-400">{activeLesson.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBoardMode(!boardMode)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-blue-300 border border-slate-700 cursor-pointer"
                >
                  <MonitorPlay className="w-4 h-4" />
                  {boardMode ? "وضع الفيديو" : "السبورة التفاعلية"}
                </button>

                <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                  {[1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => handleSpeedChange(rate)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        playbackRate === rate
                          ? "bg-blue-600 text-white"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => toggleLessonComplete(activeLesson.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isCompleted ? "تم إكمال الحصة ✓" : "تحديد كـ مكتملة"}
                </button>
              </div>
            </div>

            {/* Prev / Next Lesson Bar */}
            <div className="bg-slate-950 px-5 py-2.5 border-t border-slate-800 flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white disabled:opacity-30 font-bold cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                الحصة السابقة
              </button>
              <span className="text-slate-500 font-bold">
                حصة {activeIndex + 1} من {allLessons.length}
              </span>
              <button
                type="button"
                disabled={!nextLesson}
                onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 disabled:opacity-30 font-bold cursor-pointer"
              >
                الحصة التالية
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Lesson Tabs */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
            <div className="flex border-b border-slate-800 overflow-x-auto">
              <button
                onClick={() => setActiveTab("notes")}
                className={`px-5 py-3.5 text-xs sm:text-sm font-extrabold flex items-center gap-2 border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTab === "notes"
                    ? "border-blue-500 text-blue-400 bg-slate-800/50"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <FileText className="w-4 h-4" />
                المذكرة والملخص (PDF)
              </button>
              <button
                onClick={() => setActiveTab("qa")}
                className={`px-5 py-3.5 text-xs sm:text-sm font-extrabold flex items-center gap-2 border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTab === "qa"
                    ? "border-blue-500 text-blue-400 bg-slate-800/50"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                اسأل المعلم ({lessonComments.length})
              </button>
              <button
                onClick={() => setActiveTab("quizzes")}
                className={`px-5 py-3.5 text-xs sm:text-sm font-extrabold flex items-center gap-2 border-b-2 transition-colors cursor-pointer shrink-0 ${
                  activeTab === "quizzes"
                    ? "border-blue-500 text-blue-400 bg-slate-800/50"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                امتحانات الكورس ({course.quizzes.length})
              </button>
            </div>

            <div className="p-6">
              {activeTab === "notes" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        دوسية وملخص الدرس
                      </span>
                      <h3 className="text-lg font-extrabold text-white mt-0.5">
                        {activeLesson.pdfTitle || `ملخص ${activeLesson.title}`}
                      </h3>
                    </div>
                    <button
                      onClick={handlePrintNote}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      تحميل / طباعة المذكرة PDF
                    </button>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-slate-200 leading-loose whitespace-pre-wrap">
                    {activeLesson.pdfSummary || activeLesson.description}
                  </div>
                </div>
              )}

              {activeTab === "qa" && (
                <div className="space-y-5">
                  <form onSubmit={handleAddComment} className="flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="اكتب سؤالك للمعلم حول هذه الجزئية من الدرس..."
                      className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={postingComment}
                      className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      إرسال
                    </button>
                  </form>

                  <div className="space-y-3">
                    {lessonComments.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">
                        لا توجد أسئلة على هذا الدرس بعد. كن أول من يسأل!
                      </p>
                    ) : (
                      lessonComments.map((c) => (
                        <div
                          key={c.id}
                          className={`p-4 rounded-2xl border ${
                            c.user.role === "TEACHER"
                              ? "bg-blue-950/50 border-blue-800/70"
                              : "bg-slate-950 border-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-extrabold text-white flex items-center gap-2">
                              {c.user.name}
                              {c.user.role === "TEACHER" && (
                                <span className="px-2 py-0.5 rounded-full bg-blue-600 text-[10px]">
                                  المعلم
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {new Date(c.createdAt).toLocaleDateString("ar-EG")}
                            </span>
                          </div>
                          <p className="text-sm text-slate-200 leading-relaxed">{c.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === "quizzes" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {course.quizzes.length === 0 ? (
                    <p className="text-xs text-slate-400">لا توجد امتحانات مضافة حالياً.</p>
                  ) : (
                    course.quizzes.map((q) => (
                      <div
                        key={q.id}
                        className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <h4 className="text-sm font-extrabold text-white">{q.title}</h4>
                          <p className="text-xs text-slate-400 mt-1">
                            {q._count.questions} أسئلة • {q.timeLimitMinutes} دقيقة
                          </p>
                        </div>
                        <Link
                          href={`/quizzes/${q.id}`}
                          className="py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold text-center"
                        >
                          ابدأ الامتحان الآن
                        </Link>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Curriculum */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-slate-900 border-r border-slate-800 p-4 space-y-5 lg:min-h-[calc(100vh-56px)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-white">محتوى الكورس</h2>
            <span className="text-xs text-slate-400">
              {completedIds.length} / {allLessons.length} مكتملة
            </span>
          </div>

          <div className="space-y-4">
            {course.modules.map((mod) => (
              <div key={mod.id} className="space-y-2">
                <p className="text-xs font-extrabold text-blue-300 px-2">{mod.title}</p>
                <div className="space-y-1.5">
                  {mod.lessons.map((lesson) => {
                    const active = lesson.id === activeLesson.id;
                    const done = completedIds.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => setActiveLessonId(lesson.id)}
                        className={`w-full p-3 rounded-xl text-right flex items-start gap-2.5 transition-all cursor-pointer ${
                          active
                            ? "bg-blue-600 text-white shadow-md"
                            : "bg-slate-950/70 hover:bg-slate-800 text-slate-300"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              active ? "text-white" : "text-emerald-400"
                            }`}
                          />
                        ) : active ? (
                          <PlayCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-300" />
                        ) : (
                          <Circle className="w-4 h-4 mt-0.5 shrink-0 text-slate-600" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold leading-snug">{lesson.title}</p>
                          <p
                            className={`text-[10px] mt-1 ${
                              active ? "text-blue-100" : "text-slate-500"
                            }`}
                          >
                            {lesson.durationMinutes} دقيقة
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
