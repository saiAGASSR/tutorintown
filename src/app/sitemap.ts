import type { MetadataRoute } from "next";
import { BRAND, HYDERABAD_LOCALITIES, SUBJECT_SEO_PAGES } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = BRAND.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = [
    "",
    "/find-a-tutor",
    "/become-a-tutor",
    "/services",
    "/areas",
    "/about",
    "/faq",
    "/testimonials",
    "/contact",
    "/legal/privacy-policy",
    "/legal/terms",
    "/legal/parent-terms",
    "/legal/tutor-terms",
    "/legal/refund-replacement-policy",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const localityRoutes = HYDERABAD_LOCALITIES.map((loc) => ({
    url: `${base}/areas/hyderabad/${loc.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const subjectRoutes = SUBJECT_SEO_PAGES.map((sub) => ({
    url: `${base}/tutors/${sub.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...localityRoutes, ...subjectRoutes];
}
