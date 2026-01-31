type PromiseIcsInput = {
  id: string;
  title: string;
  reminder_time: string;
  duration_days?: number | null;
};

type CalendarOptions = {
  calendarName: string;
  calendarDescription?: string;
  baseUrl?: string;
};

const ESCALATION_SCHEDULE = [
  { level: 1, label: "Gentle", minutesOffset: 0 },
  { level: 2, label: "Stronger", minutesOffset: -10 },
  { level: 3, label: "Forced", minutesOffset: -20 },
];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function formatUtcDate(date: Date) {
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function formatFloatingDate(date: Date) {
  return (
    date.getFullYear().toString() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    "T" +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    pad(date.getSeconds())
  );
}

function escapeText(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function buildAlarmLines(title: string) {
  return ESCALATION_SCHEDULE.filter((entry) => entry.minutesOffset < 0).flatMap(
    (entry) => [
      "BEGIN:VALARM",
      `TRIGGER:-PT${Math.abs(entry.minutesOffset)}M`,
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(`${title} — ${entry.label} reminder`)}`,
      "END:VALARM",
    ]
  );
}

function buildPromiseEvent(promise: PromiseIcsInput, baseUrl?: string) {
  const [hours, minutes] = promise.reminder_time
    .split(":")
    .map((value) => Number(value));
  const start = new Date();
  start.setHours(hours || 0, minutes || 0, 0, 0);

  const dtStamp = formatUtcDate(new Date());
  const dtStart = formatFloatingDate(start);
  const summary = escapeText(`Promise: ${promise.title}`);
  const escalationDetails = ESCALATION_SCHEDULE.map((entry) =>
    entry.minutesOffset === 0
      ? `${entry.label} at reminder time`
      : `${entry.label} ${Math.abs(entry.minutesOffset)} min earlier`
  ).join(", ");
  const description = escapeText(
    `Daily promise check-in. Escalation reminders: ${escalationDetails}.`
  );

  const durationDays =
    typeof promise.duration_days === "number" && promise.duration_days > 0
      ? Math.min(promise.duration_days, 365)
      : null;
  const rrule = durationDays
    ? `RRULE:FREQ=DAILY;COUNT=${durationDays}`
    : "RRULE:FREQ=DAILY";

  const lines = [
    "BEGIN:VEVENT",
    `UID:${promise.id}@promises`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    rrule,
  ];

  if (baseUrl) {
    lines.push(`URL:${escapeText(`${baseUrl}/dashboard`)}`);
  }

  lines.push(...buildAlarmLines(promise.title), "END:VEVENT");

  return lines;
}

export function buildPromiseCalendar(
  promises: PromiseIcsInput[],
  { calendarName, calendarDescription, baseUrl }: CalendarOptions
) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Promise Tracker//EN",
    "CALSCALE:GREGORIAN",
    `X-WR-CALNAME:${escapeText(calendarName)}`,
    `X-WR-CALDESC:${escapeText(
      calendarDescription ?? "Daily promise reminders and escalation nudges."
    )}`,
    "X-PUBLISHED-TTL:PT12H",
  ];

  promises.forEach((promise) => {
    lines.push(...buildPromiseEvent(promise, baseUrl));
  });

  lines.push("END:VCALENDAR", "");

  return lines.join("\r\n");
}
