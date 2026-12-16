import test from "node:test";
import assert from "node:assert/strict";
import { issueOtp, verifyAndConsumeOtp } from "../../src/lib/adapters/otp";
import { prisma } from "../../src/lib/prisma";

test("WhatsApp uses the template and stores a verifiable hash only on acceptance", async t => {
  const original = process.env;
  process.env = { ...original, OTP_PROVIDER: "whatsapp_cloud", OTP_FALLBACK_PROVIDER: "",
    WHATSAPP_PHONE_NUMBER_ID: "123456", WHATSAPP_ACCESS_TOKEN: "mock",
    WHATSAPP_OTP_TEMPLATE_NAME: "login_code", WHATSAPP_OTP_TEMPLATE_LANG: "en_US",
    WHATSAPP_OTP_INCLUDE_COPY_BUTTON: "true" };
  t.after(()=>{ process.env = original; });
  let code = "";
  let accepted = false;
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.match(url, /\/123456\/messages$/);
    const data = JSON.parse(String(init.body));
    assert.equal(data.to, "919876500001");
    assert.equal(data.template.name, "login_code");
    code = data.template.components[0].parameters[0].text;
    assert.match(code, /^\d{6}$/);
    assert.equal(data.template.components[1].parameters[0].text, code);
    return Response.json(accepted ? {messages:[{id:"mock-id"}]} : {});
  });
  const model = prisma.otpVerification;
  const {create, findFirst, updateMany} = model;
  const write = t.mock.fn(async (_input: {data:{codeHash:string}}) => ({}));
  Object.assign(model, { create: write, findFirst: async () => ({
    ...write.mock.calls[0].arguments[0].data, id:"verified", attempts:0,
  }), updateMany: async () => ({count:1}) });
  t.after(()=>{ Object.assign(model, {create, findFirst, updateMany}); });
  t.mock.method(console,"error",()=>{});
  await assert.rejects(issueOtp("9876500001","PARENT_LOGIN"), /delivery failed/);
  assert.equal(write.mock.callCount(),0);
  accepted = true;
  const result = await issueOtp("9876500001","PARENT_LOGIN");
  assert.equal(result.devPreviewCode,undefined);
  const {data} = write.mock.calls[0].arguments[0] as {data:{codeHash:string}};
  assert.notEqual(data.codeHash,code);
  assert.equal((await verifyAndConsumeOtp("9876500001","PARENT_LOGIN",code)).valid,true);
});
