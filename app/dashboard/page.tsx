import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import {
  archivePromise,
  createPromise,
  createCheckIn,
  updatePromise,
  unarchivePromise,
} from "@/app/dashboard/actions";
import { CheckInCelebration } from "@/app/dashboard/check-in-celebration";
import { ReminderAlert } from "@/app/dashboard/reminder-alert";
import { ReminderHistory } from "@/app/dashboard/reminder-history";
import { CreatePromiseForm } from "@/app/dashboard/create-promise-form";
import { CalendarSync } from "@/app/dashboard/calendar-sync";
import { PromiseCard } from "@/app/dashboard/promise-card";

async function getBaseUrl() {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (envUrl) {
    return envUrl.replace(/\/$/, "");
  }

  const headerList = await headers();
  const host =
    headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "";
  const forwardedProto = headerList.get("x-forwarded-proto");
  const isLocalhost =
    host.includes("localhost") || host.startsWith("127.0.0.1");
  const proto = forwardedProto ?? (isLocalhost ? "http" : "https");

  if (!host) {
    return "http://localhost:3000";
  }

  return `${proto}://${host}`;
}

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const { data: promises } = await supabase
    .from("promises")
    .select(
      "id, title, reminder_time, tone_preference, duration_days, active, created_at"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: checkIns } = await supabase
    .from("check_ins")
    .select("promise_id, date, status, broken_at_time")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  const { data: reminderLogs } = await supabase
    .from("reminder_logs")
    .select("id, promise_id, reminder_time, escalation_level")
    .eq("user_id", user.id)
    .order("reminder_time", { ascending: false });

  const { data: weeklyInsight } = await supabase
    .from("weekly_insights")
    .select("insight, week_start")
    .eq("user_id", user.id)
    .order("week_start", { ascending: false })
    .limit(1)
    .maybeSingle();

  const baseUrl = await getBaseUrl();
  const { data: subscription } = await supabase
    .from("calendar_subscriptions")
    .select("token")
    .eq("user_id", user.id)
    .maybeSingle();

  const { data: createdSubscription } = subscription
    ? { data: subscription }
    : await supabase
        .from("calendar_subscriptions")
        .insert({ user_id: user.id })
        .select("token")
        .maybeSingle();

  const calendarToken = createdSubscription?.token ?? "";
  const calendarSubscriptionUrl = calendarToken
    ? `${baseUrl}/calendar/ics?token=${calendarToken}`
    : `${baseUrl}/calendar/ics`;
  const calendarDownloadUrl = calendarToken
    ? `${baseUrl}/calendar/ics?token=${calendarToken}&download=1`
    : `${baseUrl}/calendar/ics?download=1`;
  const calendarEmailUrl = `mailto:?subject=${encodeURIComponent(
    "Your Promise Calendar"
  )}&body=${encodeURIComponent(
    `Add this subscription link to your calendar app:\n\n${calendarSubscriptionUrl}\n\nOr download the full .ics file here:\n${calendarDownloadUrl}`
  )}`;

  const activePromises = promises?.filter((promise) => promise.active) ?? [];
  const archivedPromises = promises?.filter((promise) => !promise.active) ?? [];

  type CheckInRow = NonNullable<typeof checkIns>[number];
  const checkInsByPromise = new Map<string, CheckInRow[]>();
  (checkIns ?? []).forEach((checkIn) => {
    const list = checkInsByPromise.get(checkIn.promise_id) ?? [];
    list.push(checkIn);
    checkInsByPromise.set(checkIn.promise_id, list);
  });

  type ReminderLogRow = NonNullable<typeof reminderLogs>[number];
  const reminderLogsByPromise = new Map<string, ReminderLogRow[]>();
  (reminderLogs ?? []).forEach((log) => {
    const list = reminderLogsByPromise.get(log.promise_id) ?? [];
    list.push(log);
    reminderLogsByPromise.set(log.promise_id, list);
  });

  const today = new Date().toISOString().slice(0, 10);
  type CheckInStatus = "kept" | "broke";
  const todaysCheckIns = new Map<string, CheckInStatus>();
  (checkIns ?? []).forEach((checkIn) => {
    if (checkIn.date === today) {
      todaysCheckIns.set(checkIn.promise_id, checkIn.status as CheckInStatus);
    }
  });

  const reminderContext = activePromises.map((promise) => ({
    id: promise.id,
    title: promise.title,
    reminder_time: promise.reminder_time,
    tone_preference: promise.tone_preference,
    duration_days: promise.duration_days,
    created_at: promise.created_at,
    recentCheckIns: checkInsByPromise.get(promise.id) ?? [],
  }));

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-16">
      <CheckInCelebration userId={user.id} />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="rounded-3xl bg-white p-10 shadow-sm ring-1 ring-zinc-200">
          <p className="text-sm font-medium text-zinc-500">Welcome back</p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-zinc-950">
                Ready for today’s promises?
              </h1>
              <p className="mt-2 text-sm text-zinc-600">
                Signed in as <span className="font-medium">{user.email}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ReminderHistory logs={reminderLogs ?? []} />
            </div>
          </div>
          {weeklyInsight ? (
            <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm text-emerald-800">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                Weekly insight
              </p>
              <p className="mt-2 text-base font-medium text-emerald-900">
                {weeklyInsight.insight}
              </p>
            </div>
          ) : null}
        </div>

        <ReminderAlert
          reminders={reminderContext}
          todaysCheckIns={Object.fromEntries(todaysCheckIns)}
        />

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
            <h2 className="text-xl font-semibold text-zinc-900">
              Your active promises
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              Keep your list small and meaningful. These are the promises you’re
              showing up for today.
            </p>

            <div className="mt-6 flex flex-col gap-4">
              {activePromises.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-6 py-8 text-sm text-zinc-600">
                  No promises yet. Add your first promise on the right.
                </div>
              ) : (
                activePromises.map((promise) => (
                  <PromiseCard
                    key={promise.id}
                    promise={promise}
                    checkIns={checkInsByPromise.get(promise.id) ?? []}
                    reminderLogs={reminderLogsByPromise.get(promise.id) ?? []}
                    todayCheckIn={todaysCheckIns.get(promise.id)}
                    baseUrl={baseUrl}
                    onCheckIn={createCheckIn}
                    onUpdate={updatePromise}
                    onArchive={archivePromise}
                  />
                ))
              )}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <CalendarSync
              subscriptionUrl={calendarSubscriptionUrl}
              downloadUrl={calendarDownloadUrl}
              emailUrl={calendarEmailUrl}
            />
            <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
              <h2 className="text-xl font-semibold text-zinc-900">
                Add a new promise
              </h2>
              <p className="mt-2 text-sm text-zinc-600">
                Keep it clear and doable. Your future self will thank you.
              </p>
              <CreatePromiseForm onCreate={createPromise} />
            </div>

            {archivedPromises.length > 0 ? (
              <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
                <h3 className="text-lg font-semibold text-zinc-900">Archived</h3>
                <ul className="mt-4 flex flex-col gap-3 text-sm text-zinc-600">
                  {archivedPromises.map((promise) => (
                    <li
                      key={promise.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 px-4 py-3"
                    >
                      <span className="font-medium text-zinc-800">
                        {promise.title}
                      </span>
                      <form action={unarchivePromise}>
                        <input type="hidden" name="id" value={promise.id} />
                        <button
                          type="submit"
                          className="inline-flex h-9 items-center justify-center rounded-full border border-emerald-200 px-3 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
                        >
                          Restore
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
