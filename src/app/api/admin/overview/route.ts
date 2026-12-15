import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  await ensureSeeded();
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
  }

  const [users, courses, orders, codes, enrollmentsCount] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        grade: true,
        governorate: true,
        walletBalance: true,
        specialty: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.course.findMany({
      include: {
        stage: true,
        subject: true,
        teacher: { select: { name: true } },
        _count: { select: { enrollments: true, modules: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        course: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.activationCode.findMany({
      include: {
        course: { select: { id: true, title: true } },
        usedBy: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.enrollment.count(),
  ]);

  const totalRevenue = orders
    .filter((o) => o.status === "COMPLETED")
    .reduce((acc, o) => acc + o.amount, 0);

  return NextResponse.json({
    stats: {
      totalUsers: users.length,
      studentsCount: users.filter((u) => u.role === "STUDENT").length,
      teachersCount: users.filter((u) => u.role === "TEACHER").length,
      coursesCount: courses.length,
      enrollmentsCount,
      totalRevenue,
      activeCodesCount: codes.filter((c) => !c.isUsed).length,
    },
    users,
    courses,
    orders,
    codes,
  });
}

export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "صلاحيات الإدارة مطلوبة" }, { status: 403 });
    }

    const { action, orderId, status, targetUserId, role } = await req.json();

    if (action === "UPDATE_ORDER" && orderId && status) {
      const order = await prisma.order.update({
        where: { id: String(orderId) },
        data: { status: String(status) },
      });

      if (status === "COMPLETED" && order.courseId && order.type === "COURSE") {
        await prisma.enrollment.upsert({
          where: { userId_courseId: { userId: order.userId, courseId: order.courseId } },
          update: {},
          create: {
            userId: order.userId,
            courseId: order.courseId,
            activatedVia: order.paymentMethod,
          },
        });
      }

      return NextResponse.json({ order });
    }

    if (action === "UPDATE_USER_ROLE" && targetUserId && role) {
      const updated = await prisma.user.update({
        where: { id: String(targetUserId) },
        data: { role: String(role) },
        select: { id: true, name: true, role: true },
      });
      return NextResponse.json({ user: updated });
    }

    return NextResponse.json({ error: "إجراء غير صالح" }, { status: 400 });
  } catch (err) {
    console.error("PATCH /api/admin/overview error:", err);
    return NextResponse.json({ error: "فشل التحديث" }, { status: 500 });
  }
}
