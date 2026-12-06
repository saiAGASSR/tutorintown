import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_DOC_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

let cachedS3Client: S3Client | null = null;

function isS3Storage(): boolean {
  const p = (process.env.STORAGE_PROVIDER || "local").toLowerCase();
  return p === "s3" || p === "r2";
}

function getS3Config() {
  const bucket = process.env.S3_BUCKET?.trim();
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
  const region = process.env.S3_REGION?.trim() || "auto";
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;

  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "Missing S3_BUCKET, S3_ACCESS_KEY_ID, or S3_SECRET_ACCESS_KEY for S3/R2 storage"
    );
  }

  if (!cachedS3Client) {
    cachedS3Client = new S3Client({
      region,
      ...(endpoint ? { endpoint } : {}),
      credentials: { accessKeyId, secretAccessKey },
    });
  }

  return { client: cachedS3Client, bucket };
}

function getPrivateRoot(): string {
  const configured = process.env.LOCAL_STORAGE_DIR;
  if (configured) {
    return path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  }
  if (process.env.VERCEL === "1") {
    return path.join(/*turbopackIgnore: true*/ "/tmp", "tutorintown-private");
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

  if (isS3Storage()) {
    const { client, bucket } = getS3Config();
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: `private/${fileKey}`,
        Body: buffer,
        ContentType: mimeType,
      })
    );
    return fileKey;
  }

  if (process.env.VERCEL === "1") {
    console.warn(
      "[Storage] Using ephemeral /tmp storage on Vercel. Set STORAGE_PROVIDER=s3 (R2/S3) for persistent tutor documents."
    );
  }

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
  if (isS3Storage()) {
    const { client, bucket } = getS3Config();
    const res = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: `private/${storageKey}`,
      })
    );
    if (!res.Body) {
      throw new Error("Empty object body");
    }
    const bytes = await res.Body.transformToByteArray();
    return Buffer.from(bytes);
  }

  const root = getPrivateRoot();
  const fullPath = path.resolve(/*turbopackIgnore: true*/ root, storageKey);
  if (!fullPath.startsWith(root + path.sep)) {
    throw new Error("Forbidden storage path");
  }
  return fs.readFile(fullPath);
}
