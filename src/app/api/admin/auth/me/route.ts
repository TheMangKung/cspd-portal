import { NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ officer });
}
