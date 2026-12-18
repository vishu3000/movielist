import { useEffect, useId, useRef, useState } from "react";
import { formatCount, formatDay, niceTicks } from "./format";

/*
 * Daily time chart for the admin overview, drawn as plain SVG.
 *   kind "area":    one series, 2px line over a 10% wash, end value labelled.
 *   kind "columns": one or more series stacked per day, 2px surface gap between segments.
 * Hover (crosshair on area, the hovered column on columns) and the arrow keys show a
 * tooltip; every value is also in the page's daily table, so the tooltip never gates data.
 */

const HEIGHT = 220;
const PAD_TOP = 14;
const AXIS_BAND = 26; // x-axis labels
const SURFACE = "#17171a";
const GRID = "rgba(255,255,255,0.07)";
const BASELINE = "rgba(255,255,255,0.18)";

function topRoundedBar(x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h);
  if (h <= 0) return "";
  return `M${x},${y + h} V${y + rr} Q${x},${y} ${x + rr},${y} H${x + w - rr} Q${x + w},${y} ${x + w},${y + rr} V${y + h} Z`;
}

export default function TimeChart({ data, series, kind = "area", label }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState(null);
  const descId = useId();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = data.length;
  const totals = data.map((d) => series.reduce((s, ser) => s + (d[ser.key] || 0), 0));
  const { max, ticks } = niceTicks(Math.max(0, ...totals));
  const padLeft = Math.max(28, String(formatCount(max)).length * 7 + 14);
  const padRight = kind === "area" ? 44 : 8; // room for the end label
  const plotW = width - padLeft - padRight;
  const plotH = HEIGHT - PAD_TOP - AXIS_BAND;
  const y = (v) => PAD_TOP + plotH - (v / max) * plotH;
  const band = plotW / n;
  const xCenter = (i) => (kind === "area" ? padLeft + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW) : padLeft + band * i + band / 2);

  // At most 5 date labels, always including the first and last day.
  const tickCount = Math.min(n, width < 480 ? 3 : 5);
  const xTicks = [...new Set(Array.from({ length: tickCount }, (_, k) => Math.round((k * (n - 1)) / Math.max(1, tickCount - 1))))];

  const indexAt = (clientX) => {
    const rect = wrapRef.current.getBoundingClientRect();
    const x = clientX - rect.left - padLeft;
    const i = kind === "area" ? Math.round((x / plotW) * (n - 1)) : Math.floor(x / band);
    return Math.min(n - 1, Math.max(0, i));
  };

  const onKeyDown = (e) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity };
    if (!(e.key in moves)) return;
    e.preventDefault();
    setActive((cur) => {
      const start = cur ?? n - 1;
      return Math.min(n - 1, Math.max(0, start + moves[e.key]));
    });
  };

  const main = series[0];
  let areaPath = "";
  let linePath = "";
  if (kind === "area") {
    const pts = data.map((d, i) => `${xCenter(i)},${y(d[main.key])}`);
    linePath = `M${pts.join(" L")}`;
    areaPath = `${linePath} L${xCenter(n - 1)},${y(0)} L${xCenter(0)},${y(0)} Z`;
  }

  // Columns take at most 60% of their slot (and 24px): the rest is air between them.
  const barW = Math.max(2, Math.min(24, band * 0.6));
  const last = data[n - 1];
  const tip = active != null ? data[active] : null;
  // Tooltip sits beside the hovered day, flipping to the left near the right edge.
  const TIP_W = 170;
  const tipOnRight = active != null && xCenter(active) + 14 + TIP_W <= width;
  const tipLeft = active != null ? (tipOnRight ? xCenter(active) + 14 : Math.max(0, xCenter(active) - 14 - TIP_W)) : 0;

  return (
    <div
      ref={wrapRef}
      className="relative w-full select-none overflow-hidden rounded-md"
      style={{ height: HEIGHT }}
      tabIndex={0}
      role="group"
      aria-label={`${label}. Use the left and right arrow keys to read each day.`}
      aria-describedby={descId}
      onPointerMove={(e) => setActive(indexAt(e.clientX))}
      onPointerLeave={() => setActive(null)}
      onFocus={() => setActive((cur) => cur ?? n - 1)}
      onBlur={() => setActive(null)}
      onKeyDown={onKeyDown}
    >
      <svg width={width} height={HEIGHT} className="block overflow-visible" aria-hidden="true">
        {/* Gridlines and y ticks */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padLeft} x2={width - padRight} y1={y(t)} y2={y(t)} stroke={t === 0 ? BASELINE : GRID} strokeWidth="1" />
            <text x={padLeft - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-zinc-400 text-[11px] tabular-nums">
              {formatCount(t)}
            </text>
          </g>
        ))}

        {/* X ticks */}
        {xTicks.map((i) => (
          <text
            key={i}
            x={xCenter(i)}
            y={HEIGHT - 6}
            textAnchor={i === 0 && kind === "area" ? "start" : i === n - 1 && kind === "area" ? "end" : "middle"}
            className="fill-zinc-400 text-[11px]"
          >
            {formatDay(data[i].day)}
          </text>
        ))}

        {kind === "area" && (
          <>
            <path d={areaPath} fill={main.color} fillOpacity="0.1" />
            <path d={linePath} fill="none" stroke={main.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {/* End value, labelled once */}
            <circle cx={xCenter(n - 1)} cy={y(last[main.key])} r="4" fill={main.color} stroke={SURFACE} strokeWidth="2" />
            <text x={xCenter(n - 1) + 9} y={y(last[main.key])} dy="0.32em" className="fill-white text-[12px] font-semibold">
              {formatCount(last[main.key])}
            </text>
            {tip && (
              <>
                <line x1={xCenter(active)} x2={xCenter(active)} y1={PAD_TOP} y2={y(0)} stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
                <circle cx={xCenter(active)} cy={y(tip[main.key])} r="5" fill={main.color} stroke={SURFACE} strokeWidth="2" />
              </>
            )}
          </>
        )}

        {kind === "columns" &&
          data.map((d, i) => {
            const x = xCenter(i) - barW / 2;
            const dim = active != null && active !== i;
            let base = 0;
            // Segments stack from the baseline; a 2px surface gap separates them.
            const segs = series.map((ser) => {
              const v = d[ser.key] || 0;
              const y0 = y(base);
              base += v;
              return { ser, v, y0, y1: y(base) };
            });
            const topIndex = segs.findLastIndex((s) => s.v > 0);
            return (
              <g key={d.day} opacity={dim ? 0.45 : 1} style={{ transition: "opacity 120ms" }}>
                {segs.map((s, k) => {
                  if (s.v <= 0) return null;
                  const gapBelow = k > 0 && segs.slice(0, k).some((p) => p.v > 0) ? 2 : 0;
                  const top = s.y1;
                  const h = s.y0 - top - gapBelow;
                  if (h <= 0) return null;
                  return k === topIndex ? (
                    <path key={s.ser.key} d={topRoundedBar(x, top, barW, h, 4)} fill={s.ser.color} />
                  ) : (
                    <rect key={s.ser.key} x={x} y={top} width={barW} height={h} fill={s.ser.color} />
                  );
                })}
              </g>
            );
          })}
      </svg>

      {/* Tooltip: values lead, names follow */}
      {tip && (
        <div
          className="pointer-events-none absolute z-10 w-[170px] rounded-lg bg-surface-raised px-3 py-2.5 text-[13px] shadow-[0_8px_24px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
          style={{ left: tipLeft, top: PAD_TOP }}
        >
          <p className="mb-1.5 text-xs text-zinc-400">{formatDay(tip.day, true)}</p>
          {[...series].reverse().map((ser) => (
            <p key={ser.key} className="flex items-center gap-2">
              <span className="h-0.5 w-3 rounded-full" style={{ background: ser.color }} />
              <span className="font-semibold tabular-nums text-white">{formatCount(tip[ser.key] || 0)}</span>
              <span className="text-zinc-400">{ser.label}</span>
            </p>
          ))}
        </div>
      )}

      <p id={descId} className="sr-only" aria-live="polite">
        {tip
          ? `${formatDay(tip.day, true)}: ${series.map((s) => `${formatCount(tip[s.key] || 0)} ${s.label}`).join(", ")}`
          : ""}
      </p>
    </div>
  );
}

/** Legend for charts with two or more series; the swatch mirrors the mark. */
export function ChartLegend({ series }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-zinc-400">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}
