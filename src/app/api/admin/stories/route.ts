import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import { createStory, getStories } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ stories: getStories() });
}

export async function POST(req: NextRequest) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const titleTh = String(body.titleTh ?? "").trim();
    const titleEn = String(body.titleEn ?? titleTh).trim();
    const summaryTh = String(body.summaryTh ?? "").trim();
    const summaryEn = String(body.summaryEn ?? summaryTh).trim();
    const bodyTh = String(body.bodyTh ?? summaryTh).trim();
    const bodyEn = String(body.bodyEn ?? summaryEn).trim();
    const locationTh = String(body.locationTh ?? "").trim();
    const locationEn = String(body.locationEn ?? locationTh).trim();
    const storyDate =
      String(body.storyDate ?? "").trim() || new Date().toISOString().slice(0, 10);
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t: unknown) => String(t).trim().toLowerCase()).filter(Boolean)
      : ["lost-and-found"];
    const images = Array.isArray(body.images)
      ? body.images
          .map((u: unknown) => String(u))
          .filter((u: string) => u.startsWith("/api/uploads/") || u.startsWith("/sample-items/"))
      : [];

    if (!titleTh || !summaryTh) {
      return NextResponse.json(
        { error: "Title and summary are required." },
        { status: 400 }
      );
    }

    const created = createStory({
      titleTh,
      titleEn,
      summaryTh,
      summaryEn,
      bodyTh,
      bodyEn,
      locationTh: locationTh || "ศูนย์แจ้งของหายกลาง",
      locationEn: locationEn || "Central Lost & Found Desk",
      tags: tags.length > 0 ? tags : ["lost-and-found"],
      images: images.length > 0 ? images : ["/sample-items/story-handover.svg"],
      storyDate,
    });

    return NextResponse.json({ story: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to publish story." }, { status: 400 });
  }
}
