"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { ThemeToggle } from "./theme-toggle";

export const NAV_LINKS = [
  { href: "/", label: "হোম" },
  { href: "/curriculum", label: "পাঠক্রম" },
  { href: "/learn", label: "মডিউল" },
  { href: "/projects", label: "প্রজেক্ট" },
  { href: "/practice", label: "অনুশীলন" },
  { href: "/search", label: "খুঁজুন" },
  { href: "/progress", label: "অগ্রগতি" },
];

export function SiteHeader({
  title,
  onOpenSidebar,
}: {
  title: string;
  onOpenSidebar: () => void;
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 shadow-[0_1px_0_rgba(0,0,0,0.02)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="নেভিগেশন খুলুন"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-elevated text-lg shadow-[var(--shadow-sm)] hover:border-accent/40 hover:bg-accent-soft lg:hidden"
        >
          ☰
        </button>

        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent font-mono text-sm font-bold text-accent-foreground shadow-[var(--shadow-sm)]"
          >
            Py
          </span>
          <span className="hidden truncate text-base font-semibold tracking-tight sm:inline">{title}</span>
        </Link>

        <nav aria-label="প্রধান নেভিগেশন" className="ml-auto hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-all",
                  active
                    ? "bg-accent-soft text-accent shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--accent)_18%,transparent)]"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
