import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً" }, { status: 401 });
    }

    const { amount, paymentMethod, referenceNumber } = await req.json();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount < 50 || numericAmount > 20000) {
      return NextResponse.json(
        { error: "مبلغ الشحن يجب أن يكون بين 50 ج.م و 20,000 ج.م" },
        { status: 400 }
      );
    }

    const method = String(paymentMethod || "VODAFONE_CASH");
    const ref =
      referenceNumber && String(referenceNumber).trim()
        ? String(referenceNumber).trim()
        : `${method.slice(0, 3)}-${Math.floor(100000 + Math.random() * 900000)}`;

    const [updatedUser, order] = await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { walletBalance: { increment: numericAmount } },
      }),
      prisma.order.create({
        data: {
          userId: user.id,
          type: "WALLET_TOPUP",
          amount: numericAmount,
          paymentMethod: method,
          referenceNumber: ref,
          status: "COMPLETED",
        },
      }),
    ]);

    return NextResponse.json({
      message: `تم شحن محفظتك بمبلغ ${numericAmount} ج.م بنجاح!`,
      walletBalance: updatedUser.walletBalance,
      order,
    });
  } catch (err) {
    console.error("POST /api/wallet/topup error:", err);
    return NextResponse.json({ error: "تعذر إتمام عملية شحن المحفظة" }, { status: 500 });
  }
}
