import { NextRequest, NextResponse } from "next/server";
import { manageItemByPin, toPublicItem } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  try {
    const body = await req.json();
    const pin = String(body.pin ?? "");
    const action = body.action === "reopen" ? "reopen" : body.action === "close" ? "close" : null;
    const handoverNote =
      typeof body.handoverNote === "string" ? body.handoverNote : undefined;

    if (!action) {
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    const result = await manageItemByPin(slug, pin, action, handoverNote);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.code });
    }

    return NextResponse.json({ item: toPublicItem(result.item) });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
