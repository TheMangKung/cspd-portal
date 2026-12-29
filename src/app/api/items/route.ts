import { NextRequest, NextResponse } from "next/server";
import {
  createItem,
  queryItems,
  toPublicItem,
  type CustodyMode,
  type ItemType,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const categoriesRaw = sp.get("categories") || "";
  const categories = categoriesRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const result = queryItems({
    q: sp.get("q") || undefined,
    type: sp.get("type") || undefined,
    status: sp.get("status") || undefined,
    zone: sp.get("zone") || undefined,
    location: sp.get("location") || undefined,
    from: sp.get("from") || undefined,
    to: sp.get("to") || undefined,
    categories,
    trackable: sp.get("trackable") === "1" || sp.get("trackable") === "true",
    page: Number(sp.get("page")) || 1,
    limit: Number(sp.get("limit")) || 12,
    includePrivate: false,
  });

  return NextResponse.json({
    ...result,
    items: result.items.map(toPublicItem),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const type: ItemType = body.type === "found" ? "found" : "lost";
    const custodyMode: CustodyMode =
      type === "lost"
        ? "none"
        : body.custodyMode === "deposited"
          ? "deposited"
          : "keeper";
    const depositUnit =
      custodyMode === "deposited" ? String(body.depositUnit ?? "").trim() : "";
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const zone = String(body.zone ?? "").trim();
    const location = String(body.location ?? "").trim();
    const eventDate = String(body.eventDate ?? "").trim();
    const categories = Array.isArray(body.categories)
      ? body.categories.map((c: unknown) => String(c)).filter(Boolean)
      : [];
    const images = Array.isArray(body.images)
      ? body.images
          .map((u: unknown) => String(u))
          .filter(
            (u: string) =>
              u.startsWith("/api/uploads/") || u.startsWith("/sample-items/")
          )
          .slice(0, 5)
      : [];
    const trackingService = String(body.trackingService ?? "none").trim();
    const trackingNote = String(body.trackingNote ?? "").trim();
    const deskReference = String(body.deskReference ?? "").trim();
    const reporterName = String(body.reporterName ?? "").trim();
    const contactPhone = String(body.contactPhone ?? "").trim();
    const contactLine = String(body.contactLine ?? "").trim();
    const contactEmail = String(body.contactEmail ?? "").trim();
    const contactHours = String(body.contactHours ?? "").trim();
    const verificationHint =
      custodyMode === "keeper" ? String(body.verificationHint ?? "").trim() : "";
    const preferredContact = String(body.preferredContact ?? "phone").trim();
    const managePin = String(body.managePin ?? "").trim();

    if (!title || !description || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      return NextResponse.json(
        { error: "Missing required item details (title, description, or date)." },
        { status: 400 }
      );
    }
    if (type === "lost" && !location) {
      return NextResponse.json(
        { error: "Please specify where the item was likely lost." },
        { status: 400 }
      );
    }
    if (type === "found" && custodyMode === "deposited" && !depositUnit) {
      return NextResponse.json(
        { error: "Please specify which office or unit you deposited the item with." },
        { status: 400 }
      );
    }
    if (images.length === 0) {
      return NextResponse.json(
        { error: "At least 1 item image is required." },
        { status: 400 }
      );
    }
    if (categories.length === 0) {
      return NextResponse.json(
        { error: "At least 1 item category must be selected." },
        { status: 400 }
      );
    }
    if (!reporterName || (!contactPhone && !contactLine && !contactEmail)) {
      return NextResponse.json(
        { error: "Reporter name and at least 1 contact method are required." },
        { status: 400 }
      );
    }
    if (managePin.length < 4 || managePin.length > 20) {
      return NextResponse.json(
        { error: "Please set a case passcode between 4 and 20 characters." },
        { status: 400 }
      );
    }

    const created = createItem({
      type,
      custodyMode,
      depositUnit,
      title,
      description,
      zone,
      location,
      eventDate,
      categories,
      images,
      trackingService,
      trackingNote,
      reportedToDesk: custodyMode === "deposited",
      deskReference,
      reporterName,
      contactPhone,
      contactLine,
      contactEmail,
      contactHours,
      verificationHint,
      preferredContact,
      managePin,
    });

    return NextResponse.json(
      { id: created.id, slug: created.slug, item: toPublicItem(created) },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to publish report.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
