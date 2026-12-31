/**
 * Time & timezone utilities targeting midnight on January 1, 2027 in Asia/Kolkata (IST, UTC+05:30).
 */

export const TARGET_TIMEZONE = 'Asia/Kolkata';

/** Exact UTC epoch timestamp for 2027-01-01 00:00:00 Asia/Kolkata (UTC+05:30). */
export const TARGET_TIMESTAMP_MS = new Date('2027-01-01T00:00:00+05:30').getTime();

export interface CountdownSnapshot {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isComplete: boolean;
  istClock: string;
  istDate: string;
}

const istClockFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: TARGET_TIMEZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
});

const istDateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: TARGET_TIMEZONE,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function getCountdownSnapshot(nowMs: number = Date.now(), targetMs: number = TARGET_TIMESTAMP_MS): CountdownSnapshot {
  const rawDiff = targetMs - nowMs;
  const totalMs = Math.max(0, rawDiff);
  const isComplete = rawDiff <= 0;

  const totalSeconds = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const nowDate = new Date(nowMs);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs,
    isComplete,
    istClock: istClockFormatter.format(nowDate).toUpperCase(),
    istDate: istDateFormatter.format(nowDate),
  };
}

/**
 * Allows optional QA preview via URL query parameter without affecting default real-time behavior:
 * - ?state=after  -> simulates after midnight IST
 * - ?state=soon   -> starts a 10-second live countdown to midnight IST
 */
export function resolveInitialModeFromUrl(): 'live' | 'after' | 'soon' {
  if (typeof window === 'undefined') return 'live';
  const param = new URLSearchParams(window.location.search).get('state');
  if (param === 'after') return 'after';
  if (param === 'soon') return 'soon';
  return 'live';
}
