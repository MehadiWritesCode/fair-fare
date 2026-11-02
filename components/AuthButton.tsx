"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type State =
  | { status: "loading" }
  | { status: "out" }
  | { status: "in"; email: string };

export default function AuthButton() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const supabase = createClient();

    // Fires immediately with the current session, then on every sign-in or sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState(
        session?.user
          ? { status: "in", email: session.user.email ?? "" }
          : { status: "out" },
      );
    });

    return () => data.subscription.unsubscribe();
  }, []);

  if (state.status === "loading") {
    return <div className="skeleton h-10 w-20" aria-hidden="true" />;
  }

  if (state.status === "out") {
    return (
      <Link href="/login" className="btn-quiet">
        লগইন
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="muted hidden max-w-48 truncate text-sm sm:inline">
        {state.email}
      </span>
      <form action="/auth/signout" method="post">
        <button className="btn-quiet">লগআউট</button>
      </form>
    </div>
  );
}
