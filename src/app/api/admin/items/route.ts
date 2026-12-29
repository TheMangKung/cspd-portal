import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import {
  createItem,
  deleteAllItems,
  deleteItemsByIds,
  getDatabaseEngine,
  getPlatformStats,
  queryItems,
  type CustodyMode,
  type ItemStatus,
  type ItemType,
} from "@/lib/db";

export const dynamic = "force-dynamic";

const ALLOWED_STATUSES: ItemStatus[] = ["active", "returned", "pending", "archived"];
const ALLOWED_CUSTODY: CustodyMode[] = ["none", "keeper", "deposited"];

export async function GET(req: NextRequest) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const [result, stats] = await Promise.all([
    queryItems({
      q: sp.get("q") || undefined,
      type: sp.get("type") || undefined,
      status: sp.get("status") || "all",
      custodyMode: sp.get("custodyMode") || undefined,
      zone: sp.get("zone") || undefined,
      page: Number(sp.get("page")) || 1,
      limit: Math.min(100, Math.max(1, Number(sp.get("limit")) || 50)),
      includePrivate: true,
    }),
    getPlatformStats(),
  ]);

  const safeItems = result.items.map(({ managePinHash, ...rest }) => ({
    ...rest,
    hasManagePin: Boolean(managePinHash),
  }));

  return NextResponse.json({
    ...result,
    items: safeItems,
    stats,
    db: getDatabaseEngine(),
  });
}

export async function POST(req: NextRequest) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const type: ItemType = body.type === "found" ? "found" : "lost";
    const status: ItemStatus =
      typeof body.status === "string" && ALLOWED_STATUSES.includes(body.status as ItemStatus)
        ? (body.status as ItemStatus)
        : "active";
    const custodyMode: CustodyMode =
      type === "lost"
        ? "none"
        : typeof body.custodyMode === "string" &&
            ALLOWED_CUSTODY.includes(body.custodyMode as CustodyMode) &&
            body.custodyMode !== "none"
          ? (body.custodyMode as CustodyMode)
          : "keeper";
    const title = String(body.title ?? "").trim();
    const eventDate = String(body.eventDate ?? "").trim();

    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      return NextResponse.json(
        { error: "Title and valid event date (YYYY-MM-DD) are required." },
        { status: 400 }
      );
    }

    const categories = Array.isArray(body.categories)
      ? body.categories.map((c: unknown) => String(c)).filter(Boolean)
      : [];
    const images = Array.isArray(body.images)
      ? body.images
          .map((u: unknown) => String(u).trim())
          .filter((u: string) => u.startsWith("/api/uploads/"))
          .slice(0, 5)
      : [];
    const managePin = String(body.managePin ?? "").trim();
    if (managePin && (managePin.length < 4 || managePin.length > 20)) {
      return NextResponse.json(
        { error: "Manage PIN must be 4–20 characters when provided." },
        { status: 400 }
      );
    }

    const created = await createItem({
      type,
      status,
      custodyMode,
      depositUnit: custodyMode === "deposited" ? String(body.depositUnit ?? "").trim() : "",
      title,
      description: String(body.description ?? "").trim(),
      zone: String(body.zone ?? "").trim(),
      location: String(body.location ?? "").trim(),
      eventDate,
      categories,
      images,
      trackingService: String(body.trackingService ?? "none").trim() || "none",
      trackingNote: String(body.trackingNote ?? "").trim(),
      reportedToDesk: custodyMode === "deposited",
      deskReference: String(body.deskReference ?? "").trim(),
      reporterName: String(body.reporterName ?? "").trim(),
      contactPhone: String(body.contactPhone ?? "").trim(),
      contactLine: String(body.contactLine ?? "").trim(),
      contactEmail: String(body.contactEmail ?? "").trim(),
      contactHours: String(body.contactHours ?? "").trim(),
      verificationHint:
        custodyMode === "keeper" ? String(body.verificationHint ?? "").trim() : "",
      preferredContact: String(body.preferredContact ?? "phone").trim() || "phone",
      managePin,
      handoverNote: String(body.handoverNote ?? "").trim(),
    });

    const { managePinHash, ...rest } = created;
    return NextResponse.json(
      { item: { ...rest, hasManagePin: Boolean(managePinHash) } },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create item.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    if (body.wipeAll === true && body.confirm === "DELETE_ALL") {
      const deleted = await deleteAllItems();
      return NextResponse.json({ ok: true, deleted });
    }
    if (Array.isArray(body.ids)) {
      const ids = body.ids
        .map((n: unknown) => Number(n))
        .filter((n: number) => Number.isInteger(n) && n > 0);
      if (ids.length === 0) {
        return NextResponse.json({ error: "No valid item IDs provided." }, { status: 400 });
      }
      const deleted = await deleteItemsByIds(ids);
      return NextResponse.json({ ok: true, deleted });
    }
    return NextResponse.json({ error: "Invalid delete request." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Bulk delete failed." }, { status: 400 });
  }
}
