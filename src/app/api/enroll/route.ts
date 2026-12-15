import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً" }, { status: 401 });
    }

    const { courseId, paymentMethod, referenceNumber } = await req.json();
    if (!courseId) {
      return NextResponse.json({ error: "معرف الكورس مطلوب" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { id: String(courseId) } });
    if (!course) {
      return NextResponse.json({ error: "الكورس غير موجود" }, { status: 404 });
    }

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: course.id } },
    });
    if (existing) {
      return NextResponse.json({ error: "أنت مشترك بالفعل في هذا الكورس" }, { status: 400 });
    }

    const finalPrice = course.discountPrice ?? course.price;
    const method = String(paymentMethod || "WALLET");

    if (method === "WALLET") {
      if (user.walletBalance < finalPrice) {
        return NextResponse.json(
          {
            error: `رصيد المحفظة الحالي (${user.walletBalance} ج.م) غير كافٍ لسداد قيمة الكورس (${finalPrice} ج.م). يمكنك شحن المحفظة أو الدفع بفودافون كاش / إنستاباي.`,
          },
          { status: 400 }
        );
      }

      const [updatedUser, enrollment] = await prisma.$transaction([
        prisma.user.update({
          where: { id: user.id },
          data: { walletBalance: { decrement: finalPrice } },
        }),
        prisma.enrollment.create({
          data: {
            userId: user.id,
            courseId: course.id,
            activatedVia: "WALLET",
          },
        }),
        prisma.order.create({
          data: {
            userId: user.id,
            courseId: course.id,
            type: "COURSE",
            amount: finalPrice,
            paymentMethod: "WALLET",
            referenceNumber: `WLT-${Date.now().toString().slice(-6)}`,
            status: "COMPLETED",
          },
        }),
        prisma.course.update({
          where: { id: course.id },
          data: { studentsCount: { increment: 1 } },
        }),
      ]);

      return NextResponse.json({
        message: "تم الاشتراك بنجاح وفتح جميع الحصص والمذكرات!",
        enrollment,
        walletBalance: updatedUser.walletBalance,
      });
    }

    // Instant activation for demo experience on Vodafone Cash / InstaPay / Fawry / Card
    const ref =
      referenceNumber && String(referenceNumber).trim()
        ? String(referenceNumber).trim()
        : `${method.slice(0, 3)}-${Math.floor(100000 + Math.random() * 900000)}`;

    const [enrollment] = await prisma.$transaction([
      prisma.enrollment.create({
        data: {
          userId: user.id,
          courseId: course.id,
          activatedVia: method,
        },
      }),
      prisma.order.create({
        data: {
          userId: user.id,
          courseId: course.id,
          type: "COURSE",
          amount: finalPrice,
          paymentMethod: method,
          referenceNumber: ref,
          status: "COMPLETED",
        },
      }),
      prisma.course.update({
        where: { id: course.id },
        data: { studentsCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({
      message: "تم تأكيد الدفع وتفعيل الكورس فوراً! بالتوفيق في دراستك.",
      enrollment,
      referenceNumber: ref,
    });
  } catch (err) {
    console.error("POST /api/enroll error:", err);
    return NextResponse.json({ error: "تعذر إتمام عملية الاشتراك" }, { status: 500 });
  }
}
