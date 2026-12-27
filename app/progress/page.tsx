import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { ProgressSummary } from "@/components/progress/progress-summary";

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
        description="সম্পন্ন পাঠ, ধারাবাহিকতা ও অর্জন এখানে দেখা যাবে।"
      />
      <ProgressSummary />
      <div className="mt-6 rounded-xl border border-dashed border-border bg-surface p-6 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">অগ্রগতি UI — প্লেসহোল্ডার</p>
        <p className="mt-2">
          বর্তমানে পাঠ সম্পন্ন চিহ্নিতকরণ স্থানীয় ব্রাউজার সংরক্ষণে কাজ করে।
          স্ট্রিক, ব্যাজ, সেভ করা কোড ও বিস্তারিত পরিসংখ্যান পরবর্তী পর্যায়ে যোগ হবে।
        </p>
      </div>
    </div>
  );
}
