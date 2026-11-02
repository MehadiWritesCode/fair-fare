import type { Metadata } from "next";
import Link from "next/link";
import AdminNav from "@/components/AdminNav";

export const metadata: Metadata = {
  title: "অ্যাডমিন | ভাড়া কত?",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold">অ্যাডমিন</h1>
        <Link href="/" className="muted text-sm font-semibold hover:underline">
          ← সাইটে ফিরুন
        </Link>
      </div>
      <AdminNav />
      <div className="mt-6">{children}</div>
    </div>
  );
}
