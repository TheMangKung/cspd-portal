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
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
        {isTh ? "นโยบายความเป็นส่วนตัว" : "Privacy Policy"}
      </h1>
      <div className="rounded-xl border border-[#E5E2EE] dark:border-[#252A3D] bg-white dark:bg-[#141827] p-6 sm:p-8 space-y-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          {isTh
            ? "LOFO ของหายได้คืน ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์ เก็บข้อมูลติดต่อของผู้แจ้งเพื่อใช้ประสานงานส่งคืนสิ่งของเท่านั้น"
            : "LOFO Lost & Found, Division of Student Support and Development, Walailak University collects contact details solely to coordinate item recovery."}
        </p>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "1. การปกป้องข้อมูลติดต่อ" : "1. Contact Protection"}
        </h2>
        <p>
          {isTh
            ? "เบอร์โทรศัพท์ LINE ID และอีเมลจะไม่แสดงในหน้าค้นหาสาธารณะ และจะเปิดดูได้เมื่อผ่านการตรวจสอบป้องกันบอทบนหน้ารายละเอียดสิ่งของเท่านั้น"
            : "Phone numbers, LINE IDs, and emails never appear on public search cards and are shown only after completing an anti-bot check on the item page."}
        </p>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "2. รูปภาพและข้อมูลเอกสาร" : "2. Photos and Sensitive Documents"}
        </h2>
        <p>
          {isTh
            ? "ในขั้นตอนอัปโหลดรูปภาพ ผู้แจ้งควรใช้เครื่องมือเบลอในระบบเพื่อปิดบังเลขบัตรประชาชน เลขบัตรนักศึกษา เลขพาสปอร์ต วันเกิด และลายเซ็นก่อนเผยแพร่ เจ้าหน้าที่มีสิทธิ์ลบหรือซ่อนภาพที่มีข้อมูลอ่อนไหวได้ทันที"
            : "In the photo upload step, use the built-in blur tool to hide ID numbers, student numbers, passport codes, birthdates, and signatures before posting. Staff may hide or remove sensitive images when needed."}
        </p>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {isTh ? "3. การปิดประกาศและซ่อนข้อมูล" : "3. Closing Listings and Hiding Contacts"}
        </h2>
        <p>
          {isTh
            ? "เมื่อส่งคืนเรียบร้อยแล้ว ผู้โพสต์ใช้รหัสที่ตั้งไว้ตอนลงประกาศเพื่อกดปิดเคสและซ่อนช่องทางติดต่อได้ทันที หรือแจ้งผู้ดูแลระบบให้ช่วยจัดการได้"
            : "Once returned, use the passcode created during submission to mark the item Returned and hide your contact details immediately, or contact an administrator."}
        </p>
      </div>
    </div>
  );
}
