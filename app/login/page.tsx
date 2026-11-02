"use client";

import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Footer from "@/components/Footer";
export default function LoginPage() {
  const signInWithGoogle = async () => {
    const supabase = createClient();
    const next = new URLSearchParams(window.location.search).get("next") ?? "/";

    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col px-5 py-5">
      <Link
        href="/"
        className="muted inline-flex items-center gap-1 text-sm font-semibold hover:underline"
      >
        <span aria-hidden="true">←</span> হোম
      </Link>

      <main className="flex flex-1 flex-col justify-center pb-16">
        <h1 className="font-display text-3xl font-extrabold leading-tight">
          লগইন করুন
        </h1>
        <p className="muted mt-2 leading-relaxed">
          ভাড়া যাচাই করতে লগইন লাগে না। আসল ভাড়া জমা দিতে আর নিজের রিপোর্ট
          দেখতে লগইন করতে হবে।
        </p>

        <button
          type="button"
          onClick={signInWithGoogle}
          className="btn-primary mt-6 w-full"
        >
          Google দিয়ে চালিয়ে যান
        </button>
      </main>
      <Footer />
    </div>
  );
}
