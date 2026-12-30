"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Lock,
  MessageCircle,
  UploadCloud,
} from "lucide-react";
import {
  ACADEMIC_BOARDS,
  BRAND,
  CLASS_GRADES,
  DAY_OPTIONS,
  HYDERABAD_LOCALITIES,
  LANGUAGE_OPTIONS,
  SUBJECT_OPTIONS,
  TEACHING_MODE_OPTIONS,
  TIME_SLOT_OPTIONS,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { SearchableSelect } from "./SearchableSelect";
import { MultiSelect } from "./MultiSelect";
import { ChipGroup } from "./ChipGroup";
import { WizardProgress } from "./WizardProgress";
import { registrationOtpEnabled } from "@/lib/registration-otp";
import { OtpVerifier } from "./OtpVerifier";
import { TurnstileWidget } from "./TurnstileWidget";
import { trackEvent } from "@/lib/analytics-client";

type DocType =
  | "GOVT_ID"
  | "QUALIFICATION_CERT"
  | "PROFILE_PHOTO"
  | "EXPERIENCE_PROOF";

interface UploadedDocInfo {
  id: string;
  docType: DocType;
  originalName: string;
  sizeBytes: number;
}

export function TutorRegistrationWizard() {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [otpVerified, setOtpVerified] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const startedRef = useRef(false);
  const submittedRef = useRef(false);
  const stepRef = useRef<number>(1);

  useEffect(() => {
    stepRef.current = step;
    if (step >= 4) {
      submittedRef.current = true;
    }
  }, [step]);

  useEffect(() => {
    return () => {
      if (startedRef.current && !submittedRef.current) {
        trackEvent({
          eventType: "FORM_ABANDON",
          pagePath: "/become-a-tutor",
          elementId: "tutor_registration_wizard",
          metadata: { form: "tutor_reg", lastStep: stepRef.current },
          useBeacon: true,
        });
      }
    };
  }, []);

  function markStarted() {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent({
        eventType: "FORM_START",
        elementId: "tutor_registration_wizard",
        metadata: { form: "tutor_reg" },
      });
    }
  }

  // Stage 1 fields
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [sameWhatsApp, setSameWhatsApp] = useState(true);
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<"Female" | "Male" | "Other">("Female");
  const [dateOfBirth, setDateOfBirth] = useState("");

  const [city, setCity] = useState("Hyderabad");
  const [locality, setLocality] = useState("");
  const [pincode, setPincode] = useState("");
  const [reachableLocalities, setReachableLocalities] = useState<string[]>([]);
  const [maxTravelKm, setMaxTravelKm] = useState(6);
  const [teachingModes, setTeachingModes] = useState<string[]>(["STUDENT_HOME"]);

  const [highestQualification, setHighestQualification] = useState("");
  const [collegeUniversity, setCollegeUniversity] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [currentOccupation, setCurrentOccupation] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [grades, setGrades] = useState<string[]>([]);
  const [boards, setBoards] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(["English"]);
  const [totalExpYears, setTotalExpYears] = useState("0");
  const [homeTuitionExpYears, setHomeTuitionExpYears] = useState("0");
  const [onlineExpYears, setOnlineExpYears] = useState("0");

  const [availableDays, setAvailableDays] = useState<string[]>([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
  ]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [startAvailability, setStartAvailability] = useState("Immediate");
  const [expectedFeeMin, setExpectedFeeMin] = useState("");
  const [expectedFeeMax, setExpectedFeeMax] = useState("");
  const [feeUnit, setFeeUnit] = useState<"HOURLY" | "MONTHLY">("HOURLY");
  const [internalMinFee, setInternalMinFee] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [methodology, setMethodology] = useState("");
  const [preferredStudentType, setPreferredStudentType] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [honeypot, setHoneypot] = useState("");

  // Stage 2 state
  const [createdTutor, setCreatedTutor] = useState<{
    tutorId: string;
    referenceCode: string;
    resumeToken: string;
  } | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<
    Partial<Record<DocType, UploadedDocInfo>>
  >({});
  const [uploadingDoc, setUploadingDoc] = useState<DocType | null>(null);

  const localityNames = HYDERABAD_LOCALITIES.map((l) => l.locality);

  function toggleMode(mode: string) {
    setTeachingModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
  }

  function validateStep(current: 1 | 2 | 3): string | null {
    if (current === 1) {
      if (fullName.trim().length < 2) return "Enter your full name.";
      if (mobile.replace(/\D/g, "").length < 10)
        return "Enter a valid 10-digit mobile number.";
      if (registrationOtpEnabled && !otpVerified)
        return "Please verify your mobile number via OTP.";
      if (!email.includes("@")) return "Enter a valid email address.";
      if (!locality.trim()) return "Select your primary locality in Hyderabad.";
      if (teachingModes.length === 0) return "Select at least one teaching mode.";
      return null;
    }
    if (current === 2) {
      if (highestQualification.trim().length < 2)
        return "Enter your highest qualification.";
      if (subjects.length === 0) return "Select at least one subject you teach.";
      if (grades.length === 0) return "Select at least one grade/class level.";
      if (boards.length === 0) return "Select at least one academic board.";
      if (languages.length === 0) return "Select at least one language.";
      return null;
    }
    if (current === 3) {
      if (availableDays.length === 0) return "Select available teaching days.";
      if (availableTimeSlots.length === 0)
        return "Select available time slots.";
      if (shortBio.trim().length < 20)
        return "Write at least 20 characters in your short teaching bio.";
      if (!consentAccepted)
        return "Please agree to the Tutor Terms, Privacy Policy and document checks.";
      return null;
    }
    return null;
  }

  function handleNext() {
    markStarted();
    const err = validateStep(step as 1 | 2 | 3);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const nextStep = step < 3 ? ((step + 1) as 2 | 3) : step;
    trackEvent({
      eventType: "FORM_STEP",
      elementId: "tutor_registration_wizard",
      metadata: { form: "tutor_reg", step: nextStep },
    });
    setStep(nextStep);
  }

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) return handleNext();
    const err = validateStep(3);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/tutors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          mobile,
          whatsapp: sameWhatsApp ? mobile : whatsapp || mobile,
          email,
          gender,
          dateOfBirth,
          city,
          locality,
          pincode,
          reachableLocalities:
            reachableLocalities.length > 0 ? reachableLocalities : [locality],
          maxTravelKm: Number(maxTravelKm),
          teachingModes,
          highestQualification,
          collegeUniversity,
          graduationYear: graduationYear ? Number(graduationYear) : "",
          currentOccupation,
          subjects,
          grades,
          boards,
          languages,
          totalExpYears: Number(totalExpYears || 0),
          homeTuitionExpYears: Number(homeTuitionExpYears || 0),
          onlineExpYears: Number(onlineExpYears || 0),
          availableDays,
          availableTimeSlots,
          startAvailability,
          expectedFeeMin: expectedFeeMin ? Number(expectedFeeMin) : undefined,
          expectedFeeMax: expectedFeeMax ? Number(expectedFeeMax) : undefined,
          feeUnit,
          internalMinFee: internalMinFee ? Number(internalMinFee) : undefined,
          shortBio,
          methodology,
          preferredStudentType,
          consentAccepted,
          otpCode,
          turnstileToken: turnstileToken || undefined,
          honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.requiresVerification) {
          setOtpVerified(false);
          setOtpCode("");
          setStep(1);
        }
        setError(data.error || "Unable to register tutor profile");
      } else {
        submittedRef.current = true;
        trackEvent({
          eventType: "FORM_SUBMIT",
          elementId: "tutor_registration_wizard",
          elementText: `Tutor Applied (${locality})`,
          metadata: { form: "tutor_reg", locality },
        });
        setCreatedTutor({
          tutorId: data.tutorId,
          referenceCode: data.referenceCode,
          resumeToken: data.resumeToken,
        });
        setStep(4);
      }
    } catch {
      setError("Network error while saving profile. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFileUpload(docType: DocType, file: File) {
    if (!createdTutor) return;
    setError(null);
    setUploadingDoc(docType);

    try {
      const formData = new FormData();
      formData.append("docType", docType);
      formData.append("file", file);

      const res = await fetch(`/api/tutors/${createdTutor.tutorId}/documents`, {
        method: "POST",
        headers: {
          "x-resume-token": createdTutor.resumeToken,
        },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "File upload failed");
      } else {
        trackEvent({
          eventType: "DOC_UPLOADED",
          elementId: `tutor_doc_${docType.toLowerCase()}`,
          metadata: { form: "tutor_reg", docType },
        });
        setUploadedDocs((prev) => ({
          ...prev,
          [docType]: data.document,
        }));
      }
    } catch {
      setError("Network error uploading document");
    } finally {
      setUploadingDoc(null);
    }
  }

  const stepLabels = ["Personal details", "Teaching subjects", "Schedule & bio", "Documents", "Done"];

  const docSlots: {
    type: DocType;
    title: string;
    desc: string;
    requiredForApproval: boolean;
  }[] = [
    {
      type: "GOVT_ID",
      title: "Government ID Proof (Aadhaar / PAN / Passport)",
      desc: "Admin-only verification. Never shared publicly.",
      requiredForApproval: true,
    },
    {
      type: "QUALIFICATION_CERT",
      title: "Highest Qualification Certificate / Degree",
      desc: "PDF, JPG, or PNG up to 5 MB.",
      requiredForApproval: true,
    },
    {
      type: "PROFILE_PHOTO",
      title: "Profile Photo (Optional)",
      desc: "Clear headshot for counselor profile.",
      requiredForApproval: false,
    },
    {
      type: "EXPERIENCE_PROOF",
      title: "Experience / Teaching Certificate (Optional)",
      desc: "School/coaching letter or B.Ed certificate.",
      requiredForApproval: false,
    },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      <WizardProgress step={step} labels={stepLabels} />

      {/* Stage 2: Document Vault */}
      {step === 4 && createdTutor && (
        <div className="wizard-panel rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Profile Saved — Reference ID
              </p>
              <p className="text-lg font-mono font-extrabold text-emerald-950">
                {createdTutor.referenceCode}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <Lock className="w-4 h-4 shrink-0" />
              Documents are strictly admin-only
            </div>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-[#171B36]">
              Upload Verification Documents
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Upload your Government ID and Degree Certificate to move your
              application into priority verification. Accepted formats: PDF, JPG,
              PNG, WEBP (max 5 MB).
            </p>
          </div>

          <div className="space-y-4">
            {docSlots.map((slot) => {
              const uploaded = uploadedDocs[slot.type];
              const isUploading = uploadingDoc === slot.type;
              return (
                <div
                  key={slot.type}
                  className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#171B36]">
                        {slot.title}
                      </span>
                      {slot.requiredForApproval && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-orange-50 text-[#FF6B1A]">
                          Required
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{slot.desc}</p>
                    {uploaded && (
                      <p className="text-xs font-semibold text-emerald-700 mt-1.5 flex items-center gap-1">
                        <FileCheck2 className="w-4 h-4" />
                        Uploaded: {uploaded.originalName}
                      </p>
                    )}
                  </div>

                  <label className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl border border-[#3B43DC] text-[#3B43DC] hover:bg-indigo-50 px-4 py-2.5 text-xs font-bold cursor-pointer transition">
                    <UploadCloud className="w-4 h-4" />
                    {isUploading
                      ? "Uploading..."
                      : uploaded
                      ? "Replace File"
                      : "Choose File"}
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      className="hidden"
                      disabled={isUploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(slot.type, file);
                      }}
                    />
                  </label>
                </div>
              );
            })}
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Uploaded {Object.keys(uploadedDocs).length} file(s). You can finish
              now and share extra proofs via WhatsApp if needed.
            </p>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-indigo hover:bg-brand-indigo-dark text-white px-7 py-3 text-sm font-bold transition"
            >
              Complete Application
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Stage 5: Final Confirmation */}
      {step === 5 && createdTutor && (
        <div className="wizard-panel rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#171B36]">
            Tutor Application Submitted!
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Our verification team will review your teaching profile and uploaded
            documents before activating you for parent matching.
          </p>
          {createdTutor.referenceCode && (
            <div className="inline-block rounded-2xl bg-[#FFF4E8] border border-orange-200 px-6 py-4">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Tutor Reference ID
              </span>
              <span className="block text-xl font-mono font-extrabold text-[#FF6B1A] mt-1">
                {createdTutor.referenceCode}
              </span>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={buildWhatsAppUrl(
                `Hello ${BRAND.name}, I registered as a tutor with Reference ID ${createdTutor.referenceCode} (${locality}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white px-6 py-3 text-sm font-bold transition"
            >
              <MessageCircle className="w-4 h-4" />
              Message Verification Team
            </a>
            <Link
              href="/" transitionTypes={["return"]}
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-bold text-[#171B36] hover:bg-slate-50"
            >
              Back to Home
            </Link>
          </div>
        </div>
      )}

      {/* Stage 1 Steps (1-3) */}
      {step <= 3 && (
        <form
          onSubmit={handleProfileSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
        >
          <input
            type="text"
            name="org"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          {step === 1 && (
            <div className="wizard-panel space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#171B36]">
                  Your details and teaching area
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Free tutor registration. Your mobile &amp; ID documents stay private.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Full Name <span className="text-[#FF6B1A]">*</span>
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => {
                      markStarted();
                      setFullName(e.target.value);
                    }}
                    placeholder="As per ID proof"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Mobile Number <span className="text-[#FF6B1A]">*</span>
                  </label>
                  <input
                    required
                    inputMode="tel"
                    value={mobile}
                    onChange={(e) => { setOtpVerified(false); setOtpCode(""); setMobile(e.target.value); }}
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              {registrationOtpEnabled && (
                <OtpVerifier key={mobile}
                  mobile={mobile}
                  purpose="TUTOR_REG"
                  otpCode={otpCode}
                  onOtpCodeChange={setOtpCode}
                  verified={otpVerified}
                  onVerifiedChange={setOtpVerified}
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Address <span className="text-[#FF6B1A]">*</span>
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tutor@example.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Gender <span className="text-[#FF6B1A]">*</span>
                  </label>
                  <select
                    value={gender}
                    onChange={(e) =>
                      setGender(e.target.value as "Female" | "Male" | "Other")
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Date of Birth (Optional)
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                  <input
                    type="checkbox"
                    checked={sameWhatsApp}
                    onChange={(e) => setSameWhatsApp(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  WhatsApp number is same as mobile
                </label>
                {!sameWhatsApp && (
                  <input
                    inputMode="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="10-digit WhatsApp number"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    City *
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <SearchableSelect
                    label="Base Locality"
                    required
                    allowCustom
                    value={locality}
                    onChange={setLocality}
                    options={localityNames}
                    placeholder="Where you stay"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Max Travel Radius (km)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={maxTravelKm}
                    onChange={(e) => setMaxTravelKm(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <details className="rounded-2xl border border-slate-200 px-4 pb-2">
                <summary className="cursor-pointer py-3 text-sm font-semibold text-brand-indigo">Pincode and other travel areas (optional)</summary>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Pincode (Optional)
                  </label>
                  <input
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    placeholder="500084"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <MultiSelect
                label="Other areas you can travel to (optional)"
                options={localityNames}
                selected={reachableLocalities}
                onChange={setReachableLocalities}
              />
              </details>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Teaching Modes <span className="text-[#FF6B1A]">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TEACHING_MODE_OPTIONS.map((m) => {
                    const active = teachingModes.includes(m.value);
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => toggleMode(m.value)}
                        className={`text-left rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold transition ${
                          active
                            ? "border-[#3B43DC] bg-indigo-50 text-[#171B36]"
                            : "border-slate-200 text-slate-700"
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="wizard-panel space-y-5">
              <h2 className="text-xl font-extrabold text-[#171B36]">
                Academic Background &amp; Teaching Capability
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Highest Qualification <span className="text-[#FF6B1A]">*</span>
                  </label>
                  <input
                    required
                    value={highestQualification}
                    onChange={(e) => setHighestQualification(e.target.value)}
                    placeholder="e.g., M.Sc. Maths, B.Tech CSE, B.Ed"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    College / University
                  </label>
                  <input
                    value={collegeUniversity}
                    onChange={(e) => setCollegeUniversity(e.target.value)}
                    placeholder="e.g., Osmania University, JNTUH"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Graduation Year
                  </label>
                  <input
                    type="number"
                    min={1970}
                    max={2030}
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    placeholder="2020"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Current Profession / Background
                  </label>
                  <input
                    value={currentOccupation}
                    onChange={(e) => setCurrentOccupation(e.target.value)}
                    placeholder="e.g., Full-time Tutor, School Teacher"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <MultiSelect
                label="Subjects You Teach"
                required
                options={SUBJECT_OPTIONS}
                selected={subjects}
                onChange={setSubjects}
              />

              <MultiSelect
                label="Classes / Grades"
                required
                options={CLASS_GRADES}
                selected={grades}
                onChange={setGrades}
              />

              <MultiSelect
                label="Boards / Curricula"
                required
                options={ACADEMIC_BOARDS}
                selected={boards}
                onChange={setBoards}
              />

              <ChipGroup
                label="Languages Spoken"
                required
                options={LANGUAGE_OPTIONS}
                selected={languages}
                onChange={setLanguages}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Total Experience (yrs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={totalExpYears}
                    onChange={(e) => setTotalExpYears(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Home Tuition Exp (yrs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={homeTuitionExpYears}
                    onChange={(e) => setHomeTuitionExpYears(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Online Teaching Exp (yrs)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={onlineExpYears}
                    onChange={(e) => setOnlineExpYears(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="wizard-panel space-y-5">
              <h2 className="text-xl font-extrabold text-[#171B36]">
                Availability, Fee Expectations &amp; Bio
              </h2>

              <ChipGroup
                label="Available Days"
                required
                options={DAY_OPTIONS}
                selected={availableDays}
                onChange={setAvailableDays}
              />

              <MultiSelect
                label="Available Time Slots"
                required
                options={TIME_SLOT_OPTIONS}
                selected={availableTimeSlots}
                onChange={setAvailableTimeSlots}
              />

              <details className="rounded-2xl border border-slate-200 px-4 pb-4">
                <summary className="cursor-pointer py-3 text-sm font-semibold text-brand-indigo">Add your rates (optional)</summary>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Fee Min (INR)
                  </label>
                  <input
                    type="number"
                    value={expectedFeeMin}
                    onChange={(e) => setExpectedFeeMin(e.target.value)}
                    placeholder="500"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Fee Max (INR)
                  </label>
                  <input
                    type="number"
                    value={expectedFeeMax}
                    onChange={(e) => setExpectedFeeMax(e.target.value)}
                    placeholder="800"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Fee Unit
                  </label>
                  <select
                    value={feeUnit}
                    onChange={(e) =>
                      setFeeUnit(e.target.value as "HOURLY" | "MONTHLY")
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
                  >
                    <option value="HOURLY">Per Hour</option>
                    <option value="MONTHLY">Per Month</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Min Acceptable (Internal)
                  </label>
                  <input
                    type="number"
                    value={internalMinFee}
                    onChange={(e) => setInternalMinFee(e.target.value)}
                    placeholder="450"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
              </details>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Start Availability
                  </label>
                  <select
                    value={startAvailability}
                    onChange={(e) => setStartAvailability(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="Immediate">Immediate</option>
                    <option value="Within 1 week">Within 1 week</option>
                    <option value="Next month">Next month</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Preferred Student Type (Optional)
                  </label>
                  <input
                    value={preferredStudentType}
                    onChange={(e) => setPreferredStudentType(e.target.value)}
                    placeholder="e.g., Classes 8-10 CBSE/ICSE"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Short Teaching Bio <span className="text-[#FF6B1A]">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={shortBio}
                  onChange={(e) => setShortBio(e.target.value)}
                  placeholder="Describe your teaching strengths, results, and communication style (min 20 characters)..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Teaching Methodology (Optional)
                </label>
                <input
                  value={methodology}
                  onChange={(e) => setMethodology(e.target.value)}
                  placeholder="e.g., Concept foundation + weekly mock tests"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 pt-1">
                <input
                  type="checkbox"
                  required
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-[#FF6B1A]"
                />
                <span>
                  I confirm my profile is accurate and consent to document checks by {BRAND.name}. I agree to the{" "}
                  <Link
                    href="/legal/tutor-terms"
                    target="_blank"
                    className="text-[#3B43DC] font-semibold underline"
                  >
                    Tutor Terms
                  </Link>{" "}
                  &amp;{" "}
                  <Link
                    href="/legal/privacy-policy"
                    target="_blank"
                    className="text-[#3B43DC] font-semibold underline"
                  >
                    Privacy Policy
                  </Link>
                  . <span className="text-[#FF6B1A]">*</span>
                </span>
              </label>
              <TurnstileWidget onTokenChange={setTurnstileToken} />
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep((s) => (s - 1) as 1 | 2);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 px-5 py-3 text-sm font-bold text-slate-700"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-indigo hover:bg-brand-indigo-dark text-white px-6 py-3 text-sm font-bold shadow transition"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] disabled:opacity-60 text-white px-7 py-3.5 text-sm font-bold shadow transition"
              >
                {submitting ? "Saving Profile..." : "Save & Proceed to Documents"}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
