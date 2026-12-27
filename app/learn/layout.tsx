import type { ReactNode } from "react";

export default function LearnLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-surface px-5 py-3 text-sm text-muted-foreground">
        <span className="font-semibold text-accent">শেখার পথ</span> · মডিউল → অধ্যায় → পাঠ
      </div>
      {children}
    </div>
  );
}
