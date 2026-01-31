"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { createSupabaseBrowserClient } from "@/app/lib/supabase/client";
import { calculateStreaks } from "@/app/dashboard/streaks";

type CheckInStatus = "kept" | "broke";

type RecentCheckIn = {
  date: string;
  status: CheckInStatus;
  broken_at_time: string | null;
};

type ReminderPromise = {
  id: string;
  title: string;
  reminder_time: string;
  tone_preference: "coach" | "friendly" | "brutal" | "auto";
  duration_days: number | null;
  created_at: string;
  recentCheckIns: RecentCheckIn[];
};

type ReminderAlertProps = {
  reminders: ReminderPromise[];
  todaysCheckIns: Record<string, CheckInStatus>;
};

type EscalationLevel = 1 | 2 | 3;

type DueReminder = {
  id: string;
  title: string;
  tone: "coach" | "friendly" | "brutal";
  escalation: EscalationLevel;
  minutesPastDue: number;
  performanceLine: string | null;
  deadlineDaysRemaining: number | null;
};

const TONE_COPY: Record<
  DueReminder["tone"],
  { normal: string; strong: string; forced: string }
> = {
  coach: {
    normal: "Coach mode: you’ve got this. Time to check in.",
    strong: "Coach mode: don’t drop the ball. Check in now.",
    forced: "Coach mode: type YES to confirm you’re skipping this check-in.",
  },
  friendly: {
    normal: "Friendly nudge: quick check-in for this promise?",
    strong: "Friendly nudge: you’re close. Let’s check in now.",
    forced: "Friendly nudge: type YES if you want to keep ignoring this.",
  },
  brutal: {
    normal: "Brutal honesty: do the check-in. No excuses.",
    strong: "Brutal honesty: you’re late. Check in now.",
    forced: "Brutal honesty: type YES to admit you’re ignoring this.",
  },
};

function toTodayDate(time: string, now: Date) {
  const [hours, minutes] = time.split(":").map((value) => Number(value));
  const result = new Date(now);
  result.setHours(hours || 0, minutes || 0, 0, 0);
  return result;
}

function minutesBetween(a: Date, b: Date) {
  return Math.round((a.getTime() - b.getTime()) / 60000);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function computeAverageBrokenMinutes(checkIns: RecentCheckIn[]) {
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

function getAdjustedReminderTime(reminder: ReminderPromise, now: Date) {
  const baseReminder = toTodayDate(reminder.reminder_time, now);
  const avgBrokenMinutes = computeAverageBrokenMinutes(reminder.recentCheckIns);

  if (avgBrokenMinutes === null) {
    return baseReminder;
  }

  const avgTime = new Date(now);
  avgTime.setHours(Math.floor(avgBrokenMinutes / 60), avgBrokenMinutes % 60, 0, 0);
  const diff = minutesBetween(baseReminder, avgTime);
  const adjustment = clamp(diff + 15, 10, 30);
  return new Date(baseReminder.getTime() - adjustment * 60000);
}

function getDeadlineDaysRemaining(reminder: ReminderPromise, now: Date) {
  if (!reminder.duration_days || reminder.duration_days <= 0) {
    return null;
  }

  const createdAt = new Date(reminder.created_at);
  const deadline = new Date(createdAt);
  deadline.setDate(deadline.getDate() + reminder.duration_days);
  deadline.setHours(23, 59, 59, 999);

  const start = new Date(now);
  const end = new Date(deadline);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

function isPromiseJustCreated(createdAt: string, now: Date): boolean {
  const created = new Date(createdAt);
  const minutesSinceCreation = minutesBetween(now, created);
  return minutesSinceCreation < 5;
}

function getPerformanceLine(recentCheckIns: RecentCheckIn[]) {
  if (!recentCheckIns.length) {
    return null;
  }

  const stats = calculateStreaks(recentCheckIns);
  if (stats.currentStreak >= 3) {
    return `You’re on a ${stats.currentStreak}-day streak — don’t stop now.`;
  }

  const lastSeven = recentCheckIns.slice(0, 7);
  const brokeCount = lastSeven.filter((checkIn) => checkIn.status === "broke").length;
  if (brokeCount >= 3) {
    return "Recent slip-ups detected. Let’s reset the momentum today.";
  }

  return null;
}

function getDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function resolveTone(
  preference: ReminderPromise["tone_preference"],
  recentCheckIns: RecentCheckIn[]
): DueReminder["tone"] {
  if (preference !== "auto") {
    return preference;
  }

  const lastSeven = recentCheckIns.slice(0, 7);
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

function getEscalation(minutesPastDue: number): EscalationLevel {
  if (minutesPastDue >= 90) {
    return 3;
  }

  if (minutesPastDue >= 30) {
    return 2;
  }

  return 1;
}

export function ReminderAlert({ reminders, todaysCheckIns }: ReminderAlertProps) {
  const [now, setNow] = useState(() => new Date());
  const [acknowledged, setAcknowledged] = useState<Record<string, boolean>>({});
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [userId, setUserId] = useState<string | null>(null);
  const lastLoggedDayRef = useRef<string>(getDateKey(new Date()));
  const loggedRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 60_000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const currentDay = getDateKey(new Date());
    try {
      const stored = window.localStorage.getItem(`reminder-ack-${currentDay}`);
      if (stored) {
        setAcknowledged(JSON.parse(stored) as Record<string, boolean>);
      }
    } catch {
      // Ignore storage issues.
    }
  }, []);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
  }, []);

  const dueReminders = useMemo(() => {
    return reminders
      .filter((reminder) => !todaysCheckIns[reminder.id])
      .map((reminder) => {
        if (isPromiseJustCreated(reminder.created_at, now)) {
          return null;
        }
        const reminderTime = getAdjustedReminderTime(reminder, now);
        const deadlineDaysRemaining = getDeadlineDaysRemaining(reminder, now);
        if (deadlineDaysRemaining !== null && deadlineDaysRemaining < 0) {
          return null;
        }
        const minutesPastDue = Math.floor(
          (now.getTime() - reminderTime.getTime()) / 60000
        );
        const minutesUntil = Math.ceil(
          (reminderTime.getTime() - now.getTime()) / 60000
        );
        const deadlineSoon =
          deadlineDaysRemaining !== null && deadlineDaysRemaining <= 2;
        const shouldShow =
          minutesPastDue >= 0 || (deadlineSoon && minutesUntil <= 120);

        if (!shouldShow) {
          return null;
        }

        const normalizedMinutesPastDue = Math.max(0, minutesPastDue);

        return {
          id: reminder.id,
          title: reminder.title,
          tone: resolveTone(reminder.tone_preference, reminder.recentCheckIns),
          escalation: getEscalation(normalizedMinutesPastDue),
          minutesPastDue: normalizedMinutesPastDue,
          performanceLine: getPerformanceLine(reminder.recentCheckIns),
          deadlineDaysRemaining,
        } satisfies DueReminder;
      })
      .filter((item): item is DueReminder => Boolean(item))
      .filter((item) => !acknowledged[item.id]);
  }, [acknowledged, now, reminders, todaysCheckIns]);

  useEffect(() => {
    const currentDay = getDateKey(now);
    if (currentDay !== lastLoggedDayRef.current) {
      lastLoggedDayRef.current = currentDay;
      loggedRef.current = {};
      setAcknowledged({});
      try {
        window.localStorage.removeItem(`reminder-ack-${currentDay}`);
      } catch {
        // Ignore storage issues.
      }
    }
  }, [now]);

  useEffect(() => {
    const currentDay = getDateKey(now);
    try {
      window.localStorage.setItem(
        `reminder-ack-${currentDay}`,
        JSON.stringify(acknowledged)
      );
    } catch {
      // Ignore storage issues.
    }
  }, [acknowledged, now]);

  useEffect(() => {
    if (!userId || !dueReminders.length) {
      return;
    }

    const supabase = createSupabaseBrowserClient();
    const newlyShown = dueReminders.filter((reminder) => {
      return !loggedRef.current[reminder.id];
    });

    if (!newlyShown.length) {
      return;
    }

    newlyShown.forEach((reminder) => {
      loggedRef.current[reminder.id] = true;
    });

    Promise.all(
      newlyShown.map((reminder) =>
        supabase.from("reminder_logs").insert({
          promise_id: reminder.id,
          user_id: userId,
          reminder_time: new Date().toISOString(),
          escalation_level: reminder.escalation,
        })
      )
    ).catch(() => {
      // Silent failure: reminder UI should never block the user.
    });
  }, [dueReminders, userId]);

  if (!dueReminders.length) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed right-6 top-6 z-50 flex w-full max-w-sm flex-col gap-4">
      {dueReminders.map((reminder) => {
        const copy = TONE_COPY[reminder.tone];
        const message =
          reminder.escalation === 3
            ? copy.forced
            : reminder.escalation === 2
            ? copy.strong
            : copy.normal;
        const deadlineLine =
          reminder.deadlineDaysRemaining !== null &&
          reminder.deadlineDaysRemaining <= 2
            ? reminder.deadlineDaysRemaining === 0
              ? "Deadline day — finish strong."
              : `Only ${reminder.deadlineDaysRemaining} day${
                  reminder.deadlineDaysRemaining === 1 ? "" : "s"
                } left on this promise.`
            : null;

        return (
          <div
            key={reminder.id}
            role="alert"
            className="pointer-events-auto rounded-3xl border border-amber-200 bg-white p-4 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                  Reminder
                </p>
                <p className="mt-1 text-sm font-semibold text-amber-900">
                  {reminder.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setAcknowledged((prev) => ({
                    ...prev,
                    [reminder.id]: true,
                  }))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-amber-500 transition hover:bg-amber-50"
                aria-label="Dismiss reminder"
              >
                ✕
              </button>
            </div>
            <p className="mt-2 text-sm text-amber-800">{message}</p>
            {reminder.performanceLine ? (
              <p className="mt-2 text-sm font-medium text-amber-900">
                {reminder.performanceLine}
              </p>
            ) : null}
            {deadlineLine ? (
              <p className="mt-2 text-sm font-medium text-amber-700">
                {deadlineLine}
              </p>
            ) : null}
            <div className="mt-3 flex items-center justify-between text-xs text-amber-600">
              <span>{reminder.minutesPastDue} min overdue</span>
              {reminder.escalation === 3 ? (
                <div className="flex items-center gap-2">
                  <input
                    value={typed[reminder.id] ?? ""}
                    onChange={(event) =>
                      setTyped((prev) => ({
                        ...prev,
                        [reminder.id]: event.target.value,
                      }))
                    }
                    placeholder="Type YES"
                    className="h-8 w-24 rounded-full border border-amber-200 px-3 text-xs text-amber-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if ((typed[reminder.id] ?? "").toLowerCase() === "yes") {
                        setAcknowledged((prev) => ({
                          ...prev,
                          [reminder.id]: true,
                        }));
                      }
                    }}
                    className="inline-flex h-8 items-center justify-center rounded-full bg-amber-600 px-3 text-xs font-semibold text-white"
                  >
                    Confirm
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setAcknowledged((prev) => ({
                      ...prev,
                      [reminder.id]: true,
                    }))
                  }
                  className="inline-flex h-8 items-center justify-center rounded-full border border-amber-200 px-3 text-xs font-semibold text-amber-700"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
