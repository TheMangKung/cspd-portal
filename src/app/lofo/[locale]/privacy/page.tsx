import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n";

export default async function PrivacyPage({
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
        {isTh ? "นโยบายความเป็นส่วนตัว (Privacy Policy)" : "Privacy Policy"}
      </h1>
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          {isTh
            ? "LOFO Hub ให้ความสำคัญสูงสุดต่อการคุ้มครองข้อมูลส่วนบุคคลของผู้แจ้งของหายและผู้เก็บได้ ข้อมูลติดต่อของคุณจะถูกจัดเก็บไว้เพื่อวัตถุประสงค์ในการประสานงานส่งคืนสิ่งของเท่านั้น"
            : "LOFO Hub prioritizes the personal privacy of both reporters and finders. Contact details are collected solely to coordinate safe item recovery."}
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "1. การปกป้องข้อมูลติดต่อ" : "1. Contact Protection"}
        </h2>
        <p>
          {isTh
            ? "เบอร์โทรศัพท์ LINE ID และอีเมลจะไม่ถูกแสดงบนหน้าค้นหาสาธารณะ และจะเปิดเผยเฉพาะเมื่อผู้เข้าชมผ่านการตรวจสอบป้องกันบอทบนหน้ารายละเอียดสิ่งของเท่านั้น"
            : "Phone numbers, LINE IDs, and emails never appear in public search listings and are revealed only after completing server-verified anti-bot checks on the item page."}
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "2. รูปภาพและข้อมูลสำคัญบนเอกสาร" : "2. Photos & Sensitive Document Redaction"}
        </h2>
        <p>
          {isTh
            ? "ผู้ใช้งานควรใช้เครื่องมือเบลอข้อมูลในขั้นตอนที่ 3 เพื่อปกปิดเลขบัตรประชาชน เลขบัตรนักศึกษา/พนักงาน เลขพาสปอร์ต วันเกิด และลายเซ็นก่อนอัปโหลด เจ้าหน้าที่มีสิทธิ์ซ่อนหรือลบภาพที่มีข้อมูลอ่อนไหวโดยไม่ต้องแจ้งล่วงหน้า"
            : "Reporters should use the built-in Step 3 Privacy Blur tool to obscure ID numbers, passport codes, birthdates, and signatures before uploading. Staff may archive or redact sensitive photos for user safety."}
        </p>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "3. การลบหรือแก้ไขข้อมูล" : "3. Removal & Updates"}
        </h2>
        <p>
          {isTh
            ? "เมื่อส่งคืนสิ่งของเรียบร้อยแล้ว ผู้โพสต์สามารถใช้รหัสที่ตั้งไว้ตอนลงประกาศกดปิดเคสเป็น 'คืนเจ้าของแล้ว' เพื่อซ่อนเบอร์ติดต่อกลับได้ทันที (หรือติดต่อผู้ดูแลระบบให้ช่วยปิด/ลบได้ตลอด)"
            : "Once an item is returned, the reporter can use their case passcode to mark it Returned and hide contact details immediately (or ask an admin for help)."}
        </p>
      </div>
    </div>
  );
}
