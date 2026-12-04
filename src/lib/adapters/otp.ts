import crypto from "node:crypto";
import type { OtpPurpose } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const OTP_TTL_MINUTES = 10;
const MAX_VERIFY_ATTEMPTS = 5;

function hashOtpCode(mobile: string, code: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "dev-otp-salt";
  return crypto
    .createHmac("sha256", secret)
    .update(`${mobile}:${code}`)
    .digest("hex");
}

export function isDevOtpMode(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    (process.env.OTP_PROVIDER || "dev") === "dev"
  );
}

export async function issueOtp(
  mobile: string,
  purpose: OtpPurpose
): Promise<{ expiresAt: Date; devPreviewCode?: string }> {
  const code = String(crypto.randomInt(100000, 999999));
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.otpVerification.create({
    data: {
      mobile,
      purpose,
      codeHash: hashOtpCode(mobile, code),
      expiresAt,
    },
  });

  const provider = process.env.OTP_PROVIDER || "dev";
  if (provider === "dev") {
    console.info(`[DEV OTP] ${purpose} for ${mobile}: ${code}`);
    return {
      expiresAt,
      ...(isDevOtpMode() ? { devPreviewCode: code } : {}),
    };
  }

  // Production hook for MSG91 / Twilio / WhatsApp Cloud API
  throw new Error(`Configured OTP_PROVIDER "${provider}" handler is not wired yet`);
}

export async function verifyAndConsumeOtp(
  mobile: string,
  purpose: OtpPurpose,
  code: string
): Promise<{ valid: boolean; reason?: string }> {
  const record = await prisma.otpVerification.findFirst({
    where: {
      mobile,
      purpose,
      verifiedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!record) {
    return { valid: false, reason: "OTP expired or not requested. Request a new code." };
  }

  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    return { valid: false, reason: "Too many failed attempts. Request a new OTP." };
  }

  const expectedHash = hashOtpCode(mobile, code);
  const matches = crypto.timingSafeEqual(
    Buffer.from(record.codeHash, "hex"),
    Buffer.from(expectedHash, "hex")
  );

  if (!matches) {
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    return { valid: false, reason: "Incorrect OTP code. Please check and retry." };
  }

  await prisma.otpVerification.update({
    where: { id: record.id },
    data: { verifiedAt: new Date() },
  });

  return { valid: true };
}

export async function hasRecentVerifiedOtp(
  mobile: string,
  purpose: OtpPurpose,
  windowMinutes: number = 25
): Promise<boolean> {
  const since = new Date(Date.now() - windowMinutes * 60 * 1000);
  const verified = await prisma.otpVerification.findFirst({
    where: {
      mobile,
      purpose,
      verifiedAt: { gt: since },
    },
    orderBy: { verifiedAt: "desc" },
  });
  return Boolean(verified);
}
