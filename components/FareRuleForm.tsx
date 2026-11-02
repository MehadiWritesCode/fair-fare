"use client";

import { useActionState, useMemo, useState } from "react";
import { addFareRule } from "@/app/admin/actions";
import type { ActionState } from "@/types/admin";
import type { FareRule } from "@/types/fare";

const VEHICLES = [
  { value: "cng", label: "সিএনজি" },
  { value: "bus", label: "বাস" },
  { value: "minibus", label: "মিনিবাস" },
] as const;

const initial: ActionState = { ok: false, message: "" };

export default function FareRuleForm({ rules }: { rules: FareRule[] }) {
  const [vehicle, setVehicle] = useState<string>("cng");
  const [state, formAction, pending] = useActionState(addFareRule, initial);

  // Prefill from the most recent rule of the chosen vehicle.
  const latest = useMemo(
    () =>
      rules
        .filter((r) => r.vehicle_type === vehicle)
        .sort((a, b) => b.effective_from.localeCompare(a.effective_from))[0],
    [rules, vehicle],
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <label htmlFor="vehicle_type" className="field-label">
          বাহন
        </label>
        <select
          id="vehicle_type"
          name="vehicle_type"
          className="input"
          value={vehicle}
          onChange={(e) => setVehicle(e.target.value)}
        >
          {VEHICLES.map((v) => (
            <option key={v.value} value={v.value}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      <div key={vehicle} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="area" className="field-label">
              এলাকা (কোড)
            </label>
            <input
              id="area"
              name="area"
              className="input"
              defaultValue={latest?.area ?? "dhaka_metro"}
            />
          </div>
          <div>
            <label htmlFor="effective_from" className="field-label">
              কার্যকর তারিখ
            </label>
            <input
              id="effective_from"
              name="effective_from"
              type="date"
              className="input"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="base_distance_km" className="field-label">
              বেস দূরত্ব (কিমি)
            </label>
            <input
              id="base_distance_km"
              name="base_distance_km"
              className="input"
              inputMode="decimal"
              defaultValue={latest?.base_distance_km ?? 0}
            />
          </div>
          <div>
            <label htmlFor="base_fare" className="field-label">
              বেস ভাড়া (টাকা)
            </label>
            <input
              id="base_fare"
              name="base_fare"
              className="input"
              inputMode="decimal"
              defaultValue={latest?.base_fare ?? 0}
            />
          </div>
          <div>
            <label htmlFor="per_km_rate" className="field-label">
              প্রতি কিমি (টাকা)
            </label>
            <input
              id="per_km_rate"
              name="per_km_rate"
              className="input"
              inputMode="decimal"
              defaultValue={latest?.per_km_rate ?? ""}
            />
          </div>
          <div>
            <label htmlFor="min_fare" className="field-label">
              সর্বনিম্ন ভাড়া (টাকা)
            </label>
            <input
              id="min_fare"
              name="min_fare"
              className="input"
              inputMode="decimal"
              defaultValue={latest?.min_fare ?? 0}
            />
          </div>
          <div>
            <label htmlFor="waiting_per_min" className="field-label">
              অপেক্ষা, প্রতি মিনিট (টাকা)
            </label>
            <input
              id="waiting_per_min"
              name="waiting_per_min"
              className="input"
              inputMode="decimal"
              defaultValue={latest?.waiting_per_min ?? 0}
            />
          </div>
        </div>

        <div>
          <label htmlFor="source_url" className="field-label">
            সোর্স লিংক (গেজেট বা খবর)
          </label>
          <input
            id="source_url"
            name="source_url"
            className="input"
            inputMode="url"
            placeholder="https://"
          />
        </div>

        <div>
          <label htmlFor="notes" className="field-label">
            নোট (ঐচ্ছিক)
          </label>
          <input id="notes" name="notes" className="input" maxLength={300} />
        </div>
      </div>

      {state.message && (
        <p
          className={`verdict text-sm ${state.ok ? "verdict-fair" : "verdict-bad"}`}
          role={state.ok ? "status" : "alert"}
        >
          {state.message}
        </p>
      )}

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "সেভ হচ্ছে…" : "নতুন রেট যোগ করুন"}
      </button>

      <p className="muted text-xs leading-relaxed">
        রেট বদলালে পুরোনো সারি মুছবেন না, নতুন তারিখে নতুন সারি যোগ করুন।
        ক্যালকুলেটর আজকের তারিখে কার্যকর সবচেয়ে নতুন সারিটা ধরে।
      </p>
    </form>
  );
}
