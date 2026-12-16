import nodemailer from "nodemailer";
import { BRAND } from "@/lib/constants";

export interface LeadNotificationPayload {
  leadId: string;
  referenceCode: string;
  parentName: string;
  mobile: string;
  whatsapp: string;
  locality: string;
  subjects: string[];
  classGrade: string;
  board: string;
  teachingMode: string;
}

export interface TutorNotificationPayload {
  tutorId: string;
  referenceCode: string;
  fullName: string;
  mobile: string;
  locality: string;
  subjects: string[];
}

function getAlertTargets() {
  return {
    counselorEmail:
      process.env.COUNSELOR_ALERT_EMAIL?.trim() ||
      process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() ||
      "",
    counselorWhatsApp: (
      process.env.COUNSELOR_ALERT_WHATSAPP?.trim() ||
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ||
      ""
    ).replace(/\D/g, ""),
  };
}

function getConfiguredProviders(): Set<string> {
  const raw = (process.env.NOTIFICATION_PROVIDER || "dev")
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  return new Set(raw);
}

async function sendEmailViaResend(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.RESEND_FROM_EMAIL || `${BRAND.name} <alerts@tutorintown.in>`;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not set");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: params.subject,
      html: params.html,
      text: params.text,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend API error (${res.status}): ${errText}`);
  }
}

async function sendEmailViaSmtp(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<void> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM_EMAIL || user;

  if (!host || !user || !pass || !from) {
    throw new Error("SMTP_HOST, SMTP_USER, and SMTP_PASS must be set for SMTP");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465 || process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to: params.to,
    subject: params.subject,
    text: params.text,
    html: params.html,
  });
}

async function sendWhatsAppAlert(toDigits: string, bodyText: string): Promise<void> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const templateName = process.env.WHATSAPP_COUNSELOR_TEMPLATE_NAME?.trim();
  const templateLang = process.env.WHATSAPP_COUNSELOR_TEMPLATE_LANG || "en_US";

  if (!phoneNumberId || !accessToken || !toDigits) {
    throw new Error(
      "Missing WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, or COUNSELOR_ALERT_WHATSAPP"
    );
  }

  const normalizedTo =
    toDigits.length === 10 ? `91${toDigits}` : toDigits;

  const payload = templateName
    ? {
        messaging_product: "whatsapp",
        to: normalizedTo,
        type: "template",
        template: {
          name: templateName,
          language: { code: templateLang },
          components: [
            {
              type: "body",
              parameters: [{ type: "text", text: bodyText.slice(0, 900) }],
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        to: normalizedTo,
        type: "text",
        text: { body: bodyText },
      };

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`WhatsApp counselor alert failed (${res.status}): ${errText}`);
  }
}

export async function notifyNewLeadReceived(
  payload: LeadNotificationPayload
): Promise<void> {
  const providers = getConfiguredProviders();
  const { counselorEmail, counselorWhatsApp } = getAlertTargets();
  const adminUrl = `${BRAND.siteUrl.replace(/\/$/, "")}/admin/leads/${payload.leadId}`;

  const subject = `[${BRAND.name}] New Lead ${payload.referenceCode} — ${payload.locality} (${payload.classGrade})`;
  const textBody = [
    `New Tuition Requirement: ${payload.referenceCode}`,
    `Parent: ${payload.parentName} (+91 ${payload.mobile} / WA: ${payload.whatsapp})`,
    `Class/Board: ${payload.classGrade} (${payload.board})`,
    `Subjects: ${payload.subjects.join(", ")}`,
    `Mode & Area: ${payload.teachingMode} — ${payload.locality}`,
    `Open Lead Workspace: ${adminUrl}`,
  ].join("\n");

  const htmlBody = `
    <div style="font-family:sans-serif;max-width:560px;line-height:1.5;color:#171B36;">
      <h2 style="color:#3B43DC;margin-bottom:8px;">New Tuition Lead: ${payload.referenceCode}</h2>
      <p><strong>Parent:</strong> ${payload.parentName} (+91 ${payload.mobile})</p>
      <p><strong>Class &amp; Board:</strong> ${payload.classGrade} • ${payload.board}</p>
      <p><strong>Subjects:</strong> ${payload.subjects.join(", ")}</p>
      <p><strong>Mode &amp; Locality:</strong> ${payload.teachingMode} — ${payload.locality}</p>
      <p style="margin-top:16px;">
        <a href="${adminUrl}" style="display:inline-block;background:#FF6B1A;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">
          Open in Admin CRM
        </a>
      </p>
    </div>
  `;

  if (process.env.NODE_ENV !== "production" && providers.has("dev")) {
    console.info(
      `[DEV NOTIFY] Email->${counselorEmail || "unset"} | WA->${counselorWhatsApp || "unset"} | Lead ${payload.referenceCode}: ${payload.parentName} (${payload.locality}, ${payload.classGrade} - ${payload.subjects.join(", ")}) -> ${adminUrl}`
    );
  }

  const tasks: Promise<void>[] = [];
  if (providers.has("resend") && counselorEmail) {
    tasks.push(
      sendEmailViaResend({
        to: counselorEmail,
        subject,
        html: htmlBody,
        text: textBody,
      })
    );
  }
  if (providers.has("smtp") && counselorEmail) {
    tasks.push(
      sendEmailViaSmtp({
        to: counselorEmail,
        subject,
        html: htmlBody,
        text: textBody,
      })
    );
  }
  if (providers.has("whatsapp_cloud") && counselorWhatsApp) {
    tasks.push(sendWhatsAppAlert(counselorWhatsApp, textBody));
  }

  if (tasks.length > 0) {
    const results = await Promise.allSettled(tasks);
    for (const r of results) {
      if (r.status === "rejected") {
        console.error("[NOTIFY] Counselor notification error:", r.reason);
      }
    }
  }
}

export async function notifyNewTutorReceived(
  payload: TutorNotificationPayload
): Promise<void> {
  const providers = getConfiguredProviders();
  const { counselorEmail, counselorWhatsApp } = getAlertTargets();
  const adminUrl = `${BRAND.siteUrl.replace(/\/$/, "")}/admin/tutors/${payload.tutorId}`;

  const subject = `[${BRAND.name}] New Tutor Application ${payload.referenceCode} — ${payload.locality}`;
  const textBody = [
    `New Tutor Application: ${payload.referenceCode}`,
    `Tutor: ${payload.fullName} (+91 ${payload.mobile})`,
    `Locality: ${payload.locality}`,
    `Subjects: ${payload.subjects.join(", ")}`,
    `Verify Profile: ${adminUrl}`,
  ].join("\n");

  const htmlBody = `
    <div style="font-family:sans-serif;max-width:560px;line-height:1.5;color:#171B36;">
      <h2 style="color:#3B43DC;margin-bottom:8px;">New Tutor Applied: ${payload.referenceCode}</h2>
      <p><strong>Name:</strong> ${payload.fullName} (+91 ${payload.mobile})</p>
      <p><strong>Locality:</strong> ${payload.locality}</p>
      <p><strong>Subjects:</strong> ${payload.subjects.join(", ")}</p>
      <p style="margin-top:16px;">
        <a href="${adminUrl}" style="display:inline-block;background:#3B43DC;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">
          Review Tutor in CRM
        </a>
      </p>
    </div>
  `;

  if (process.env.NODE_ENV !== "production" && providers.has("dev")) {
    console.info(`[DEV NOTIFY] Tutor ${payload.referenceCode}: ${payload.fullName} -> ${adminUrl}`);
  }

  const tasks: Promise<void>[] = [];
  if (providers.has("resend") && counselorEmail) {
    tasks.push(
      sendEmailViaResend({ to: counselorEmail, subject, html: htmlBody, text: textBody })
    );
  }
  if (providers.has("smtp") && counselorEmail) {
    tasks.push(
      sendEmailViaSmtp({ to: counselorEmail, subject, html: htmlBody, text: textBody })
    );
  }
  if (providers.has("whatsapp_cloud") && counselorWhatsApp) {
    tasks.push(sendWhatsAppAlert(counselorWhatsApp, textBody));
  }

  if (tasks.length > 0) {
    const results = await Promise.allSettled(tasks);
    for (const r of results) {
      if (r.status === "rejected") {
        console.error("[NOTIFY] Tutor alert error:", r.reason);
      }
    }
  }
}
