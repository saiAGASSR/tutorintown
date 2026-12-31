"use client";

import { useState, useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { CLASS_GRADES, ACADEMIC_BOARDS, buildWhatsAppUrl } from "@/lib/constants";
import { registrationOtpEnabled } from "@/lib/registration-otp";
import { parentRequirementSchema, tutorRegistrationSchema } from "@/lib/validation";
import { registrationPayload, fieldErrors, availability, gradeGroups } from "@/lib/registration-form";
import { captureAndGetUtms, trackEvent } from "@/lib/analytics-client";
import { TurnstileWidget } from "./TurnstileWidget";
import { OtpVerifier } from "./OtpVerifier";

type Errors = Record<string,string>;
type Result = { referenceCode?: string; duplicate?: boolean; message?: string };

export function RegistrationForm({kind}: {kind: "parent" | "tutor"}) {
  const tutor = kind === "tutor";
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>();
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [mobile, setMobile] = useState("");
  const [otpCode, setCode] = useState("");
  const [verified, setVerified] = useState(false);
  const started = useRef(false);
  const event = {
    elementId: tutor ? "tutor_registration_wizard" : "parent_requirement_wizard",
    metadata: {form: tutor ? "tutor_reg" : "parent_lead"},
  };

  useEffect(() => {
    if (tutor || !form.current) return;
    const params = new URLSearchParams(location.search);
    for (const [name,param] of [["subjects","subject"],["locality","locality"]]) {
      const input = form.current.elements.namedItem(name);
      if (input instanceof HTMLInputElement && params.has(param)) input.value = params.get(param) ?? "";
    }
  }, [tutor]);

  function validate(data: FormData) {
    const payload = {...registrationPayload(data,tutor), otpCode, turnstileToken: token || undefined};
    const parsed = (tutor ? tutorRegistrationSchema : parentRequirementSchema).safeParse(payload);
    const issues: Errors = parsed.success ? {} : fieldErrors(parsed.error.issues);
    if (registrationOtpEnabled && !verified) issues.otpCode = "Verify your phone number to continue.";
    return {payload, issues};
  }

  function show(issues: Errors) {
    setErrors(issues);
    requestAnimationFrame(() => {
      const target = form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-error]');
      if (!target) return;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:"center"});
    });
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const {payload,issues} = validate(new FormData(e.currentTarget));
    if (Object.keys(issues).length) return show(issues);
    setBusy(true);
    setErrors({});
    try {
      const res = await fetch(tutor ? "/api/tutors" : "/api/leads", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify(tutor ? payload : {
          ...payload, ...captureAndGetUtms(), referrerUrl: document.referrer.slice(0,300),
          landingPage: location.pathname,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setToken("");
        setAttempt(n => n+1);
        if (data.requiresVerification) {setVerified(false); setCode("");}
        const message = data.error || "Unable to submit. Please try again.";
        if (res.status === 409) return show({mobile:message});
        if (data.requiresVerification) return show({otpCode:message});
        if (data.issues?.length) {
          const problems = fieldErrors(data.issues);
          if (Object.keys(problems).some(key => form.current?.elements.namedItem(key))) return show(problems);
        }
        return show({form:message});
      }
      setResult({referenceCode:data.referenceCode,duplicate:data.duplicate,message:data.message});
      trackEvent({...event,eventType:"FORM_SUBMIT",metadata:{...event.metadata,locality:payload.locality,duplicate:!!data.duplicate}});
      requestAnimationFrame(()=>document.getElementById("registration-success")?.focus());
    } catch {
      setToken("");
      setAttempt(n => n+1);
      show({form:"We couldn’t confirm your submission. Check your connection and try again."});
    } finally {setBusy(false);}
  }

  const box = "mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm";
  if (result) return <section id="registration-success" tabIndex={-1} className={box+" text-center space-y-4 scroll-mt-28"}>
    <CheckCircle2 className="mx-auto size-12 text-emerald-600"/>
    <h2 className="text-2xl font-bold">{tutor ? "Application received" : result.duplicate ? "Enquiry already received" : "Enquiry received"}</h2>
    <p>{result.message || (tutor ? "Our team will call you about your application and the next verification steps." : "Our counselor will contact you within 24 hours.")}</p>
    {result.referenceCode && <p>Reference <strong>{result.referenceCode}</strong></p>}
    <a className="block text-emerald-700 font-bold underline" href={buildWhatsAppUrl("Hi, I’m following up on my " + (tutor ? "tutor application " : "enquiry ") + (result.referenceCode || ""))}>Follow up on WhatsApp</a>
    {!tutor && <a className="block text-brand-indigo underline" href="/parent">Track my requests</a>}
  </section>;

  function props(key:string) {
    return {name:key,"aria-invalid":!!errors[key],"aria-describedby":errors[key] ? key+"-error" : undefined};
  }
  function error(key:string) {
    return errors[key] && <p id={key+"-error"} data-error tabIndex={-1} role="alert" className="mt-1.5 text-sm font-semibold text-red-700">{errors[key]}</p>;
  }
  const input = "mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base font-normal text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 aria-invalid:border-red-600";
  const label = "text-sm font-bold text-slate-800";
  const star = <span aria-hidden className="text-red-600"> *</span>;
  function textField(key:string,title:string,placeholder:string,optional=false) {
    return <div><label className={label} htmlFor={key}>{title}{optional ? " (optional)" : star}</label>
      <input {...props(key)} className={input} id={key} required={!optional} placeholder={placeholder}
        maxLength={key==="subjects" ? 250 : 80} autoComplete={key==="name" ? "name" : "off"}
        inputMode={key==="experience" ? "decimal" : undefined}/>
      {error(key)}</div>;
  }
  function select(key:string,title:string,options:readonly string[]) {
    return <div><label className={label} htmlFor={key}>{title}{star}</label>
      <select {...props(key)} id={key} className={input} required defaultValue="">
        <option value="">Choose {title.toLowerCase()}</option>
        {options.map(o=><option key={o}>{o}</option>)}
      </select>{error(key)}</div>;
  }
  function choices(key:string,title:string,options:string[],multi=false,optional=false) {
    return <fieldset><legend className={label}>{title}{optional ? " (optional)" : star}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(o=><label key={o} className="flex min-h-11 items-center gap-2 cursor-pointer rounded-xl border border-slate-200 px-3 py-2 text-sm has-checked:bg-indigo-50 has-checked:border-indigo-500 has-checked:text-indigo-900">
          <input {...props(key)} type={multi ? "checkbox" : "radio"} className="size-4 accent-indigo-700"
            value={o==="Online" ? "ONLINE" : o==="Offline" ? "STUDENT_HOME" : o}
            required={!optional && !multi}/>{o}
        </label>)}
      </div>{error(key)}</fieldset>;
  }

  return <form ref={form} className={box+" space-y-5"} noValidate onSubmit={submit}
    onChange={e=>{
      if (!started.current) {started.current=true;trackEvent({...event,eventType:"FORM_START"});}
      const field = e.target.getAttribute("name");
      if (field && errors[field]) {
        const {issues}=validate(new FormData(e.currentTarget));
        setErrors(prev=>{
          const next={...prev};
          if (issues[field]) next[field]=issues[field]; else delete next[field];
          return next;
        });
      }
    }}>
    <header className="border-b border-slate-100 pb-4">
      <h2 className="font-extrabold text-2xl text-slate-900">{tutor ? "Tutor application" : "Parent enquiry"}</h2>
      <p className="mt-1 text-sm text-slate-600">Fields marked {star} are required.</p>
    </header>
    <input hidden tabIndex={-1} autoComplete="off" name="website" defaultValue=""/>
    <div className="grid sm:grid-cols-2 gap-5">
      {textField("name",tutor ? "Full name" : "Parent or guardian name","Your full name")}
      <div><label htmlFor="mobile" className={label}>Phone number{star}</label>
        <input {...props("mobile")} required className={input} type="tel" autoComplete="tel" id="mobile"
          placeholder="10-digit mobile number" value={mobile} onChange={e=>{setMobile(e.target.value);setVerified(false);setCode("");}}/>
        {error("mobile")}</div>
    </div>
    {registrationOtpEnabled && <div>
      <OtpVerifier key={mobile} mobile={mobile} purpose={tutor?"TUTOR_REG":"PARENT_LEAD"}
        otpCode={otpCode} onOtpCodeChange={setCode} verified={verified}
        onVerifiedChange={ok=>{setVerified(ok);if(ok)setErrors(({otpCode,...rest})=>rest);}}/>
      {error("otpCode")}
    </div>}
    {tutor ? choices("gender","Gender",["Male","Female","Prefer not to say"]) :
      <div className="grid sm:grid-cols-2 gap-5">{select("classGrade","Class or grade",CLASS_GRADES)}{select("board","School board",ACADEMIC_BOARDS)}</div>}
    {textField("subjects",tutor?"Subjects you can teach":"Subjects needed","e.g. Maths, English, Science")}
    {tutor && choices("grades","Grades you can teach",Object.keys(gradeGroups),true)}
    {choices("mode","Mode of teaching",["Online","Offline"],false,tutor)}
    <div className={tutor?"grid sm:grid-cols-2 gap-5":""}>
      {tutor && textField("experience","Experience in years","e.g. 2.5",true)}
      {textField("locality","Location / area","e.g. Kondapur")}
    </div>
    {choices("availability",tutor?"Availability":"Preferred times",Object.keys(availability),true)}
    <div className="border-t border-slate-100 pt-5">
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input {...props("consent")} type="checkbox" className="mt-1 size-4 shrink-0 accent-indigo-700" required/>
        <span>I agree to be contacted about my {tutor?"application":"enquiry"} and accept the <a className="underline" href="/legal/privacy-policy" target="_blank">privacy policy</a>{tutor && <> and <a className="underline" href="/legal/tutor-terms" target="_blank">tutor terms</a></>}.{star}</span>
      </label>{error("consent")}
    </div>
    <TurnstileWidget key={attempt} onTokenChange={setToken}/>
    {error("form")}
    <button type="submit" disabled={busy} className="w-full rounded-xl bg-brand-indigo px-5 py-3.5 font-bold text-white hover:brightness-110 disabled:opacity-60">
      {busy?"Submitting…":tutor?"Submit application":"Find a tutor"}
    </button>
  </form>;
}
