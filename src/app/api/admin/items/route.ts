import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import { getPlatformStats, queryItems } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const result = queryItems({
    q: sp.get("q") || undefined,
    type: sp.get("type") || undefined,
    status: sp.get("status") || "all",
    zone: sp.get("zone") || undefined,
    page: Number(sp.get("page")) || 1,
    limit: Number(sp.get("limit")) || 25,
    includePrivate: true,
  });

  const safeItems = result.items.map(({ managePinHash: _omitted, ...rest }) => {
    void _omitted;
    return rest;
  });

  return NextResponse.json({
    ...result,
    items: safeItems,
    stats: getPlatformStats(),
  });
}
