import { NextRequest, NextResponse } from "next/server";
import { getStories } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const tag = req.nextUrl.searchParams.get("tag") || undefined;
  const stories = getStories(tag);
  return NextResponse.json({ stories });
}
