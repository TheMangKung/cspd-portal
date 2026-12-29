import { NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import { getAllItemsForExport } from "@/lib/db";

export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await getAllItemsForExport();
  const headers = [
    "id",
    "slug",
    "type",
    "status",
    "custody_mode",
    "deposit_unit",
    "title",
    "description",
    "zone",
    "location",
    "event_date",
    "categories",
    "tracking_service",
    "tracking_note",
    "desk_reference",
    "reporter_name",
    "contact_phone",
    "contact_line",
    "contact_email",
    "contact_hours",
    "preferred_contact",
    "verification_hint",
    "handover_note",
    "created_at",
    "updated_at",
    "returned_at",
  ];

  const lines = [headers.join(",")];
  for (const it of items) {
    lines.push(
      [
        it.id,
        it.slug,
        it.type,
        it.status,
        it.custodyMode,
        it.depositUnit,
        it.title,
        it.description,
        it.zone,
        it.location,
        it.eventDate,
        it.categories.join("|"),
        it.trackingService,
        it.trackingNote,
        it.deskReference,
        it.reporterName,
        it.contactPhone,
        it.contactLine,
        it.contactEmail,
        it.contactHours,
        it.preferredContact,
        it.verificationHint,
        it.handoverNote,
        it.createdAt,
        it.updatedAt,
        it.returnedAt || "",
      ]
        .map(csvCell)
        .join(",")
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const bom = "\uFEFF";
  return new Response(bom + lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lofo-cases-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
