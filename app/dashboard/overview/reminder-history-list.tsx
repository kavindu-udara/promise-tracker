"use client";

import { useState } from "react";

type ReminderLog = {
  id: string;
  reminder_time: string;
  escalation_level: number;
  promises?: {
    title: string;
  } | null;
};

type ReminderHistoryListProps = {
  logs: ReminderLog[];
};

const ESCALATION_LABELS: Record<number, { label: string; icon: string }> = {
  1: { label: "Gentle", icon: "🔔" },
  2: { label: "Stronger", icon: "⚠️" },
  3: { label: "Forced", icon: "🚨" },
};

function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function groupByDate(logs: ReminderLog[]) {
  const groups = new Map<string, ReminderLog[]>();
  logs.forEach((log) => {
    const date = new Date(log.reminder_time).toISOString().slice(0, 10);
    const list = groups.get(date) ?? [];
    list.push(log);
    groups.set(date, list);
  });
  return Array.from(groups.entries()).sort((a, b) => (a[0] > b[0] ? -1 : 1));
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  if (dateStr === today) {
    return "Today";
  }
  if (dateStr === yesterdayStr) {
    return "Yesterday";
  }
  return date.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function ReminderHistoryList({ logs }: ReminderHistoryListProps) {
  const [showAll, setShowAll] = useState(false);
  const grouped = groupByDate(logs);
  const displayLogs = showAll ? logs : logs.slice(0, 3);

  return (
    <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
      <h2 className="text-xl font-semibold text-zinc-900">Reminder history</h2>
      <p className="mt-2 text-sm text-zinc-600">
        All reminder alerts sent with timestamps and escalation levels.
      </p>

      {logs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-6 py-8 text-sm text-zinc-600">
          No reminders sent yet.
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-6">
          {groupByDate(displayLogs).map(([date, dateLogs]) => (
            <div key={date}>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                {formatDate(date)}
              </p>
              <div className="flex flex-col gap-3">
                {dateLogs.map((log) => {
                  const escalation = ESCALATION_LABELS[log.escalation_level] ?? {
                    label: "Reminder",
                    icon: "🔔",
                  };
                  return (
                    <div
                      key={log.id}
                      className="rounded-2xl border border-zinc-200 bg-zinc-50/40 px-4 py-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-zinc-900">
                            {log.promises?.title ?? "Unknown promise"}
                          </p>
                          <p className="mt-1 text-xs text-zinc-600">
                            {formatTimestamp(log.reminder_time)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1">
                          <span className="text-sm" aria-hidden>
                            {escalation.icon}
                          </span>
                          <span className="text-xs font-semibold text-zinc-700">
                            {escalation.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {logs.length > 3 && (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
              >
                {showAll ? "Show less" : `Show ${logs.length - 3} more`}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
