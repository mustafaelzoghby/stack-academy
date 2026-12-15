import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET(req: Request) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const stageSlug = searchParams.get("stage");
    const subjectSlug = searchParams.get("subject");
    const teacherId = searchParams.get("teacherId");
    const bundle = searchParams.get("bundle");
    const featured = searchParams.get("featured");
    const q = searchParams.get("q");

    const where: Record<string, unknown> = {};
    if (stageSlug && stageSlug !== "all") {
      where.stage = { slug: stageSlug };
    }
    if (subjectSlug && subjectSlug !== "all") {
      where.subject = { slug: subjectSlug };
    }
    if (teacherId) {
      where.teacherId = teacherId;
    }
    if (bundle === "true") {
      where.isBundle = true;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }
    if (q && q.trim()) {
      const term = q.trim();
      where.OR = [
        { title: { contains: term } },
        { subtitle: { contains: term } },
        { description: { contains: term } },
        { teacher: { name: { contains: term } } },
      ];
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        stage: true,
        subject: true,
        teacher: {
          select: {
            id: true,
            name: true,
            specialty: true,
            rating: true,
            yearsExp: true,
          },
        },
        _count: {
          select: { modules: true, quizzes: true, enrollments: true, reviews: true },
        },
      },
      orderBy: [{ isFeatured: "desc" }, { studentsCount: "desc" }],
    });

    return NextResponse.json({ courses });
  } catch (err) {
    console.error("GET /api/courses error:", err);
    return NextResponse.json({ error: "فشل تحميل الكورسات" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role !== "TEACHER" && user.role !== "ADMIN")) {
      return NextResponse.json({ error: "غير مصرح لك بإنشاء كورس" }, { status: 403 });
    }

    const body = await req.json();
    const {
      title,
      subtitle,
      description,
      price,
      discountPrice,
      stageId,
      subjectId,
      level,
      durationHours,
      isBundle,
      badge,
      firstModuleTitle,
      firstLessonTitle,
      firstLessonVideo,
    } = body;

    if (!title || !subtitle || !stageId || !subjectId) {
      return NextResponse.json({ error: "يرجى إكمال بيانات الكورس الأساسية" }, { status: 400 });
    }

    const slug =
      `course-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toLowerCase();

    const course = await prisma.course.create({
      data: {
        slug,
        title: String(title),
        subtitle: String(subtitle),
        description: String(description || subtitle),
        thumbnail: isBundle ? "bundle" : "physics",
        price: Number(price) || 400,
        discountPrice: discountPrice ? Number(discountPrice) : null,
        level: String(level || "الثانوية العامة"),
        durationHours: Number(durationHours) || 24,
        isBundle: Boolean(isBundle),
        badge: badge ? String(badge) : "كورس جديد",
        stageId: String(stageId),
        subjectId: String(subjectId),
        teacherId: user.id,
        modules: {
          create: {
            title: String(firstModuleTitle || "الوحدة الأولى: التأسيس والمفاهيم الأساسية"),
            order: 1,
            lessons: {
              create: {
                title: String(firstLessonTitle || "الدرس التمهيدي الأول"),
                description: "مقدمة شاملة لأهم نقاط المنهج وخطة المذاكرة.",
                videoUrl: String(
                  firstLessonVideo ||
                    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
                ),
                durationMinutes: 35,
                order: 1,
                isFreePreview: true,
                pdfTitle: "ملخص الدرس الأول PDF",
                pdfSummary: "ملخص شامل لأهم القوانين والملاحظات الأساسية للدرس الأول.",
              },
            },
          },
        },
      },
      include: {
        stage: true,
        subject: true,
        teacher: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (err) {
    console.error("POST /api/courses error:", err);
    return NextResponse.json({ error: "فشل إنشاء الكورس" }, { status: 500 });
  }
}
