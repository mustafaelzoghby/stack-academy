import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: lessonId } = await context.params;
  const comments = await prisma.lessonComment.findMany({
    where: { lessonId },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, role: true } },
    },
  });
  return NextResponse.json({ comments });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "سجل دخولك لطرح سؤال على الدرس" }, { status: 401 });
    }

    const { id: lessonId } = await context.params;
    const { content } = await req.json();
    if (!content || !String(content).trim()) {
      return NextResponse.json({ error: "اكتب سؤالك أو تعليقك أولاً" }, { status: 400 });
    }

    const comment = await prisma.lessonComment.create({
      data: {
        content: String(content).trim(),
        userId: user.id,
        lessonId,
      },
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    });

    return NextResponse.json({ comment }, { status: 201 });
  } catch (err) {
    console.error("POST /api/lessons/[id]/comments error:", err);
    return NextResponse.json({ error: "تعذر إضافة التعليق" }, { status: 500 });
  }
}
