import type { CalloutVariant } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

const CONFIG: Record<
  CalloutVariant,
  { icon: string; label: string; className: string }
> = {
  tip: {
    icon: "💡",
    label: "টিপ",
    className:
      "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30",
  },
  warning: {
    icon: "⚠️",
    label: "সতর্কতা",
    className:
      "border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30",
  },
  "key-point": {
    icon: "📌",
    label: "মনে রাখুন",
    className:
      "border-blue-300 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/30",
  },
  "deep-dive": {
    icon: "◆",
    label: "গভীর ব্যাখ্যা",
    className:
      "border-violet-300 bg-violet-50/70 dark:border-violet-800 dark:bg-violet-950/30",
  },
  note: {
    icon: "ℹ️",
    label: "নোট",
    className:
      "border-border bg-surface dark:border-border dark:bg-surface-elevated",
  },
};

export function Callout({
  variant,
  title,
  text,
}: {
  variant: CalloutVariant;
  title?: string;
  text: string;
}) {
  const config = CONFIG[variant];

  return (
    <aside
      className={cn(
        "my-5 rounded-xl border p-4 text-[0.95em]",
        config.className,
      )}
    >
      <p className="mb-1 flex items-center gap-2 font-semibold">
        <span aria-hidden="true">{config.icon}</span>
        <span>{title ?? config.label}</span>
      </p>
      <p dir="auto">{text}</p>
    </aside>
  );
}
