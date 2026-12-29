import { NextResponse } from "next/server";
import { getItemBySlug, toPublicItem } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const item = await getItemBySlug(slug);
  if (!item || item.status === "archived") {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }
  return NextResponse.json({ item: toPublicItem(item) });
}
