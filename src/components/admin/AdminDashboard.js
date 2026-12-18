import Head from "next/head";
import { useCallback, useEffect, useState } from "react";
import { IconAlertTriangle, IconInfoCircle, IconRefresh } from "@tabler/icons-react";
import Header from "@/components/Header";
import SegmentedTabs from "@/components/ui/SegmentedTabs";
import StateMessage, { btnPrimary } from "@/components/ui/StateMessage";
import StatTile, { Delta } from "./StatTile";
import TimeChart, { ChartLegend } from "./TimeChart";
import { formatCount, formatDay } from "./format";

const RANGES = [
  { id: 7, label: "7 days" },
  { id: 30, label: "30 days" },
  { id: 90, label: "90 days" },
];

const ACCENT = "#e50914";
const CONTEXT_GRAY = "#71717a";

const card = "rounded-xl bg-surface p-5 ring-1 ring-inset ring-white/[0.06] md:p-6";

function SectionHeading({ id, title, children }) {
  return (
    <div className="mb-4 flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
      <h2 id={id} className="text-xl font-semibold tracking-tight text-white">
        {title}
      </h2>
      {children && <p className="text-sm text-zinc-400">{children}</p>}
    </div>
  );
}

function ChartCard({ title, summary, legend, children }) {
  return (
    <div className={`${card} flex min-w-0 flex-col gap-4`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-[15px] font-semibold text-white">{title}</h3>
          {summary && <div className="mt-1">{summary}</div>}
        </div>
        {legend}
      </div>
      {children}
    </div>
  );
}

/** Share of registered users who have logged in since tracking began. */
function LoginMeter({ loggedIn, total }) {
  const pct = total > 0 ? Math.round((loggedIn / total) * 100) : 0;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
        <span className="text-zinc-400">Logged in since tracking began</span>
        <span className="font-semibold text-white">
          {formatCount(loggedIn)} <span className="font-normal text-zinc-400">({pct}%)</span>
        </span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-accent/20"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={loggedIn}
        aria-label="Registered users who have logged in since tracking began"
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function DailyTable({ series }) {
  const rows = [...series].reverse();
  return (
    <details className={`${card} group`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold text-white">
        Daily numbers
        <span className="text-sm font-normal text-zinc-400 group-open:hidden">Show table</span>
        <span className="hidden text-sm font-normal text-zinc-400 group-open:inline">Hide table</span>
      </summary>
      <div className="mt-4 max-h-[420px] overflow-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="sticky top-0 bg-surface text-zinc-400">
            <tr className="border-b border-white/[0.08]">
              <th scope="col" className="py-2 pr-4 font-medium">Day</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Registered</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">New signups</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Active users</th>
              <th scope="col" className="py-2 pr-4 text-right font-medium">Logins</th>
              <th scope="col" className="py-2 text-right font-medium">Failed logins</th>
            </tr>
          </thead>
          <tbody className="tabular-nums text-zinc-200">
            {rows.map((r) => (
              <tr key={r.day} className="border-b border-white/[0.04] last:border-0">
                <th scope="row" className="py-2 pr-4 font-normal text-zinc-300">{formatDay(r.day, true)}</th>
                <td className="py-2 pr-4 text-right">{formatCount(r.totalUsers)}</td>
                <td className="py-2 pr-4 text-right">{formatCount(r.signups)}</td>
                <td className="py-2 pr-4 text-right">{formatCount(r.active)}</td>
                <td className="py-2 pr-4 text-right">{formatCount(r.logins)}</td>
                <td className="py-2 text-right">{formatCount(r.failedLogins)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function Skeleton() {
  const block = "animate-pulse rounded-xl bg-white/[0.04]";
  return (
    <div aria-hidden="true" className="flex flex-col gap-10">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`${block} h-[300px]`} />
        <div className={`${block} h-[300px] lg:col-span-2`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${block} h-[120px]`} />
        ))}
      </div>
      <div className={`${block} h-[300px]`} />
    </div>
  );
}

/** Admin overview: users, active users and logins for the chosen range. */
export default function AdminDashboard({ statsUrl = "/api/admin/stats" }) {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (range) => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`${statsUrl}?days=${range}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStats(await res.json());
    } catch (e) {
      console.error("Failed to load admin stats:", e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [statsUrl]);

  useEffect(() => {
    load(days);
  }, [days, load]);

  const t = stats?.totals;
  const period = `previous ${days} days`;
  const trackingStart = stats?.trackingSince ? new Date(stats.trackingSince) : null;
  const rangeStart = stats ? new Date(`${stats.series[0].day}T00:00:00Z`) : null;
  const trackingIsPartial = stats && (!trackingStart || trackingStart > rangeStart);

  return (
    <>
      <Head>
        <title>Admin overview · Veflix</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <Header />

      <main className="shell pb-16 pt-24 md:pt-32">
        {/* Title and the one filter row that scopes everything below */}
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-accent">Admin</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white md:text-4xl">Site overview</h1>
            <p className="mt-2 text-sm text-zinc-400">
              {stats
                ? `Updated ${new Date(stats.generatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · days follow ${stats.timezone}`
                : "Users, activity and logins"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SegmentedTabs
              label="Date range"
              tabs={RANGES}
              active={days}
              onChange={setDays}
            />
            <button
              type="button"
              onClick={() => load(days)}
              disabled={loading}
              aria-label="Refresh numbers"
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-zinc-400 ring-1 ring-inset ring-white/10 transition-[background-color,color,transform] duration-200 hover:bg-white/[0.06] hover:text-white active:scale-95 disabled:opacity-60 cursor-pointer"
            >
              <IconRefresh size={18} stroke={1.75} aria-hidden="true" className={loading && stats ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {error && !stats ? (
          <StateMessage
            icon={IconAlertTriangle}
            tone="error"
            title="Couldn't load the numbers"
            body="The stats request failed. Check the server log, then try again."
          >
            <button type="button" onClick={() => load(days)} className={btnPrimary}>
              Try again
            </button>
          </StateMessage>
        ) : !stats ? (
          <Skeleton />
        ) : (
          // Refetch keeps the frame: the previous numbers stay, dimmed, until new ones arrive.
          <div className={`flex flex-col gap-10 transition-opacity duration-200 ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
            {error && (
              <p role="alert" className="flex items-center gap-2 text-sm text-red-400">
                <IconAlertTriangle size={16} stroke={2} aria-hidden="true" />
                Refresh failed; showing the last numbers loaded.
                <button type="button" onClick={() => load(days)} className="underline underline-offset-2 hover:text-red-300 cursor-pointer">
                  Try again
                </button>
              </p>
            )}

            {trackingIsPartial && (
              <p className="flex items-start gap-2 rounded-lg bg-white/[0.04] px-4 py-3 text-sm text-zinc-300 ring-1 ring-inset ring-white/[0.06]">
                <IconInfoCircle size={18} stroke={1.75} aria-hidden="true" className="mt-px flex-shrink-0 text-zinc-400" />
                {trackingStart
                  ? `Login and activity tracking started ${formatDay(trackingStart.toISOString().slice(0, 10), true)}, so earlier days show no logins or active users. Signups are complete.`
                  : "No logins or visits recorded yet. They'll appear here as soon as someone signs in or opens the site. Signups are complete."}
              </p>
            )}

            {/* 1. How many users do I have? */}
            <section aria-labelledby="users-heading">
              <SectionHeading id="users-heading" title="Users" />
              <div className="grid gap-4 lg:grid-cols-3">
                <div className={`${card} flex flex-col justify-between gap-8`}>
                  <div>
                    <p className="text-sm text-zinc-400">Registered users</p>
                    <p className="mt-1 text-6xl font-bold tracking-tight text-white">{formatCount(t.users)}</p>
                    <p className="mt-3 text-[15px] text-zinc-300">
                      <span className="font-semibold text-white">+{formatCount(t.newUsers)}</span> joined in the last {days} days
                    </p>
                    <div className="mt-1">
                      <Delta current={t.newUsers} previous={t.newUsersPrev} period={period} />
                    </div>
                  </div>
                  <LoginMeter loggedIn={t.everLoggedIn} total={t.users} />
                </div>
                <div className="min-w-0 lg:col-span-2">
                  <ChartCard title="Registered users over time">
                    <TimeChart
                      kind="area"
                      label={`Registered users per day, last ${days} days`}
                      data={stats.series}
                      series={[{ key: "totalUsers", label: "registered users", color: ACCENT }]}
                    />
                  </ChartCard>
                </div>
              </div>
            </section>

            {/* 2. How many are active? */}
            <section aria-labelledby="active-heading">
              <SectionHeading id="active-heading" title="Active users">
                People who opened the site while signed in
              </SectionHeading>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatTile label="Today" value={t.dau} note="Daily active users" />
                <StatTile label="Last 7 days" value={t.wau} note="Weekly active users" />
                <StatTile label="Last 30 days" value={t.mau} note="Monthly active users" />
              </div>
              <div className="mt-4">
                <ChartCard
                  title="Active users per day"
                  summary={
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-300">
                      <span>
                        <span className="font-semibold text-white">{formatCount(t.activeUsers)}</span> different people in the last {days} days
                      </span>
                      <Delta current={t.activeUsers} previous={t.activeUsersPrev} period={period} />
                    </div>
                  }
                >
                  <TimeChart
                    kind="columns"
                    label={`Active users per day, last ${days} days`}
                    data={stats.series}
                    series={[{ key: "active", label: "active users", color: ACCENT }]}
                  />
                </ChartCard>
              </div>
            </section>

            {/* 3. Is the site growing? Logins against the previous period */}
            <section aria-labelledby="logins-heading">
              <SectionHeading id="logins-heading" title="Logins">
                Last {days} days compared with the {days} days before
              </SectionHeading>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatTile
                  label="Successful logins"
                  value={t.logins}
                  delta={{ current: t.logins, previous: t.loginsPrev, period }}
                />
                <StatTile
                  label="Users who logged in"
                  value={t.loginUsers}
                  delta={{ current: t.loginUsers, previous: t.loginUsersPrev, period }}
                />
                <StatTile
                  label="Failed logins"
                  value={t.failedLogins}
                  delta={{ current: t.failedLogins, previous: t.failedLoginsPrev, period, upIsGood: false }}
                />
              </div>
              <div className="mt-4">
                <ChartCard
                  title="Logins per day"
                  legend={
                    <ChartLegend
                      series={[
                        { key: "logins", label: "Successful", color: ACCENT },
                        { key: "failedLogins", label: "Failed", color: CONTEXT_GRAY },
                      ]}
                    />
                  }
                >
                  <TimeChart
                    kind="columns"
                    label={`Successful and failed logins per day, last ${days} days`}
                    data={stats.series}
                    series={[
                      { key: "logins", label: "successful", color: ACCENT },
                      { key: "failedLogins", label: "failed", color: CONTEXT_GRAY },
                    ]}
                  />
                </ChartCard>
              </div>
            </section>

            <DailyTable series={stats.series} />
          </div>
        )}
      </main>
    </>
  );
}
