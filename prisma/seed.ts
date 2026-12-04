import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { HYDERABAD_LOCALITIES } from "../src/lib/constants";
import { calculateSlaDueAt } from "../src/lib/reference";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@tutorintown.in";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe@2026!";
  const adminName = process.env.SEED_ADMIN_NAME || "Super Admin";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, isActive: true },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });

  // Seed Counselor & Verification staff for RBAC testing
  const counselorHash = await bcrypt.hash("Counselor@2026!", 12);
  await prisma.user.upsert({
    where: { email: "counselor@tutorintown.in" },
    update: {},
    create: {
      name: "Ananya Counselor",
      email: "counselor@tutorintown.in",
      passwordHash: counselorHash,
      role: "LEAD_COUNSELOR",
      isActive: true,
    },
  });

  // Seed Hyderabad Service Areas
  for (const area of HYDERABAD_LOCALITIES) {
    await prisma.serviceArea.upsert({
      where: {
        citySlug_slug: {
          citySlug: "hyderabad",
          slug: area.slug,
        },
      },
      update: {
        zone: area.zone,
        pincodes: [...area.pincodes],
        isActive: true,
      },
      create: {
        city: "Hyderabad",
        citySlug: "hyderabad",
        zone: area.zone,
        locality: area.locality,
        slug: area.slug,
        pincodes: [...area.pincodes],
        isActive: true,
        seoTitle: `Home Tuition in ${area.locality}, Hyderabad | Tutor In Town`,
        seoDescription: `Find verified home and online tutors in ${area.locality}, Hyderabad for CBSE, ICSE, IB, IGCSE, and State boards. Free demo coordination within 24 hours.`,
        highlights: [
          `Verified tutors available in and around ${area.locality}`,
          "CBSE, ICSE, IB, IGCSE & Telangana SSC support",
          "1-on-1 home visits and online flexibility",
        ],
      },
    });
  }

  // Seed Approved Testimonials
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    await prisma.review.createMany({
      data: [
        {
          authorName: "Sridevi R.",
          authorRole: "Parent — Class 9 CBSE",
          locality: "Kondapur, Hyderabad",
          rating: 5,
          quote:
            "Instead of getting flooded with random calls, Tutor In Town verified our daughter's Maths requirement and arranged a calm, patient tutor within 24 hours.",
          status: "APPROVED",
        },
        {
          authorName: "Raghavendra K.",
          authorRole: "Parent — Class 12 Physics & Maths",
          locality: "Miyapur, Hyderabad",
          rating: 5,
          quote:
            "The demo session gave us full confidence. Regular follow-ups after classes started made all the difference.",
          status: "APPROVED",
        },
        {
          authorName: "Meenakshi V.",
          authorRole: "Parent — Class 5 ICSE",
          locality: "Kukatpally, Hyderabad",
          rating: 5,
          quote:
            "Very transparent and respectful of privacy. Our home address and contact details were never shared publicly.",
          status: "APPROVED",
        },
      ],
    });
  }

  // Seed FAQs
  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          category: "PARENT",
          question: "Is there any registration fee for parents to find a tutor?",
          answer:
            "No. Submitting a tuition requirement and receiving shortlisted verified tutor profiles is 100% free for parents.",
          sortOrder: 1,
        },
        {
          category: "PARENT",
          question: "How quickly will I get a tutor match in Hyderabad?",
          answer:
            "Our counselor reviews every verified requirement and shares shortlisted profiles or arranges a call within 24 hours.",
          sortOrder: 2,
        },
        {
          category: "PARENT",
          question: "Are parent phone numbers and home addresses kept private?",
          answer:
            "Yes. Your contact details and exact address are never published online and are only shared selectively during confirmed demo coordination.",
          sortOrder: 3,
        },
        {
          category: "PARENT",
          question: "What if the tutor isn't the right fit after starting?",
          answer:
            "We offer a 7-day replacement guarantee. Contact your counselor and we will rematch your child promptly at no extra enquiry cost.",
          sortOrder: 4,
        },
        {
          category: "TUTOR",
          question: "How does Tutor In Town verify tutors?",
          answer:
            "Every tutor submits government ID, highest qualification certificates, and experience details for private admin review before being approved for parent matching.",
          sortOrder: 5,
        },
        {
          category: "TUTOR",
          question: "Are my ID documents visible to parents or the public?",
          answer:
            "Never. Identity and qualification files are stored privately and restricted strictly to authorized Tutor In Town verification staff.",
          sortOrder: 6,
        },
      ],
    });
  }

  // Seed sample Approved Tutors for immediate matching demo
  const sampleTutors = [
    {
      referenceCode: "TIT-T-2026-1001",
      resumeToken: "seed-resume-token-1001",
      fullName: "Arjun Sharma",
      mobile: "9848011001",
      whatsapp: "9848011001",
      email: "arjun.sharma.tutor@example.com",
      gender: "Male",
      city: "Hyderabad",
      locality: "Kondapur",
      pincode: "500084",
      reachableLocalities: ["Kondapur", "Gachibowli", "Madhapur", "Hafeezpet"],
      maxTravelKm: 8,
      teachingModes: ["STUDENT_HOME", "ONLINE", "HYBRID"] as const,
      highestQualification: "M.Sc. Mathematics (Osmania University)",
      collegeUniversity: "Osmania University",
      graduationYear: 2019,
      certifications: ["B.Ed", "Olympiad Mentor"],
      currentOccupation: "Full-time Home & Online Tutor",
      subjects: ["Mathematics", "Physics"],
      grades: ["Class 6 - 8", "Class 9", "Class 10 (Board)", "Class 11 (Intermediate / +1)", "Class 12 (Intermediate / +2)"],
      boards: ["CBSE", "ICSE", "IB", "IGCSE / Cambridge"],
      competitiveExams: ["IIT-JEE Foundation"],
      languages: ["English", "Hindi", "Telugu"],
      totalExpYears: 6,
      homeTuitionExpYears: 5,
      onlineExpYears: 3,
      availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      availableTimeSlots: ["Evening 1 (4 PM - 6 PM)", "Evening 2 (6 PM - 8 PM)"],
      startAvailability: "Immediate",
      expectedFeeMin: 600,
      expectedFeeMax: 900,
      feeUnit: "HOURLY" as const,
      internalMinFee: 550,
      shortBio:
        "Concept-driven Maths and Physics mentor with 6 years of 1-on-1 CBSE, ICSE, and IGCSE coaching experience in West Hyderabad.",
      methodology: "Diagnostic topic check followed by daily problem drills and weekly tests.",
      status: "APPROVED" as const,
      rating: 4.9,
      otpVerifiedAt: new Date(),
    },
    {
      referenceCode: "TIT-T-2026-1002",
      resumeToken: "seed-resume-token-1002",
      fullName: "Divya Nair",
      mobile: "9848011002",
      whatsapp: "9848011002",
      email: "divya.nair.tutor@example.com",
      gender: "Female",
      city: "Hyderabad",
      locality: "Miyapur",
      pincode: "500049",
      reachableLocalities: ["Miyapur", "Chandanagar", "Kukatpally", "Hafeezpet", "Kondapur"],
      maxTravelKm: 10,
      teachingModes: ["STUDENT_HOME", "TUTOR_HOME", "ONLINE"] as const,
      highestQualification: "M.Sc. Chemistry & B.Ed",
      collegeUniversity: "University of Hyderabad",
      graduationYear: 2018,
      certifications: ["CTET Qualified"],
      currentOccupation: "Senior Science & Chemistry Educator",
      subjects: ["Science", "Chemistry", "Biology", "Mathematics"],
      grades: ["Class 3 - 5", "Class 6 - 8", "Class 9", "Class 10 (Board)"],
      boards: ["CBSE", "ICSE", "State / Telangana SSC"],
      competitiveExams: [],
      languages: ["English", "Hindi", "Telugu"],
      totalExpYears: 7,
      homeTuitionExpYears: 6,
      onlineExpYears: 2,
      availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      availableTimeSlots: ["Afternoon (12 PM - 4 PM)", "Evening 1 (4 PM - 6 PM)", "Evening 2 (6 PM - 8 PM)"],
      startAvailability: "Immediate",
      expectedFeeMin: 500,
      expectedFeeMax: 800,
      feeUnit: "HOURLY" as const,
      internalMinFee: 450,
      shortBio:
        "Patient, structured Science & Maths tutor helping CBSE and ICSE students build clarity and strong board exam scores.",
      methodology: "Visual explanations, NCERT/ICSE workbook mastery, and fortnightly parent progress updates.",
      status: "ACTIVE" as const,
      rating: 4.8,
      otpVerifiedAt: new Date(),
    },
    {
      referenceCode: "TIT-T-2026-1003",
      resumeToken: "seed-resume-token-1003",
      fullName: "Srinivasulu Reddy",
      mobile: "9848011003",
      whatsapp: "9848011003",
      email: "srinivas.reddy.tutor@example.com",
      gender: "Male",
      city: "Hyderabad",
      locality: "Kukatpally",
      pincode: "500072",
      reachableLocalities: ["Kukatpally", "Miyapur", "Begumpet"],
      maxTravelKm: 7,
      teachingModes: ["ONLINE", "STUDENT_HOME"] as const,
      highestQualification: "B.Tech CSE (JNTUH)",
      collegeUniversity: "JNTUH",
      graduationYear: 2020,
      certifications: ["Python & Web Mentor"],
      currentOccupation: "Software Engineer & Part-time Tutor",
      subjects: ["Mathematics", "Computer Science / Coding", "English", "Telugu"],
      grades: ["Class 6 - 8", "Class 9", "Class 10 (Board)"],
      boards: ["CBSE", "State / Telangana SSC"],
      competitiveExams: [],
      languages: ["English", "Telugu", "Hindi"],
      totalExpYears: 4,
      homeTuitionExpYears: 3,
      onlineExpYears: 4,
      availableDays: ["Mon", "Wed", "Fri", "Sat", "Sun"],
      availableTimeSlots: ["Evening 2 (6 PM - 8 PM)", "Night (8 PM - 9:30 PM)", "Weekend Flexible"],
      startAvailability: "Immediate",
      expectedFeeMin: 450,
      expectedFeeMax: 700,
      feeUnit: "HOURLY" as const,
      internalMinFee: 400,
      shortBio:
        "Engineering graduate teaching Mathematics, Coding, and Telugu with practical real-world examples.",
      methodology: "Step-by-step problem solving and interactive quizzes.",
      status: "APPLIED" as const,
      rating: 4.6,
      otpVerifiedAt: new Date(),
    },
  ];

  for (const t of sampleTutors) {
    await prisma.tutorProfile.upsert({
      where: { referenceCode: t.referenceCode },
      update: {},
      create: {
        ...t,
        teachingModes: [...t.teachingModes],
      },
    });
  }

  // Seed a sample Parent Requirement Lead so Admin CRM is immediately populated
  const parent = await prisma.parentProfile.upsert({
    where: { mobile: "9849022001" },
    update: {},
    create: {
      name: "Kavitha Menon",
      mobile: "9849022001",
      whatsapp: "9849022001",
      email: "kavitha.menon@example.com",
      preferredContact: "WHATSAPP",
      marketingConsent: true,
    },
  });

  await prisma.tuitionRequirement.upsert({
    where: { referenceCode: "TIT-L-2026-1001" },
    update: {},
    create: {
      referenceCode: "TIT-L-2026-1001",
      parentId: parent.id,
      studentName: "Aarav M.",
      studentAge: 14,
      classGrade: "Class 9",
      board: "CBSE",
      subjects: ["Mathematics", "Science"],
      currentLevel: "Average — needs concept reinforcement",
      topicsNotes: "Linear equations and Motion chapter support",
      teachingMode: "STUDENT_HOME",
      city: "Hyderabad",
      locality: "Kondapur",
      pincode: "500084",
      approxLandmark: "Near Botanical Garden Road",
      startDate: "This week",
      preferredDays: ["Mon", "Tue", "Thu", "Fri"],
      timeSlots: ["Evening 1 (4 PM - 6 PM)", "Evening 2 (6 PM - 8 PM)"],
      sessionsPerWeek: 4,
      sessionDurationMins: 60,
      feeRangeMin: 6000,
      feeRangeMax: 9000,
      feeUnit: "MONTHLY",
      tutorGenderPref: "No Preference",
      languagePref: "English",
      privacyConsent: true,
      otpVerifiedAt: new Date(),
      status: "VERIFIED",
      slaDueAt: calculateSlaDueAt(),
      assignedStaffId: superAdmin.id,
      utmSource: "organic",
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
