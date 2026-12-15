import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }

  const codes = await prisma.activationCode.findMany({
    include: {
      course: { select: { id: true, title: true } },
      usedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ codes });
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
    }

    const { type, courseId, value, count, batchName } = await req.json();
    const qty = Math.min(Math.max(Number(count) || 5, 1), 50);
    const codeType = type === "WALLET" ? "WALLET" : "COURSE";

    let resolvedValue = Number(value) || 0;
    if (codeType === "COURSE") {
      if (!courseId) {
        return NextResponse.json({ error: "اختر الكورس المرتبط بالأكواد" }, { status: 400 });
      }
      const course = await prisma.course.findUnique({ where: { id: String(courseId) } });
      if (!course) {
        return NextResponse.json({ error: "الكورس غير موجود" }, { status: 404 });
      }
      resolvedValue = course.discountPrice ?? course.price;
    } else if (resolvedValue <= 0) {
      resolvedValue = 500;
    }

    const createdCodes = [];
    for (let i = 0; i < qty; i++) {
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      const rand2 = Math.floor(1000 + Math.random() * 9000);
      const code = `STACK-${rand}-${rand2}`;
      const record = await prisma.activationCode.create({
        data: {
          code,
          type: codeType,
          value: resolvedValue,
          courseId: codeType === "COURSE" ? String(courseId) : null,
          batchName: String(batchName || `دفعة ${new Date().toLocaleDateString("ar-EG")}`),
        },
        include: {
          course: { select: { id: true, title: true } },
        },
      });
      createdCodes.push(record);
    }

    return NextResponse.json({ codes: createdCodes }, { status: 201 });
  } catch (err) {
    console.error("POST /api/codes/generate error:", err);
    return NextResponse.json({ error: "فشل توليد الأكواد" }, { status: 500 });
  }
}
