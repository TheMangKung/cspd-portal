import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import { deleteStoryById } from "@/lib/db";

export const dynamic = "force-dynamic";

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
    return NextResponse.json({ error: "Invalid story ID." }, { status: 400 });
  }

  const ok = deleteStoryById(numericId);
  if (!ok) {
    return NextResponse.json({ error: "Story not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
