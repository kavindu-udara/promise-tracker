"use client";

import { useState } from "react";
import { PromiseForm } from "@/app/dashboard/promise-form";
import { ProgressGraph } from "@/app/dashboard/overview/progress-graph";
import { calculateStreaks } from "@/app/dashboard/streaks";

type CheckInStatus = "kept" | "broke";

type CheckIn = {
  date: string;
  status: CheckInStatus;
  broken_at_time: string | null;
};

type PromiseCardProps = {
  promise: {
    id: string;
    title: string;
    reminder_time: string;
    tone_preference: string;
    duration_days: number | null;
    created_at: string;
  };
  checkIns: CheckIn[];
  reminderLogs: Array<{
    id: string;
    reminder_time: string;
    escalation_level: number;
  }>;
  todayCheckIn?: CheckInStatus;
  baseUrl: string;
  onCheckIn: (formData: FormData) => Promise<void>;
  onUpdate: (formData: FormData) => Promise<void>;
  onArchive: (formData: FormData) => Promise<void>;
};

export function PromiseCard({
  promise,
  checkIns,
  reminderLogs,
  todayCheckIn,
  baseUrl,
  onCheckIn,
  onUpdate,
  onArchive,
}: PromiseCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const stats = calculateStreaks(checkIns);
  const recentLogs = reminderLogs.slice(0, 5);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-zinc-900">
              {promise.title}
            </h3>
            <p className="mt-1 text-sm text-zinc-600">
              Reminder: {promise.reminder_time}
            </p>
            {stats.currentStreak > 0 && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                <span aria-hidden="true">🔥</span>
                {stats.currentStreak} day streak
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
            aria-label={isExpanded ? "Collapse details" : "Expand details"}
          >
            <svg
              className={`h-5 w-5 transition-transform ${
                isExpanded ? "rotate-180" : ""
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        <div className="mt-4 border-t border-zinc-100 pt-4">
          <p className="text-sm font-medium text-zinc-500">Today's check-in</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <form action={onCheckIn}>
              <input type="hidden" name="promise_id" value={promise.id} />
              <input type="hidden" name="status" value="kept" />
              <button
                type="submit"
                className={`inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium transition ${
                  todayCheckIn === "kept"
                    ? "bg-emerald-600 text-white"
                    : "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                }`}
              >
                Kept ✅
              </button>
            </form>
            <form action={onCheckIn}>
              <input type="hidden" name="promise_id" value={promise.id} />
              <input type="hidden" name="status" value="broke" />
              <button
                type="submit"
                className={`inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-medium transition ${
                  todayCheckIn === "broke"
                    ? "bg-rose-500 text-white"
                    : "border border-rose-200 text-rose-600 hover:bg-rose-50"
                }`}
              >
                Broke ❌
              </button>
            </form>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-zinc-100 p-5">
          <div className="flex flex-col gap-6">
            {/* Performance Graph */}
            {checkIns.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-zinc-900">
                  Performance
                </h4>
                <p className="mt-1 text-xs text-zinc-500">
                  Last 30 days • {stats.totalKept} kept, {stats.totalBroke}{" "}
                  broke
                </p>
                <div className="mt-4">
                  <ProgressGraph
                    checkIns={checkIns}
                    promiseTitle={promise.title}
                  />
                </div>
              </div>
            )}

            {/* Reminder History */}
            {recentLogs.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-zinc-900">
                  Recent reminders
                </h4>
                <p className="mt-1 text-xs text-zinc-500">
                  Last 5 reminders sent
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {recentLogs.map((log) => (
                    <li
                      key={log.id}
                      className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2 text-xs"
                    >
                      <span className="text-zinc-600">
                        {new Date(log.reminder_time).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </span>
                      <span
                        className={`font-medium ${
                          log.escalation_level === 3
                            ? "text-rose-600"
                            : log.escalation_level === 2
                            ? "text-amber-600"
                            : "text-emerald-600"
                        }`}
                      >
                        Level {log.escalation_level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Edit Form */}
            <div>
              <h4 className="text-sm font-semibold text-zinc-900">
                Edit promise
              </h4>
              <div className="mt-3">
                <PromiseForm
                  id={promise.id}
                  title={promise.title}
                  reminderTime={promise.reminder_time}
                  tonePreference={promise.tone_preference}
                  durationDays={promise.duration_days ?? 7}
                  onUpdate={onUpdate}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/promises/${promise.id}/ics`}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-2xl border border-emerald-200 px-4 text-sm font-medium text-emerald-700 transition hover:bg-emerald-50"
              >
                Download .ics
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(
                  `Promise calendar: ${promise.title}`
                )}&body=${encodeURIComponent(
                  `Download this promise reminder .ics file:\n\n${baseUrl}/promises/${promise.id}/ics`
                )}`}
                className="inline-flex h-10 items-center justify-center rounded-2xl border border-amber-200 px-4 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
              >
                Email
              </a>
              <form action={onArchive}>
                <input type="hidden" name="id" value={promise.id} />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-2xl border border-rose-200 px-4 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
                >
                  Archive
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
