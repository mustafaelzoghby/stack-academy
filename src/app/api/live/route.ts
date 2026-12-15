import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureSeeded();
  const sessions = await prisma.liveSession.findMany({
    include: {
      teacher: { select: { id: true, name: true, specialty: true, rating: true } },
      course: { select: { id: true, slug: true, title: true } },
    },
    orderBy: [{ status: "asc" }, { scheduledAt: "asc" }],
  });
  return NextResponse.json({ sessions });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "TEACHER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "صلاحيات المعلم أو الإدارة مطلوبة" }, { status: 403 });
    }

    const { title, description, courseId, scheduledAt, durationMinutes, status, roomTopic } =
      await req.json();

    if (!title || !roomTopic) {
      return NextResponse.json({ error: "أدخل عنوان البث وموضوع الحصة" }, { status: 400 });
    }

    const session = await prisma.liveSession.create({
      data: {
        title: String(title),
        description: String(description || "حصة بث مباشر تفاعلية مع أسئلة الطلاب."),
        teacherId: user.id,
        courseId: courseId ? String(courseId) : null,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : new Date(Date.now() + 3600000),
        durationMinutes: Number(durationMinutes) || 60,
        status: status === "LIVE" ? "LIVE" : "UPCOMING",
        viewersCount: status === "LIVE" ? 45 : 0,
        roomTopic: String(roomTopic),
      },
      include: {
        teacher: { select: { id: true, name: true, specialty: true } },
        course: { select: { id: true, slug: true, title: true } },
      },
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (err) {
    console.error("POST /api/live error:", err);
    return NextResponse.json({ error: "تعذر جدولة البث المباشر" }, { status: 500 });
  }
}
