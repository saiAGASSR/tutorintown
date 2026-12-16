import test from "node:test";
import assert from "node:assert/strict";
import { sendOtpSchema, verifyOtpSchema } from "../../src/lib/validation";
import { hasDeliveryProvider } from "../../src/lib/adapters/otp";
import { verifiedTutor, sharedMatch, verifiedPhoto } from "../../src/lib/parent";

test("login uses a dedicated challenge with a normalized mobile and six digits", () => {
  const request = { mobile: "+91 98765 00001", purpose: "PARENT_LOGIN" };
  assert.equal(sendOtpSchema.parse(request).mobile, "9876500001");
  assert.equal(verifyOtpSchema.safeParse({ ...request, code: "12345" }).success, false);
  assert.equal(verifyOtpSchema.parse({ ...request, code: "012345" }).purpose, "PARENT_LOGIN");
  assert.equal(sendOtpSchema.safeParse({ ...request, purpose: "ADMIN_LOGIN" }).success, false);
});

test("Twilio parent login cannot reuse a registration Verify service", () => {
  const original = process.env;
  try {
    process.env = { ...original, OTP_PROVIDER: "twilio_verify", TWILIO_ACCOUNT_SID: "test",
      TWILIO_AUTH_TOKEN: "test", TWILIO_VERIFY_SERVICE_SID: "forms", TWILIO_PARENT_LOGIN_SERVICE_SID: "forms" };
    assert.equal(hasDeliveryProvider("PARENT_LEAD"), true);
    assert.equal(hasDeliveryProvider("PARENT_LOGIN"), false);
    process.env.TWILIO_PARENT_LOGIN_SERVICE_SID = "login";
    assert.equal(hasDeliveryProvider("PARENT_LOGIN"), true);
  } finally { process.env = original; }
});

test("parent match scope excludes internal shortlists and private document types", () => {
  assert.deepEqual(sharedMatch.status, { in: ["SHARED_WITH_PARENT", "SELECTED"] });
  assert.equal(sharedMatch.tutor, verifiedTutor);
  assert.equal(verifiedPhoto.docType, "PROFILE_PHOTO");
  assert.equal(verifiedPhoto.reviewStatus, "VERIFIED");
});
