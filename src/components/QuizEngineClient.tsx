"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Clock, RotateCcw, XCircle, ArrowRight } from "lucide-react";

interface QuestionItem {
  id: string;
  text: string;
  options: string[];
}

interface BreakdownItem {
  questionId: string;
  text: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

interface QuizResult {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  passingScore: number;
  breakdown: BreakdownItem[];
}

export default function QuizEngineClient({
  quiz,
}: {
  quiz: {
    id: string;
    title: string;
    description: string;
    timeLimitMinutes: number;
    passingScore: number;
    course: { slug: string; title: string; teacher: { name: string } };
    questions: QuestionItem[];
  };
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(quiz.timeLimitMinutes * 60);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);

  useEffect(() => {
    if (result) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [result]);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/quizzes/${quiz.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1.5">
          <Link
            href={`/courses/${quiz.course.slug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-400 hover:underline"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            {quiz.course.title}
          </Link>
          <h1 className="text-xl sm:text-2xl font-black">{quiz.title}</h1>
          <p className="text-xs text-slate-300">{quiz.description}</p>
        </div>

        <div className="flex items-center gap-3 bg-slate-800 px-4 py-3 rounded-2xl border border-slate-700">
          <Clock className="w-5 h-5 text-amber-400" />
          <div className="text-left" dir="ltr">
            <p className="text-[10px] text-slate-400 font-bold">TIME LEFT</p>
            <p className="text-lg font-mono font-black text-white">
              {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>

      {/* Result Mode */}
      {result ? (
        <div className="space-y-6">
          <div
            className={`rounded-3xl p-8 border-2 text-center space-y-4 ${
              result.passed
                ? "bg-emerald-50 border-emerald-300"
                : "bg-amber-50 border-amber-300"
            }`}
          >
            <div className="w-16 h-16 rounded-2xl mx-auto bg-white shadow-md flex items-center justify-center">
              <Award
                className={`w-9 h-9 ${result.passed ? "text-emerald-600" : "text-amber-600"}`}
              />
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              {result.passed ? "ممتاز! تم اجتياز الاختبار بنجاح 🎉" : "حاول مرة أخرى لتحسين مستواك"}
            </h2>
            <p className="text-4xl font-black text-blue-700">
              {result.score} / {result.total}{" "}
              <span className="text-xl text-slate-600">({result.percentage}%)</span>
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setResult(null);
                  setAnswers({});
                  setSecondsLeft(quiz.timeLimitMinutes * 60);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                إعادة الاختبار
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
              >
                لوحة الطالب
              </Link>
            </div>
          </div>

          {/* Breakdown with Explanations */}
          <div className="space-y-4">
            <h3 className="text-lg font-black text-slate-900">التصحيح النموذجي والشرح</h3>
            {result.breakdown.map((item, idx) => (
              <div
                key={item.questionId}
                className={`bg-white rounded-2xl border p-6 space-y-3 ${
                  item.isCorrect ? "border-emerald-200" : "border-rose-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-extrabold text-sm text-slate-900">
                    س{idx + 1}: {item.text}
                  </p>
                  {item.isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
                      <CheckCircle2 className="w-4 h-4" /> صحيح
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full shrink-0">
                      <XCircle className="w-4 h-4" /> خطأ
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {item.options.map((opt, optIdx) => {
                    const isRight = optIdx === item.correctIndex;
                    const isChosen = optIdx === item.selectedIndex;
                    return (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-xl border font-bold ${
                          isRight
                            ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                            : isChosen
                            ? "bg-rose-50 border-rose-400 text-rose-900"
                            : "bg-slate-50 border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt}
                      </div>
                    );
                  })}
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 font-semibold">
                  <strong>التفسير العلمي:</strong> {item.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Taking Quiz Mode */
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between text-xs font-bold text-slate-600">
            <span>
              تمت الإجابة على {answeredCount} من {quiz.questions.length} أسئلة
            </span>
            <span>درجة النجاح: {quiz.passingScore}%</span>
          </div>

          {quiz.questions.map((q, qIndex) => (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
            >
              <h2 className="text-base font-extrabold text-slate-900">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-100 text-blue-700 text-xs font-black ml-2">
                  {qIndex + 1}
                </span>
                {q.text}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  return (
                    <button
                      type="button"
                      key={optIdx}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`p-4 rounded-xl border text-right text-sm font-bold transition-all cursor-pointer ${
                        selected
                          ? "border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20"
                          : "border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-base shadow-xl cursor-pointer disabled:opacity-50"
          >
            {submitting ? "جاري تصحيح الامتحان..." : "تسليم الإجابات وعرض النتيجة فوراً"}
          </button>
        </div>
      )}
    </div>
  );
}
