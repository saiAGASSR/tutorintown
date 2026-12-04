export interface LeadNotificationPayload {
  referenceCode: string;
  parentName: string;
  mobile: string;
  locality: string;
  subjects: string[];
  classGrade: string;
}

export async function notifyNewLeadReceived(
  payload: LeadNotificationPayload
): Promise<void> {
  const provider = process.env.NOTIFICATION_PROVIDER || "dev";
  if (provider === "dev") {
    console.info(
      `[DEV NOTIFY] Lead ${payload.referenceCode}: ${payload.parentName} (${payload.locality}, ${payload.classGrade} - ${payload.subjects.join(", ")})`
    );
    return;
  }
  // Future hook for Meta WhatsApp Cloud API / Resend / Email alerts
  console.warn(`[NOTIFY] Provider "${provider}" skipped (not yet configured)`);
}
