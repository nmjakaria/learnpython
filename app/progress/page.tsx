import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { ProgressDashboard } from "@/components/progress/progress-dashboard";

export const metadata: Metadata = {
  title: "অগ্রগতি",
};

export default function ProgressPage() {
  return (
    <div>
      <Breadcrumbs items={[{ label: "হোম", href: "/" }, { label: "অগ্রগতি" }]} />
      <PageHeader
        eyebrow="ড্যাশবোর্ড"
        title="আপনার অগ্রগতি"
        description="আপনার শেখার অগ্রগতি দেখুন, পরবর্তী পাঠে যান, এবং প্রয়োজনে ব্রাউজারে সংরক্ষিত অগ্রগতি রিসেট করুন।"
      />
      <ProgressDashboard />
    </div>
  );
}
