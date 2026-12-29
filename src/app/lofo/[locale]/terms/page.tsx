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
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
        {isTh ? "ข้อกำหนดการใช้งาน" : "Terms of Service"}
      </h1>
      <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 sm:p-8 space-y-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          {isTh
            ? "การใช้งาน LOFO ของหายได้คืน ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์ ถือว่าผู้ใช้งานตกลงให้ข้อมูลที่เป็นความจริง ไม่ลงประกาศเท็จ และเคารพสิทธิความเป็นเจ้าของของผู้อื่น"
            : "By using LOFO Lost & Found, Division of Student Support and Development, Walailak University, you agree to submit accurate reports and respect the property and privacy of others."}
        </p>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "1. การยืนยันความเป็นเจ้าของ" : "1. Ownership Verification"}
        </h2>
        <p>
          {isTh
            ? "ก่อนส่งมอบสิ่งของ ควรตรวจสอบหลักฐานแสดงความเป็นเจ้าของ เช่น ตำหนิเฉพาะตัว ใบเสร็จ หรือการปลดล็อกอุปกรณ์"
            : "Before releasing any item, verify ownership through distinctive marks, receipts, or device unlock confirmation."}
        </p>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "2. ความปลอดภัยในการนัดรับ" : "2. Safe Handover"}
        </h2>
        <p>
          {isTh
            ? "นัดส่งมอบสิ่งของในพื้นที่สาธารณะภายในมหาวิทยาลัยที่มีผู้คนหรือกล้อง CCTV เช่น อาคารไทยบุรี หรือศูนย์บรรณสารฯ และหลีกเลี่ยงการโอนเงินล่วงหน้า"
            : "Arrange handovers in well-lit public campus areas such as Thaiburi Building or the Library, and avoid sending money in advance."}
        </p>
      </div>
    </div>
  );
}
