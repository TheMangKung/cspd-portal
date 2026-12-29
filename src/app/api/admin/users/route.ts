import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedOfficer } from "@/lib/auth";
import { createAdminUser, getAdminByUsername, listAdminUsers } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const users = await listAdminUsers();
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const officer = await getAuthenticatedOfficer();
  if (!officer) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const username = String(body.username ?? "").trim();
    const displayName = String(body.displayName ?? "").trim() || username;
    const role = body.role === "admin" ? "admin" : "officer";
    const password = String(body.password ?? "");

    if (!/^[a-zA-Z0-9._-]{3,32}$/.test(username)) {
      return NextResponse.json(
        { error: "Username must be 3–32 characters (letters, numbers, . _ -)." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const existing = await getAdminByUsername(username);
    if (existing) {
      return NextResponse.json(
        { error: "Username already exists." },
        { status: 409 }
      );
    }

    const user = await createAdminUser({ username, displayName, role, password });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to create admin user.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
