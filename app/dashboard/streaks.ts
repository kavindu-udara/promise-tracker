type CheckInStatus = "kept" | "broke";

type CheckIn = {
  date: string;
  status: CheckInStatus;
};

function compareDatesDesc(a: string, b: string) {
  return a === b ? 0 : a > b ? -1 : 1;
}

export function calculateStreaks(checkIns: CheckIn[]) {
  if (!checkIns.length) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalKept: 0,
      totalBroke: 0,
    };
  }

  const sorted = [...checkIns].sort((a, b) => compareDatesDesc(a.date, b.date));
  const totalKept = sorted.filter((checkIn) => checkIn.status === "kept").length;
  const totalBroke = sorted.filter((checkIn) => checkIn.status === "broke").length;

  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 0;
  let previousDate: Date | null = null;

  for (const checkIn of sorted) {
    if (checkIn.status === "broke") {
      longestStreak = Math.max(longestStreak, streak);
      streak = 0;
      previousDate = new Date(checkIn.date);
      continue;
    }

    const currentDate = new Date(checkIn.date);

    if (!previousDate) {
      streak = 1;
    } else {
      const diff =
        (previousDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24);
      if (diff <= 1.1) {
        streak += 1;
      } else {
        streak = 1;
      }
    }

    longestStreak = Math.max(longestStreak, streak);
    previousDate = currentDate;
  }

  currentStreak = streak;

  return {
    currentStreak,
    longestStreak,
    totalKept,
    totalBroke,
  };
}
