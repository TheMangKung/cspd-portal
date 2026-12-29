import { NextRequest, NextResponse } from "next/server";
import { getItemBySlug, recordClaimReveal } from "@/lib/db";
import { verifyChallengeResponse } from "@/lib/verification";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const item = await getItemBySlug(slug);
  if (!item || item.status === "archived") {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  if (item.status === "returned") {
    return NextResponse.json(
      {
        error:
          "Contact details are hidden because this item has already been returned.",
      },
      { status: 410 }
    );
  }

  try {
    const body = await req.json();
    const token = String(body.token ?? "");
    const answer = Number(body.answer);

    if (!verifyChallengeResponse(token, answer)) {
      return NextResponse.json(
        { error: "Verification failed. Please try again." },
        { status: 400 }
      );
    }

    const ipHint = req.headers.get("x-forwarded-for") || "local";
    await recordClaimReveal(item.id, ipHint);

    return NextResponse.json({
      contact: {
        reporterName: item.reporterName,
        phone: item.contactPhone,
        line: item.contactLine,
        email: item.contactEmail,
        contactHours: item.contactHours,
        preferredContact: item.preferredContact,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 }
    );
  }
}
