import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ReportForm from "@/components/ReportForm";
import { bn } from "@/lib/format";
import { VEHICLE_ICONS, VEHICLE_LABELS } from "@/lib/vehicles";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
export const metadata: Metadata = {
  title: "আসল ভাড়া জমা দিন",
  robots: { index: false, follow: false },
};

async function ReportContent() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/report");

  const { data: reports } = await supabase
    .from("reports")
    .select("id, vehicle_type, distance_km, asked_fare, paid_fare, created_at")
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <>
      <ReportForm />

      <section className="mt-10" aria-label="আপনার রিপোর্ট">
        <h2 className="font-display text-xl font-bold">
          আপনার জমা দেওয়া রিপোর্ট
        </h2>

        {!reports || reports.length === 0 ? (
          <p className="muted mt-2 text-sm">এখনও কিছু জমা দেননি।</p>
        ) : (
          <ul className="list-rows mt-2">
            {reports.map((r) => (
              <li key={r.id} className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    <span aria-hidden="true">
                      {VEHICLE_ICONS[r.vehicle_type]}
                    </span>{" "}
                    {VEHICLE_LABELS[r.vehicle_type]}, {bn(r.distance_km, 1)}{" "}
                    কিমি
                  </p>
                  <p className="muted text-sm">
                    {new Date(r.created_at).toLocaleDateString("bn-BD", {
                      day: "numeric",
                      month: "long",
                      timeZone: "Asia/Dhaka",
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">৳{bn(r.paid_fare)}</p>
                  {r.asked_fare !== null && (
                    <p className="muted text-sm">
                      চেয়েছিল ৳{bn(r.asked_fare)}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function ReportPage() {
  return (
    <div className="mx-auto max-w-lg px-4 pb-16 pt-5">
      <Link
        href="/calculator"
        className="muted inline-flex items-center gap-1 text-sm font-semibold hover:underline"
      >
        <span aria-hidden="true">←</span> ভাড়া যাচাই
      </Link>
      <h1 className="font-display mb-5 mt-2 text-3xl font-extrabold leading-tight">
        আসল ভাড়া জমা দিন
      </h1>

      <Suspense fallback={<div className="skeleton" style={{ height: 320 }} />}>
        <ReportContent />
      </Suspense>
      <Footer />
    </div>
  );
}
