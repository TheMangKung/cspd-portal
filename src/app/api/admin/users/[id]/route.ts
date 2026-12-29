import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import { deleteAdminUser, updateAdminUser } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const password =
      typeof body.password === "string" && body.password.length > 0
        ? body.password
        : undefined;
    if (password !== undefined && password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const updated = await updateAdminUser(numericId, {
      displayName:
        typeof body.displayName === "string" ? body.displayName : undefined,
      role: body.role === "admin" || body.role === "officer" ? body.role : undefined,
      password,
    });
    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update user." }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 });
  }
  if (numericId === officer.id) {
    return NextResponse.json(
      { error: "Cannot delete your own active account." },
      { status: 400 }
    );
  }

  const res = await deleteAdminUser(numericId);
  if (!res.ok) {
    return NextResponse.json({ error: res.error || "Delete failed." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
