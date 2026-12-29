import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import {
  deleteItemById,
  updateItemAdmin,
  type AdminUpdateItemInput,
  type CustodyMode,
  type ItemStatus,
  type ItemType,
} from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES: ItemType[] = ["lost", "found"];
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
    const updates: AdminUpdateItemInput = {};

    if (typeof body.type === "string" && ALLOWED_TYPES.includes(body.type as ItemType)) {
      updates.type = body.type as ItemType;
    }
    if (typeof body.status === "string" && ALLOWED_STATUSES.includes(body.status as ItemStatus)) {
      updates.status = body.status as ItemStatus;
    }
    if (
      typeof body.custodyMode === "string" &&
      ALLOWED_CUSTODY.includes(body.custodyMode as CustodyMode)
    ) {
      updates.custodyMode = body.custodyMode as CustodyMode;
    }
    if (typeof body.depositUnit === "string") updates.depositUnit = body.depositUnit;
    if (typeof body.title === "string") {
      if (!body.title.trim()) {
        return NextResponse.json({ error: "Title cannot be empty." }, { status: 400 });
      }
      updates.title = body.title;
    }
    if (typeof body.description === "string") updates.description = body.description;
    if (typeof body.zone === "string") updates.zone = body.zone;
    if (typeof body.location === "string") updates.location = body.location;
    if (typeof body.eventDate === "string") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(body.eventDate.trim())) {
        return NextResponse.json({ error: "Invalid event date format." }, { status: 400 });
      }
      updates.eventDate = body.eventDate;
    }
    if (Array.isArray(body.categories)) {
      updates.categories = body.categories
        .map((c: unknown) => String(c))
        .filter(Boolean);
    }
    if (Array.isArray(body.images)) {
      updates.images = body.images
        .map((u: unknown) => String(u).trim())
        .filter((u: string) => u.startsWith("/api/uploads/"))
        .slice(0, 5);
    }
    if (typeof body.trackingService === "string") {
      updates.trackingService = body.trackingService;
    }
    if (typeof body.trackingNote === "string") updates.trackingNote = body.trackingNote;
    if (typeof body.reportedToDesk === "boolean") {
      updates.reportedToDesk = body.reportedToDesk;
    }
    if (typeof body.deskReference === "string") updates.deskReference = body.deskReference;
    if (typeof body.reporterName === "string") updates.reporterName = body.reporterName;
    if (typeof body.contactPhone === "string") updates.contactPhone = body.contactPhone;
    if (typeof body.contactLine === "string") updates.contactLine = body.contactLine;
    if (typeof body.contactEmail === "string") updates.contactEmail = body.contactEmail;
    if (typeof body.contactHours === "string") updates.contactHours = body.contactHours;
    if (typeof body.verificationHint === "string") {
      updates.verificationHint = body.verificationHint;
    }
    if (typeof body.preferredContact === "string") {
      updates.preferredContact = body.preferredContact;
    }
    if (typeof body.handoverNote === "string") updates.handoverNote = body.handoverNote;
    if (body.clearManagePin === true) {
      updates.clearManagePin = true;
    } else if (typeof body.newManagePin === "string" && body.newManagePin.trim()) {
      const pin = body.newManagePin.trim();
      if (pin.length < 4 || pin.length > 20) {
        return NextResponse.json(
          { error: "New Manage PIN must be 4–20 characters." },
          { status: 400 }
        );
      }
      updates.newManagePin = pin;
    }

    const updated = await updateItemAdmin(numericId, updates);
    if (!updated) {
      return NextResponse.json({ error: "Item not found." }, { status: 404 });
    }
    const { managePinHash, ...rest } = updated;
    return NextResponse.json({ item: { ...rest, hasManagePin: Boolean(managePinHash) } });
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

  const ok = await deleteItemById(numericId);
  if (!ok) {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
