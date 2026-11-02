"use server";

import { revalidatePath } from "next/cache";
import { getAdminContext } from "@/lib/admin";
import { parseNonNegative } from "@/lib/format";
import type { ActionState } from "@/types/admin";
import type { VehicleType } from "@/types/fare";

const RATE_VEHICLES = ["cng", "bus", "minibus"];

// Every action re-checks admin status; hiding the UI is not enough.
async function adminClient() {
  const ctx = await getAdminContext();
  if (!ctx.user || !ctx.isAdmin) throw new Error("Not authorized");
  return ctx.supabase;
}

const fail = (message: string): ActionState => ({ ok: false, message });

export async function addFareRule(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await adminClient();
  const get = (k: string) => String(formData.get(k) ?? "").trim();

  const vehicle = get("vehicle_type");
  if (!RATE_VEHICLES.includes(vehicle)) return fail("বাহন ঠিক নেই।");

  const area = get("area");
  if (!/^[a-z0-9_]{2,40}$/.test(area)) {
    return fail("এলাকার নামে শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা আর _ চলবে।");
  }

  const baseDistance = parseNonNegative(get("base_distance_km"));
  const baseFare = parseNonNegative(get("base_fare"));
  const perKm = parseNonNegative(get("per_km_rate"));
  const minFare = parseNonNegative(get("min_fare"));
  const waiting = parseNonNegative(get("waiting_per_min"));
  if (
    baseDistance === null ||
    baseFare === null ||
    perKm === null ||
    minFare === null ||
    waiting === null
  ) {
    return fail("সব সংখ্যার ঘর ঠিকমতো পূরণ করুন (০ বা তার বেশি)।");
  }

  const effectiveFrom = get("effective_from");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveFrom)) {
    return fail("কার্যকর তারিখ বাছুন।");
  }

  const sourceUrl = get("source_url");
  if (sourceUrl) {
    try {
      const u = new URL(sourceUrl);
      if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
    } catch {
      return fail("সোর্স লিংক ঠিক নয়। https:// দিয়ে শুরু করুন।");
    }
  }

  const notes = get("notes").slice(0, 300);

  const { error } = await supabase.from("fare_rules").insert({
    vehicle_type: vehicle as VehicleType,
    area,
    base_distance_km: baseDistance,
    base_fare: baseFare,
    per_km_rate: perKm,
    min_fare: minFare,
    waiting_per_min: waiting,
    effective_from: effectiveFrom,
    source_url: sourceUrl || null,
    notes: notes || null,
  });

  if (error) return fail(`সেভ হয়নি: ${error.message}`);

  revalidatePath("/admin/fares");
  revalidatePath("/calculator");
  return { ok: true, message: "নতুন রেট যোগ হয়েছে।" };
}

export async function deleteFareRule(formData: FormData) {
  const supabase = await adminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const { error } = await supabase.from("fare_rules").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/fares");
  revalidatePath("/calculator");
}

export async function toggleReportExcluded(formData: FormData) {
  const supabase = await adminClient();
  const id = String(formData.get("id") ?? "");
  const excluded = formData.get("excluded") === "true";
  if (!id) return;

  const { error } = await supabase
    .from("reports")
    .update({ excluded })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/reports");
  revalidatePath("/admin");
}
