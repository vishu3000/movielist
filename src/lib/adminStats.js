import prisma from "@/lib/prisma";
import { ANALYTICS_TIMEZONE, dayKey, lastDayKeys } from "@/lib/analytics";

export const STATS_RANGES = [7, 30, 90];
// Widest timezone offset is +14h; fetch a little extra and bucket by day key.
const TZ_BUFFER_MS = 15 * 60 * 60 * 1000;

function countDistinct(rows, keys) {
  const allowed = new Set(keys);
  const users = new Set();
  for (const r of rows) if (allowed.has(r.day)) users.add(r.userId);
  return users.size;
}

/** Totals and a per-day series for the last `days` days, plus the period before for comparison. */
export async function getAdminStats(days, now = new Date()) {
  const currentKeys = lastDayKeys(days, now);
  const bothPeriodKeys = lastDayKeys(days * 2, now);
  const previousKeys = bothPeriodKeys.slice(0, days);
  const activityKeys = lastDayKeys(Math.max(days * 2, 30), now);
  const windowStart = new Date(new Date(`${bothPeriodKeys[0]}T00:00:00Z`).getTime() - TZ_BUFFER_MS);

  const [totalUsers, everLoggedIn, recentUsers, loginEvents, activity, firstLogin, firstActivity] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { lastLoginAt: { not: null } } }),
      prisma.user.findMany({ where: { createdAt: { gte: windowStart } }, select: { createdAt: true } }),
      prisma.loginEvent.findMany({
        where: { createdAt: { gte: windowStart } },
        select: { createdAt: true, success: true, userId: true },
      }),
      prisma.activityDay.findMany({
        where: { day: { in: activityKeys } },
        select: { day: true, userId: true },
      }),
      prisma.loginEvent.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
      prisma.activityDay.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
    ]);

  // Per-day buckets for both periods.
  const buckets = new Map(
    bothPeriodKeys.map((day) => [day, { day, signups: 0, logins: 0, failedLogins: 0, active: 0 }])
  );
  for (const u of recentUsers) {
    const b = buckets.get(dayKey(u.createdAt));
    if (b) b.signups++;
  }
  const loginUsers = { current: new Set(), previous: new Set() };
  const currentSet = new Set(currentKeys);
  for (const e of loginEvents) {
    const day = dayKey(e.createdAt);
    const b = buckets.get(day);
    if (!b) continue;
    if (e.success) {
      b.logins++;
      if (e.userId) loginUsers[currentSet.has(day) ? "current" : "previous"].add(e.userId);
    } else {
      b.failedLogins++;
    }
  }
  for (const a of activity) {
    const b = buckets.get(a.day);
    if (b) b.active++;
  }

  const sum = (keys, field) => keys.reduce((n, k) => n + buckets.get(k)[field], 0);
  const newUsers = sum(currentKeys, "signups");

  // Running total of registered users at the end of each day in the current period.
  let running = totalUsers - newUsers;
  const series = currentKeys.map((day) => {
    const b = buckets.get(day);
    running += b.signups;
    return { ...b, totalUsers: running };
  });

  const today = currentKeys[currentKeys.length - 1];
  const starts = [firstLogin?.createdAt, firstActivity?.createdAt].filter(Boolean);

  return {
    days,
    timezone: ANALYTICS_TIMEZONE,
    generatedAt: now.toISOString(),
    trackingSince: starts.length ? new Date(Math.min(...starts.map((d) => d.getTime()))).toISOString() : null,
    totals: {
      users: totalUsers,
      everLoggedIn,
      newUsers,
      newUsersPrev: sum(previousKeys, "signups"),
      logins: sum(currentKeys, "logins"),
      loginsPrev: sum(previousKeys, "logins"),
      failedLogins: sum(currentKeys, "failedLogins"),
      failedLoginsPrev: sum(previousKeys, "failedLogins"),
      loginUsers: loginUsers.current.size,
      loginUsersPrev: loginUsers.previous.size,
      activeUsers: countDistinct(activity, currentKeys),
      activeUsersPrev: countDistinct(activity, previousKeys),
      dau: countDistinct(activity, [today]),
      wau: countDistinct(activity, lastDayKeys(7, now)),
      mau: countDistinct(activity, lastDayKeys(30, now)),
    },
    series,
  };
}
