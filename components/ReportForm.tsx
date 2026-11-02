"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PlaceSearch from "./PlaceSearch";
import { createClient } from "@/lib/supabase/client";
import { getRoute, haversineKm, type LatLng } from "@/lib/geo/distance";
import type { Place } from "@/lib/geo/geocode";
import { bn, parseNumber } from "@/lib/format";
import { REPORT_VEHICLES, VEHICLE_ICONS, VEHICLE_LABELS } from "@/lib/vehicles";
import type { VehicleType } from "@/types/fare";

const AREA = "dhaka_metro";
const DHAKA: LatLng = { lat: 23.8103, lng: 90.4125 };

const WEATHER = [
  { value: "", label: "বলতে চাই না" },
  { value: "clear", label: "পরিষ্কার" },
  { value: "rain", label: "বৃষ্টি" },
  { value: "hot", label: "প্রচণ্ড গরম" },
];

// Rounds to 3 decimals (about 110 m) so exact home or office spots are not stored.
const round3 = (n: number) => Math.round(n * 1000) / 1000;

export default function ReportForm() {
  const router = useRouter();

  const [vehicle, setVehicle] = useState<VehicleType>("rickshaw");
  const [from, setFrom] = useState<LatLng | null>(null);
  const [to, setTo] = useState<LatLng | null>(null);
  const [fromLabel, setFromLabel] = useState("");
  const [toLabel, setToLabel] = useState("");
  const [manual, setManual] = useState("");
  const [paid, setPaid] = useState("");
  const [asked, setAsked] = useState("");
  const [wait, setWait] = useState("");
  const [weather, setWeather] = useState("");
  const [geoMsg, setGeoMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const key = from && to ? `${from.lat},${from.lng};${to.lat},${to.lng}` : null;

  const [routeState, setRouteState] = useState<{
    key: string;
    km: number;
    source: "road" | "straight";
  } | null>(null);

  useEffect(() => {
    if (!from || !to || !key) return;
    const controller = new AbortController();

    getRoute(from, to, controller.signal)
      .then((r) => setRouteState({ key, km: r.distanceKm, source: "road" }))
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setRouteState({ key, km: haversineKm(from, to), source: "straight" });
      });

    return () => controller.abort();
  }, [from, to, key]);

  const current = routeState && routeState.key === key ? routeState : null;
  const loading = key !== null && current === null;

  const manualKm = parseNumber(manual);
  const distanceKm = manualKm ?? current?.km ?? null;

  function locateMe() {
    if (!navigator.geolocation) {
      setGeoMsg("এই ব্রাউজারে লোকেশন সাপোর্ট নেই।");
      return;
    }
    setGeoMsg("আপনার অবস্থান খোঁজা হচ্ছে…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoMsg("");
        setFrom({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setFromLabel("আমার অবস্থান");
      },
      () => setGeoMsg("অবস্থান পাওয়া যায়নি। ব্রাউজারে লোকেশনের অনুমতি দিন।"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function reset() {
    setVehicle("rickshaw");
    setFrom(null);
    setTo(null);
    setFromLabel("");
    setToLabel("");
    setManual("");
    setPaid("");
    setAsked("");
    setWait("");
    setWeather("");
    setGeoMsg("");
    setError("");
    setDone(false);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const paidFare = parseNumber(paid);
    const askedFare = parseNumber(asked);

    if (!from || !to) {
      setError("শুরু ও গন্তব্য বাছুন।");
      return;
    }
    if (distanceKm === null || distanceKm >= 200) {
      setError("দূরত্ব ঠিকমতো পাওয়া যায়নি। নিচের অংশে দূরত্ব নিজে লিখুন।");
      return;
    }
    if (paidFare === null || paidFare >= 100000) {
      setError("আসলে কত টাকা দিয়েছেন তা লিখুন।");
      return;
    }

    setSubmitting(true);
    const supabase = createClient();
    const { error: dbError } = await supabase.from("reports").insert({
      vehicle_type: vehicle,
      area: AREA,
      from_lat: round3(from.lat),
      from_lng: round3(from.lng),
      to_lat: round3(to.lat),
      to_lng: round3(to.lng),
      distance_km: Math.round(distanceKm * 100) / 100,
      asked_fare: askedFare,
      paid_fare: paidFare,
      wait_minutes: parseNumber(wait) ?? 0,
      weather: weather || null,
    });
    setSubmitting(false);

    if (dbError) {
      console.error("report insert failed:", dbError);
      setError("জমা দেওয়া যায়নি। লগইন করা আছে কি না দেখে আবার চেষ্টা করুন।");
      return;
    }

    setDone(true);
    router.refresh();
  }

  if (done) {
    return (
      <div className="verdict verdict-fair space-y-3" role="status">
        <p className="font-display text-xl font-bold">জমা হয়েছে, ধন্যবাদ</p>
        <p className="text-sm">
          আপনার দেওয়া তথ্য রিকশা ও ভ্যানের ভাড়ার আন্দাজ ঠিক করতে কাজে লাগবে।
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-quiet" onClick={reset}>
            আরেকটা জমা দিন
          </button>
          <Link href="/calculator" className="btn-quiet">
            ভাড়া যাচাইয়ে ফিরুন
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div>
        <span className="field-label">কীসে গেলেন?</span>
        <div role="radiogroup" aria-label="বাহন" className="chip-wrap">
          {REPORT_VEHICLES.map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={vehicle === v}
              className="chip"
              onClick={() => setVehicle(v)}
            >
              <span aria-hidden="true">{VEHICLE_ICONS[v]}</span>
              {VEHICLE_LABELS[v]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="field-label">কোথা থেকে কোথায়?</span>
        <div className="space-y-2">
          <PlaceSearch
            kind="from"
            label="শুরুর জায়গা"
            placeholder="কোথা থেকে গেলেন?"
            value={fromLabel}
            active={false}
            near={DHAKA}
            onFocus={() => {}}
            onSelect={(p: Place) => {
              setFrom({ lat: p.lat, lng: p.lng });
              setFromLabel(p.name);
            }}
            onClear={() => {
              setFrom(null);
              setFromLabel("");
            }}
            action={
              <button
                type="button"
                className="icon-btn"
                aria-label="আমার অবস্থান ব্যবহার করুন"
                onClick={locateMe}
              >
                📍
              </button>
            }
          />
          <PlaceSearch
            kind="to"
            label="গন্তব্য"
            placeholder="কোথায় গেলেন?"
            value={toLabel}
            active={false}
            near={DHAKA}
            onFocus={() => {}}
            onSelect={(p: Place) => {
              setTo({ lat: p.lat, lng: p.lng });
              setToLabel(p.name);
            }}
            onClear={() => {
              setTo(null);
              setToLabel("");
            }}
          />
        </div>

        <p className="muted mt-2 text-sm" aria-live="polite">
          {geoMsg ||
            (loading
              ? "দূরত্ব বের করা হচ্ছে…"
              : distanceKm !== null
                ? `দূরত্ব: ${bn(distanceKm, 1)} কিমি${
                    manualKm !== null
                      ? " (আপনার দেওয়া)"
                      : current?.source === "straight"
                        ? " (সরলরেখায় আনুমানিক)"
                        : " (গাড়ির রাস্তা ধরে, রিকশায় একটু আলাদা হতে পারে)"
                  }`
                : "দুটো জায়গা বাছলে দূরত্ব নিজে বসে যাবে।")}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="paid" className="field-label">
            আসলে দিলেন (টাকা)
          </label>
          <input
            id="paid"
            className="input"
            inputMode="decimal"
            placeholder="যেমন ৫০"
            value={paid}
            onChange={(e) => setPaid(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="asked" className="field-label">
            প্রথমে কত চেয়েছিল
          </label>
          <input
            id="asked"
            className="input"
            inputMode="decimal"
            placeholder="ঐচ্ছিক"
            value={asked}
            onChange={(e) => setAsked(e.target.value)}
          />
        </div>
      </div>

      <details className="hairline rounded-xl px-3 py-2">
        <summary className="cursor-pointer font-semibold">
          আরও তথ্য দিন (ঐচ্ছিক)
        </summary>
        <div className="mt-3 grid gap-3">
          <div>
            <label htmlFor="manual" className="field-label">
              দূরত্ব নিজে দিন (কিমি)
            </label>
            <input
              id="manual"
              className="input"
              inputMode="decimal"
              placeholder={current ? bn(current.km, 1) : "যেমন ২.৫"}
              value={manual}
              onChange={(e) => setManual(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="wait" className="field-label">
              জ্যামে বা অপেক্ষায় কত মিনিট গেল
            </label>
            <input
              id="wait"
              className="input"
              inputMode="decimal"
              placeholder="০"
              value={wait}
              onChange={(e) => setWait(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="weather" className="field-label">
              আবহাওয়া
            </label>
            <select
              id="weather"
              className="input"
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
            >
              {WEATHER.map((w) => (
                <option key={w.value} value={w.value}>
                  {w.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </details>

      {error && (
        <p className="verdict verdict-bad text-sm" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="btn-primary w-full"
        disabled={submitting}
      >
        {submitting ? "জমা হচ্ছে…" : "ভাড়া জমা দিন"}
      </button>

      <p className="muted text-xs leading-relaxed">
        গোপনীয়তার জন্য জায়গার অবস্থান প্রায় ১১০ মিটার নির্ভুলতায় জমা হয়, আর
        আপনার রিপোর্ট শুধু আপনিই দেখতে পারেন।
      </p>
    </form>
  );
}
