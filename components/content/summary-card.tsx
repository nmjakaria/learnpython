export function SummaryCard({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  return (
    <section className="my-6 rounded-xl border border-success/20 bg-success-soft/30 p-5 shadow-[var(--shadow-sm)]">
      <h2 className="mb-3 text-base font-semibold">আজকের সারসংক্ষেপ</h2>
      <ul className="space-y-2 text-sm">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2.5">
            <span aria-hidden="true" className="text-accent">
              ✓
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
