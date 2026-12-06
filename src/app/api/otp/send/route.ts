import { NextResponse } from "next/server";
import { sendOtpSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { issueOtp } from "@/lib/adapters/otp";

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
      ...(result.devPreviewCode ? { devPreviewCode: result.devPreviewCode } : {}),
    });
  } catch (err) {
    console.error("OTP issue failure:", err);
    return NextResponse.json(
      { error: "Unable to send OTP right now. Please try again." },
      { status: 500 }
    );
  }
}
