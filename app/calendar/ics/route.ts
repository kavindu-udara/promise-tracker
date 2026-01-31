import { NextResponse } from "next/server";

import { buildPromiseCalendar } from "@/app/lib/ics";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/app/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const isDownload = url.searchParams.get("download") === "1";

  let userId: string | null = null;
  let useAdminClient = false;

  if (token) {
    useAdminClient = true;
    const admin = createSupabaseAdminClient();
    const { data: subscription, error } = await admin
      .from("calendar_subscriptions")
      .select("user_id")
      .eq("token", token)
      .maybeSingle();

    if (error || !subscription) {
      return new NextResponse("Not found", { status: 404 });
    }

    userId = subscription.user_id;
  } else {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(new URL("/auth/sign-in", request.url));
    }

    userId = user.id;
  }

  const supabase = useAdminClient
    ? createSupabaseAdminClient()
    : await createSupabaseServerClient();

  const { data: promises } = await supabase
    .from("promises")
    .select("id, title, reminder_time, duration_days, active")
    .eq("user_id", userId)
    .eq("active", true)
    .order("created_at", { ascending: false });

  if (!promises || promises.length === 0) {
    return new NextResponse("No active promises", { status: 404 });
  }

  const ics = buildPromiseCalendar(promises, {
    calendarName: "Promise Reminders",
    calendarDescription:
      "Daily promises with escalation reminders to help you stay on track.",
  });

  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `${
        isDownload ? "attachment" : "inline"
      }; filename=promises.ics`,
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
