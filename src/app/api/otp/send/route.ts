import { registrationOtpEnabled } from "@/lib/registration-otp";
import { NextResponse } from "next/server";
import { sendOtpSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { issueOtp, hasDeliveryProvider } from "@/lib/adapters/otp";

// Only return the user-facing delivery channel, never provider credentials.
export function GET() {
  const channel = process.env.OTP_PROVIDER === "whatsapp_cloud" ? "WhatsApp"
    : process.env.OTP_PROVIDER === "twilio_verify" ? (process.env.TWILIO_VERIFY_CHANNEL || "sms") : null;
  return NextResponse.json({
    channel,
    forms: registrationOtpEnabled && hasDeliveryProvider("PARENT_LEAD"),
    login: hasDeliveryProvider("PARENT_LOGIN"),
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const ipLimit = await checkRateLimit(`otp:send:ip:${ip}`, 12, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many OTP requests from this network. Try again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request JSON" }, { status: 400 });
  }

  const parsed = sendOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid mobile number" },
      { status: 400 }
    );
  }

  if (!registrationOtpEnabled && parsed.data.purpose !== "PARENT_LOGIN") {
    return NextResponse.json({ error: "Registration OTP is paused." }, { status: 403 });
  }

  if (!hasDeliveryProvider(parsed.data.purpose)) {
    return NextResponse.json(
      { error: "Mobile verification is unavailable. No code was sent. Please contact our team." },
      { status: 503 }
    );
  }

  const mobileLimit = await checkRateLimit(
    `otp:send:mob:${parsed.data.mobile}`,
    5,
    10 * 60 * 1000
  );
  if (!mobileLimit.allowed) {
    return NextResponse.json(
      { error: "Too many OTP attempts for this mobile number. Wait 10 minutes." },
      { status: 429 }
    );
  }

  try {
    const result = await issueOtp(parsed.data.mobile, parsed.data.purpose);
    return NextResponse.json({
      ok: true,
      expiresAt: result.expiresAt.toISOString(),
      channel: result.provider === "twilio_verify" ? process.env.TWILIO_VERIFY_CHANNEL || "sms" : result.provider,
      ...(result.devPreviewCode ? { devPreviewCode: result.devPreviewCode } : {}),
    });
  } catch {
    console.error("OTP request failed. Check delivery service and database connectivity.");
    return NextResponse.json(
      { error: "Unable to send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
