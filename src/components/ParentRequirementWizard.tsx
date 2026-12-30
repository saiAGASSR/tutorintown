"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  House, MapPin, Laptop, Layers,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Lock,
  MessageCircle,
  Phone,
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
import { captureAndGetUtms, trackEvent } from "@/lib/analytics-client";

const lessonModes = {
  STUDENT_HOME: [House, "At your home", "The tutor visits you"],
  TUTOR_HOME: [MapPin, "At the tutor’s home", "You visit the tutor"],
  ONLINE: [Laptop, "Online", "Live one-to-one lessons"],
  HYBRID: [Layers, "Hybrid", "Home and online lessons"],
} as const;

const DRAFT_STORAGE_KEY = "tutorintown_parent_lead_draft_v1";

interface FormState {
  classGrade: string;
  board: string;
  subjects: string[];
  teachingMode: "STUDENT_HOME" | "TUTOR_HOME" | "ONLINE" | "HYBRID";
  currentLevel: string;
  examTarget: string;
  topicsNotes: string;

  city: string;
  locality: string;
  pincode: string;
  approxLandmark: string;
  startDate: string;
  preferredDays: string[];
  timeSlots: string[];
  sessionsPerWeek: number;
  sessionDurationMins: number;
  feeRangeMin: string;
  feeRangeMax: string;
  feeUnit: "MONTHLY" | "HOURLY";
  tutorGenderPref: string;
  languagePref: string;

  parentName: string;
  mobile: string;
  sameWhatsApp: boolean;
  whatsapp: string;
  email: string;
  preferredContact: "WHATSAPP" | "CALL" | "EMAIL";
  studentName: string;
  studentAge: string;
  studentGender: string;
  schoolName: string;
  additionalNotes: string;
  privacyConsent: boolean;
  marketingConsent: boolean;
  otpCode: string;
  honeypot: string;
}

const INITIAL_STATE: FormState = {
  classGrade: "",
  board: "",
  subjects: [],
  teachingMode: "STUDENT_HOME",
  currentLevel: "",
  examTarget: "",
  topicsNotes: "",

  city: "Hyderabad",
  locality: "",
  pincode: "",
  approxLandmark: "",
  startDate: "",
  preferredDays: [],
  timeSlots: [],
  sessionsPerWeek: 5,
  sessionDurationMins: 60,
  feeRangeMin: "",
  feeRangeMax: "",
  feeUnit: "MONTHLY",
  tutorGenderPref: "No Preference",
  languagePref: "Any",

  parentName: "",
  mobile: "",
  sameWhatsApp: true,
  whatsapp: "",
  email: "",
  preferredContact: "WHATSAPP",
  studentName: "",
  studentAge: "",
  studentGender: "",
  schoolName: "",
  additionalNotes: "",
  privacyConsent: false,
  marketingConsent: false,
  otpCode: "",
  honeypot: "",
};

export function ParentRequirementWizard() {
  const [restored, setRestored] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [showOptional, setShowOptional] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    referenceCode?: string;
    slaHours: number;
    duplicate?: boolean;
    message?: string;
  } | null>(null);
  const startedRef = useRef(false);
  const submittedRef = useRef(false);
  const stepRef = useRef<number>(1);

  useEffect(() => {
    stepRef.current = step;
    if (step === 4) {
      submittedRef.current = true;
    }
  }, [step]);

  useEffect(() => {
    return () => {
      if (startedRef.current && !submittedRef.current) {
        trackEvent({
          eventType: "FORM_ABANDON",
          pagePath: "/find-a-tutor",
          elementId: "parent_requirement_wizard",
          metadata: { form: "parent_lead", lastStep: stepRef.current },
          useBeacon: true,
        });
      }
    };
  }, []);

  const localityOptions = HYDERABAD_LOCALITIES.map((l) => l.locality);

  // Restore saved draft & apply URL query pre-fills (?locality=...&subject=...)
  useEffect(() => {
    let base = { ...INITIAL_STATE };
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        for (const key of ["classGrade", "board", "locality"] as const) {
          if (typeof saved[key] === "string") base[key] = saved[key];
        }
        for (const key of ["subjects", "timeSlots"] as const) {
          if (Array.isArray(saved[key])) base[key] = saved[key].filter((item: unknown) => typeof item === "string");
        }
        if (["STUDENT_HOME", "TUTOR_HOME", "ONLINE", "HYBRID"].includes(saved.teachingMode)) base.teachingMode = saved.teachingMode;
      }
    } catch {
      // Ignore storage error
    }
    const searchParams = new URLSearchParams(window.location.search);
    const qLoc = searchParams.get("locality");
    const qSub = searchParams.get("subject");
    if (qLoc) base.locality = qLoc;
    if (qSub && !base.subjects.includes(qSub)) {
      base.subjects = [...base.subjects, qSub];
    }
    setForm({ ...base, city: "Hyderabad", privacyConsent: false, marketingConsent: false, otpCode: "" });
    setRestored(true);
  }, []);

  // Save draft locally
  useEffect(() => {
    if (!restored || step === 4) return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({
        classGrade: form.classGrade, board: form.board, subjects: form.subjects,
        teachingMode: form.teachingMode, locality: form.locality, timeSlots: form.timeSlots,
      }));
    } catch {
      // Ignore quota errors
    }
  }, [form, step, restored]);

  function update<K extends keyof FormState>(key: K, val: FormState[K]) {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent({
        eventType: "FORM_START",
        elementId: "parent_requirement_wizard",
        metadata: { form: "parent_lead" },
      });
    }
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  function validateStep(current: 1 | 2 | 3): string | null {
    if (current === 1) {
      if (!form.classGrade) return "Please select the student's class or grade.";
      if (!form.board) return "Please select the academic board.";
      if (form.subjects.length === 0) return "Select at least one subject.";
      return null;
    }
    if (current === 2) {
      if (!form.locality.trim()) return "Please choose or enter your locality/area.";
      if (form.timeSlots.length === 0) return "Select at least one preferred time slot.";
      return null;
    }
    if (current === 3) {
      if (form.parentName.trim().length < 2) return "Enter parent/guardian name.";
      if (form.mobile.replace(/\D/g, "").length < 10)
        return "Enter a valid 10-digit mobile number.";
      if (registrationOtpEnabled && !otpVerified)
        return "Please verify your mobile number using OTP.";
      if (!form.privacyConsent)
        return "Please accept the privacy and contact consent checkbox.";
      return null;
    }
    return null;
  }

  function goNext() {
    const err = validateStep(step as 1 | 2 | 3);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const nextStep = step < 3 ? ((step + 1) as 2 | 3) : step;
    trackEvent({
      eventType: "FORM_STEP",
      elementId: "parent_requirement_wizard",
      metadata: { form: "parent_lead", step: nextStep },
    });
    setStep(nextStep);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) return goNext();
    const err = validateStep(3);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setSubmitting(true);

    const urlParams = new URLSearchParams(window.location.search);
    const sessionUtms = captureAndGetUtms();
    const payload = {
      parentName: form.parentName,
      mobile: form.mobile,
      whatsapp: form.sameWhatsApp ? form.mobile : form.whatsapp || form.mobile,
      email: form.email,
      preferredContact: form.preferredContact,
      marketingConsent: form.marketingConsent,

      studentName: form.studentName,
      studentAge: form.studentAge ? Number(form.studentAge) : "",
      studentGender: form.studentGender,
      schoolName: form.schoolName,

      classGrade: form.classGrade,
      board: form.board,
      subjects: form.subjects,
      currentLevel: form.currentLevel,
      topicsNotes: form.topicsNotes,
      examTarget: form.examTarget,

      teachingMode: form.teachingMode,
      city: form.city,
      locality: form.locality,
      pincode: form.pincode,
      approxLandmark: form.approxLandmark,

      startDate: form.startDate,
      preferredDays: form.preferredDays,
      timeSlots: form.timeSlots,
      sessionsPerWeek: Number(form.sessionsPerWeek),
      sessionDurationMins: Number(form.sessionDurationMins),

      feeRangeMin: form.feeRangeMin ? Number(form.feeRangeMin) : undefined,
      feeRangeMax: form.feeRangeMax ? Number(form.feeRangeMax) : undefined,
      feeUnit: form.feeUnit,
      tutorGenderPref: form.tutorGenderPref,
      languagePref: form.languagePref,
      additionalNotes: form.additionalNotes,

      privacyConsent: form.privacyConsent,
      otpCode: form.otpCode,
      turnstileToken: turnstileToken || undefined,
      honeypot: form.honeypot,

      utmSource: urlParams.get("utm_source") || sessionUtms.utmSource || undefined,
      utmMedium: urlParams.get("utm_medium") || sessionUtms.utmMedium || undefined,
      utmCampaign: urlParams.get("utm_campaign") || sessionUtms.utmCampaign || undefined,
      referrerUrl: document.referrer || undefined,
      landingPage: window.location.pathname,
    };

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.requiresVerification) {
          setOtpVerified(false);
          update("otpCode", "");
        }
        setError(data.error || "Failed to submit requirement");
      } else {
        submittedRef.current = true;
        trackEvent({
          eventType: "FORM_SUBMIT",
          elementId: "parent_requirement_wizard",
          elementText: `Parent Lead (${form.locality})`,
          metadata: {
            form: "parent_lead",
            locality: form.locality,
            board: form.board,
            duplicate: Boolean(data.duplicate),
          },
        });
        setResult({
          referenceCode: data.referenceCode,
          slaHours: data.slaHours || 24,
          duplicate: data.duplicate,
          message: data.message,
        });
        setStep(4);
        try {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore
        }
      }
    } catch {
      setError("Network error while submitting. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  const stepTitles = ["Learning needs", "Location & schedule", registrationOtpEnabled ? "Contact & OTP" : "Contact", "Confirmed"];

  return (
    <div className="max-w-3xl mx-auto">
      <WizardProgress step={step} labels={stepTitles} />

      {/* Step 4 Confirmation Screen */}
      {step === 4 && result ? (
        <div className="wizard-panel rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#171B36]">
            {result.duplicate
              ? "Existing Requirement Found!"
              : "Tuition Requirement Received!"}
          </h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            {result.message ||
              `Our Hyderabad academic counselor will review your requirement, shortlist ID-verified tutors, and contact you within ${result.slaHours} hours.`}
          </p>

          {result.referenceCode && (
            <div className="inline-block rounded-2xl bg-[#FFF4E8] border border-orange-200 px-6 py-4">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Your Lead Reference ID
              </span>
              <span className="block text-xl font-mono font-extrabold text-[#FF6B1A] mt-1">
                {result.referenceCode}
              </span>
            </div>
          )}

          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="/parent" className="block font-bold text-brand-indigo underline">Track my requests</a>
            <a
              href={buildWhatsAppUrl(
                `Hi ${BRAND.name}, I just submitted tuition requirement${result.referenceCode ? " " + result.referenceCode : ""} for ${form.classGrade} (${form.subjects.join(
                  ", "
                )}) in ${form.locality}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white px-6 py-3.5 text-sm font-bold transition"
            >
              <MessageCircle className="w-4 h-4" />
              Fast-Track on WhatsApp
            </a>
            <a
              href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-[#171B36] px-6 py-3.5 text-sm font-bold transition"
            >
              <Phone className="w-4 h-4 text-[#FF6B1A]" />
              Call {BRAND.phone}
            </a>
          </div>

          <div className="pt-4">
            <Link href="/" transitionTypes={["return"]} className="text-xs font-bold text-[#3B43DC] hover:underline">
              Return to Homepage
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-8 shadow-[0_12px_48px_-24px_#21287830] space-y-6"
        >
          <input
            type="text"
            name="website"
            value={form.honeypot}
            onChange={(e) => update("honeypot", e.target.value)}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          {/* STEP 1 */}
          {step === 1 && (
            <div className="wizard-panel space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#171B36]">
                  What does your child need?
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Choose a class, school board and one or more subjects.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SearchableSelect
                  label="Class / Grade"
                  required
                  value={form.classGrade}
                  onChange={(v) => update("classGrade", v)}
                  options={CLASS_GRADES}
                  placeholder="Choose grade"
                />
                <SearchableSelect
                  label="Academic Board"
                  required
                  value={form.board}
                  onChange={(v) => update("board", v)}
                  options={ACADEMIC_BOARDS}
                  placeholder="Choose school board"
                />
              </div>

              <MultiSelect
                label="Subjects Needed"
                required
                options={SUBJECT_OPTIONS}
                selected={form.subjects}
                onChange={(next) => update("subjects", next)}
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Where should lessons take place? <span className="text-[#FF6B1A]">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TEACHING_MODE_OPTIONS.map(({value}) => {
                    const [Icon, title, detail] = lessonModes[value];
                    const active = form.teachingMode === value;
                    return (
                      <button key={value} type="button" aria-pressed={active} onClick={() => update("teachingMode", value)}
                        className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${active ? "border-orange-400 bg-orange-50" : "border-slate-200 hover:border-indigo-300"}`}>
                        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${active ? "bg-brand-orange text-white" : "bg-indigo-50 text-brand-indigo"}`}><Icon className="size-5"/></span>
                        <span className="text-sm font-bold text-brand-ink">{title}<span className="block mt-0.5 text-xs font-medium text-slate-600">{detail}</span></span>
                        {active && <CheckCircle2 className="ml-auto size-5 text-orange-600 shrink-0"/>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <details className="rounded-2xl border border-slate-200 px-4">
                <summary className="cursor-pointer py-3 text-sm font-semibold text-brand-indigo">Learning goals (optional)</summary>
                <div className="space-y-4 pb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Current Comfort Level (Optional)
                      </label>
                      <select
                        value={form.currentLevel}
                        onChange={(e) => update("currentLevel", e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        <option value="">Select current level</option>
                        <option value="Needs foundation support">Needs foundation support</option>
                        <option value="Average — wants consistency">Average — wants consistency</option>
                        <option value="Strong — aiming for top scores">Strong — aiming for top scores</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Exam Target (Optional)
                      </label>
                      <input
                        value={form.examTarget}
                        onChange={(e) => update("examTarget", e.target.value)}
                        placeholder="e.g., Board 95%+, JEE Foundation"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </details>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="wizard-panel space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#171B36]">
                  Where and when?
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Choose an area and one or more times. No street address needed.
                </p>
              </div>

              <SearchableSelect
                label="Hyderabad locality"
                required
                allowCustom
                value={form.locality}
                onChange={(v) => update("locality", v)}
                options={localityOptions}
                placeholder="Choose or enter an area"
              />

              <MultiSelect
                label="Preferred Time Slots"
                required
                options={TIME_SLOT_OPTIONS}
                selected={form.timeSlots}
                onChange={(next) => update("timeSlots", next)}
              />

              <details className="rounded-2xl border border-slate-200 px-4">
                <summary className="cursor-pointer py-3 text-sm font-semibold text-brand-indigo">{form.sessionsPerWeek} × {form.sessionDurationMins} min per week · Edit schedule or add a budget</summary>
                <div className="space-y-4 pb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Pincode (Optional)
                      </label>
                      <input
                        maxLength={6}
                        inputMode="numeric"
                        value={form.pincode}
                        onChange={(e) => update("pincode", e.target.value.replace(/\D/g, ""))}
                        placeholder="500084"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Approximate Landmark (Optional)
                      </label>
                      <input
                        value={form.approxLandmark}
                        onChange={(e) => update("approxLandmark", e.target.value)}
                        placeholder="e.g., Near Botanical Garden"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <ChipGroup
                    label="Preferred Days"
                    options={DAY_OPTIONS}
                    selected={form.preferredDays}
                    onChange={(next) => update("preferredDays", next)}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Sessions / Week
                      </label>
                      <select
                        value={form.sessionsPerWeek}
                        onChange={(e) => update("sessionsPerWeek", Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "day" : "days"} / week
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Session Duration
                      </label>
                      <select
                        value={form.sessionDurationMins}
                        onChange={(e) => update("sessionDurationMins", Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        <option value={60}>60 mins</option>
                        <option value={90}>90 mins</option>
                        <option value={120}>120 mins</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Preferred Start
                      </label>
                      <select
                        value={form.startDate}
                        onChange={(e) => update("startDate", e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        <option value="">Flexible</option>
                        <option value="Immediately">Immediately</option>
                        <option value="This week">This week</option>
                        <option value="Next week">Next week</option>
                        <option value="Next month">Next month</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Budget Min (INR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.feeRangeMin}
                        onChange={(e) => update("feeRangeMin", e.target.value)}
                        placeholder="e.g., 5000"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Budget Max (INR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={form.feeRangeMax}
                        onChange={(e) => update("feeRangeMax", e.target.value)}
                        placeholder="e.g., 9000"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Fee Basis
                      </label>
                      <select
                        value={form.feeUnit}
                        onChange={(e) =>
                          update("feeUnit", e.target.value as "MONTHLY" | "HOURLY")
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        <option value="MONTHLY">Per Month</option>
                        <option value="HOURLY">Per Hour</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Tutor Gender Preference
                      </label>
                      <select
                        value={form.tutorGenderPref}
                        onChange={(e) => update("tutorGenderPref", e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        <option value="No Preference">No Preference</option>
                        <option value="Female">Female Tutor Preferred</option>
                        <option value="Male">Male Tutor Preferred</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Preferred Language
                      </label>
                      <select
                        value={form.languagePref}
                        onChange={(e) => update("languagePref", e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        {LANGUAGE_OPTIONS.map((lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        ))}
                        <option value="Any">Any</option>
                      </select>
                    </div>
                  </div>
                </div>
              </details>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="wizard-panel space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#171B36]">
                  {registrationOtpEnabled ? "Parent Contact & OTP Verification" : "Parent Contact"}
                </h2>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" />
                  Our counselor will use this number to contact you about your request.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Parent / Guardian Name <span className="text-[#FF6B1A]">*</span>
                  </label>
                  <input
                    required
                    value={form.parentName}
                    onChange={(e) => update("parentName", e.target.value)}
                    placeholder="Full name"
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
                    value={form.mobile}
                    onChange={(e) => { setOtpVerified(false); update("otpCode", ""); update("mobile", e.target.value); }}
                    autoComplete="tel" placeholder="10-digit mobile (+91)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              {registrationOtpEnabled && (
                <OtpVerifier key={form.mobile}
                  mobile={form.mobile}
                  purpose="PARENT_LEAD"
                  otpCode={form.otpCode}
                  onOtpCodeChange={(v) => update("otpCode", v)}
                  verified={otpVerified}
                  onVerifiedChange={setOtpVerified}
                />
              )}

              <details className="rounded-2xl border border-slate-200 px-4">
                <summary className="cursor-pointer py-3 text-sm font-semibold text-brand-indigo">Contact preferences (optional)</summary>
                <div className="space-y-4 pb-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div>
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                        <input
                          type="checkbox"
                          checked={form.sameWhatsApp}
                          onChange={(e) => update("sameWhatsApp", e.target.checked)}
                          className="rounded border-slate-300 text-[#3B43DC]"
                        />
                        WhatsApp number is same as mobile
                      </label>
                      {!form.sameWhatsApp && (
                        <input
                          inputMode="tel"
                          value={form.whatsapp}
                          onChange={(e) => update("whatsapp", e.target.value)}
                          placeholder="WhatsApp 10-digit number"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                        placeholder="parent@example.com"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Preferred Contact Method
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(["WHATSAPP", "CALL", "EMAIL"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => update("preferredContact", m)}
                          className={`rounded-full px-4 py-1.5 text-xs font-bold border ${
                            form.preferredContact === m
                              ? "bg-[#3B43DC] text-white border-[#3B43DC]"
                              : "bg-white text-slate-700 border-slate-300"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </details>

              {/* Collapsible Optional Student Info */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowOptional((prev) => !prev)}
                  className="w-full px-4 py-3 bg-slate-50 flex items-center justify-between text-xs font-bold text-slate-700"
                >
                  <span>Student details and topics (optional)</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      showOptional ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {showOptional && (
                  <div className="p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        value={form.studentName}
                        onChange={(e) => update("studentName", e.target.value)}
                        placeholder="Student name / initials"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                      <input
                        type="number"
                        value={form.studentAge}
                        onChange={(e) => update("studentAge", e.target.value)}
                        placeholder="Age"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                      <input
                        value={form.schoolName}
                        onChange={(e) => update("schoolName", e.target.value)}
                        placeholder="School name (optional)"
                        className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={form.topicsNotes}
                      onChange={(e) => update("topicsNotes", e.target.value)}
                      placeholder="Specific chapters, focus areas, or notes for our counselor..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-start gap-2.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    required
                    checked={form.privacyConsent}
                    onChange={(e) => update("privacyConsent", e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#FF6B1A]"
                  />
                  <span>
                    I consent to {BRAND.name} contacting me via Call/WhatsApp
                    about shortlisted tutors and accept the{" "}
                    <Link
                      href="/legal/privacy-policy"
                      target="_blank"
                      className="text-[#3B43DC] font-semibold underline"
                    >
                      Privacy Policy
                    </Link>{" "}
                    &amp;{" "}
                    <Link
                      href="/legal/parent-terms"
                      target="_blank"
                      className="text-[#3B43DC] font-semibold underline"
                    >
                      Parent Terms
                    </Link>
                    . <span className="text-[#FF6B1A]">*</span>
                  </span>
                </label>
                <label className="flex items-start gap-2.5 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={form.marketingConsent}
                    onChange={(e) => update("marketingConsent", e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#3B43DC]"
                  />
                  <span>
                    Send occasional academic tips and seasonal study updates (optional).
                  </span>
                </label>
                <TurnstileWidget onTokenChange={setTurnstileToken} />
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep((s) => (s - 1) as 1 | 2);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 px-5 py-3 text-sm font-bold text-slate-700 transition"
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
                onClick={goNext}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-indigo hover:bg-brand-indigo-dark text-white px-6 py-3 text-sm font-bold shadow transition"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] disabled:opacity-60 text-white px-4 py-3.5 text-sm font-bold shadow transition"
              >
                {submitting ? "Submitting..." : "Send request"}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
