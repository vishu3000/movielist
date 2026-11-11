/**
 * Segmented control used for every category/type switcher in the app.
 * Presentation only: the caller owns the active value and the change handler.
 *
 * tabs: [{ id, label, icon? }]  icon is a Tabler icon component.
 */
export default function SegmentedTabs({ tabs, active, onChange, label, className = "" }) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={`flex max-w-full items-center gap-1 overflow-x-auto scrollbar-hide rounded-lg bg-white/[0.04] p-1 ring-1 ring-inset ring-white/[0.06] ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`flex h-9 flex-shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 text-sm font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.98] cursor-pointer ${
              isActive
                ? "bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
                : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            {Icon && <Icon size={16} stroke={1.75} aria-hidden="true" />}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
