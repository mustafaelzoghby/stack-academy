import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً لتفعيل الكود" }, { status: 401 });
    }

    const { code } = await req.json();
    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode) {
      return NextResponse.json({ error: "يرجى إدخال كود التفعيل" }, { status: 400 });
    }

    const activation = await prisma.activationCode.findUnique({
      where: { code: cleanCode },
      include: { course: true },
    });

    if (!activation) {
      return NextResponse.json({ error: "الكود غير صحيح أو غير مسجل بالمنصة" }, { status: 404 });
    }

    if (activation.isUsed) {
      return NextResponse.json({ error: "هذا الكود تم استخدامه مسبقاً" }, { status: 400 });
    }

    if (activation.type === "WALLET") {
      const [updatedUser] = await prisma.$transaction([
        prisma.user.update({
          where: { id: user.id },
          data: { walletBalance: { increment: activation.value } },
        }),
        prisma.activationCode.update({
          where: { id: activation.id },
          data: { isUsed: true, usedById: user.id, usedAt: new Date() },
        }),
        prisma.order.create({
          data: {
            userId: user.id,
            type: "WALLET_TOPUP",
            amount: activation.value,
            paymentMethod: "CODE",
            referenceNumber: cleanCode,
            status: "COMPLETED",
          },
        }),
      ]);

      return NextResponse.json({
        type: "WALLET",
        message: `تم شحن محفظتك بمبلغ ${activation.value} ج.م بنجاح!`,
        walletBalance: updatedUser.walletBalance,
      });
    }

    if (!activation.courseId || !activation.course) {
      return NextResponse.json({ error: "الكود غير مرتبط بكورس صالح" }, { status: 400 });
    }

    const alreadyEnrolled = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId: activation.courseId } },
    });

    if (alreadyEnrolled) {
      return NextResponse.json(
        { error: `أنت مشترك بالفعل في كورس (${activation.course.title})` },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.enrollment.create({
        data: {
          userId: user.id,
          courseId: activation.courseId,
          activatedVia: "CODE",
        },
      }),
      prisma.activationCode.update({
        where: { id: activation.id },
        data: { isUsed: true, usedById: user.id, usedAt: new Date() },
      }),
      prisma.order.create({
        data: {
          userId: user.id,
          courseId: activation.courseId,
          type: "COURSE",
          amount: activation.value,
          paymentMethod: "CODE",
          referenceNumber: cleanCode,
          status: "COMPLETED",
        },
      }),
      prisma.course.update({
        where: { id: activation.courseId },
        data: { studentsCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({
      type: "COURSE",
      message: `تم تفعيل كورس "${activation.course.title}" بنجاح! يمكنك البدء في المذاكرة الآن.`,
      courseSlug: activation.course.slug,
      courseTitle: activation.course.title,
    });
  } catch (err) {
    console.error("POST /api/codes/redeem error:", err);
    return NextResponse.json({ error: "حدث خطأ أثناء تفعيل الكود" }, { status: 500 });
  }
}
