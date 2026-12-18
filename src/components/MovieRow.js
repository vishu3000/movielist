import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  IconChevronLeft,
  IconChevronRight,
  IconMovie,
  IconPlayerPlayFilled,
  IconStarFilled,
} from "@tabler/icons-react";
import SafeImage from "@/components/ui/SafeImage";

const TYPE_CONFIG = {
  movie: { label: "Film" },
  tv: { label: "Series" },
};

function StarRating({ score }) {
  if (!score) return null;
  const pct = Math.round(score * 10);
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-zinc-200">
      <IconStarFilled size={11} className="text-accent" aria-hidden="true" />
      {pct}%
    </span>
  );
}

const arrowBtn =
  "w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-zinc-400 hover:border-white/30 hover:text-white hover:bg-white/5 active:scale-95 disabled:opacity-25 disabled:pointer-events-none transition-[color,background-color,border-color,transform,opacity] duration-150 cursor-pointer";

export default function MovieRow({ title, url, type = "movie", variant = "backdrop" }) {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const rowRef = useRef(null);
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG.movie;

  useEffect(() => {
    const fetchItems = async () => {
      try {
        if (!process.env.NEXT_PUBLIC_MOVIE_API_KEY) {
          setIsLoading(false);
          return;
        }
        const res = await fetch(
          `${url}?api_key=${process.env.NEXT_PUBLIC_MOVIE_API_KEY}&language=en-US&page=1`
        );
        const data = await res.json();
        setItems(data.results?.slice(0, 20) || []);
      } catch {
        // silently fail
      } finally {
        setIsLoading(false);
      }
    };
    fetchItems();
  }, [url]);

  const updateScrollState = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

  const scroll = (dir) => {
    if (!rowRef.current) return;
    rowRef.current.scrollBy({
      left: dir === "right" ? rowRef.current.clientWidth * 0.75 : -rowRef.current.clientWidth * 0.75,
      behavior: "smooth",
    });
  };

  const trim = (t) => t.trim().replace(/\s+/g, "_").toLowerCase();
  const getTitle = (item) => (type === "tv" ? item.name : item.title);
  const getLink = (item) => (type === "tv" ? `/tvdetails/${item.id}` : `/moviedetails/${item.id}`);
  const getPoster = (item) =>
    item.poster_path ? `https://image.tmdb.org/t/p/w342${item.poster_path}` : null;
  const getImage = (item) =>
    item.backdrop_path
      ? `https://image.tmdb.org/t/p/w500${item.backdrop_path}`
      : item.poster_path
      ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
      : null;

  const isBackdrop = variant === "backdrop";
  const isRanked = variant === "ranked";
  const cardWidth = isBackdrop
    ? "w-[70vw] sm:w-64 lg:w-72"
    : isRanked
    ? "w-[50vw] sm:w-52 lg:w-56"
    : "w-[38vw] sm:w-40 lg:w-44";

  const track =
    "flex snap-x gap-3 overflow-x-scroll scrollbar-hide scroll-px-4 px-4 pb-2 md:scroll-px-10 md:gap-4 md:px-10 min-[1480px]:px-[calc((100vw-1400px)/2+2.5rem)]";

  if (isLoading) {
    return (
      <div className="mb-12" aria-busy="true">
        <div className="shell mb-4">
          <div className="h-6 w-44 rounded-md bg-white/[0.05] animate-pulse" />
        </div>
        <div className={`${track} overflow-hidden`}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={`${cardWidth} flex-shrink-0`}>
              <div className={`${isBackdrop ? "aspect-video" : "aspect-[2/3]"} rounded-xl bg-white/[0.05] animate-pulse`} />
              <div className="space-y-2 px-0.5 pt-3">
                <div className="h-3 w-3/4 rounded bg-white/[0.05] animate-pulse" />
                <div className="h-3 w-1/3 rounded bg-white/[0.05] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="mb-12 group/row" aria-label={title}>
      {/* Row header */}
      <div className="shell mb-4 flex items-end justify-between">
        <Link
          href={`/movielist?category=${trim(title)}&platform=${type}`}
          className="group/title flex items-baseline gap-3 rounded-md"
        >
          <h2 className="text-xl font-semibold tracking-tight text-white md:text-2xl">{title}</h2>
          <span className="self-center rounded border border-white/10 px-1.5 py-px text-[11px] font-medium text-zinc-400">
            {cfg.label}
          </span>
          <span className="flex items-center gap-0.5 text-xs font-medium text-zinc-400 opacity-0 -translate-x-1 transition-[opacity,transform,color] duration-200 group-hover/title:translate-x-0 group-hover/title:opacity-100 group-hover/title:text-white group-focus-visible/title:opacity-100">
            See All
            <IconChevronRight size={14} stroke={2} aria-hidden="true" />
          </span>
        </Link>

        {/* Scroll arrows */}
        <div className="hidden items-center gap-1.5 md:flex">
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={arrowBtn}
            aria-label={`Scroll ${title} left`}
          >
            <IconChevronLeft size={16} stroke={2} aria-hidden="true" />
          </button>
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={arrowBtn}
            aria-label={`Scroll ${title} right`}
          >
            <IconChevronRight size={16} stroke={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Cards */}
      <div className="relative">
        {canScrollLeft && (
          <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-12 bg-gradient-to-r from-background to-transparent md:w-20" />
        )}
        {canScrollRight && (
          <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-12 bg-gradient-to-l from-background to-transparent md:w-20" />
        )}

        <div ref={rowRef} onScroll={updateScrollState} className={track}>
          {(isRanked ? items.slice(0, 10) : items).map((item, idx) => {
            const itemTitle = getTitle(item);
            const imgSrc = isBackdrop ? getImage(item) : getPoster(item) || getImage(item);
            const score = item.vote_average || null;
            const year = (item.release_date || item.first_air_date || "").slice(0, 4);

            return (
              <Link
                key={item.id}
                href={getLink(item)}
                className={`group/card ${cardWidth} flex-shrink-0 snap-start cursor-pointer rounded-xl`}
              >
                <div className={isRanked ? "flex gap-1" : ""}>
                  {/* Rank numeral, ranked rows only: sits beside the poster, baseline on its bottom edge */}
                  {isRanked && (
                    <span
                      aria-hidden="true"
                      className="flex flex-shrink-0 items-end pb-[46px] select-none text-[80px] font-black leading-[0.75] tracking-tighter text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.45)] transition-[-webkit-text-stroke-color] duration-300 group-hover/card:[-webkit-text-stroke:1.5px_rgba(255,255,255,0.9)] lg:text-[96px]"
                    >
                      {idx + 1}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    {/* Image */}
                    <div
                      className={`relative ${isBackdrop ? "aspect-video" : "aspect-[2/3]"} min-w-0 flex-1 overflow-hidden rounded-xl bg-surface ring-1 ring-inset ring-white/[0.06] transition-[box-shadow,transform] duration-300 ease-out group-hover/card:-translate-y-1 group-hover/card:ring-white/25 group-hover/card:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)]`}
                    >
                      <SafeImage
                        src={imgSrc}
                        alt={itemTitle}
                        fill
                        className="object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.04]"
                        loading="lazy"
                        sizes={isBackdrop ? "(max-width: 640px) 70vw, 288px" : "(max-width: 640px) 46vw, 208px"}
                        fallback={
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-raised p-3 text-center">
                            <IconMovie size={28} stroke={1.5} className="text-zinc-600" aria-hidden="true" />
                            <span className="text-xs leading-snug text-zinc-400 line-clamp-2">{itemTitle}</span>
                          </div>
                        }
                      />

                      {/* Play affordance on hover (backdrop cards) */}
                      {isBackdrop && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover/card:bg-black/35">
                          <div className="flex h-11 w-11 scale-75 items-center justify-center rounded-full bg-white text-zinc-950 opacity-0 shadow-lg transition-[transform,opacity] duration-300 ease-out group-hover/card:scale-100 group-hover/card:opacity-100">
                            <IconPlayerPlayFilled size={18} className="ml-0.5" aria-hidden="true" />
                          </div>
                        </div>
                      )}
                    </div>
                  {/* Info sits on the page, under the image */}
                  <div className="px-0.5 pt-2.5">
                    <p className="mb-0.5 truncate text-[13px] font-medium leading-snug text-zinc-100 transition-colors duration-200 group-hover/card:text-white">
                      {itemTitle}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] tabular-nums text-zinc-500">{year}</span>
                      <StarRating score={score} />
                    </div>
                  </div>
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
