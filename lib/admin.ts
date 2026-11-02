import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Returns the session and admin status without redirecting.
export async function getAdminContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, isAdmin: false };

  const { data } = await supabase.rpc("is_admin");
  return { supabase, user, isAdmin: data === true };
}

// For pages: send guests to login, hide the page from non-admins.
export async function requireAdmin(next = "/admin") {
  await connection();
  const ctx = await getAdminContext();
  if (!ctx.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!ctx.isAdmin) notFound();
  return { supabase: ctx.supabase, user: ctx.user };
}
