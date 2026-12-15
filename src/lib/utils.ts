import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEGP(amount: number): string {
  return `${amount.toLocaleString("ar-EG")} ج.م`;
}

export const EGYPT_GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "الدقهلية",
  "الشرقية",
  "المنوفية",
  "الغربية",
  "القليوبية",
  "البحيرة",
  "كفر الشيخ",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "مطروح",
];

export const STUDENT_GRADES = [
  "الصف الثالث الثانوي - علمي علوم",
  "الصف الثالث الثانوي - علمي رياضة",
  "الصف الثالث الثانوي - أدبي",
  "الصف الثاني الثانوي - علمي",
  "الصف الثاني الثانوي - أدبي",
  "الصف الأول الثانوي",
  "الثانوية الأزهرية",
  "الصف الثالث الإعدادي",
  "الصف الثاني الإعدادي",
  "الصف الأول الإعدادي",
  "المرحلة الابتدائية (4 - 6)",
  "IG / American Diploma",
  "جامعي / كورسات ومهارات",
];

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  WALLET: "محفظة ستاك أكاديمي",
  VODAFONE_CASH: "فودافون كاش",
  INSTAPAY: "إنستاباي (InstaPay)",
  FAWRY: "فوري (Fawry)",
  CARD: "بطاقة بنكية (Visa / Meeza)",
  CODE: "كود / كارت شحن",
  FREE: "مجاني",
};
