import { CLASS_GRADES, TIME_SLOT_OPTIONS } from "./constants";

export const gradeGroups: Record<string, readonly string[]> = {
  "Nursery, LKG, UKG": [CLASS_GRADES[0]],
  "Classes 1–5": CLASS_GRADES.slice(1, 3),
  "Classes 6–8": [CLASS_GRADES[3]],
  "Classes 9–10": CLASS_GRADES.slice(4, 6),
};
export const availability: Record<string, readonly string[]> = {
  Morning: TIME_SLOT_OPTIONS.slice(0, 2),
  Afternoon: [TIME_SLOT_OPTIONS[2]],
  Evening: TIME_SLOT_OPTIONS.slice(3, 5),
  Weekends: [TIME_SLOT_OPTIONS[6]],
};

export function registrationPayload(data: FormData, tutor: boolean) {
  const get = (name: string) => String(data.get(name) ?? "").trim();
  const expand = (name: string, groups: typeof gradeGroups) =>
    data.getAll(name).flatMap(key => groups[String(key)] ?? []);
  const mode = get("mode");
  const subjects = get("subjects").split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
  const slots = expand("availability", availability);
  const common = {
    mobile: get("mobile"), whatsapp: get("mobile"), locality: get("locality"),
    subjects: [...new Set(subjects.map(s => /^maths?$/i.test(s) ? "Mathematics" : s))],
    honeypot: get("website"),
  };
  return tutor ? {
    ...common, fullName: get("name"), gender: get("gender"),
    grades: expand("grades", gradeGroups),
    teachingModes: mode ? [mode] : [],
    totalExpYears: get("experience") || undefined,
    availableTimeSlots: slots, consentAccepted: data.has("consent"),
  } : {
    ...common, parentName: get("name"), classGrade: get("classGrade"),
    board: get("board"), teachingMode: mode, timeSlots: slots,
    privacyConsent: data.has("consent"),
  };
}

const fields: Record<string, string> = {
  parentName: "name", fullName: "name", whatsapp: "mobile", totalExpYears: "experience",
  teachingMode: "mode", teachingModes: "mode", timeSlots: "availability",
  availableTimeSlots: "availability", consentAccepted: "consent", privacyConsent: "consent",
};

export function fieldErrors(issues: {path: (string | number)[]; message: string}[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0]);
    const field = fields[key] ?? key;
    const messages: Record<string,string> = {
      name: "Enter a name with 2 to 80 characters.",
      locality: "Enter an area with 2 to 80 characters.",
      subjects: "Enter at least one subject.",
      mode: "Choose where lessons should take place.",
      availability: "Choose at least one time option.",
      experience: "Enter years of experience from 0 to 50.",
      consent: "Please confirm your consent to continue.",
    };
    errors[field] ??= messages[field] ?? issue.message;
  }
  return errors;
}
