import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { bn } from "@/lib/format";
import { pickRule } from "@/lib/fare/pickRule";
import { VEHICLE_ICONS, VEHICLE_LABELS } from "@/lib/vehicles";
import { deleteFareRule } from "@/app/admin/actions";
import ConfirmButton from "@/components/ConfirmButton";
import FareRuleForm from "@/components/FareRuleForm";
import type { FareRule } from "@/types/fare";

function summary(r: FareRule): string {
  const parts: string[] = [];
  if (r.base_distance_km > 0) {
    parts.push(
      `প্রথম ${bn(r.base_distance_km, 1)} কিমি ৳${bn(r.base_fare)}, এরপর প্রতি কিমি ৳${bn(r.per_km_rate, 2)}`,
    );
  } else {
    parts.push(`প্রতি কিমি ৳${bn(r.per_km_rate, 2)}`);
  }
  parts.push(`সর্বনিম্ন ৳${bn(r.min_fare)}`);
  if (r.waiting_per_min > 0) {
    parts.push(`অপেক্ষা প্রতি মিনিট ৳${bn(r.waiting_per_min, 1)}`);
  }
  return parts.join("। ");
}

async function Fares() {
  const { supabase } = await requireAdmin("/admin/fares");

  const { data, error } = await supabase
    .from("fare_rules")
    .select("*")
    .order("vehicle_type")
    .order("area")
    .order("effective_from", { ascending: false });

  if (error) {
    return (
      <p className="verdict verdict-bad">লোড করা যায়নি: {error.message}</p>
    );
  }

  const rules = data ?? [];
  const today = new Date().toISOString().slice(0, 10);

  const activeIds = new Set<string>();
  const seen = new Set<string>();
  for (const r of rules) {
    const k = `${r.vehicle_type}|${r.area}`;
    if (seen.has(k)) continue;
    seen.add(k);
    const active = pickRule(rules, r.vehicle_type, r.area);
    if (active) activeIds.add(active.id);
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1.2fr_1fr]">
      <section aria-label="বর্তমান রেট">
        <h2 className="font-display text-xl font-bold">সব রেট</h2>
        {rules.length === 0 ? (
          <p className="muted mt-2 text-sm">এখনও কোনো রেট নেই।</p>
        ) : (
          <ul className="list-rows mt-2">
            {rules.map((r) => {
              const live = activeIds.has(r.id);
              const future = r.effective_from > today;
              return (
                <li
                  key={r.id}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">
                      <span aria-hidden="true">
                        {VEHICLE_ICONS[r.vehicle_type]}
                      </span>{" "}
                      {VEHICLE_LABELS[r.vehicle_type]}{" "}
                      <code className="muted text-xs">{r.area}</code>{" "}
                      {live && <span className="badge badge-live">চালু</span>}
                      {future && (
                        <span className="badge badge-future">ভবিষ্যতে</span>
                      )}
                    </p>
                    <p className="mt-1 text-sm">{summary(r)}</p>
                    <p className="muted mt-1 text-xs">
                      কার্যকর: {r.effective_from}
                      {r.source_url && (
                        <>
                          {" "}
                          <a
                            href={r.source_url}
                            target="_blank"
                            rel="noreferrer"
                            className="underline"
                          >
                            সোর্স
                          </a>
                        </>
                      )}
                    </p>
                    {r.notes && <p className="muted mt-1 text-xs">{r.notes}</p>}
                  </div>

                  <form action={deleteFareRule}>
                    <input type="hidden" name="id" value={r.id} />
                    <ConfirmButton
                      message="এই রেটের সারিটা মুছে ফেলবেন?"
                      className="btn-quiet btn-small"
                    >
                      মুছুন
                    </ConfirmButton>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-label="নতুন রেট">
        <h2 className="font-display mb-3 text-xl font-bold">
          নতুন রেট যোগ করুন
        </h2>
        <FareRuleForm rules={rules} />
      </section>
    </div>
  );
}

export default function AdminFaresPage() {
  return (
    <Suspense fallback={<div className="skeleton" style={{ height: 320 }} />}>
      <Fares />
    </Suspense>
  );
}
