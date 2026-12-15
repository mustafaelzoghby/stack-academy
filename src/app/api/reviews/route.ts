import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "سجل دخولك لإضافة تقييم" }, { status: 401 });
    }

    const { courseId, rating, comment } = await req.json();
    if (!courseId || !comment) {
      return NextResponse.json({ error: "اكتب تعليقك والتقييم" }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        courseId: String(courseId),
        userId: user.id,
        rating: Math.min(Math.max(Number(rating) || 5, 1), 5),
        comment: String(comment).trim(),
      },
      include: {
        user: { select: { id: true, name: true, grade: true } },
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "تعذر إضافة التقييم" }, { status: 500 });
  }
}
