import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type CheckInRow = {
  user_id: string;
  promise_id: string;
  date: string;
  status: "kept" | "broke";
  broken_at_time: string | null;
};

type Insight = {
  userId: string;
  insight: string;
};

const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function getWeekStart(date: Date) {
  const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = result.getUTCDay();
  result.setUTCDate(result.getUTCDate() - day);
  return result.toISOString().slice(0, 10);
}

function getMostCommon<T>(items: T[]) {
  const map = new Map<T, number>();
  items.forEach((item) => map.set(item, (map.get(item) ?? 0) + 1));
  let best: T | null = null;
  let bestCount = 0;
  map.forEach((count, key) => {
    if (count > bestCount) {
      best = key;
      bestCount = count;
    }
  });
  return best;
}

function buildInsight(checkIns: CheckInRow[]): string | null {
  const broken = checkIns.filter((checkIn) => checkIn.status === "broke");
  if (broken.length === 0) {
    return null;
  }

  const days = broken.map((checkIn) => dayNames[new Date(checkIn.date).getUTCDay()]);
  const day = getMostCommon(days);

  const brokenTimes = broken
    .filter((checkIn) => checkIn.broken_at_time)
    .map((checkIn) => new Date(checkIn.broken_at_time as string));

  const hour = brokenTimes.length
    ? getMostCommon(brokenTimes.map((time) => time.getUTCHours()))
    : null;

  if (day && hour !== null && hour !== undefined) {
    const hourLabel = hour === 0 ? "midnight" : hour < 12 ? `${hour} AM` : hour === 12 ? "noon" : `${hour - 12} PM`;
    return `You usually break promises on ${day}s around ${hourLabel}.`;
  }

  if (day) {
    return `You usually break promises on ${day}s.`;
  }

  return "Your tough moments show up in clusters—keep the week steady.";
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

  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 21);

  const { data: checkIns, error } = await supabase
    .from("check_ins")
    .select("user_id, promise_id, date, status, broken_at_time")
    .gte("date", since.toISOString().slice(0, 10));

  if (error) {
    return new Response(error.message, { status: 500 });
  }

  const grouped = new Map<string, CheckInRow[]>();
  (checkIns ?? []).forEach((row) => {
    const list = grouped.get(row.user_id) ?? [];
    list.push(row as CheckInRow);
    grouped.set(row.user_id, list);
  });

  const insights: Insight[] = [];
  grouped.forEach((rows, userId) => {
    const insight = buildInsight(rows);
    if (insight) {
      insights.push({ userId, insight });
    }
  });

  const weekStart = getWeekStart(new Date());

  for (const insight of insights) {
    await supabase
      .from("weekly_insights")
      .upsert(
        {
          user_id: insight.userId,
          insight: insight.insight,
          week_start: weekStart,
        },
        { onConflict: "user_id,week_start" }
      );
  }

  return new Response("Weekly insights generated", { status: 200 });
});
