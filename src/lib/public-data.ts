import { prisma } from "./prisma";
import { HYDERABAD_LOCALITIES } from "./constants";

const FALLBACK_REVIEWS = [
  {
    id: "rev-1",
    authorName: "Sridevi R.",
    authorRole: "Parent — Class 9 CBSE",
    locality: "Kondapur, Hyderabad",
    rating: 5,
    quote:
      "Instead of getting random calls, Tutor In Town verified our daughter's Maths requirement and arranged a calm, patient tutor within 24 hours.",
  },
  {
    id: "rev-2",
    authorName: "Raghavendra K.",
    authorRole: "Parent — Class 12 Physics & Maths",
    locality: "Miyapur, Hyderabad",
    rating: 5,
    quote:
      "The demo session gave us complete confidence. Regular follow-ups after classes started made all the difference.",
  },
  {
    id: "rev-3",
    authorName: "Meenakshi V.",
    authorRole: "Parent — Class 5 ICSE",
    locality: "Kukatpally, Hyderabad",
    rating: 5,
    quote:
      "Very transparent and respectful of privacy. Our home address and contact details were never exposed publicly.",
  },
];

const FALLBACK_FAQS = [
  {
    id: "faq-1",
    category: "PARENT",
    question: "Is there any registration fee for parents to find a tutor?",
    answer:
      "No. Submitting a tuition requirement and receiving shortlisted verified tutor profiles is 100% free for parents.",
  },
  {
    id: "faq-2",
    category: "PARENT",
    question: "How quickly will I get a tutor match in Hyderabad?",
    answer:
      "Our counselor reviews every verified requirement and shares shortlisted profiles or arranges a call within 24 hours.",
  },
  {
    id: "faq-3",
    category: "PARENT",
    question: "Are parent phone numbers and home addresses kept private?",
    answer:
      "Yes. Your contact details and exact address are never published online and are only shared selectively during confirmed demo coordination.",
  },
  {
    id: "faq-4",
    category: "PARENT",
    question: "What if the tutor isn't the right fit after starting?",
    answer:
      "We offer a 7-day replacement guarantee. Contact your counselor and we will rematch your child promptly.",
  },
  {
    id: "faq-5",
    category: "TUTOR",
    question: "How does Tutor In Town verify tutors?",
    answer:
      "Every tutor submits government ID, highest qualification certificates, and experience proof for private staff review before matching.",
  },
  {
    id: "faq-6",
    category: "TUTOR",
    question: "Are my identity documents visible to parents or the public?",
    answer:
      "Never. Identity and qualification documents are stored privately and restricted strictly to authorized verification staff.",
  },
];

export interface PublicAreaItem {
  id: string;
  city: string;
  citySlug: string;
  zone: string;
  locality: string;
  slug: string;
  pincodes: string[];
  isActive: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  highlights: string[];
}

const FALLBACK_AREAS: PublicAreaItem[] = HYDERABAD_LOCALITIES.map((a) => ({
  id: a.slug,
  city: "Hyderabad",
  citySlug: "hyderabad",
  zone: a.zone,
  locality: a.locality,
  slug: a.slug,
  pincodes: [...a.pincodes],
  isActive: true,
  seoTitle: null,
  seoDescription: null,
  highlights: [],
}));

export async function getPublicHomeData() {
  try {
    const [areas, reviews, faqs] = await Promise.all([
      prisma.serviceArea.findMany({
        where: { isActive: true, citySlug: "hyderabad" },
        select: { slug: true, zone: true, locality: true, pincodes: true },
        orderBy: { locality: "asc" },
      }),
      prisma.review.findMany({
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.faqItem.findMany({
        where: { isPublished: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    return {
      areas: areas.length > 0 ? areas : FALLBACK_AREAS,
      reviews: reviews.length > 0 ? reviews : FALLBACK_REVIEWS,
      faqs: faqs.length > 0 ? faqs : FALLBACK_FAQS,
    };
  } catch {
    return {
      areas: FALLBACK_AREAS,
      reviews: FALLBACK_REVIEWS,
      faqs: FALLBACK_FAQS,
    };
  }
}
