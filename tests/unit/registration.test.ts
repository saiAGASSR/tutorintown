import { test } from "node:test";
import assert from "node:assert/strict";
import { fieldErrors, registrationPayload } from "../../src/lib/registration-form";
import { parentRequirementSchema, tutorRegistrationSchema } from "../../src/lib/validation";

function minimal() {
  const data = new FormData();
  for (const [field, value] of Object.entries({
    name:"Test User", mobile:"9876543210", locality:"Kondapur", consent:"on",
    subjects:"Maths, English", availability:"Evening",
  })) data.set(field,value);
  return data;
}

test("short tutor form accepts multiple grade groups without documents or optional fields",()=>{
  const data = minimal();
  data.set("gender","Prefer not to say");
  data.append("grades","Classes 1–5");
  data.append("grades","Classes 9–10");
  const profile=tutorRegistrationSchema.parse({...registrationPayload(data,true),otpCode:"123456"});
  assert.equal(profile.grades.length,4);
  assert.equal(profile.availableTimeSlots.length,2);
  assert.deepEqual(profile.subjects,["Mathematics","English"]);
  assert.deepEqual(profile.teachingModes,[]);
});

test("parent form validates only visible fields and links errors to the right control",()=>{
  const data=minimal();
  data.set("classGrade","Class 9");
  data.set("mode","ONLINE");
  data.set("board","CBSE");
  const parse=()=>parentRequirementSchema.safeParse({...registrationPayload(data,false),otpCode:"123456"});
  assert.ok(parse().success);
  data.set("mobile","invalid9876543210");
  data.delete("availability");
  data.delete("consent");
  const result=parse();
  assert.equal(result.success,false);
  if (!result.success) assert.deepEqual(Object.keys(fieldErrors(result.error.issues)).sort(),["availability","consent","mobile"]);
});
