import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { calculateStreaks } from "@/app/dashboard/streaks";
import { ReminderHistoryList } from "@/app/dashboard/overview/reminder-history-list";
import { StreakSection } from "@/app/dashboard/overview/streak-section";
import { ProgressSection } from "@/app/dashboard/overview/progress-section";

export default async function OverviewPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  const { data: promises } = await supabase
    .from("promises")
    .select("id, title, reminder_time, tone_preference, active, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: checkIns } = await supabase
    .from("check_ins")
    .select("promise_id, date, status")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  const { data: reminderLogs } = await supabase
    .from("reminder_logs")
    .select("id, promise_id, reminder_time, escalation_level, promises(title)")
    .eq("user_id", user.id)
    .order("reminder_time", { ascending: false });

  // Type the reminder logs to match expected format
  type RemoteReminderLog = {
    id: string;
    promise_id: string;
    reminder_time: string;
    escalation_level: number;
    promises: { title: string } | null;
  };

  const typedReminderLogs = (reminderLogs as RemoteReminderLog[] | null)?.map(log => ({
    id: log.id,
    reminder_time: log.reminder_time,
    escalation_level: log.escalation_level,
    promises: log.promises,
  })) ?? [];

  const { data: weeklyInsight } = await supabase
    .from("weekly_insights")
    .select("insight, week_start")
    .eq("user_id", user.id)
    .order("week_start", { ascending: false })
    .limit(1)
    .maybeSingle();

  const activePromises = promises?.filter((promise) => promise.active) ?? [];
  const archivedPromises = promises?.filter((promise) => !promise.active) ?? [];

  type CheckInRow = NonNullable<typeof checkIns>[number];
  const checkInsByPromise = new Map<string, CheckInRow[]>();
  (checkIns ?? []).forEach((checkIn) => {
    const list = checkInsByPromise.get(checkIn.promise_id) ?? [];
    list.push(checkIn);
    checkInsByPromise.set(checkIn.promise_id, list);
  });

  const allPromises = [...activePromises, ...archivedPromises];

  const streaksByPromise = new Map<string, number>();
  allPromises.forEach((promise) => {
    const stats = calculateStreaks(checkInsByPromise.get(promise.id) ?? []);
    streaksByPromise.set(promise.id, stats.currentStreak);
  });

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-16">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="rounded-3xl bg-white p-10 shadow-sm ring-1 ring-zinc-200">
          <p className="text-sm font-medium text-zinc-500">Overview</p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-zinc-950">
                Your promise stats
              </h1>
              <p className="mt-2 text-sm text-zinc-600">
                Signed in as <span className="font-medium">{user.email}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Navigation moved to layout */}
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

        <StreakSection
          promises={allPromises}
          checkInsByPromise={checkInsByPromise}
          streaksByPromise={streaksByPromise}
        />

        <ProgressSection
          promises={allPromises}
          checkInsByPromise={checkInsByPromise}
        />

        <ReminderHistoryList logs={typedReminderLogs} />
      </div>
    </div>
  );
}
