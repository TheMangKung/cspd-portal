import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import {
  deleteItemById,
  updateItemAdmin,
  type CustodyMode,
  type ItemStatus,
} from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: ItemStatus[] = ["active", "returned", "pending", "archived"];
const ALLOWED_CUSTODY: CustodyMode[] = ["none", "keeper", "deposited"];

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
    return NextResponse.json({ error: "Invalid item ID." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const status =
      typeof body.status === "string" && ALLOWED_STATUSES.includes(body.status as ItemStatus)
        ? (body.status as ItemStatus)
        : undefined;
    const custodyMode =
      typeof body.custodyMode === "string" &&
      ALLOWED_CUSTODY.includes(body.custodyMode as CustodyMode)
        ? (body.custodyMode as CustodyMode)
        : undefined;
    const depositUnit =
      typeof body.depositUnit === "string" ? body.depositUnit.trim() : undefined;
    const handoverNote =
      typeof body.handoverNote === "string" ? body.handoverNote.trim() : undefined;
    const reportedToDesk =
      typeof body.reportedToDesk === "boolean" ? body.reportedToDesk : undefined;
    const deskReference =
      typeof body.deskReference === "string" ? body.deskReference.trim() : undefined;

    const updated = updateItemAdmin(numericId, {
      status,
      custodyMode,
      depositUnit,
      handoverNote,
      reportedToDesk,
      deskReference,
    });
    if (!updated) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }
    const { managePinHash: _omitted, ...safeItem } = updated;
    void _omitted;
    return NextResponse.json({ item: safeItem });
  } catch {
    return NextResponse.json({ error: "Failed to update item." }, { status: 400 });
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
    return NextResponse.json({ error: "Invalid item ID." }, { status: 400 });
  }

  const ok = deleteItemById(numericId);
  if (!ok) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
