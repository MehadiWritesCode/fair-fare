import { connection } from "next/server";
import { getAdminContext } from "@/lib/admin";

const CHUNK = 1000; // Supabase returns at most 1000 rows per request
const MAX_ROWS = 50000;

const COLUMNS = [
  "created_at",
  "vehicle_type",
  "area",
  "from_lat",
  "from_lng",
  "to_lat",
  "to_lng",
  "distance_km",
  "asked_fare",
  "paid_fare",
  "wait_minutes",
  "weather",
  "excluded",
];

function cell(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = String(v);
  // Stops spreadsheet apps from treating text as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET() {
  await connection();

  const { supabase, user, isAdmin } = await getAdminContext();
  if (!user) return new Response("Unauthorized", { status: 401 });
  if (!isAdmin) return new Response("Not found", { status: 404 });

  const lines: string[] = [COLUMNS.join(",")];

  for (let offset = 0; offset < MAX_ROWS; offset += CHUNK) {
    const { data, error } = await supabase
      .from("reports")
      .select(
        "created_at, vehicle_type, area, from_lat, from_lng, to_lat, to_lng, distance_km, asked_fare, paid_fare, wait_minutes, weather, excluded",
      )
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + CHUNK - 1);

    if (error) return new Response(error.message, { status: 500 });

    for (const row of (data ?? []) as unknown as Record<string, unknown>[]) {
      lines.push(COLUMNS.map((c) => cell(row[c])).join(","));
    }
    if (!data || data.length < CHUNK) break;
  }

  const day = new Date().toISOString().slice(0, 10);
  return new Response("\uFEFF" + lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reports-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
