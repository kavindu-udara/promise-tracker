import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type CheckInRow = {
  promise_id: string;
  date: string;
  status: "kept" | "broke";
  broken_at_time: string | null;
};

type PromiseRow = {
  id: string;
  user_id: string;
  title: string;
  reminder_time: string;
  tone_preference: "coach" | "friendly" | "brutal" | "auto";
  duration_days: number | null;
  created_at: string;
  active: boolean;
};

type Tone = "coach" | "friendly" | "brutal";

type ReminderDecision = {
  reminderTime: string;
  tone: Tone;
  escalationLevel: number;
};

function getDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function toDateWithTime(date: Date, time: string) {
  const [hours, minutes] = time.split(":").map((value) => Number(value));
  const result = new Date(date);
  result.setHours(hours || 0, minutes || 0, 0, 0);
  return result;
}

function minutesBetween(a: Date, b: Date) {
  return Math.round((a.getTime() - b.getTime()) / 60000);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function computeAverageBrokenMinutes(checkIns: CheckInRow[]) {
  const brokenTimes = checkIns
    .filter((checkIn) => checkIn.broken_at_time)
    .map((checkIn) => new Date(checkIn.broken_at_time as string));

  if (!brokenTimes.length) {
    return null;
  }

  const totalMinutes = brokenTimes.reduce((sum, brokenTime) => {
    return sum + brokenTime.getHours() * 60 + brokenTime.getMinutes();
  }, 0);

  return Math.round(totalMinutes / brokenTimes.length);
}

function resolveTone(preference: PromiseRow["tone_preference"], checkIns: CheckInRow[]): Tone {
  if (preference !== "auto") {
    return preference;
  }

  const lastSeven = checkIns.slice(0, 7);
  const keptCount = lastSeven.filter((checkIn) => checkIn.status === "kept").length;
  const brokeCount = lastSeven.filter((checkIn) => checkIn.status === "broke").length;

  if (brokeCount >= 3) {
    return "friendly";
  }

  if (keptCount >= 4) {
    return "coach";
  }

  return "brutal";
}

function resolveEscalationLevel(reminderLogsToday: number) {
  if (reminderLogsToday >= 2) {
    return 3;
  }

  if (reminderLogsToday === 1) {
    return 2;
  }

  return 1;
}

function getDeadlineDate(promise: PromiseRow) {
  if (!promise.duration_days || promise.duration_days <= 0) {
    return null;
  }

  const createdAt = new Date(promise.created_at);
  const deadline = new Date(createdAt);
  deadline.setDate(deadline.getDate() + promise.duration_days);
  deadline.setHours(23, 59, 59, 999);
  return deadline;
}

function daysBetween(a: Date, b: Date) {
  const start = new Date(a);
  const end = new Date(b);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

function buildReminderDecision(
  promise: PromiseRow,
  checkIns: CheckInRow[],
  reminderLogsToday: number
): ReminderDecision {
  const today = new Date();
  const baseReminder = toDateWithTime(today, promise.reminder_time);
  const avgBrokenMinutes = computeAverageBrokenMinutes(checkIns);
  const deadline = getDeadlineDate(promise);
  const daysRemaining = deadline ? daysBetween(today, deadline) : null;

  let reminderTime = baseReminder;
  if (avgBrokenMinutes !== null) {
    const avgTime = new Date(today);
    avgTime.setHours(Math.floor(avgBrokenMinutes / 60), avgBrokenMinutes % 60, 0, 0);
    const diff = minutesBetween(baseReminder, avgTime);
    const adjustment = clamp(diff + 15, 10, 30);
    reminderTime = new Date(baseReminder.getTime() - adjustment * 60000);
  }

  return {
    reminderTime: reminderTime.toISOString(),
    tone: resolveTone(promise.tone_preference, checkIns),
    escalationLevel: Math.max(
      resolveEscalationLevel(reminderLogsToday),
      daysRemaining !== null && daysRemaining <= 2 ? 2 : 1
    ),
  };
}

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !supabaseKey) {
    return new Response("Missing Supabase env vars", { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });

  const { data: promises, error: promiseError } = await supabase
    .from("promises")
    .select(
      "id, user_id, title, reminder_time, tone_preference, duration_days, created_at, active"
    )
    .eq("active", true);

  if (promiseError) {
    return new Response(promiseError.message, { status: 500 });
  }

  const todayKey = getDateKey(new Date());

  for (const promise of promises as PromiseRow[]) {
    const deadline = getDeadlineDate(promise);
    if (deadline && new Date() > deadline) {
      continue;
    }

    const { data: checkIns } = await supabase
      .from("check_ins")
      .select("promise_id, date, status, broken_at_time")
      .eq("promise_id", promise.id)
      .order("date", { ascending: false })
      .limit(14);

    const { data: reminderLogs } = await supabase
      .from("reminder_logs")
      .select("id, reminder_time")
      .eq("promise_id", promise.id)
      .gte("reminder_time", `${todayKey}T00:00:00Z`)
      .lte("reminder_time", `${todayKey}T23:59:59Z`);

    const decision = buildReminderDecision(
      promise,
      (checkIns ?? []) as CheckInRow[],
      reminderLogs?.length ?? 0
    );

    await supabase.from("reminder_logs").insert({
      promise_id: promise.id,
      user_id: promise.user_id,
      reminder_time: decision.reminderTime,
      escalation_level: decision.escalationLevel,
    });

    // TODO: send notification or email using your preferred provider.
  }

  return new Response("Reminders scheduled", { status: 200 });
});
