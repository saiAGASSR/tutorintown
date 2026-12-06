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
  const provider = process.env.OTP_PROVIDER || "dev";
  if (provider !== "dev") return false;
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_DEMO_OTP_PREVIEW === "true"
  );
}

function toE164Indian(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  return digits.startsWith("91") && digits.length === 12
    ? `+${digits}`
    : `+91${digits}`;
}

async function sendViaMetaWhatsApp(mobile: string, code: string): Promise<void> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const templateName =
    process.env.WHATSAPP_OTP_TEMPLATE_NAME || "otp_verification";
  const templateLang = process.env.WHATSAPP_OTP_TEMPLATE_LANG || "en_US";
  const includeCopyButton =
    (process.env.WHATSAPP_OTP_INCLUDE_COPY_BUTTON ?? "true") !== "false";

  if (!phoneNumberId || !accessToken) {
    throw new Error(
      "Missing WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN for WhatsApp OTP"
    );
  }

  const components: Record<string, unknown>[] = [
    {
      type: "body",
      parameters: [{ type: "text", text: code }],
    },
  ];

  if (includeCopyButton) {
    components.push({
      type: "button",
      sub_type: "url",
      index: "0",
      parameters: [{ type: "text", text: code }],
    });
  }

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: toE164Indian(mobile).replace("+", ""),
        type: "template",
        template: {
          name: templateName,
          language: { code: templateLang },
          components,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Meta WhatsApp OTP error (${res.status}): ${errText}`);
  }
}

async function sendViaTwilioVerify(mobile: string): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
  const channel = process.env.TWILIO_VERIFY_CHANNEL || "sms";

  if (!accountSid || !authToken || !serviceSid) {
    throw new Error(
      "Missing TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, or TWILIO_VERIFY_SERVICE_SID"
    );
  }

  const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  const formBody = new URLSearchParams({
    To: toE164Indian(mobile),
    Channel: channel,
  });

  const res = await fetch(
    `https://verify.twilio.com/v2/Services/${serviceSid}/Verifications`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formBody.toString(),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Twilio Verify send error (${res.status}): ${errText}`);
  }
}

async function checkViaTwilioVerify(
  mobile: string,
  code: string
): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

  if (!accountSid || !authToken || !serviceSid) {
    throw new Error("Twilio Verify environment variables are not configured");
  }

  const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");
  const formBody = new URLSearchParams({
    To: toE164Indian(mobile),
    Code: code,
  });

  const res = await fetch(
    `https://verify.twilio.com/v2/Services/${serviceSid}/VerificationCheck`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formBody.toString(),
    }
  );

  if (!res.ok) {
    return false;
  }

  const data = (await res.json()) as { status?: string; valid?: boolean };
  return data.status === "approved" || data.valid === true;
}

async function dispatchOtpProvider(
  provider: string,
  mobile: string,
  purpose: OtpPurpose,
  code: string,
  expiresAt: Date
): Promise<{ devPreviewCode?: string }> {
  if (provider === "dev") {
    console.info(`[DEV OTP] ${purpose} for ${mobile}: ${code}`);
    return isDevOtpMode() ? { devPreviewCode: code } : {};
  }

  if (provider === "whatsapp_cloud") {
    await sendViaMetaWhatsApp(mobile, code);
    await prisma.otpVerification.create({
      data: {
        mobile,
        purpose,
        codeHash: hashOtpCode(mobile, code),
        expiresAt,
      },
    });
    return {};
  }

  if (provider === "twilio_verify") {
    await sendViaTwilioVerify(mobile);
    await prisma.otpVerification.create({
      data: {
        mobile,
        purpose,
        codeHash: "TWILIO_VERIFY",
        expiresAt,
      },
    });
    return {};
  }

  throw new Error(`Unsupported OTP_PROVIDER "${provider}"`);
}

export async function issueOtp(
  mobile: string,
  purpose: OtpPurpose
): Promise<{ expiresAt: Date; devPreviewCode?: string; provider: string }> {
  const code = String(crypto.randomInt(100000, 999999));
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
  const primary = process.env.OTP_PROVIDER || "dev";
  const fallback = process.env.OTP_FALLBACK_PROVIDER?.trim();

  if (primary === "dev") {
    await prisma.otpVerification.create({
      data: {
        mobile,
        purpose,
        codeHash: hashOtpCode(mobile, code),
        expiresAt,
      },
    });
    const out = await dispatchOtpProvider("dev", mobile, purpose, code, expiresAt);
    return { expiresAt, provider: "dev", ...out };
  }

  try {
    const out = await dispatchOtpProvider(
      primary,
      mobile,
      purpose,
      code,
      expiresAt
    );
    return { expiresAt, provider: primary, ...out };
  } catch (primaryErr) {
    if (fallback && fallback !== primary) {
      console.warn(
        `[OTP] Primary "${primary}" failed, falling back to "${fallback}":`,
        primaryErr
      );
      const out = await dispatchOtpProvider(
        fallback,
        mobile,
        purpose,
        code,
        expiresAt
      );
      return { expiresAt, provider: fallback, ...out };
    }
    throw primaryErr;
  }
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
    return {
      valid: false,
      reason: "OTP expired or not requested. Request a new code.",
    };
  }

  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    return {
      valid: false,
      reason: "Too many failed attempts. Request a new OTP.",
    };
  }

  if (record.codeHash === "TWILIO_VERIFY") {
    const approved = await checkViaTwilioVerify(mobile, code);
    if (!approved) {
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      return {
        valid: false,
        reason: "Incorrect OTP code. Please check and retry.",
      };
    }

    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { verifiedAt: new Date() },
    });
    return { valid: true };
  }

  const expectedHash = hashOtpCode(mobile, code);
  const storedBuf = Buffer.from(record.codeHash, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  const matches =
    storedBuf.length === expectedBuf.length &&
    crypto.timingSafeEqual(storedBuf, expectedBuf);

  if (!matches) {
    await prisma.otpVerification.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    return {
      valid: false,
      reason: "Incorrect OTP code. Please check and retry.",
    };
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
