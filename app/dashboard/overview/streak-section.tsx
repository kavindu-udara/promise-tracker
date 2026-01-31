"use client";

import { useState } from "react";
import { StreakVisualizer } from "./streak-visualizer";

type CheckIn = {
  date: string;
  status: "kept" | "broke";
};

type Promise = {
  id: string;
  title: string;
  active: boolean;
};

type StreakSectionProps = {
  promises: Promise[];
  checkInsByPromise: Map<string, CheckIn[]>;
  streaksByPromise: Map<string, number>;
};

export function StreakSection({
  promises,
  checkInsByPromise,
  streaksByPromise,
}: StreakSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const displayPromises = showAll ? promises : promises.slice(0, 2);

  return (
    <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
      <h2 className="text-xl font-semibold text-zinc-900">
        Streak visualizer
      </h2>
      <p className="mt-2 text-sm text-zinc-600">
        See your progress with visual indicators — flame for active streaks,
        broken heart when streaks end.
      </p>

      {promises.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-6 py-8 text-sm text-zinc-600">
          No promises yet. Add one on the dashboard to see stats.
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {displayPromises.map((promise) => (
              <StreakVisualizer
                key={promise.id}
                checkIns={checkInsByPromise.get(promise.id) ?? []}
                promiseTitle={promise.title}
                currentStreak={streaksByPromise.get(promise.id) ?? 0}
                isActive={promise.active}
              />
            ))}
          </div>
          {promises.length > 2 && (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
              >
                {showAll ? "Show less" : `Show ${promises.length - 2} more`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
