import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "LOFO ของหายได้คืน | ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์",
  description:
    "บริการแจ้งของหายและของเก็บได้ออนไลน์สำหรับนักศึกษาและบุคลากรมหาวิทยาลัยวลัยลักษณ์",
};

export default function LofoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
