import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { SearchPageClient } from "@/components/search/search-page";

export const metadata: Metadata = {
  title: "অনুসন্ধান",
};

export default function SearchPage() {
  return (
    <div>
      <Breadcrumbs items={[{ label: "হোম", href: "/" }, { label: "অনুসন্ধান" }]} />
      <PageHeader
        eyebrow="খুঁজুন"
        title="গ্লোবাল কনটেন্ট সার্চ"
        description="পাঠ, সেকশন, exercise, quiz এবং project-এর মধ্যে কীওয়ার্ড দিয়ে খুঁজুন।"
      />
      <SearchPageClient />
    </div>
  );
}
