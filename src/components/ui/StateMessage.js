/**
 * Empty / error / not-found message used across the app.
 * icon: a Tabler icon component. tone "error" tints the icon with the accent.
 */
export default function StateMessage({ icon: Icon, title, body, tone = "neutral", children, className = "" }) {
  return (
    <div className={`flex flex-col items-start gap-4 rounded-xl border border-dashed border-white/10 px-6 py-12 md:items-center md:px-10 md:py-16 md:text-center ${className}`}>
      {Icon && (
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ring-1 ring-inset ${
            tone === "error" ? "bg-accent/10 text-accent ring-accent/20" : "bg-white/[0.04] text-zinc-400 ring-white/10"
          }`}
        >
          <Icon size={22} stroke={1.75} aria-hidden="true" />
        </div>
      )}
      <div className="max-w-sm">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {body && <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{body}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3 md:justify-center">{children}</div>}
    </div>
  );
}

/** Shared button styles so every CTA in the app matches. */
export const btnPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none cursor-pointer";
export const btnLight =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-zinc-950 transition-[background-color,transform] duration-200 hover:bg-zinc-200 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none cursor-pointer";
export const btnGhost =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-5 text-sm font-semibold text-zinc-100 transition-[background-color,border-color,transform] duration-200 hover:border-white/30 hover:bg-white/[0.07] active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none cursor-pointer";
