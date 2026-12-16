// Run with the intended deployment environment. Never print values or contact a provider.
const env = process.env;
const missing = [];
const need = (...names) => {
  for (const name of names) if (!env[name]?.trim()) missing.push(name);
};
need("DATABASE_URL", "NEXT_PUBLIC_SITE_URL", "ADMIN_SESSION_SECRET", "NEXT_PUBLIC_SUPPORT_EMAIL",
  "PUBLIC_TUTOR_REFERENCES", "APPROVED_REFUND_TERMS", "APPROVED_TUITION_FEES",
  "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "COUNSELOR_ALERT_EMAIL");
if (!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}\/?$/i.test(env.NEXT_PUBLIC_SITE_URL || ""))
  missing.push("public HTTPS origin");
if ((env.ADMIN_SESSION_SECRET || "").length < 32 || env.ADMIN_SESSION_SECRET?.startsWith("dev-"))
  missing.push("unique production session secret");
for (const key of ["COUNSELOR_ALERT_EMAIL", "NEXT_PUBLIC_SUPPORT_EMAIL"]) {
  if (!/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(env[key] || "") || /@(example|gmail|googlemail)\.com$/i.test(env[key]))
    missing.push(key + " (business mailbox)");
}
const otp = env.OTP_PROVIDER;
if (!["twilio_verify","whatsapp_cloud"].includes(otp)) missing.push("live OTP_PROVIDER");
for (const provider of [otp, env.OTP_FALLBACK_PROVIDER]) {
  if (provider === "twilio_verify") {
    need("TWILIO_ACCOUNT_SID","TWILIO_AUTH_TOKEN","TWILIO_VERIFY_SERVICE_SID","TWILIO_PARENT_LOGIN_SERVICE_SID");
    if (env.TWILIO_PARENT_LOGIN_SERVICE_SID === env.TWILIO_VERIFY_SERVICE_SID)
      missing.push("distinct parent login Verify service");
  }
  if (provider === "whatsapp_cloud") need("WHATSAPP_PHONE_NUMBER_ID","WHATSAPP_ACCESS_TOKEN","WHATSAPP_OTP_TEMPLATE_NAME");
}
if (!["s3","r2"].includes(env.STORAGE_PROVIDER)) missing.push("private S3 or R2 storage");
need("S3_BUCKET","S3_ACCESS_KEY_ID","S3_SECRET_ACCESS_KEY");
if (env.STORAGE_PROVIDER === "r2") need("S3_ENDPOINT");
const channels = env.NOTIFICATION_PROVIDER?.split(",").map(v=>v.trim()) || [];
if (channels.includes("resend")) need("RESEND_API_KEY","RESEND_FROM_EMAIL");
else if (channels.includes("smtp")) need("SMTP_HOST","SMTP_USER","SMTP_PASS","SMTP_FROM_EMAIL");
else missing.push("counselor email delivery");
if (missing.length) {
  console.error("Resolve before launch\n" + missing.map(item => "  - " + item).join("\n"));
  process.exitCode = 1;
} else console.log("Configuration present. Still test live delivery, storage, recovery and content approval.");
