import React from "react";
import {
  Atom,
  BookOpen,
  Calculator,
  Code2,
  Crown,
  Feather,
  FlaskConical,
  Globe,
  Landmark,
  Microscope,
  Sparkles,
} from "lucide-react";

const THEMES: Record<
  string,
  {
    bg: string;
    accent: string;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  physics: {
    bg: "from-blue-900 via-blue-700 to-indigo-900",
    accent: "bg-blue-400/20 text-blue-100",
    label: "الفيزياء",
    Icon: Atom,
  },
  arabic: {
    bg: "from-emerald-800 via-teal-700 to-slate-900",
    accent: "bg-emerald-400/20 text-emerald-100",
    label: "اللغة العربية",
    Icon: Feather,
  },
  chemistry: {
    bg: "from-purple-900 via-fuchsia-800 to-indigo-950",
    accent: "bg-purple-400/20 text-purple-100",
    label: "الكيمياء",
    Icon: FlaskConical,
  },
  math: {
    bg: "from-indigo-900 via-blue-800 to-slate-950",
    accent: "bg-indigo-400/20 text-indigo-100",
    label: "الرياضيات",
    Icon: Calculator,
  },
  english: {
    bg: "from-rose-800 via-pink-700 to-slate-900",
    accent: "bg-rose-400/20 text-rose-100",
    label: "English",
    Icon: Globe,
  },
  prep: {
    bg: "from-teal-800 via-emerald-700 to-cyan-950",
    accent: "bg-teal-400/20 text-teal-100",
    label: "الإعدادية",
    Icon: Microscope,
  },
  primary: {
    bg: "from-amber-600 via-orange-600 to-rose-700",
    accent: "bg-amber-300/20 text-amber-50",
    label: "الابتدائية",
    Icon: Sparkles,
  },
  azhar: {
    bg: "from-teal-900 via-emerald-800 to-slate-950",
    accent: "bg-emerald-400/20 text-emerald-100",
    label: "الأزهر الشريف",
    Icon: Landmark,
  },
  tech: {
    bg: "from-slate-900 via-sky-900 to-blue-950",
    accent: "bg-sky-400/20 text-sky-100",
    label: "Full-Stack & AI",
    Icon: Code2,
  },
  bundle: {
    bg: "from-amber-600 via-indigo-900 to-slate-950",
    accent: "bg-amber-400/25 text-amber-100",
    label: "باقة VIP شاملة",
    Icon: Crown,
  },
};

export default function CourseThumbnail({
  variant = "physics",
  badge,
  teacherName,
}: {
  variant?: string;
  badge?: string | null;
  teacherName?: string;
}) {
  const theme = THEMES[variant] || {
    bg: "from-blue-800 via-indigo-800 to-slate-900",
    accent: "bg-white/15 text-white",
    label: "ستاك أكاديمي",
    Icon: BookOpen,
  };
  const IconComponent = theme.Icon;

  return (
    <div
      className={`relative w-full h-44 bg-gradient-to-br ${theme.bg} p-4 flex flex-col justify-between overflow-hidden`}
    >
      {/* Decorative Pattern */}
      <div className="absolute -left-8 -top-8 w-36 h-36 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -right-6 -bottom-10 w-40 h-40 rounded-full bg-black/25 blur-xl" />
      <div className="absolute left-4 bottom-4 opacity-15">
        <IconComponent className="w-24 h-24 text-white" />
      </div>

      {/* Top Row */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md border border-white/15 ${theme.accent}`}
        >
          <IconComponent className="w-3.5 h-3.5" />
          {theme.label}
        </span>

        {badge && (
          <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 shadow-sm">
            {badge}
          </span>
        )}
      </div>

      {/* Bottom Row */}
      <div className="relative z-10 flex items-end justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-white/70 font-semibold">
            STACK ACADEMY EGYPT
          </p>
          {teacherName && (
            <p className="text-xs font-bold text-white mt-0.5">{teacherName}</p>
          )}
        </div>
        <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
          <IconComponent className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
