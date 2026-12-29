import { NextResponse } from "next/server";
import { createVerificationChallenge } from "@/lib/verification";

export const dynamic = "force-dynamic";

export async function GET() {
  const challenge = createVerificationChallenge();
  return NextResponse.json(challenge);
}
