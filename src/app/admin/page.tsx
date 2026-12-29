import type { Metadata } from "next";
import { getAuthenticatedOfficer } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ระบบจัดการผู้ดูแล | ศูนย์ส่งเสริมและพัฒนานักศึกษา มหาวิทยาลัยวลัยลักษณ์",
};

export default async function AdminPage() {
  const officer = await getAuthenticatedOfficer();
  return <AdminDashboardClient initialOfficer={officer} />;
}
