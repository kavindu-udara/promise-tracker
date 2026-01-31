"use client";

type CheckIn = {
  date: string;
  status: "kept" | "broke";
};

type ProgressGraphProps = {
  checkIns: CheckIn[];
  promiseTitle: string;
};

function getLast7Days() {
  const days: { date: string; label: string }[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().slice(0, 10);
    const label = date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
    days.push({ date: dateStr, label });
  }
  return days;
}

export function ProgressGraph({ checkIns, promiseTitle }: ProgressGraphProps) {
  const days = getLast7Days();
  const checkInMap = new Map(checkIns.map((ci) => [ci.date, ci.status]));

  return (
    <div className="rounded-2xl border border-zinc-200 p-5">
      <h3 className="text-base font-semibold text-zinc-900">{promiseTitle}</h3>
      <p className="mt-1 text-xs text-zinc-500">Last 7 days progress</p>

      <div className="mt-6 flex flex-col gap-2">
        {days.map((day, index) => {
          const status = checkInMap.get(day.date);
          const isToday = day.date === new Date().toISOString().slice(0, 10);
          return (
            <div key={day.date} className="flex items-center gap-3">
              <div className="w-16 text-xs font-medium text-zinc-500">
                {day.label}
              </div>
              <div className="flex flex-1 items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full border-2 ${
                    status === "kept"
                      ? "border-emerald-500 bg-emerald-500"
                      : status === "broke"
                      ? "border-rose-500 bg-rose-500"
                      : "border-zinc-300 bg-white"
                  }`}
                />
                {index < days.length - 1 && (
                  <div
                    className={`h-px flex-1 ${
                      status === "kept"
                        ? "bg-emerald-200"
                        : status === "broke"
                        ? "bg-rose-200"
                        : "bg-zinc-200"
                    }`}
                  />
                )}
              </div>
              <div className="w-16 text-xs font-semibold">
                {status === "kept" ? (
                  <span className="text-emerald-600">Kept ✅</span>
                ) : status === "broke" ? (
                  <span className="text-rose-500">Broke ❌</span>
                ) : (
                  <span className="text-zinc-400">—</span>
                )}
              </div>
              {isToday && (
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
                  Today
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
