const full = new Intl.NumberFormat("en");
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** 1,284 below 10,000; 12.9K above. */
export function formatCount(n) {
  return Math.abs(n) >= 10000 ? compact.format(n) : full.format(n);
}

const dayFmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const longDayFmt = new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** Day keys are calendar dates ("2026-12-18"); format them as-is, without shifting zones. */
export function formatDay(key, long = false) {
  const d = new Date(`${key}T00:00:00Z`);
  return (long ? longDayFmt : dayFmt).format(d);
}

/**
 * Change against the previous period.
 * upIsGood flips the colour for numbers where a rise is bad (failed logins).
 */
export function describeDelta(current, previous, upIsGood = true) {
  const diff = current - previous;
  if (diff === 0) return { text: "No change", tone: "flat", direction: 0 };
  const sign = diff > 0 ? "+" : "−";
  const text =
    previous > 0
      ? `${sign}${Math.round((Math.abs(diff) / previous) * 100)}%`
      : `${sign}${formatCount(Math.abs(diff))}`;
  const good = diff > 0 === upIsGood;
  return { text, tone: good ? "good" : "bad", direction: diff > 0 ? 1 : -1 };
}

/** Clean axis maximum and ticks for counts: 0 / 5 / 10 / 15 / 20. */
export function niceTicks(max, count = 4) {
  if (max <= 0) return { max: 4, ticks: [0, 1, 2, 3, 4] };
  const rough = max / count;
  const mag = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= rough));
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = 0; v <= top; v += step) ticks.push(v);
  return { max: top, ticks };
}
