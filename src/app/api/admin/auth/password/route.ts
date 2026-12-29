import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer, verifyPassword } from "@/lib/auth";
import { getAdminByUsername, updateAdminPassword } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword ?? "");
    const newPassword = String(body.newPassword ?? "");

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const row = await getAdminByUsername(officer.username);
    if (!row || !verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    await updateAdminPassword(officer.id, newPassword);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Password update failed." }, { status: 400 });
  }
}
