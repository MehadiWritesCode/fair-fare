"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "সারসংক্ষেপ", exact: true },
  { href: "/admin/reports", label: "রিপোর্ট", exact: false },
  { href: "/admin/fares", label: "ভাড়ার রেট", exact: false },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="admin-nav mt-4" aria-label="অ্যাডমিন মেনু">
      {ITEMS.map((i) => {
        const current = i.exact
          ? pathname === i.href
          : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={current ? "page" : undefined}
          >
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
