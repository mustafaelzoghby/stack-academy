"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Hand, MessageCircle, Radio, Send, Users, Video } from "lucide-react";

interface LiveItem {
  id: string;
  title: string;
  description: string;
  scheduledAt: string | Date;
  durationMinutes: number;
  status: string;
  viewersCount: number;
  roomTopic: string;
  teacher: { id: string; name: string; specialty: string | null };
  course: { slug: string; title: string } | null;
}

export default function LiveClassroomClient({ sessions }: { sessions: LiveItem[] }) {
  const liveNow = sessions.find((s) => s.status === "LIVE") || sessions[0];
  const [selectedRoom, setSelectedRoom] = useState<LiveItem | undefined>(liveNow);
  const [raisedHand, setRaisedHand] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [messages, setMessages] = useState([
    { sender: "م. أحمد المنشاوي", role: "TEACHER", text: "أهلاً بكم يا أبطال ثانوية 2026! جاهزين لحل مسائل كيرشوف؟" },
    { sender: "عمر خالد (القاهرة)", role: "STUDENT", text: "جاهزين يا هندسة! الصوت والصورة واضحين جداً." },
    { sender: "مريم طارق (الإسكندرية)", role: "STUDENT", text: "ممكن نراجع مسألة قراءة الفولتميتر بعد قانون أوم؟" },
  ]);

  function sendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatMsg.trim()) return;
    setMessages((prev) => [
      ...prev,
      { sender: "أنت", role: "STUDENT", text: chatMsg.trim() },
    ]);
    setChatMsg("");
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="bg-gradient-to-l from-rose-950 via-slate-900 to-blue-950 text-white rounded-3xl p-8 flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-extrabold">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            قاعات البث المباشر التفاعلية
          </span>
          <h1 className="text-2xl sm:text-4xl font-black">الحصص المباشرة مع نخبة معلمي مصر</h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            احضر الحصص اللايف، ارفع يدك، واسأل المدرس مباشرة على السبورة الذكية.
          </p>
        </div>
        <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-3 text-center">
          <p className="text-2xl font-black text-amber-300">{sessions.length}</p>
          <p className="text-xs text-slate-300 font-bold">بث مجدول ونشط</p>
        </div>
      </div>

      {/* Active Interactive Live Room */}
      {selectedRoom && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-slate-950 text-white rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
            <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-full bg-rose-600 text-[11px] font-extrabold flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5" />
                  {selectedRoom.status === "LIVE" ? "مباشر الآن" : "معاينة القاعة"}
                </span>
                <h2 className="text-sm sm:text-base font-extrabold">{selectedRoom.title}</h2>
              </div>
              <span className="text-xs text-slate-300 flex items-center gap-1.5 font-bold">
                <Users className="w-4 h-4 text-emerald-400" />
                {selectedRoom.viewersCount} طالب متصل
              </span>
            </div>

            {/* Simulated Interactive Whiteboard + Video Stream */}
            <div className="aspect-video bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 p-6 sm:p-10 flex flex-col justify-between relative">
              <div className="flex items-center justify-between">
                <div className="px-3 py-1.5 rounded-xl bg-black/50 backdrop-blur border border-white/10 text-xs font-bold">
                  السبورة التفاعلية • {selectedRoom.roomTopic}
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-blue-600/80 text-xs font-bold flex items-center gap-1.5">
                  <Video className="w-4 h-4" />
                  {selectedRoom.teacher.name}
                </div>
              </div>

              <div className="my-auto text-center space-y-4">
                <div className="inline-block px-6 py-4 rounded-2xl bg-white/5 border border-white/15 backdrop-blur-md">
                  <p className="text-xs text-amber-300 font-bold mb-1">الشرح المباشر الحالي</p>
                  <p className="text-xl sm:text-3xl font-black tracking-wide" dir="ltr">
                    ΣV_B = Σ(I · R) &nbsp;|&nbsp; V = V_B - I · r
                  </p>
                  <p className="text-xs text-slate-300 mt-2">{selectedRoom.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setRaisedHand(!raisedHand)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                    raisedHand
                      ? "bg-amber-400 text-slate-950"
                      : "bg-white/10 hover:bg-white/20 text-white border border-white/15"
                  }`}
                >
                  <Hand className="w-4 h-4" />
                  {raisedHand ? "تم رفع يدك للمدرس ✓" : "ارفع يدك للمشاركة الصوتية"}
                </button>

                {selectedRoom.course && (
                  <Link
                    href={`/courses/${selectedRoom.course.slug}`}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-extrabold"
                  >
                    صفحة الكورس المرتبط ←
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Live Chat Panel */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-lg flex flex-col h-[460px] lg:h-auto overflow-hidden">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-blue-600" />
                الشات التفاعلي المباشر
              </span>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                متصل
              </span>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-slate-50/50">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl text-xs space-y-1 ${
                    m.role === "TEACHER"
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-slate-200 text-slate-800"
                  }`}
                >
                  <p className="font-extrabold">{m.sender}</p>
                  <p className="leading-relaxed">{m.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={sendChat} className="p-3 border-t border-slate-200 bg-white flex gap-2">
              <input
                type="text"
                value={chatMsg}
                onChange={(e) => setChatMsg(e.target.value)}
                placeholder="اسأل المدرس الآن..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-black text-slate-900">جدول الحصص المباشرة القادمة</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                      s.status === "LIVE"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {s.status === "LIVE" ? "مباشر الآن 🔴" : "مجدول قريباً"}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1 font-semibold">
                    <Clock className="w-3.5 h-3.5" />
                    {s.durationMinutes} دقيقة
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{s.title}</h3>
                <p className="text-xs text-slate-600">{s.description}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div className="text-xs">
                  <p className="font-extrabold text-slate-800">{s.teacher.name}</p>
                  <p className="text-slate-500 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3 h-3" />
                    {new Date(s.scheduledAt).toLocaleString("ar-EG", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedRoom(s)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-extrabold cursor-pointer transition-colors"
                >
                  دخول القاعة
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
