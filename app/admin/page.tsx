import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { bn } from "@/lib/format";
import { REPORT_VEHICLES, VEHICLE_ICONS, VEHICLE_LABELS } from "@/lib/vehicles";

const TARGET = 100;
const head = { count: "exact" as const, head: true };

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between gap-4">
      <span>{label}</span>
      <b className="font-display text-xl">{value}</b>
    </li>
  );
}

async function Overview() {
  const { supabase } = await requireAdmin("/admin");
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [total, week, excluded, rickshaw] = await Promise.all([
    supabase.from("reports").select("id", head),
    supabase.from("reports").select("id", head).gte("created_at", weekAgo),
    supabase.from("reports").select("id", head).eq("excluded", true),
    supabase
      .from("reports")
      .select("id", head)
      .eq("vehicle_type", "rickshaw")
      .eq("excluded", false),
  ]);

  const perVehicle = await Promise.all(
    REPORT_VEHICLES.map((v) =>
      supabase.from("reports").select("id", head).eq("vehicle_type", v),
    ),
  );

  const rickshawCount = rickshaw.count ?? 0;
  const pct = Math.min(100, (rickshawCount / TARGET) * 100);

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section aria-label="সংখ্যা">
        <h2 className="font-display text-xl font-bold">রিপোর্ট</h2>
        <ul className="list-rows mt-2">
          <Row label="মোট" value={bn(total.count ?? 0)} />
          <Row label="গত ৭ দিনে" value={bn(week.count ?? 0)} />
          <Row label="বাদ দেওয়া" value={bn(excluded.count ?? 0)} />
        </ul>

        <h3 className="mt-6 font-semibold">বাহন অনুযায়ী</h3>
        <ul className="list-rows mt-1">
          {REPORT_VEHICLES.map((v, i) => (
            <li key={v} className="flex items-center justify-between gap-4">
              <span>
                <span aria-hidden="true">{VEHICLE_ICONS[v]}</span>{" "}
                {VEHICLE_LABELS[v]}
              </span>
              <b>{bn(perVehicle[i].count ?? 0)}</b>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="মডেলের জন্য ডেটা">
        <h2 className="font-display text-xl font-bold">মডেলের জন্য ডেটা</h2>
        <p className="muted mt-1 text-sm">
          রিকশার বাদ-না-দেওয়া রিপোর্ট {bn(TARGET)}টা হলে প্রথম মডেল ট্রেন করা
          যায়।
        </p>

        <div className="bar-track mt-4" style={{ height: 14 }}>
          <div className="bar-fill bar-fair" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 font-semibold">
          {bn(rickshawCount)} / {bn(TARGET)}
          {rickshawCount >= TARGET && " , এবার ট্রেন করা যায়"}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <a href="/admin/reports/export" className="btn-quiet" download>
            CSV ডাউনলোড
          </a>
        </div>
      </section>
    </div>
  );
}

export default function AdminHomePage() {
  return (
    <Suspense fallback={<div className="skeleton" style={{ height: 260 }} />}>
      <Overview />
    </Suspense>
  );
}
