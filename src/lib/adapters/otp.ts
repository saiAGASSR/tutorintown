import crypto from "node:crypto";
import { cookies } from "next/headers";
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
  return process.env.NODE_ENV !== "production" && (process.env.OTP_PROVIDER || "dev") === "dev";
}

export function hasDeliveryProvider(purpose?: OtpPurpose) {
  const env = process.env;
  if (isDevOtpMode()) return true;
  if (env.OTP_PROVIDER === "twilio_verify") {
    if (purpose === "PARENT_LOGIN" && (!env.TWILIO_PARENT_LOGIN_SERVICE_SID || env.TWILIO_PARENT_LOGIN_SERVICE_SID === env.TWILIO_VERIFY_SERVICE_SID)) return false;
    return Boolean(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_VERIFY_SERVICE_SID);
  }
  return env.OTP_PROVIDER === "whatsapp_cloud" && Boolean(env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_ACCESS_TOKEN);
}

function toE164Indian(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  return digits.startsWith("91") && digits.length === 12
    ? `+${digits}`
    : `+91${digits}`;
}

async function sendViaMetaWhatsApp(mobile: string, code: string): Promise<void> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const templateName =
    process.env.WHATSAPP_OTP_TEMPLATE_NAME?.trim() || "otp_verification";
  const templateLang = process.env.WHATSAPP_OTP_TEMPLATE_LANG?.trim() || "en_US";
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

  const version = process.env.WHATSAPP_GRAPH_VERSION?.trim() || "v23.0";
  if (!/^v\d+\.0$/.test(version) || !/^\d+$/.test(phoneNumberId)) throw new Error("Invalid WhatsApp configuration");
  const res = await fetch(
    `https://graph.facebook.com/${version}/${phoneNumberId}/messages`,
    {
      method: "POST",
      signal: AbortSignal.timeout(12000),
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

  const body = await res.json();
  if (!res.ok || !body.messages?.[0]?.id) {
    console.error("WhatsApp OTP was not accepted", res.status, Number(body.error?.code) || 0);
    throw new Error("WhatsApp delivery failed");
  }
}

async function sendViaTwilioVerify(mobile: string, purpose: OtpPurpose): Promise<void> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = purpose === "PARENT_LOGIN" ? process.env.TWILIO_PARENT_LOGIN_SERVICE_SID : process.env.TWILIO_VERIFY_SERVICE_SID;
  const channel = process.env.TWILIO_VERIFY_CHANNEL || "sms";

  if (!accountSid || !authToken || !serviceSid || (purpose === "PARENT_LOGIN" && serviceSid === process.env.TWILIO_VERIFY_SERVICE_SID)) {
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
  code: string,
  purpose: OtpPurpose
): Promise<boolean> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const serviceSid = purpose === "PARENT_LOGIN" ? process.env.TWILIO_PARENT_LOGIN_SERVICE_SID : process.env.TWILIO_VERIFY_SERVICE_SID;

  if (!accountSid || !authToken || !serviceSid || (purpose === "PARENT_LOGIN" && serviceSid === process.env.TWILIO_VERIFY_SERVICE_SID)) {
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
    if (!isDevOtpMode()) throw new Error("Preview codes are disabled");
    return { devPreviewCode: code };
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
    await sendViaTwilioVerify(mobile, purpose);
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
  if (!hasDeliveryProvider(purpose)) throw new Error("OTP delivery is unavailable");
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
    if (fallback && fallback !== "dev" && fallback !== primary) {
      console.warn("OTP delivery failed. Trying the fallback provider.");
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
): Promise<{ valid: true; id: string } | { valid: false; reason: string }> {
  if (!hasDeliveryProvider(purpose)) return { valid: false, reason: "Mobile verification is unavailable." };
  const record = await prisma.otpVerification.findFirst({
    where: { mobile, purpose },
    orderBy: { createdAt: "desc" },
  });

  if (!record || record.verifiedAt || record.expiresAt <= new Date()) {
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
    const approved = await checkViaTwilioVerify(mobile, code, purpose);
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

    return consume(record.id);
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

  return consume(record.id);
}

async function consume(id: string) {
  const result = await prisma.otpVerification.updateMany({
    where: { id, verifiedAt: null, attempts: { lt: MAX_VERIFY_ATTEMPTS }, expiresAt: { gt: new Date() } },
    data: { verifiedAt: new Date() },
  });
  return result.count === 1
    ? { valid: true as const, id }
    : { valid: false as const, reason: "Request a new verification code." };
}

// A recent verification belongs to this browser and this form purpose.
// Keep the original code out of browser storage and out of server logs.
export async function rememberVerification(purpose: OtpPurpose, id: string) {
  (await cookies()).set("tit_verified_" + purpose, id, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict",
    maxAge: 25 * 60, path: "/api",
  });
}

export async function hasRecentVerifiedOtp(mobile: string, purpose: OtpPurpose) {
  const id = (await cookies()).get("tit_verified_" + purpose)?.value;
  if (!id || !hasDeliveryProvider(purpose)) return false;
  const record = await prisma.otpVerification.findFirst({
    where: { mobile, purpose },
    orderBy: { createdAt: "desc" },
    select: { id: true, verifiedAt: true },
  });
  return record?.id === id && !!record.verifiedAt && record.verifiedAt.getTime() > Date.now() - 25 * 60_000;
}
