import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import CalculatorClient from "@/components/CalculatorClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ভাড়া যাচাই",
  description: "শুরু ও গন্তব্য বাছুন, সরকারি রেটে ন্যায্য ভাড়া জানুন।",
};
async function Rules() {
  await connection();

  const supabase = await createClient();
  const { data: rules, error } = await supabase.from("fare_rules").select("*");

  if (error) {
    console.error("fare_rules error:", error);
    return (
      <main className="p-6">
        রেট লোড করা যায়নি: {error.message} ({error.code})
      </main>
    );
  }

  return <CalculatorClient rules={rules ?? []} />;
}

export default function CalculatorPage() {
  return (
    <Suspense
      fallback={
        <div className="skeleton h-dvh w-full" style={{ borderRadius: 0 }} />
      }
    >
      <Rules />
    </Suspense>
  );
}
