import { NextResponse } from "next/server";

import { buildPromiseCalendar } from "@/app/lib/ics";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url));
  }

  const { data: promise } = await supabase
    .from("promises")
    .select("id, title, reminder_time, duration_days")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!promise) {
    return new NextResponse("Not found", { status: 404 });
  }

  const ics = buildPromiseCalendar([promise], {
    calendarName: `Promise: ${promise.title}`,
    calendarDescription:
      "Daily promise reminders with escalation nudges to protect your streak.",
  });

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename=promise-${promise.id}.ics`,
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
