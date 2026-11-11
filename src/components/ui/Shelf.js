import { useRef } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

const arrowBtn =
  "flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-[color,background-color,border-color,transform] duration-150 hover:border-white/30 hover:bg-white/5 hover:text-white active:scale-95 cursor-pointer";

/**
 * Titled horizontal shelf (cast, recommendations, filmography).
 * Children are the items; each should set its own width and flex-shrink-0.
 */
export default function Shelf({ title, action, step = 320, children, id }) {
  const ref = useRef(null);
  const scroll = (dir) => ref.current?.scrollBy({ left: dir * step, behavior: "smooth" });

  return (
    <section className="py-10 md:py-12" aria-labelledby={id}>
      <div className="shell">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div className="flex items-baseline gap-4">
            <h2 id={id} className="text-xl font-semibold tracking-tight text-white md:text-2xl">
              {title}
            </h2>
            {action}
          </div>
          <div className="hidden gap-1.5 md:flex">
            <button type="button" onClick={() => scroll(-1)} className={arrowBtn} aria-label={`Scroll ${title} left`}>
              <IconChevronLeft size={16} stroke={2} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => scroll(1)} className={arrowBtn} aria-label={`Scroll ${title} right`}>
              <IconChevronRight size={16} stroke={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      <div
        ref={ref}
        className="flex snap-x gap-3 overflow-x-auto scrollbar-hide scroll-px-4 px-4 pb-2 md:scroll-px-10 md:gap-4 md:px-10 min-[1480px]:px-[calc((100vw-1400px)/2+2.5rem)]"
      >
        {children}
      </div>
    </section>
  );
}

/** Plain section wrapper for non-scrolling detail sections. */
export function Section({ title, id, action, children }) {
  return (
    <section className="py-10 md:py-12" aria-labelledby={id}>
      <div className="shell">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id={id} className="text-xl font-semibold tracking-tight text-white md:text-2xl">
            {title}
          </h2>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}
