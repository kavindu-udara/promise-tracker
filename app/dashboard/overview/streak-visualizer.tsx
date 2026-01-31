"use client";

type CheckIn = {
  date: string;
  status: "kept" | "broke";
};

type StreakVisualizerProps = {
  checkIns: CheckIn[];
  promiseTitle: string;
  currentStreak: number;
  isActive: boolean;
};

function getLast30Days() {
  const days: string[] = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    days.push(date.toISOString().slice(0, 10));
  }
  return days;
}

export function StreakVisualizer({
  checkIns,
  promiseTitle,
  currentStreak,
  isActive,
}: StreakVisualizerProps) {
  const days = getLast30Days();
  const checkInMap = new Map(checkIns.map((ci) => [ci.date, ci.status]));

  return (
    <div className="rounded-2xl border border-zinc-200 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <h3 className="text-base font-semibold text-zinc-900">
            {promiseTitle}
          </h3>
          <div className="mt-1 flex items-center gap-2">
            <span
              className={`text-xs font-semibold ${
                isActive ? "text-emerald-600" : "text-zinc-400"
              }`}
            >
              {isActive ? "Active" : "Archived"}
            </span>
            {currentStreak > 0 && isActive ? (
              <span className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                <span aria-hidden>🔥</span>
                {currentStreak} day streak
              </span>
            ) : null}
          </div>
        </div>
        <div className="text-2xl" aria-hidden>
          {currentStreak >= 3 ? "🔥" : currentStreak === 0 ? "💔" : "✨"}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium text-zinc-500">Last 30 days</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {days.map((day, index) => {
            const status = checkInMap.get(day);
            const isToday = day === new Date().toISOString().slice(0, 10);
            return (
              <div
                key={day}
                title={`${day}${status ? ` - ${status}` : " - no check-in"}`}
                className={`h-7 w-7 rounded-md border transition ${
                  status === "kept"
                    ? "border-emerald-300 bg-emerald-500"
                    : status === "broke"
                    ? "border-rose-300 bg-rose-500"
                    : isToday
                    ? "border-zinc-400 bg-zinc-200"
                    : "border-zinc-200 bg-zinc-50"
                }`}
                aria-label={`${day}${status ? ` - ${status}` : " - no check-in"}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
