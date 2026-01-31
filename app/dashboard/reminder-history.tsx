"use client";

import { useEffect, useMemo, useState } from "react";

const ESCALATION_LABELS: Record<number, string> = {
  1: "Gentle",
  2: "Stronger",
  3: "Forced",
};

type ReminderLog = {
  id: string;
  reminder_time: string;
  escalation_level: number;
  promises?: {
    title: string;
  } | null;
};

type ReminderHistoryProps = {
  logs: ReminderLog[];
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

export function ReminderHistory({ logs }: ReminderHistoryProps) {
  const [open, setOpen] = useState(false);
  const countLabel = useMemo(() => {
    if (!logs.length) {
      return "0";
    }
    return `${logs.length}`;
  }, [logs.length]);

  useEffect(() => {
    setOpen(false);
  }, []);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-700 transition hover:bg-amber-50"
        aria-expanded={open}
      >
        <span aria-hidden>🕘</span>
        History
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
          {countLabel}
        </span>
      </button>

      <div
        className={`fixed inset-0 z-50 transition ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-black/20 transition-opacity ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />
        <aside
          className={`absolute right-0 top-0 h-full w-80 max-w-full border-l border-amber-100 bg-white shadow-xl transition-transform ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
          aria-label="Reminder history"
        >
          <div className="flex items-center justify-between border-b border-amber-100 px-5 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                Reminder history
              </p>
              <p className="text-sm font-semibold text-amber-900">
                All reminder alerts
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-amber-500 transition hover:bg-amber-50"
              aria-label="Close history"
            >
              ✕
            </button>
          </div>
          <div className="flex h-[calc(100%-4.5rem)] flex-col px-5 py-4 text-xs text-amber-900">
            {logs.length === 0 ? (
              <p className="text-sm text-amber-800">
                No reminders sent yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-3 overflow-y-auto pr-2">
                {logs.map((log) => (
                  <li
                    key={log.id}
                    className="rounded-2xl border border-amber-100 bg-amber-50/40 px-4 py-3"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                      {log.promises?.title ?? "Promise"}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-amber-900">
                      {formatTimestamp(log.reminder_time)}
                    </p>
                    <p className="mt-1 text-[11px] text-amber-700">
                      {ESCALATION_LABELS[log.escalation_level] ?? "Reminder"} ·
                      Escalation {log.escalation_level}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
