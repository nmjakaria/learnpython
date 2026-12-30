import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { PracticeCatalog } from "@/components/practice/practice-catalog";

export const metadata: Metadata = {
  title: "অনুশীলন",
};

export default function PracticePage() {
  return (
    <div>
      <Breadcrumbs items={[{ label: "হোম", href: "/" }, { label: "অনুশীলন" }]} />
      <PageHeader
        eyebrow="প্র্যাকটিস"
        title="অনুশীলন ও Exercise Catalog"
        description="সব lesson-এর exercise এক জায়গায় দেখুন, ফিল্টার করুন, এবং source lesson-এ যান।"
      />
      <PracticeCatalog />
    </div>
  );
}
