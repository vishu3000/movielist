import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerPlayFilled,
  IconMovie,
} from "@tabler/icons-react";

const POSTER_BASE = "https://image.tmdb.org/t/p/w342";

export default function ContinueWatchingCarousel() {
  const { data: session } = useSession();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    if (!session?.user) { setLoading(false); return; }
    fetch("/api/trailerHistory?status=incomplete")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [session]);

  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollButtons();
    el.addEventListener("scroll", updateScrollButtons, { passive: true });
    window.addEventListener("resize", updateScrollButtons);
    return () => {
      el.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [items]);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  if (!session?.user || (!loading && items.length === 0)) return null;

  const arrow =
    "absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-background/85 text-white shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-sm transition-[background-color,border-color,transform] duration-200 hover:border-white/35 hover:bg-surface-raised active:scale-95 cursor-pointer";

  return (
    <section className="mb-4 pt-6" aria-label="Continue Watching">
      {/* Section header */}
      <div className="shell mb-4 flex items-end justify-between">
        <h2 className="text-xl font-semibold tracking-tight text-white md:text-2xl">Continue Watching</h2>
        <Link
          href="/profile"
          className="text-xs font-medium text-zinc-400 transition-colors duration-200 hover:text-white cursor-pointer"
        >
          See all
        </Link>
      </div>

      {/* Carousel track */}
      <div className="shell relative group/carousel">
        {/* Left arrow */}
        {canScrollLeft && (
          <button
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
            className={`${arrow} left-1 md:left-8`}
          >
            <IconChevronLeft size={18} stroke={2} aria-hidden="true" />
          </button>
        )}

        {/* Right arrow */}
        {canScrollRight && (
          <button
            onClick={() => scroll(1)}
            aria-label="Scroll right"
            className={`${arrow} right-1 md:right-8`}
          >
            <IconChevronRight size={18} stroke={2} aria-hidden="true" />
          </button>
        )}

        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide pb-1"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-none w-32 sm:w-36 aspect-[2/3] rounded-xl bg-white/[0.06] animate-pulse"
                  style={{ scrollSnapAlign: "start" }}
                />
              ))
            : items.map((item) => {
                const href =
                  item.mediaType === "tv"
                    ? `/tvdetails/${item.tmdbId}`
                    : `/moviedetails/${item.tmdbId}`;
                const posterSrc = item.poster ? `${POSTER_BASE}${item.poster}` : null;

                return (
                  <Link
                    key={item.id}
                    href={href}
                    className="flex-none w-32 sm:w-36 group cursor-pointer rounded-xl"
                    style={{ scrollSnapAlign: "start" }}
                  >
                    <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-inset ring-white/[0.06] transition-[box-shadow,transform] duration-300 group-hover:ring-white/25 group-hover:-translate-y-0.5">
                      {/* Poster */}
                      {posterSrc ? (
                        <Image
                          src={posterSrc}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 128px, 144px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-surface-raised">
                          <IconMovie size={28} stroke={1.5} className="text-zinc-600" aria-hidden="true" />
                        </div>
                      )}

                      {/* Dark gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

                      {/* Continue badge */}
                      <div className="absolute left-2 top-2 flex items-center gap-1 rounded bg-accent px-1.5 py-0.5">
                        <IconPlayerPlayFilled size={9} className="text-white" aria-hidden="true" />
                        <span className="text-[9px] font-semibold uppercase leading-none tracking-wide text-white">
                          Continue
                        </span>
                      </div>

                      {/* Play button, shows on hover */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-950">
                          <IconPlayerPlayFilled size={16} className="ml-0.5" aria-hidden="true" />
                        </div>
                      </div>

                      {/* Title at bottom */}
                      <div className="absolute bottom-0 left-0 right-0 p-2">
                        <p className="text-[12px] font-medium leading-tight text-white line-clamp-2">
                          {item.title}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
        </div>
      </div>
    </section>
  );
}
