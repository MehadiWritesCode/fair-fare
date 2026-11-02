import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { bn } from "@/lib/format";
import { REPORT_VEHICLES, VEHICLE_ICONS, VEHICLE_LABELS } from "@/lib/vehicles";
import { toggleReportExcluded } from "@/app/admin/actions";
import type { VehicleType } from "@/types/fare";

const PAGE_SIZE = 50;

const WEATHER_LABELS: Record<string, string> = {
  clear: "পরিষ্কার",
  rain: "বৃষ্টি",
  hot: "প্রচণ্ড গরম",
};

type SearchParams = Promise<{ vehicle?: string; page?: string }>;

function href(vehicle: VehicleType | null, page: number) {
  const p = new URLSearchParams();
  if (vehicle) p.set("vehicle", vehicle);
  if (page > 1) p.set("page", String(page));
  const qs = p.toString();
  return qs ? `/admin/reports?${qs}` : "/admin/reports";
}

async function ReportsTable({ searchParams }: { searchParams: SearchParams }) {
  const { supabase } = await requireAdmin("/admin/reports");
  const sp = await searchParams;

  const vehicle = REPORT_VEHICLES.includes(sp.vehicle as VehicleType)
    ? (sp.vehicle as VehicleType)
    : null;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const start = (page - 1) * PAGE_SIZE;

  let query = supabase
    .from("reports")
    .select(
      "id, user_id, vehicle_type, distance_km, asked_fare, paid_fare, wait_minutes, weather, excluded, created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(start, start + PAGE_SIZE - 1);
  if (vehicle) query = query.eq("vehicle_type", vehicle);

  const { data, count, error } = await query;

  if (error) {
    return (
      <p className="verdict verdict-bad">লোড করা যায়নি: {error.message}</p>
    );
  }

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <>
      <div className="chip-wrap" aria-label="বাহন ফিল্টার">
        <Link
          href={href(null, 1)}
          className="chip"
          aria-current={vehicle === null ? "true" : undefined}
        >
          সব
        </Link>
        {REPORT_VEHICLES.map((v) => (
          <Link
            key={v}
            href={href(v, 1)}
            className="chip"
            aria-current={vehicle === v ? "true" : undefined}
          >
            <span aria-hidden="true">{VEHICLE_ICONS[v]}</span>
            {VEHICLE_LABELS[v]}
          </Link>
        ))}
      </div>

      <p className="muted mt-4 text-sm">মোট {bn(count ?? 0)}টা রিপোর্ট</p>

      <div className="data-wrap mt-2">
        <table className="data-table">
          <thead>
            <tr>
              <th>সময়</th>
              <th>বাহন</th>
              <th className="num">কিমি</th>
              <th className="num">দিয়েছে</th>
              <th className="num">চেয়েছিল</th>
              <th className="num">টাকা/কিমি</th>
              <th>আবহাওয়া</th>
              <th>ইউজার</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 && (
              <tr>
                <td colSpan={9} className="muted">
                  কোনো রিপোর্ট নেই।
                </td>
              </tr>
            )}
            {(data ?? []).map((r) => (
              <tr
                key={r.id}
                className={r.excluded ? "row-excluded" : undefined}
              >
                <td>
                  {new Date(r.created_at).toLocaleString("bn-BD", {
                    day: "numeric",
                    month: "short",
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: "Asia/Dhaka",
                  })}
                </td>
                <td>
                  <span aria-hidden="true">
                    {VEHICLE_ICONS[r.vehicle_type]}
                  </span>{" "}
                  {VEHICLE_LABELS[r.vehicle_type]}
                </td>
                <td className="num">{bn(r.distance_km, 1)}</td>
                <td className="num">৳{bn(r.paid_fare)}</td>
                <td className="num">
                  {r.asked_fare !== null ? `৳${bn(r.asked_fare)}` : "-"}
                </td>
                <td className="num">
                  {r.distance_km > 0 ? bn(r.paid_fare / r.distance_km) : "-"}
                </td>
                <td>
                  {r.weather ? (WEATHER_LABELS[r.weather] ?? r.weather) : "-"}
                </td>
                <td>
                  <code>{r.user_id.slice(0, 6)}</code>
                </td>
                <td>
                  <form action={toggleReportExcluded}>
                    <input type="hidden" name="id" value={r.id} />
                    <input
                      type="hidden"
                      name="excluded"
                      value={r.excluded ? "false" : "true"}
                    />
                    <button type="submit" className="btn-quiet btn-small">
                      {r.excluded ? "ফিরিয়ে আনুন" : "বাদ দিন"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        {page > 1 ? (
          <Link href={href(vehicle, page - 1)} className="btn-quiet btn-small">
            ← আগের পাতা
          </Link>
        ) : (
          <span />
        )}
        <span className="muted text-sm">
          পাতা {bn(page)} / {bn(totalPages)}
        </span>
        {page < totalPages ? (
          <Link href={href(vehicle, page + 1)} className="btn-quiet btn-small">
            পরের পাতা →
          </Link>
        ) : (
          <span />
        )}
      </div>
    </>
  );
}

export default function AdminReportsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">সব রিপোর্ট</h2>
        <a
          href="/admin/reports/export"
          className="btn-quiet btn-small"
          download
        >
          CSV ডাউনলোড
        </a>
      </div>
      <Suspense fallback={<div className="skeleton" style={{ height: 320 }} />}>
        <ReportsTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}
