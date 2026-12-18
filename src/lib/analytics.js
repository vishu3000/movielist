/**
 * Day bucketing for admin analytics.
 * Days are counted in ANALYTICS_TIMEZONE (an IANA name like "Asia/Kolkata"), default UTC,
 * so "today" on the dashboard matches the admin's calendar.
 */
export const ANALYTICS_TIMEZONE = process.env.ANALYTICS_TIMEZONE || "UTC";

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: ANALYTICS_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** "YYYY-MM-DD" for a date in the analytics timezone. */
export function dayKey(date = new Date()) {
  return dayFormatter.format(date);
}

/** The last `count` day keys, oldest first, ending today. */
export function lastDayKeys(count, now = new Date()) {
  const keys = [];
  // Step back from noon UTC so DST and timezone offsets never skip or repeat a day.
  const anchor = new Date(`${dayKey(now)}T12:00:00Z`);
  for (let i = count - 1; i >= 0; i--) {
    keys.push(new Date(anchor.getTime() - i * 86400000).toISOString().slice(0, 10));
  }
  return keys;
}
