import { IconArrowUpRight, IconArrowDownRight, IconMinus } from "@tabler/icons-react";
import { describeDelta, formatCount } from "./format";

const toneClass = {
  good: "text-[#53c556]",
  bad: "text-red-400",
  flat: "text-zinc-400",
};

/** Delta line: arrow + change + period, so direction never relies on colour alone. */
export function Delta({ current, previous, period, upIsGood = true }) {
  const d = describeDelta(current, previous, upIsGood);
  const Icon = d.direction > 0 ? IconArrowUpRight : d.direction < 0 ? IconArrowDownRight : IconMinus;
  return (
    <p className="flex items-center gap-1 text-[13px] text-zinc-400">
      <span className={`inline-flex items-center gap-0.5 font-semibold ${toneClass[d.tone]}`}>
        <Icon size={15} stroke={2.25} aria-hidden="true" />
        {d.text}
      </span>
      <span>vs {period}</span>
    </p>
  );
}

/** label · value · optional delta (or a plain note). */
export default function StatTile({ label, value, note, delta }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-surface p-5 ring-1 ring-inset ring-white/[0.06]">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="text-3xl font-semibold tracking-tight text-white">{formatCount(value)}</p>
      {delta ? <Delta {...delta} /> : note ? <p className="text-[13px] text-zinc-400">{note}</p> : null}
    </div>
  );
}
