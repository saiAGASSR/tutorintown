export function publicSiteUrl(configured?: string) {
  const fallback = "https://tutorintown.vercel.app";
  try {
    const url = new URL(configured || fallback);
    if (url.protocol !== "https:" || !url.hostname.includes(".") ||
      /(^|\.)localhost\.?$|^127\.|^0\.0\.0\.0$/.test(url.hostname)) return fallback;
    return url.origin;
  } catch {
    return fallback;
  }
}

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "";

export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "Tutor In Town",
  tagline: "Verified Home & Online Tutors in Hyderabad",
  city: "Hyderabad",
  phone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+91 91007 77077",
  whatsappDigits: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919100777077",
  email: /^[^\s@]+@[^\s@]+\.[a-z]+$/i.test(supportEmail) && !/@(gmail\.com|googlemail\.com|example\.com)$/i.test(supportEmail) ? supportEmail : undefined,
  siteUrl: publicSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  slaHours: 24,
  replacementDays: 7,
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export const CLASS_GRADES = [
  "Nursery / KG",
  "Class 1 - 2",
  "Class 3 - 5",
  "Class 6 - 8",
  "Class 9",
  "Class 10 (Board)",
  "Class 11 (Intermediate / +1)",
  "Class 12 (Intermediate / +2)",
  "Competitive / Entrance Prep",
] as const;

export const ACADEMIC_BOARDS = [
  "CBSE",
  "ICSE",
  "State / Telangana SSC",
  "IB",
  "IGCSE / Cambridge",
  "Competitive (IIT-JEE / NEET / Olympiad)",
] as const;

export const SUBJECT_OPTIONS = [
  "Mathematics",
  "Science",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Telugu",
  "Hindi",
  "Social Studies",
  "Computer Science / Coding",
  "Accountancy & Commerce",
  "Economics",
  "All Subjects (Primary)",
  "Spoken English",
] as const;

export const TEACHING_MODE_OPTIONS = [
  { value: "STUDENT_HOME", label: "Home Tuition (Tutor visits student)" },
  { value: "TUTOR_HOME", label: "Tutor's Home (Student visits tutor)" },
  { value: "ONLINE", label: "Online 1-on-1 Live" },
  { value: "HYBRID", label: "Hybrid (Home + Online)" },
] as const;

export const DAY_OPTIONS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export const TIME_SLOT_OPTIONS = [
  "Early Morning (6 AM - 8 AM)",
  "Morning (8 AM - 12 PM)",
  "Afternoon (12 PM - 4 PM)",
  "Evening 1 (4 PM - 6 PM)",
  "Evening 2 (6 PM - 8 PM)",
  "Night (8 PM - 9:30 PM)",
  "Weekend Flexible",
] as const;

export const LANGUAGE_OPTIONS = [
  "English",
  "Telugu",
  "Hindi",
  "Urdu",
] as const;

export const HYDERABAD_LOCALITIES = [
  { locality: "Kondapur", zone: "West Hyderabad", slug: "kondapur", pincodes: ["500084"] },
  { locality: "Miyapur", zone: "North-West Hyderabad", slug: "miyapur", pincodes: ["500049"] },
  { locality: "Kukatpally", zone: "North-West Hyderabad", slug: "kukatpally", pincodes: ["500072", "500085"] },
  { locality: "Chandanagar", zone: "West Hyderabad", slug: "chandanagar", pincodes: ["500050"] },
  { locality: "Hafeezpet", zone: "West Hyderabad", slug: "hafeezpet", pincodes: ["500049"] },
  { locality: "Gachibowli", zone: "West Hyderabad", slug: "gachibowli", pincodes: ["500032"] },
  { locality: "Madhapur", zone: "West Hyderabad", slug: "madhapur", pincodes: ["500081"] },
  { locality: "Manikonda", zone: "West Hyderabad", slug: "manikonda", pincodes: ["500089"] },
  { locality: "Nallagandla", zone: "West Hyderabad", slug: "nallagandla", pincodes: ["500019"] },
  { locality: "Banjara Hills", zone: "Central Hyderabad", slug: "banjara-hills", pincodes: ["500034"] },
  { locality: "Jubilee Hills", zone: "Central Hyderabad", slug: "jubilee-hills", pincodes: ["500033"] },
  { locality: "Begumpet", zone: "Central Hyderabad", slug: "begumpet", pincodes: ["500016"] },
  { locality: "Secunderabad", zone: "East / North Hyderabad", slug: "secunderabad", pincodes: ["500003", "500026"] },
  { locality: "LB Nagar", zone: "East Hyderabad", slug: "lb-nagar", pincodes: ["500074"] },
] as const;

export const SUBJECT_SEO_PAGES = [
  {
    slug: "maths-tutors-in-hyderabad",
    subject: "Mathematics",
    headline: "Verified Maths Home & Online Tutors in Hyderabad",
    description:
      "Concept-first Mathematics tutors for CBSE, ICSE, IB, IGCSE, SSC, and IIT-JEE foundation across Hyderabad.",
  },
  {
    slug: "science-tutors-in-hyderabad",
    subject: "Science",
    headline: "Experienced Science Tutors in Hyderabad",
    description:
      "Dedicated Science home tutors for Classes 1 to 10 building strong fundamentals and exam confidence.",
  },
  {
    slug: "physics-tutors-in-hyderabad",
    subject: "Physics",
    headline: "Specialist Physics Home & Online Tutors in Hyderabad",
    description:
      "Board and JEE/NEET Physics mentors for Classes 9 to 12 in Kondapur, Miyapur, Gachibowli, and across Hyderabad.",
  },
  {
    slug: "chemistry-tutors-in-hyderabad",
    subject: "Chemistry",
    headline: "Expert Chemistry Tutors in Hyderabad",
    description:
      "Organic, Inorganic, and Physical Chemistry specialists for CBSE, ICSE, Intermediate, and NEET/JEE.",
  },
  {
    slug: "english-tutors-in-hyderabad",
    subject: "English",
    headline: "English Grammar, Literature & Spoken Tutors in Hyderabad",
    description:
      "Personalized English coaching for school curriculum, reading fluency, writing skills, and communication.",
  },
  {
    slug: "telugu-tutors-in-hyderabad",
    subject: "Telugu",
    headline: "Dedicated Telugu Home & Online Tutors in Hyderabad",
    description:
      "Native Telugu tutors helping students excel in first and second language school exams across all boards.",
  },
  {
    slug: "hindi-tutors-in-hyderabad",
    subject: "Hindi",
    headline: "Qualified Hindi Home Tutors in Hyderabad",
    description:
      "Structured Hindi grammar, writing, and board exam preparation from verified local tutors.",
  },
] as const;

export const LEAD_STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  VERIFIED: "Verified",
  TUTORS_SHORTLISTED: "Tutors Shortlisted",
  PARENT_REVIEWING: "Parent Reviewing",
  TUTOR_CONFIRMED: "Tutor Confirmed",
  CLASSES_STARTED: "Classes Started",
  COMPLETED: "Completed",
  LOST: "Lost",
};

export const TUTOR_STATUS_LABELS: Record<string, string> = {
  APPLIED: "Applied",
  UNDER_REVIEW: "Under Review",
  VERIFICATION_PENDING: "Docs Pending",
  APPROVED: "Approved",
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  REJECTED: "Rejected",
};

export const LOST_REASON_OPTIONS = [
  "Budget mismatch",
  "No tutor available in locality/slot",
  "Parent postponed requirement",
  "Found tutor elsewhere",
  "Unreachable after 3 attempts",
  "Duplicate or invalid enquiry",
] as const;
