import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB

export function getUploadsDir(): string {
  const dir = path.join(process.cwd(), "data", "uploads");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export async function saveUploadedImage(file: File): Promise<{ url: string; filename: string }> {
  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    throw new Error("Unsupported file format. Please upload JPEG, PNG, WebP, or GIF.");
  }
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be between 1 byte and 10MB.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(getUploadsDir(), filename);
  fs.writeFileSync(fullPath, bytes);

  return {
    filename,
    url: `/api/uploads/${filename}`,
  };
}

export function readUploadedImage(filename: string): { buffer: Buffer; mimeType: string } | null {
  // Prevent directory traversal
  const safe = path.basename(filename);
  if (safe !== filename || !/^[a-zA-Z0-9._-]+$/.test(safe)) {
    return null;
  }
  const fullPath = path.join(getUploadsDir(), safe);
  if (!fs.existsSync(fullPath)) return null;

  const ext = path.extname(safe).toLowerCase();
  const mimeType = EXT_TO_MIME[ext];
  if (!mimeType) return null;

  return {
    buffer: fs.readFileSync(fullPath),
    mimeType,
  };
}
