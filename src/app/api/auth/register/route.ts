import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, signToken } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const { name, email, phone, password, role, grade, governorate, specialty } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "يرجى استكمال الاسم والبريد الإلكتروني وكلمة المرور" },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json(
        { error: "هذا البريد الإلكتروني مسجل بالفعل" },
        { status: 409 }
      );
    }

    const safeRole = role === "TEACHER" ? "TEACHER" : "STUDENT";
    const passwordHash = await bcrypt.hash(String(password), 10);

    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: normalizedEmail,
        phone: phone ? String(phone).trim() : null,
        passwordHash,
        role: safeRole,
        grade: grade ? String(grade) : "الصف الثالث الثانوي - علمي علوم",
        governorate: governorate ? String(governorate) : "القاهرة",
        specialty: safeRole === "TEACHER" ? String(specialty || "محاضر معتمد") : null,
        walletBalance: safeRole === "STUDENT" ? 200 : 0, // Welcome bonus 200 EGP for new Egyptian students!
      },
    });

    const token = await signToken({
      userId: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
    });

    const response = NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          walletBalance: user.walletBalance,
        },
      },
      { status: 201 }
    );

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.url.startsWith("https://");

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "تعذر إنشاء الحساب، حاول مرة أخرى" }, { status: 500 });
  }
}
