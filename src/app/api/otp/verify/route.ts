import { registrationOtpEnabled } from "@/lib/registration-otp";
import { startParentSession } from "@/lib/parent";
import { NextResponse } from "next/server";
import { verifyOtpSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyAndConsumeOtp, rememberVerification } from "@/lib/adapters/otp";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(`otp:verify:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request JSON" }, { status: 400 });
  }

  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid verification input" },
      { status: 400 }
    );
  }

  if (!registrationOtpEnabled && parsed.data.purpose !== "PARENT_LOGIN") {
    return NextResponse.json({ error: "Registration OTP is paused." }, { status: 403 });
  }

  try {
    const { mobile, purpose, code } = parsed.data;
    const check = await verifyAndConsumeOtp(mobile, purpose, code);
    if (!check.valid) {
      return NextResponse.json({ error: check.reason }, { status: 400 });
    }
    if (purpose === "PARENT_LOGIN") await startParentSession(mobile);
    else await rememberVerification(purpose, check.id);
    return NextResponse.json({ ok: true, verified: true });
  } catch {
    return NextResponse.json({ error: "Verification is unavailable. Please try again." }, { status: 503 });
  }
}
