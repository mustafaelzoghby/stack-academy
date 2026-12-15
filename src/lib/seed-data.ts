import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

let seedingPromise: Promise<void> | null = null;

export async function ensureSeeded() {
  const userCount = await prisma.user.count();
  if (userCount > 0) return;
  if (!seedingPromise) {
    seedingPromise = runSeed().finally(() => {
      seedingPromise = null;
    });
  }
  await seedingPromise;
}

export async function runSeed() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    return;
  }

  const adminPass = await bcrypt.hash("StackAdmin123!", 10);
  const teacherPass = await bcrypt.hash("Teacher123!", 10);
  const studentPass = await bcrypt.hash("Student123!", 10);

  // 1. Users (Admin, Teachers, Students)
  const admin = await prisma.user.create({
    data: {
      name: "مصطفى محمود (الإدارة)",
      email: "admin@stackacademy.eg",
      phone: "01063636663",
      passwordHash: adminPass,
      role: "ADMIN",
      governorate: "القاهرة",
      walletBalance: 5000,
      bio: "مؤسس ومدير منصة ستاك أكاديمي للتعليم الرقمي في مصر.",
      specialty: "إدارة المنصة والجودة التعليمية",
      yearsExp: 8,
      rating: 5.0,
    },
  });

  const tPhysics = await prisma.user.create({
    data: {
      name: "م. أحمد المنشاوي",
      email: "physics@stackacademy.eg",
      phone: "01011223344",
      passwordHash: teacherPass,
      role: "TEACHER",
      governorate: "القاهرة",
      walletBalance: 14500,
      specialty: "خبير الفيزياء للثانوية العامة",
      bio: "مهندس اتصالات ومُحاضر فيزياء للثانوية العامة منذ 15 عاماً، تخرج على يديه أكثر من 45 ألف طالب من أوائل الجمهورية.",
      yearsExp: 15,
      rating: 4.9,
    },
  });

  const tArabic = await prisma.user.create({
    data: {
      name: "أ. حسام الدين الشريف",
      email: "arabic@stackacademy.eg",
      phone: "01022334455",
      passwordHash: teacherPass,
      role: "TEACHER",
      governorate: "الجيزة",
      walletBalance: 18200,
      specialty: "أستاذ اللغة العربية والبيان",
      bio: "مؤلف سلسلة النخبة في النحو والبلاغة للثانوية العامة والأزهرية، بأسلوب مبسط يربط النظام الحديث بالفهم العميق.",
      yearsExp: 18,
      rating: 5.0,
    },
  });

  const tChemistry = await prisma.user.create({
    data: {
      name: "د. سلمى عبد الرحمن",
      email: "chemistry@stackacademy.eg",
      phone: "01112223344",
      passwordHash: teacherPass,
      role: "TEACHER",
      governorate: "الإسكندرية",
      walletBalance: 11900,
      specialty: "دكتوراه الكيمياء العضوية والتحليلية",
      bio: "خبيرة تبسيط الكيمياء العضوية والاتزان الكيميائي مع تجارب معملية تفاعلية وبنوك أسئلة شاملة للنظام الجديد.",
      yearsExp: 12,
      rating: 4.9,
    },
  });

  const tMath = await prisma.user.create({
    data: {
      name: "م. كريم عاطف",
      email: "math@stackacademy.eg",
      phone: "01223344556",
      passwordHash: teacherPass,
      role: "TEACHER",
      governorate: "الدقهلية",
      walletBalance: 9800,
      specialty: "أستاذ الرياضيات البحتة والتطبيقية و IG",
      bio: "متخصص في التفاضل والتكامل والاستاتيكا والديناميكا لشعبة علمي رياضة، بالإضافة لمناهج SAT و IGCSE.",
      yearsExp: 14,
      rating: 4.9,
    },
  });

  const tEnglish = await prisma.user.create({
    data: {
      name: "مستر يوسف نبيل",
      email: "english@stackacademy.eg",
      phone: "01556677889",
      passwordHash: teacherPass,
      role: "TEACHER",
      governorate: "القاهرة",
      walletBalance: 8600,
      specialty: "خبير اللغة الإنجليزية للثانوية والـ IELTS",
      bio: "مدرب معتمد للغة الإنجليزية، يركز على مهارات الفهم والترجمة والقواعد المتقدمة بأحدث طرق التدريس التفاعلية.",
      yearsExp: 11,
      rating: 4.8,
    },
  });

  const tTech = await prisma.user.create({
    data: {
      name: "م. مصطفى محمود",
      email: "tech@stackacademy.eg",
      phone: "01063636663",
      passwordHash: teacherPass,
      role: "TEACHER",
      governorate: "القاهرة",
      walletBalance: 22400,
      specialty: "مهندس برمجيات Full-Stack والذكاء الاصطناعي",
      bio: "مهندس برمجيات ومدرب تقني لتطوير تطبيقات الويب الحديثة Next.js و React وتأهيل طلاب الجامعات لسوق العمل.",
      yearsExp: 7,
      rating: 5.0,
    },
  });

  const student1 = await prisma.user.create({
    data: {
      name: "عمر خالد إبراهيم",
      email: "student@stackacademy.eg",
      phone: "01098765432",
      passwordHash: studentPass,
      role: "STUDENT",
      grade: "الصف الثالث الثانوي - علمي علوم",
      governorate: "القاهرة",
      walletBalance: 1250,
      bio: "طالب ثانوية عامة علمي علوم — أسعى لدخول كلية الطب البشري بإذن الله.",
    },
  });

  const student2 = await prisma.user.create({
    data: {
      name: "سارة أحمد عبد الله",
      email: "sara@stackacademy.eg",
      phone: "01198765432",
      passwordHash: studentPass,
      role: "STUDENT",
      grade: "الصف الثالث الثانوي - أدبي",
      governorate: "الإسكندرية",
      walletBalance: 600,
    },
  });

  // 2. Stages (المراحل التعليمية في مصر)
  const stageThanawya = await prisma.stage.create({
    data: {
      slug: "thanawya",
      name: "الثانوية العامة المصرية",
      subtitle: "الأول والثاني والثالث الثانوي (علمي علوم / رياضة / أدبي)",
      icon: "GraduationCap",
      color: "from-blue-600 to-indigo-700",
      order: 1,
    },
  });

  const stagePrep = await prisma.stage.create({
    data: {
      slug: "prep",
      name: "المرحلة الإعدادية",
      subtitle: "الصف الأول والثاني والثالث الإعدادي (عربي ولغات)",
      icon: "BookOpen",
      color: "from-emerald-500 to-teal-700",
      order: 2,
    },
  });

  const stagePrimary = await prisma.stage.create({
    data: {
      slug: "primary",
      name: "المرحلة الابتدائية",
      subtitle: "من الصف الرابع إلى السادس الابتدائي — المنهج التفاعلي الجديد",
      icon: "Sparkles",
      color: "from-amber-500 to-orange-600",
      order: 3,
    },
  });

  const stageAzhar = await prisma.stage.create({
    data: {
      slug: "azhar",
      name: "الثانوية الأزهرية",
      subtitle: "المواد الشرعية والعربية والمواد العلمية لطلاب الأزهر الشريف",
      icon: "Landmark",
      color: "from-teal-600 to-emerald-800",
      order: 4,
    },
  });

  const stageIntl = await prisma.stage.create({
    data: {
      slug: "international",
      name: "اللغات والمدارس الدولية",
      subtitle: "IGCSE • American Diploma • SAT • EST • ACT",
      icon: "Globe",
      color: "from-violet-600 to-purple-800",
      order: 5,
    },
  });

  const stageUniv = await prisma.stage.create({
    data: {
      slug: "universities",
      name: "الجامعات والبرمجة والمهارات",
      subtitle: "حاسبات ومعلومات، هندسة، تطوير الويب، والذكاء الاصطناعي",
      icon: "Code2",
      color: "from-slate-800 to-blue-900",
      order: 6,
    },
  });

  // 3. Subjects
  const subPhysics = await prisma.subject.create({
    data: {
      slug: "physics",
      name: "الفيزياء",
      icon: "Atom",
      color: "blue",
      stageId: stageThanawya.id,
    },
  });
  const subArabic = await prisma.subject.create({
    data: {
      slug: "arabic",
      name: "اللغة العربية",
      icon: "Feather",
      color: "emerald",
      stageId: stageThanawya.id,
    },
  });
  const subChemistry = await prisma.subject.create({
    data: {
      slug: "chemistry",
      name: "الكيمياء",
      icon: "FlaskConical",
      color: "purple",
      stageId: stageThanawya.id,
    },
  });
  const subMath = await prisma.subject.create({
    data: {
      slug: "math",
      name: "الرياضيات",
      icon: "Sigma",
      color: "indigo",
      stageId: stageThanawya.id,
    },
  });
  const subEnglish = await prisma.subject.create({
    data: {
      slug: "english",
      name: "اللغة الإنجليزية",
      icon: "Languages",
      color: "rose",
      stageId: stageThanawya.id,
    },
  });
  const subPrepScience = await prisma.subject.create({
    data: {
      slug: "prep-science",
      name: "العلوم والرياضيات (إعدادي)",
      icon: "Microscope",
      color: "teal",
      stageId: stagePrep.id,
    },
  });
  const subPrimaryAll = await prisma.subject.create({
    data: {
      slug: "primary-foundation",
      name: "التأسيس المتكامل (ابتدائي)",
      icon: "Shapes",
      color: "amber",
      stageId: stagePrimary.id,
    },
  });
  const subAzharSharia = await prisma.subject.create({
    data: {
      slug: "azhar-sharia",
      name: "العلوم الشرعية والعربية",
      icon: "BookMarked",
      color: "emerald",
      stageId: stageAzhar.id,
    },
  });
  const subIntlMath = await prisma.subject.create({
    data: {
      slug: "sat-est-math",
      name: "SAT / EST Math",
      icon: "Calculator",
      color: "violet",
      stageId: stageIntl.id,
    },
  });
  const subProgramming = await prisma.subject.create({
    data: {
      slug: "fullstack-dev",
      name: "البرمجة وتطوير الويب",
      icon: "Terminal",
      color: "sky",
      stageId: stageUniv.id,
    },
  });

  // 4. Courses & Bundles
  const sampleVideo1 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
  const sampleVideo2 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4";
  const sampleVideo3 = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4";

  const cPhysics = await prisma.course.create({
    data: {
      slug: "physics-thanawya-2026",
      title: "الفيزياء المتكاملة للثانوية العامة 2026 — الكهربية والحديثة",
      subtitle: "شرح تفصيلي + حل 2500 سؤال بنظام التابلت + مراجعات لايف أسبوعية",
      description:
        "أقوى كورس فيزياء في مصر للصف الثالث الثانوي. نبدأ من الصفر في التأسيس الرياضي والرسوم البيانية ثم نغطي الكهربية والمغناطيسية والفيزياء الحديثة بالكامل مع تطبيقات عملية ومذكرات PDF شاملة وامتحانات إلكترونية بنفس مواصفات وزارة التربية والتعليم.",
      thumbnail: "physics",
      price: 650,
      discountPrice: 450,
      level: "الثالث الثانوي",
      durationHours: 64,
      isFeatured: true,
      isBundle: false,
      badge: "الأكثر مبيعاً في مصر",
      rating: 4.9,
      studentsCount: 4820,
      stageId: stageThanawya.id,
      subjectId: subPhysics.id,
      teacherId: tPhysics.id,
      modules: {
        create: [
          {
            title: "الباب الأول: التيار الكهربي وقانون أوم وكيرشوف",
            order: 1,
            lessons: {
              create: [
                {
                  title: "مقدمة التيار الكهربي وشدة التيار وفرق الجهد",
                  description: "فهم عميق لمفهوم شدة التيار والمقاومة الكهربية والعوامل المؤثرة عليها مع مسائل تقيس الفهم.",
                  videoUrl: sampleVideo1,
                  durationMinutes: 42,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "مذكرة الدرس الأول — أساسيات الكهربية",
                  pdfSummary:
                    "ملخص القوانين الأساسية:\n1) I = Q / t (شدة التيار بالأمبير)\n2) V = W / Q (فرق الجهد بالفولت)\n3) R = ρe × (L / A) (المقاومة الكهربية بالأوم)\nملاحظة هامة: عند سحب سلك وزاد طوله للضعف فإن مساحته تقل للنصف وتزداد مقاومته 4 أمثال.",
                },
                {
                  title: "توصيل المقاومات على التوالي والتوازي (طرق الاختزال الاحترافية)",
                  description: "حل أصعب أفكار توصيل المقاومات وطريقة النقاط وتوزيع التيار والجهد بدقة.",
                  videoUrl: sampleVideo2,
                  durationMinutes: 55,
                  order: 2,
                  isFreePreview: false,
                  pdfTitle: "دوسية أفكار المقاومات وطريقة النقاط",
                  pdfSummary:
                    "قواعد التوالي والتوازي:\n• في التوالي: التيار ثابت والجهد يتجزأ طردياً مع المقاومة.\n• في التوازي: فرق الجهد ثابت والتيار يتجزأ عكسياً مع المقاومة.\n• المقاومة المكافئة لـ N مقاومة متساوية على التوازي = R / N.",
                },
                {
                  title: "قانون أوم للدائرة المغلقة وقوانين كيرشوف",
                  description: "شرح V = VB - I·r وقراءة الفولتميتر والأميتر وحل معادلات كيرشوف.",
                  videoUrl: sampleVideo3,
                  durationMinutes: 60,
                  order: 3,
                  isFreePreview: false,
                  pdfTitle: "ملخص كيرشوف وقراءة الأجهزة",
                  pdfSummary:
                    "قانون كيرشوف الأول: ΣI_in = ΣI_out (قانون حفظ الشحنة).\nقانون كيرشوف الثاني: ΣVB = ΣI·R (قانون حفظ الطاقة).",
                },
              ],
            },
          },
          {
            title: "الباب الثاني: التأثير المغناطيسي للتيار الكهربي",
            order: 2,
            lessons: {
              create: [
                {
                  title: "الفيض المغناطيسي والسلك المستقيم والملف الدائري",
                  description: "تطبيق قاعدة أمبير لليد اليمنى وحساب نقطة التعادل في جميع الحالات.",
                  videoUrl: sampleVideo1,
                  durationMinutes: 48,
                  order: 1,
                  isFreePreview: false,
                  pdfTitle: "خرائط ذهنية للمغناطيسية",
                  pdfSummary: "كثافة الفيض لسلك مستقيم: B = (μ·I) / (2πd). نقطة التعادل دائماً أقرب للسلك الأقل تياراً.",
                },
                {
                  title: "أجهزة القياس الكهربي: الجلفانومتر والأميتر والفولتميتر",
                  description: "حساب مجزئ التيار ومضاعف الجهد والأوميتر بأسهل قوانين النسب.",
                  videoUrl: sampleVideo2,
                  durationMinutes: 52,
                  order: 2,
                  isFreePreview: false,
                  pdfTitle: "أهم قوانين أجهزة القياس",
                  pdfSummary: "مجزئ التيار Rs = (Ig·Rg) / (I - Ig). مضاعف الجهد Rm = (V - Vg) / Ig.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  const cArabic = await prisma.course.create({
    data: {
      slug: "arabic-thanawya-2026",
      title: "العملاق في اللغة العربية 2026 — النحو والبلاغة والنصوص المتحررة",
      subtitle: "منهج الثانوية العامة كاملاً + تدريبات يومية على القراءة والنصوص المتحررة",
      description:
        "كورس شامل للغة العربية يغطي وحدات النحو السبع بالكامل، علوم البلاغة الثلاثة (البيان والبديع والمعاني)، والأدب والنصوص والقراءة المتحررة والتعبير المقالي بنظام البابل شيت والأسئلة المقالية.",
      thumbnail: "arabic",
      price: 550,
      discountPrice: 390,
      level: "الثالث الثانوي",
      durationHours: 58,
      isFeatured: true,
      isBundle: false,
      badge: "الأعلى تقييماً 5.0 ⭐",
      rating: 5.0,
      studentsCount: 6150,
      stageId: stageThanawya.id,
      subjectId: subArabic.id,
      teacherId: tArabic.id,
      modules: {
        create: [
          {
            title: "الوحدة الأولى والثانية في النحو: النطق والإملاء والمشتقات",
            order: 1,
            lessons: {
              create: [
                {
                  title: "همزة القطع وألف الوصل والهمزات المتوسطة والمتطرفة",
                  description: "إزاي تحل سؤال الإملاء والتعبير في ثواني بدون أخطاء شائعة.",
                  videoUrl: sampleVideo2,
                  durationMinutes: 38,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "دليل النخبة في الهمزات والواو",
                  pdfSummary: "ترتيب الحركات من حيث القوة: الكسرة > الضمة > الفتحة > السكون. تكتب الهمزة على ما يناسب أقوى الحركتين.",
                },
                {
                  title: "إعمال المشتقات (اسم الفاعل وصيغ المبالغة واسم المفعول)",
                  description: "شروط الإعمال وإعراب المعمول في أسئلة الثانوية العامة الحديثة.",
                  videoUrl: sampleVideo1,
                  durationMinutes: 50,
                  order: 2,
                  isFreePreview: false,
                  pdfTitle: "بنك أسئلة المشتقات المجاب عنه",
                  pdfSummary: "يعمل المشتق المقترن بأل بلا شروط، والمجرد من أل بشرط الاعتماد على نفي/استفهام/مبتدأ/موصوف/نداء والدلالة على الحال أو الاستقبال.",
                },
              ],
            },
          },
          {
            title: "أسرار البلاغة والتجربة الشعرية والنصوص المتحررة",
            order: 2,
            lessons: {
              create: [
                {
                  title: "الصور البيانية (التشبيه والاستعارة والكناية والمجاز المرسل)",
                  description: "التفريق الدقيق بين الاستعارة المكنية والتصريحية وسر جمال كل صورة.",
                  videoUrl: sampleVideo3,
                  durationMinutes: 46,
                  order: 1,
                  isFreePreview: false,
                  pdfTitle: "مفاتيح البلاغة والنصوص المتحررة",
                  pdfSummary: "التشبيه البليغ: المشبه + المشبه به فقط. المجاز المرسل علاقاته: الجزئية، الكلية، السببية، المسببية، المحلية، الحالية.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  const cChemistry = await prisma.course.create({
    data: {
      slug: "chemistry-organic-2026",
      title: "الكيمياء والعضوية ببساطة 2026 — المعادلات والمسائل بدون حفظ",
      subtitle: "العناصر الانتقالية + التحليل الكيميائي + الاتزان + الكيمياء العضوية كاملة",
      description:
        "تحويل الكيمياء من مادة معقدة إلى أمتع مادة في الثانوية العامة! شرح بصري للتفاعلات والمعادلات والمسائل الكيميائية مع ملخصات مخططات التحويلات الشهيرة.",
      thumbnail: "chemistry",
      price: 600,
      discountPrice: 420,
      level: "الثالث الثانوي",
      durationHours: 54,
      isFeatured: true,
      isBundle: false,
      badge: "شامل مخطط العضوية",
      rating: 4.9,
      studentsCount: 3940,
      stageId: stageThanawya.id,
      subjectId: subChemistry.id,
      teacherId: tChemistry.id,
      modules: {
        create: [
          {
            title: "الباب الأول: العناصر الانتقالية والحديد",
            order: 1,
            lessons: {
              create: [
                {
                  title: "التركيب الإلكتروني وحالات التأكسد للعناصر الانتقالية",
                  description: "فهم الخواص المغناطيسية والعوامل الحفازة والألوان في السلسلة الانتقالية الأولى.",
                  videoUrl: sampleVideo3,
                  durationMinutes: 44,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "جدول العناصر الانتقالية وحالات التأكسد",
                  pdfSummary: "العنصر الانتقالي هو الذي تكون فيه أوربيتالات d أو f مشغولة ولكنها غير ممتلئة بالإلكترونات في الحالة الذرية أو أي حالة تأكسد.",
                },
                {
                  title: "مخطط تفاعلات الحديد وأكاسيده في ورقة واحدة",
                  description: "جميع معادلات الحديد وأكسيد الحديد الثنائي والثلاثي والمغناطيسي بطريقة الخرائط الذهنية.",
                  videoUrl: sampleVideo1,
                  durationMinutes: 49,
                  order: 2,
                  isFreePreview: false,
                  pdfTitle: "بوستر معادلات الحديد PDF",
                  pdfSummary: "أكسدة FeO تعطي Fe2O3. اختزال Fe2O3 عند 400-700°C يعطي FeO وعند أعلى من 700°C يعطي Fe.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.create({
    data: {
      slug: "math-calculus-2026",
      title: "الرياضيات البحتة والتطبيقية — التفاضل والتكامل والجبر والهندسة",
      subtitle: "لشعبة علمي رياضة 2026 — حلول إبداعية لأصعب مسائل المعاصر والامتحانات",
      description:
        "شرح تفصيلي لقوانين الاشتقاق والتكامل المحدد وغير المحدد، الهندسة الفراغية، المحددات والمصفوفات، والاستاتيكا والديناميكا مع تدريبات بالآلة الحاسبة للتحقق السريع.",
      thumbnail: "math",
      price: 680,
      discountPrice: 480,
      level: "الثالث الثانوي - علمي رياضة",
      durationHours: 70,
      isFeatured: true,
      isBundle: false,
      badge: "علمي رياضة",
      rating: 4.9,
      studentsCount: 2890,
      stageId: stageThanawya.id,
      subjectId: subMath.id,
      teacherId: tMath.id,
      modules: {
        create: [
          {
            title: "التفاضل والتكامل: النهايات والاشتقاق وتطبيقاته",
            order: 1,
            lessons: {
              create: [
                {
                  title: "اشتقاق الدوال المثلثية والضمنية والبارامترية",
                  description: "قواعد السلسلة وأهم مهارات التبسيط قبل الاشتقاق.",
                  videoUrl: sampleVideo1,
                  durationMinutes: 45,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "قوانين التفاضل والتكامل الذهبية",
                  pdfSummary: "مشتقة جا(س) = جتا(س)، مشتقة جتا(س) = -جا(س)، مشتقة ظا(س) = قا²(س).",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.create({
    data: {
      slug: "english-mastery-2026",
      title: "إتقان اللغة الإنجليزية للثانوية العامة — Grammar, Skills & Novel",
      subtitle: "القواعد + القطع + الترجمة + كتابة المقال + قصة Great Expectations",
      description:
        "إزاي تضمن الدرجة النهائية في الإنجليزي؟ شرح مبسط لكل الـ 12 وحدة مع قاموس كلمات تفاعلي وتدريب مكثف على أسئلة التفكير النقدي في القصة.",
      thumbnail: "english",
      price: 480,
      discountPrice: 320,
      level: "الثالث الثانوي",
      durationHours: 42,
      isFeatured: false,
      isBundle: false,
      badge: "شامل القصة والمهارات",
      rating: 4.8,
      studentsCount: 3420,
      stageId: stageThanawya.id,
      subjectId: subEnglish.id,
      teacherId: tEnglish.id,
      modules: {
        create: [
          {
            title: "Unit 1 & 2: Past Tenses & Relative Clauses",
            order: 1,
            lessons: {
              create: [
                {
                  title: "الأزمنة الماضية والفرق بين Past Simple و Past Perfect",
                  description: "حل أكثر من 80 جملة على الأزمنة والروابط الزمنية.",
                  videoUrl: sampleVideo2,
                  durationMinutes: 36,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "ملخص أزمنة الماضي والروابط",
                  pdfSummary: "After / As soon as + Past Perfect, Past Simple. Before / By the time + Past Simple, Past Perfect.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.create({
    data: {
      slug: "prep-3-science-math",
      title: "الشهادة الإعدادية المتكاملة — العلوم والرياضيات (تالتة إعدادي)",
      subtitle: "تأسيس قوي للشهادة الإعدادية + مراجعة ليلة الامتحان والمحافظات",
      description:
        "تغطية كاملة لمنهج العلوم والرياضيات للصف الثالث الإعدادي في مصر مع حل امتحانات جميع المحافظات المصرية وتدريبات تفاعلية مستمرة.",
      thumbnail: "prep",
      price: 380,
      discountPrice: 250,
      level: "الثالث الإعدادي",
      durationHours: 36,
      isFeatured: false,
      isBundle: false,
      badge: "الشهادة الإعدادية",
      rating: 4.9,
      studentsCount: 2450,
      stageId: stagePrep.id,
      subjectId: subPrepScience.id,
      teacherId: tMath.id,
      modules: {
        create: [
          {
            title: "الوحدة الأولى: الحركة في اتجاه واحد والتمثيل البياني",
            order: 1,
            lessons: {
              create: [
                {
                  title: "السرعة المنتظمة والمتوسطة والنسبية — شرح ومسائل",
                  description: "شرح مبسط بالأمثلة الحياتية وحل مسائل المحافظات.",
                  videoUrl: sampleVideo3,
                  durationMinutes: 32,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "ملخص الوحدة الأولى علوم 3 إعدادي",
                  pdfSummary: "السرعة ع = ف / ز. السرعة النسبية تعتمد على حالة المراقب واتجاه حركته.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.create({
    data: {
      slug: "primary-smart-learning",
      title: "المتفوق في الابتدائي (رابعة وخامسة وستة) — تأسيس تفاعلي ممتع",
      subtitle: "المنهج الجديد بأسلوب القصص والألعاب التعليمية والاختبارات البصرية",
      description:
        "تجربة تعلم ممتعة لطلاب المرحلة الابتدائية في مصر لبناء أساس متين في اللغة العربية والرياضيات والعلوم والـ ICT.",
      thumbnail: "primary",
      price: 300,
      discountPrice: 199,
      level: "المرحلة الابتدائية",
      durationHours: 28,
      isFeatured: false,
      isBundle: false,
      badge: "تفاعلي للأطفال",
      rating: 4.9,
      studentsCount: 1980,
      stageId: stagePrimary.id,
      subjectId: subPrimaryAll.id,
      teacherId: tArabic.id,
      modules: {
        create: [
          {
            title: "أساسيات القراءة والإعراب البسيط",
            order: 1,
            lessons: {
              create: [
                {
                  title: "الجملة الاسمية والفعلية بطريقة القصص المصورة",
                  description: "درس ممتع ومبسط لطلاب المرحلة الابتدائية.",
                  videoUrl: sampleVideo1,
                  durationMinutes: 25,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "كراسة الأنشطة الممتعة",
                  pdfSummary: "الجملة الاسمية تبدأ باسم وتتكون من مبتدأ وخبر مرفوعين دائماً.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.create({
    data: {
      slug: "azhar-sharia-arabic",
      title: "الثانوية الأزهرية — النحو والصرف والبلاغة والمواد الشرعية",
      subtitle: "شرح منهج الأزهر الشريف بدقة عالية + حل امتحانات البوكليت الأزهري",
      description:
        "كورس مخصص لطلاب الشهادة الثانوية الأزهرية (علمي وأدبي) مع التركيز على شواهد ابن مالك ومسائل الصرف الدقيقة وبوكليت السنوات السابقة.",
      thumbnail: "azhar",
      price: 500,
      discountPrice: 350,
      level: "الثالث الثانوي الأزهري",
      durationHours: 50,
      isFeatured: false,
      isBundle: false,
      badge: "منهج الأزهر الشريف",
      rating: 5.0,
      studentsCount: 1760,
      stageId: stageAzhar.id,
      subjectId: subAzharSharia.id,
      teacherId: tArabic.id,
      modules: {
        create: [
          {
            title: "النداء والاختصاص والتحذير والإغراء (ألفية ابن مالك)",
            order: 1,
            lessons: {
              create: [
                {
                  title: "أحكام المنادى المفرد والمضاف والشبيه بالمضاف",
                  description: "شرح أبيات الألفية وحل تدريبات كتاب المعهد الأزهري.",
                  videoUrl: sampleVideo2,
                  durationMinutes: 45,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "مذكرة النحو الأزهري الشاملة",
                  pdfSummary: "يبنى المنادى على ما يرفع به إذا كان مفرداً علماً أو نكرة مقصودة، وينصب إذا كان مضافاً أو شبيهاً بالمضاف أو نكرة غير مقصودة.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.course.create({
    data: {
      slug: "sat-est-math-2026",
      title: "التأهيل الشامل لـ SAT / EST Math — المدارس الدولية في مصر",
      subtitle: "استراتيجيات الحل السريع + نماذج الامتحانات الرسمية + مسائل الـ Calculator & No-Calculator",
      description:
        "كورس متكامل لطلاب الدبلومة الأمريكية والمدارس الدولية في مصر لتحقيق +750 في قسم الرياضيات لاختبارات EST و SAT و ACT.",
      thumbnail: "math",
      price: 950,
      discountPrice: 650,
      level: "الدبلومة الأمريكية / IG",
      durationHours: 48,
      isFeatured: false,
      isBundle: false,
      badge: "EST & SAT",
      rating: 4.9,
      studentsCount: 1620,
      stageId: stageIntl.id,
      subjectId: subIntlMath.id,
      teacherId: tMath.id,
      modules: {
        create: [
          {
            title: "Heart of Algebra & Problem Solving",
            order: 1,
            lessons: {
              create: [
                {
                  title: "Linear Equations, Systems & Word Problems Shortcuts",
                  description: "طرق الحل السريع في أقل من 45 ثانية لكل سؤال.",
                  videoUrl: sampleVideo1,
                  durationMinutes: 40,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "EST Math Formula Sheet PDF",
                  pdfSummary: "Slope m = (y2 - y1)/(x2 - x1). Quadratic formula and vertex form shortcuts.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  const cFullStack = await prisma.course.create({
    data: {
      slug: "fullstack-nextjs-2026",
      title: "احتراف تطوير الويب Full-Stack (Next.js 15 + TypeScript + AI)",
      subtitle: "من الصفر حتى بناء منصات حقيقية ونشرها على Vercel — لطلبة الجامعات والخريجين",
      description:
        "كورس عملي شامل لبناء تطبيقات ويب احترافية بمستوى الشركات باستخدام React 19 و Next.js 15 و Prisma وقواعد البيانات وبوابات الدفع مع مشاريع حقيقية للـ Portfolio.",
      thumbnail: "tech",
      price: 1200,
      discountPrice: 790,
      level: "جامعي / احترافي",
      durationHours: 80,
      isFeatured: true,
      isBundle: false,
      badge: "الأكثر طلباً في البرمجة",
      rating: 5.0,
      studentsCount: 3120,
      stageId: stageUniv.id,
      subjectId: subProgramming.id,
      teacherId: tTech.id,
      modules: {
        create: [
          {
            title: "المرحلة الأولى: معمارية Next.js App Router و TypeScript",
            order: 1,
            lessons: {
              create: [
                {
                  title: "بناء Server Components و API Routes الاحترافية",
                  description: "فهم الفارق الجوهري بين Server و Client Components وتصميم معمارية قابلة للتوسع.",
                  videoUrl: sampleVideo3,
                  durationMinutes: 55,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "خارطة طريق Full-Stack Developer 2026",
                  pdfSummary: "استخدم Server Components لجلب البيانات بأمان، و Client Components للتفاعل، و Prisma ORM لإدارة قواعد البيانات بـ Type Safety كامل.",
                },
                {
                  title: "تصميم قواعد البيانات بـ Prisma و Auth بـ JWT",
                  description: "بناء نظام مستخدمين وصلاحيات متكامل وحماية المسارات.",
                  videoUrl: sampleVideo1,
                  durationMinutes: 62,
                  order: 2,
                  isFreePreview: false,
                  pdfTitle: "دليل أمان التطبيقات والمصادقة",
                  pdfSummary: "دائماً خزّن كلمات المرور مشفرة بـ bcrypt واستخدم HTTP-Only Cookies مع JWT.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  const cBundleScience = await prisma.course.create({
    data: {
      slug: "thanawya-vip-bundle-2026",
      title: "الباقة الماسية للثانوية العامة 2026 (فيزياء + كيمياء + عربي + إنجليزي)",
      subtitle: "وفر 45% واحصل على 4 مواد كاملة + البث المباشر + بنوك الأسئلة والمذكرات",
      description:
        "الباقة الأقوى لطلاب الثانوية العامة في مصر! تشمل اشتراكاً سنوياً كاملاً في الفيزياء والكيمياء واللغة العربية واللغة الإنجليزية مع متابعة أسبوعية واختبارات شاملة وإشعارات لولي الأمر.",
      thumbnail: "bundle",
      price: 2280,
      discountPrice: 1250,
      level: "باقة التوفير الشاملة",
      durationHours: 218,
      isFeatured: true,
      isBundle: true,
      badge: "وفر 45% 🔥 باقة VIP",
      rating: 5.0,
      studentsCount: 2740,
      stageId: stageThanawya.id,
      subjectId: subPhysics.id,
      teacherId: tPhysics.id,
      modules: {
        create: [
          {
            title: "محتوى الباقة المتكاملة ومراجعات الأوائل",
            order: 1,
            lessons: {
              create: [
                {
                  title: "خطة المذاكرة الذكية وتنظيم الوقت لأوائل الثانوية العامة",
                  description: "جدول عملي للمذاكرة والمراجعة وحل الامتحانات من الشهر الأول حتى ليلة الامتحان.",
                  videoUrl: sampleVideo2,
                  durationMinutes: 35,
                  order: 1,
                  isFreePreview: true,
                  pdfTitle: "جدول المتفوقين الأسبوعي PDF",
                  pdfSummary: "خصص ساعتين يومياً للتطبيق العملي وحل الأسئلة بعد فهم الشرح، ولا تؤجل تراكم الحصص.",
                },
              ],
            },
          },
        ],
      },
    },
  });

  // 5. Quizzes & Questions
  const quizPhysics = await prisma.quiz.create({
    data: {
      title: "امتحان تفاعلي: التيار الكهربي وقانون أوم والمقاومات",
      description: "10 دقائق لاختبار فهمك للدرس الأول والثاني بنظام التابلت مع تفسير فوري للإجابات.",
      timeLimitMinutes: 15,
      passingScore: 60,
      courseId: cPhysics.id,
      questions: {
        create: [
          {
            text: "إذا تم سحب سلك معدني بانتظام حتى زاد طوله إلى ضعف طوله الأصلي، فإن مقاومته الكهربية:",
            options: JSON.stringify([
              "تزداد إلى الضعف",
              "تزداد إلى أربعة أمثالها",
              "تقل إلى النصف",
              "تظل ثابتة لا تتغير",
            ]),
            correctIndex: 1,
            explanation:
              "عند سحب السلك يظل الحجم ثابتاً، فإذا زاد الطول L للضعف تقل المساحة A للنصف، وبالتعويض في R = ρe·L/A تزداد المقاومة 4 أمثال.",
          },
          {
            text: "ثلاث مقاومات متساوية قيمة كل منها 12 أوم وصلت على التوازي، تكون المقاومة المكافئة لها:",
            options: JSON.stringify(["36 أوم", "12 أوم", "4 أوم", "3 أوم"]),
            correctIndex: 2,
            explanation: "في حالة التوصيل على التوازي لمقاومات متساوية: R_eq = R / N = 12 / 3 = 4 أوم.",
          },
          {
            text: "الوحدة المكافئة لوحدة الفولت (V) هي:",
            options: JSON.stringify(["جول / كولوم", "أمبير × كولوم", "جول × كولوم", "وات / ثانية"]),
            correctIndex: 0,
            explanation: "فرق الجهد V = W / Q، حيث الشغل W بالجول والشحنة Q بالكولوم، إذن الفولت يكافئ جول/كولوم.",
          },
          {
            text: "في قانون أوم للدائرة المغلقة، تزداد قراءة الفولتميتر بين طرفي البطارية عندما:",
            options: JSON.stringify([
              "تقل المقاومة الخارجية للدائرة",
              "تزداد المقاومة الخارجية للدائرة",
              "يزداد التيار المار في الدائرة",
              "تزداد المقاومة الداخلية للبطارية",
            ]),
            correctIndex: 1,
            explanation:
              "من العلاقة V = VB - I·r، عندما تزداد المقاومة الخارجية يقل التيار الكلي I وبالتالي يقل المقدار I·r فتزداد V.",
          },
        ],
      },
    },
  });

  await prisma.quiz.create({
    data: {
      title: "اختبار النحو والبلاغة — الهمزات وإعمال المشتقات",
      description: "أسئلة بنظام البابل شيت تقيس نواتج التعلم والفهم الدقيق.",
      timeLimitMinutes: 15,
      passingScore: 60,
      courseId: cArabic.id,
      questions: {
        create: [
          {
            text: "أي الجمل التالية كُتبت فيها الهمزة بطريقة صحيحة إملائياً؟",
            options: JSON.stringify([
              "إن أبناؤنا متفوقون",
              "إن أبناءنا متفوقون",
              "إن أبنائنا متفوقون",
              "إن أبناءنا متفوقين",
            ]),
            correctIndex: 1,
            explanation: "اسم (إنّ) منصوب، والهمزة المتوسطة المفتوحة بعد ألف مد تُكتب على السطر: أبناءَنا، وخبرها مرفوع: متفوقون.",
          },
          {
            text: "في قولنا: (أمُقَدِّرٌ الطالبُ فضلَ معلميه؟) — إعراب كلمة (فضلَ):",
            options: JSON.stringify([
              "فاعل مرفوع",
              "مفعول به لاسم الفاعل العامل",
              "مضاف إليه مجرور",
              "خبر مرفوع",
            ]),
            correctIndex: 1,
            explanation: "(مقدِّر) اسم فاعل من الفعل (قدّر) اعتمد على استفهام، فرفع فاعلاً (الطالبُ) ونصب مفعولاً به (فضلَ).",
          },
          {
            text: "قال الشاعر: (ضحك المشيب برأسه فبكى) — نوع الصورة البيانية في (ضحك المشيب):",
            options: JSON.stringify(["تشبيه بليغ", "استعارة تصريحية", "استعارة مكنية", "مجاز مرسل"]),
            correctIndex: 2,
            explanation: "شبّه المشيب بإنسان يضحك، وحذف المشبه به (الإنسان) وأتى بصفة من صفاته (ضحك)، فهي استعارة مكنية سر جمالها التشخيص.",
          },
        ],
      },
    },
  });

  await prisma.quiz.create({
    data: {
      title: "اختبار الكيمياء — العناصر الانتقالية والحديد",
      description: "اختبر معلوماتك في حالات التأكسد ومعادلات الحديد.",
      timeLimitMinutes: 12,
      passingScore: 60,
      courseId: cChemistry.id,
      questions: {
        create: [
          {
            text: "أقصى حالة تأكسد لعناصر السلسلة الانتقالية الأولى توجد في عنصر:",
            options: JSON.stringify(["الحديد (Fe)", "الكروم (Cr)", "المنجنيز (Mn)", "الفاناديوم (V)"]),
            correctIndex: 2,
            explanation: "يصل المنجنيز (25Mn) لحالة التأكسد +7 لفقد إلكتروني 4s و 5 إلكترونات من 3d.",
          },
          {
            text: "عند تسخين أكسالات الحديد (II) بمعزل عن الهواء ينتج:",
            options: JSON.stringify([
              "أكسيد حديد ثلاثي",
              "أكسيد حديد ثنائي",
              "أكسيد حديد مغناطيسي",
              "كبريتات حديد",
            ]),
            correctIndex: 1,
            explanation: "أول أكسيد الكربون الناتج يعمل كعامل مختزل يمنع تأكسد FeO، فينتج أكسيد الحديد الثنائي FeO.",
          },
        ],
      },
    },
  });

  // 6. Activation Codes (أكواد وكروت الشحن — شغالة فوراً للاختبار!)
  await prisma.activationCode.createMany({
    data: [
      {
        code: "STACK-PHYS-2026",
        type: "COURSE",
        value: 450,
        courseId: cPhysics.id,
        batchName: "دفعة سنتر مدينة نصر - أوائل 2026",
        isUsed: false,
      },
      {
        code: "STACK-ARAB-2026",
        type: "COURSE",
        value: 390,
        courseId: cArabic.id,
        batchName: "دفعة سنتر الدقي - اللغة العربية",
        isUsed: false,
      },
      {
        code: "STACK-CHEM-2026",
        type: "COURSE",
        value: 420,
        courseId: cChemistry.id,
        batchName: "دفعة الإسكندرية - كيمياء",
        isUsed: false,
      },
      {
        code: "STACK-BUNDLE-VIP",
        type: "COURSE",
        value: 1250,
        courseId: cBundleScience.id,
        batchName: "كروت VIP الذهبية",
        isUsed: false,
      },
      {
        code: "STACK-WALLET-500",
        type: "WALLET",
        value: 500,
        batchName: "كروت شحن الرصيد فئة 500 ج.م",
        isUsed: false,
      },
      {
        code: "STACK-WALLET-1000",
        type: "WALLET",
        value: 1000,
        batchName: "كروت شحن الرصيد فئة 1000 ج.م",
        isUsed: false,
      },
      {
        code: "STACK-USED-9001",
        type: "COURSE",
        value: 790,
        courseId: cFullStack.id,
        batchName: "دفعة حاسبات ومعلومات",
        isUsed: true,
        usedById: student1.id,
        usedAt: new Date(Date.now() - 86400000 * 3),
      },
    ],
  });

  // 7. Live Sessions
  const now = Date.now();
  await prisma.liveSession.createMany({
    data: [
      {
        title: "بث مباشر الآن: أقوى مراجعة على قانون كيرشوف وأفكار المسائل الصعبة",
        description: "تفاعل مباشر مع م. أحمد المنشاوي، اطرح أسئلتك على الهواء وحل معنا نماذج الوزارة.",
        teacherId: tPhysics.id,
        courseId: cPhysics.id,
        scheduledAt: new Date(now - 1000 * 60 * 15),
        durationMinutes: 90,
        status: "LIVE",
        viewersCount: 342,
        roomTopic: "الكهربية وقوانين كيرشوف",
      },
      {
        title: "لايف الكيمياء العضوية: تسمية الألكانات والألكينات بنظام الأيوباك",
        description: "تطبيق عملي وحل 40 سؤال اختيار من متعدد مع د. سلمى عبد الرحمن.",
        teacherId: tChemistry.id,
        courseId: cChemistry.id,
        scheduledAt: new Date(now + 1000 * 60 * 60 * 4),
        durationMinutes: 75,
        status: "UPCOMING",
        viewersCount: 128,
        roomTopic: "الكيمياء العضوية - IUPAC",
      },
      {
        title: "مراجعة النصوص المتحررة والبلاغة — إزاي تحلل النص الشعري؟",
        description: "بث تفاعلي مع أ. حسام الدين الشريف لطلاب الصف الثالث الثانوي.",
        teacherId: tArabic.id,
        courseId: cArabic.id,
        scheduledAt: new Date(now + 1000 * 60 * 60 * 24),
        durationMinutes: 90,
        status: "UPCOMING",
        viewersCount: 215,
        roomTopic: "البلاغة والنصوص المتحررة",
      },
      {
        title: "ورشة عمل لايف: بناء SaaS متكامل باستخدام Next.js 15 و AI",
        description: "ورشة عملية تفاعلية لطلبة الجامعات ومطوري الويب مع م. مصطفى محمود.",
        teacherId: tTech.id,
        courseId: cFullStack.id,
        scheduledAt: new Date(now + 1000 * 60 * 60 * 48),
        durationMinutes: 120,
        status: "UPCOMING",
        viewersCount: 184,
        roomTopic: "Next.js 15 & Full-Stack Architecture",
      },
    ],
  });

  // 8. Enrollments, Progress, QuizAttempt, Orders, Reviews for Demo Student
  await prisma.enrollment.createMany({
    data: [
      {
        userId: student1.id,
        courseId: cPhysics.id,
        progressPercent: 40,
        activatedVia: "WALLET",
      },
      {
        userId: student1.id,
        courseId: cFullStack.id,
        progressPercent: 50,
        activatedVia: "CODE",
      },
    ],
  });

  const firstPhysicsLesson = await prisma.lesson.findFirst({
    where: { module: { courseId: cPhysics.id } },
    orderBy: { order: "asc" },
  });
  if (firstPhysicsLesson) {
    await prisma.lessonProgress.create({
      data: {
        userId: student1.id,
        lessonId: firstPhysicsLesson.id,
        completed: true,
      },
    });
    await prisma.lessonComment.createMany({
      data: [
        {
          content: "يا هندسة الشرح ممتاز جداً! لو السلك تم ثنيه من منتصفه بدل سحبه، المساحة بتزيد للضعف والطول بيقل للنصف صح؟",
          userId: student1.id,
          lessonId: firstPhysicsLesson.id,
        },
        {
          content: "أحسنت يا عمر! بالظبط كده: الطول يقل للنصف والمساحة تتضاعف فتقل المقاومة للربع. بالتوفيق يا بطل 👏",
          userId: tPhysics.id,
          lessonId: firstPhysicsLesson.id,
        },
      ],
    });
  }

  await prisma.quizAttempt.create({
    data: {
      userId: student1.id,
      quizId: quizPhysics.id,
      score: 3,
      total: 4,
      percentage: 75,
      passed: true,
      answers: JSON.stringify({ "0": 1, "1": 2, "2": 0, "3": 0 }),
    },
  });

  await prisma.order.createMany({
    data: [
      {
        userId: student1.id,
        courseId: cPhysics.id,
        type: "COURSE",
        amount: 450,
        paymentMethod: "VODAFONE_CASH",
        referenceNumber: "VFC-8849201",
        status: "COMPLETED",
      },
      {
        userId: student2.id,
        courseId: cArabic.id,
        type: "COURSE",
        amount: 390,
        paymentMethod: "INSTAPAY",
        referenceNumber: "IPA-5521049",
        status: "PENDING",
      },
      {
        userId: student1.id,
        type: "WALLET_TOPUP",
        amount: 1000,
        paymentMethod: "FAWRY",
        referenceNumber: "FWR-9120441",
        status: "COMPLETED",
      },
    ],
  });

  await prisma.review.createMany({
    data: [
      {
        rating: 5,
        comment: "منصة عالمية بجد! مشغل الفيديو سلس جداً والامتحانات الفورية بتصلح الغلط وبتفهمنا السبب فوراً.",
        userId: student1.id,
        courseId: cPhysics.id,
      },
      {
        rating: 5,
        comment: "نظام الأكواد ومحفظة فودافون كاش سهل جداً والمذكرات منظمة للغاية. شكراً م. أحمد المنشاوي!",
        userId: student2.id,
        courseId: cPhysics.id,
      },
      {
        rating: 5,
        comment: "أستاذ حسام الدين بيبسط النحو والبلاغة بطريقة تخليك تقفل الامتحان وإنت مطمن.",
        userId: student1.id,
        courseId: cArabic.id,
      },
    ],
  });

  console.log("Stack Academy Egypt database seeded successfully! Admin:", admin.email);
}
