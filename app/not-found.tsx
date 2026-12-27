import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-xl border border-border bg-surface p-8 text-center">
      <p className="text-sm font-semibold text-accent">৪০৪</p>
      <h1 className="mt-2 text-2xl font-bold">পাঠটি পাওয়া যায়নি</h1>
      <p className="mt-2 text-muted-foreground">
        ঠিকানাটি পরিবর্তিত হতে পারে। পাঠক্রম থেকে সঠিক পাঠ খুঁজে নিন।
      </p>
      <Link
        href="/curriculum"
        className="mt-5 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground"
      >
        পাঠক্রমে ফিরে যান
      </Link>
    </div>
  );
}
