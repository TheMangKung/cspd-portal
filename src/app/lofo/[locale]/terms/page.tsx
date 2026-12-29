import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n";

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const isTh = locale === "th";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
        {isTh ? "ข้อกำหนดการใช้งาน (Terms of Service)" : "Terms of Service"}
      </h1>
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          {isTh
            ? "การใช้งานระบบ LOFO Hub ถือว่าผู้ใช้งานตกลงที่จะให้ข้อมูลที่เป็นความจริง ไม่สร้างประกาศเท็จ และเคารพความเป็นเจ้าของของผู้อื่น"
            : "By using LOFO Hub, you agree to submit accurate reports, refrain from false claims, and respect the property and privacy of others."}
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "1. การยืนยันความเป็นเจ้าของ" : "1. Ownership Verification"}
        </h2>
        <p>
          {isTh
            ? "ก่อนส่งมอบสิ่งของทุกครั้ง ผู้เก็บได้หรือเจ้าหน้าที่ควรตรวจสอบหลักฐานแสดงความเป็นเจ้าของ เช่น ตำหนิเฉพาะตัว เอกสารซื้อขาย หรือการปลดล็อกอุปกรณ์"
            : "Before releasing any item, finders and staff should verify ownership through unique traits, receipts, or device unlock verification."}
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "2. ความปลอดภัยในการนัดรับ" : "2. Safe Handover"}
        </h2>
        <p>
          {isTh
            ? "แนะนำให้นัดส่งมอบสิ่งของในพื้นที่สาธารณะที่สว่าง มีผู้คนพลุกพล่าน หรือมีกล้อง CCTV เพื่อความปลอดภัยของทั้งสองฝ่าย และหลีกเลี่ยงการโอนเงินล่วงหน้า"
            : "Arrange handovers in well-lit, populated public areas or near CCTV for the safety of all parties, and avoid sending money in advance."}
        </p>
      </div>
    </div>
  );
}
