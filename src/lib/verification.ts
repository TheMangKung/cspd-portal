import crypto from "node:crypto";

const VERIFY_SECRET =
  process.env.LOFO_VERIFY_SECRET || "lofo-hub-local-verify-secret-key-2026";

export interface VerificationChallenge {
  token: string;
  promptTh: string;
  promptEn: string;
  options: number[];
}

interface ChallengePayload {
  answer: number;
  exp: number;
  nonce: string;
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", VERIFY_SECRET)
    .update(data)
    .digest("base64url");
}

export function createVerificationChallenge(): VerificationChallenge {
  const a = crypto.randomInt(2, 12);
  const b = crypto.randomInt(2, 10);
  const answer = a + b;
  const payload: ChallengePayload = {
    answer,
    exp: Date.now() + 1000 * 60 * 10, // 10 minutes
    nonce: crypto.randomBytes(6).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = sign(encoded);

  // Build 4 distinct numeric options including the correct answer
  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const delta = crypto.randomInt(-5, 6);
    const candidate = answer + delta;
    if (candidate > 1 && candidate !== answer) {
      set.add(candidate);
    }
  }
  const options = Array.from(set).sort((x, y) => x - y);

  return {
    token: `${encoded}.${signature}`,
    promptTh: `เพื่อยืนยันว่าไม่ใช่บอท กรุณาเลือกผลลัพธ์ของ ${a} + ${b}`,
    promptEn: `To confirm you are human, select the result of ${a} + ${b}`,
    options,
  };
}

export function verifyChallengeResponse(token: string, answer: number): boolean {
  if (!token || typeof answer !== "number" || !Number.isFinite(answer)) {
    return false;
  }
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encoded, providedSig] = parts;
  const expectedSig = sign(encoded);

  const aBuf = Buffer.from(providedSig);
  const bBuf = Buffer.from(expectedSig);
  if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
    return false;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as ChallengePayload;
    if (Date.now() > payload.exp) return false;
    return payload.answer === answer;
  } catch {
    return false;
  }
}
