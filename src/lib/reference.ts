import crypto from "node:crypto";
import { BRAND } from "./constants";

export function generateReferenceCode(prefix: "L" | "T"): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `TIT-${prefix}-${year}-${suffix}`;
}

export function calculateSlaDueAt(from: Date = new Date()): Date {
  return new Date(from.getTime() + BRAND.slaHours * 60 * 60 * 1000);
}

export function generateResumeToken(): string {
  return crypto.randomBytes(24).toString("hex");
}
