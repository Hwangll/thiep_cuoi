const VIETNAM_UTC_OFFSET_HOURS = 7;
const MILLISECONDS_PER_SECOND = 1_000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3_600;
const SECONDS_PER_DAY = 86_400;

export type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export type CountdownState =
  | { status: "waiting" }
  | { status: "active"; parts: CountdownParts }
  | { status: "complete" };

function getVietnamCalendarYear(date: Date): number {
  const vietnamTime = new Date(
    date.getTime() + VIETNAM_UTC_OFFSET_HOURS * SECONDS_PER_HOUR * MILLISECONDS_PER_SECOND,
  );

  return vietnamTime.getUTCFullYear();
}

export function getNextVietnamNewYear(now = new Date()): Date {
  const nextYear = getVietnamCalendarYear(now) + 1;
  const vietnamMidnightInUtc = Date.UTC(nextYear, 0, 1) -
    VIETNAM_UTC_OFFSET_HOURS * SECONDS_PER_HOUR * MILLISECONDS_PER_SECOND;

  return new Date(vietnamMidnightInUtc);
}

export function getVietnamYear(dateValue: string): number | null {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;

  return getVietnamCalendarYear(date);
}

export function getCountdownState(
  targetDate: string,
  nowInMilliseconds = Date.now(),
): CountdownState {
  const distance = new Date(targetDate).getTime() - nowInMilliseconds;

  if (!Number.isFinite(distance)) return { status: "waiting" };
  if (distance <= 0) return { status: "complete" };

  const totalSeconds = Math.ceil(distance / MILLISECONDS_PER_SECOND);

  return {
    status: "active",
    parts: {
      days: Math.floor(totalSeconds / SECONDS_PER_DAY),
      hours: Math.floor((totalSeconds % SECONDS_PER_DAY) / SECONDS_PER_HOUR),
      minutes: Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE),
      seconds: totalSeconds % SECONDS_PER_MINUTE,
    },
  };
}
