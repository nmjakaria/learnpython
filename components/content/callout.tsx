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
      "border-success/25 bg-success-soft/70",
  },
  warning: {
    icon: "⚠️",
    label: "সতর্কতা",
    className:
      "border-warning/30 bg-warning-soft/80",
  },
  "key-point": {
    icon: "📌",
    label: "মনে রাখুন",
    className:
      "border-info/25 bg-info-soft/80",
  },
  "deep-dive": {
    icon: "◆",
    label: "গভীর ব্যাখ্যা",
    className:
      "border-accent/20 bg-accent-soft/60",
  },
  note: {
    icon: "ℹ️",
    label: "নোট",
    className:
      "border-border bg-surface-muted/60",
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
