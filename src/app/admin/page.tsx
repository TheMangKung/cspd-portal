import { getAuthenticatedOfficer } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const officer = await getAuthenticatedOfficer();
  return <AdminDashboardClient initialOfficer={officer} />;
}
