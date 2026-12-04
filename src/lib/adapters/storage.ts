import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_DOC_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function getPrivateRoot(): string {
  const configured = process.env.LOCAL_STORAGE_DIR;
  if (configured) {
    return path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "private");
}

/**
 * Verifies magic-byte signatures so disguised executables cannot pass MIME checks.
 */
export function hasValidMagicSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

function extensionForMime(mimeType: string): string {
  switch (mimeType) {
    case "application/pdf":
      return "pdf";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "jpg";
  }
}

export async function savePrivateDocument(
  tutorId: string,
  docType: string,
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  if (!ALLOWED_DOC_MIMES.has(mimeType)) {
    throw new Error("Unsupported file type. Upload PDF, JPG, PNG, or WEBP.");
  }
  if (buffer.byteLength > MAX_DOCUMENT_BYTES) {
    throw new Error("File exceeds the 5 MB upload limit.");
  }
  if (!hasValidMagicSignature(buffer, mimeType)) {
    throw new Error("File signature does not match the declared file format.");
  }

  const safeTutorId = tutorId.replace(/[^a-zA-Z0-9_-]/g, "");
  const fileKey = `${safeTutorId}/${docType.toLowerCase()}-${crypto.randomUUID()}.${extensionForMime(
    mimeType
  )}`;

  const root = getPrivateRoot();
  const fullPath = path.resolve(/*turbopackIgnore: true*/ root, fileKey);
  if (!fullPath.startsWith(root + path.sep)) {
    throw new Error("Invalid storage path");
  }

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);
  return fileKey;
}

export async function readPrivateDocument(storageKey: string): Promise<Buffer> {
  const root = getPrivateRoot();
  const fullPath = path.resolve(/*turbopackIgnore: true*/ root, storageKey);
  if (!fullPath.startsWith(root + path.sep)) {
    throw new Error("Forbidden storage path");
  }
  return fs.readFile(fullPath);
}
