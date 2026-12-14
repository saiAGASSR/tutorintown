import type { Metadata } from "next";
import { LocalityDirectory } from "@/components/LocalityDirectory";
import { LearningBanner } from "@/components/LearningBanner";
import { PublicShell } from "@/components/PublicShell";
import { BRAND } from "@/lib/constants";
import { getPublicHomeData } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hyderabad Areas We Serve — Home Tuition by Locality",
  description: `Browse Hyderabad localities served by ${BRAND.name} including Kondapur, Miyapur, Kukatpally, Chandanagar, Hafeezpet, Gachibowli, and Madhapur.`,
  alternates: { canonical: "/areas" },
};

export default async function AreasPage() {
  const { areas } = await getPublicHomeData();

  return (
    <PublicShell>
      <LearningBanner character="student">
        <h1 className="text-3xl sm:text-4xl font-extrabold">
          Find tutors in Hyderabad
        </h1>
        <p className="mt-3 text-indigo-100 max-w-2xl">
          Choose your area to explore home tuition near you. Online lessons are available across the city.
        </p>
      </LearningBanner>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LocalityDirectory areas={areas} />
      </section>
    </PublicShell>
  );
}
