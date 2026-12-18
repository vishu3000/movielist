import Link from "next/link";
import { IconStarFilled, IconX, IconMovie } from "@tabler/icons-react";
import SafeImage from "@/components/ui/SafeImage";

/**
 * The one poster tile used across the app (grids, shelves, search, My List).
 * Presentation only: callers pass the destination and the data to show.
 *
 * - href: renders a Link. Without href, pass onClick to render a button.
 * - meta: short secondary line (year, "Movie", character name...).
 * - rating: number out of 10; shown with one decimal.
 * - badge: small node pinned top-left on the image (e.g. "Watched").
 * - onRemove: shows a remove button top-right.
 */
export default function PosterCard({
  href,
  onClick,
  title,
  image,
  meta,
  rating,
  badge,
  onRemove,
  removeLabel = "Remove",
  sizes = "(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 200px",
  priority = false,
  index = 0,
  className = "",
}) {
  const hasRating = typeof rating === "number" && rating > 0;

  const body = (
    <>
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-inset ring-white/[0.06] transition-[box-shadow,transform] duration-300 ease-out group-hover/poster:-translate-y-1 group-hover/poster:ring-white/25 group-hover/poster:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)]">
        <SafeImage
          src={image}
          alt={title || ""}
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          className="object-cover transition-transform duration-500 ease-out group-hover/poster:scale-[1.04]"
          fallback={
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-raised p-3 text-center">
              <IconMovie size={28} stroke={1.5} className="text-zinc-600" aria-hidden="true" />
              <span className="text-xs leading-snug text-zinc-500 line-clamp-3">{title}</span>
            </div>
          }
        />

        {badge && <div className="absolute left-2 top-2">{badge}</div>}

        {onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRemove(e);
            }}
            aria-label={`${removeLabel}: ${title}`}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-background/80 text-zinc-200 opacity-100 ring-1 ring-white/15 backdrop-blur-sm transition-[opacity,background-color,transform] duration-200 hover:bg-accent hover:text-white active:scale-95 md:opacity-0 md:group-hover/poster:opacity-100 md:focus-visible:opacity-100 cursor-pointer"
          >
            <IconX size={15} stroke={2} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="px-0.5 pt-2.5">
        <p className="truncate text-[13px] font-medium leading-snug text-zinc-100 transition-colors duration-200 group-hover/poster:text-white">
          {title}
        </p>
        {(meta || hasRating) && (
          <div className="mt-0.5 flex items-center justify-between gap-2 text-[12px] text-zinc-500">
            <span className="truncate">{meta}</span>
            {hasRating && (
              <span className="inline-flex flex-shrink-0 items-center gap-1 font-medium tabular-nums text-zinc-300">
                <IconStarFilled size={10} className="text-accent" aria-hidden="true" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>
        )}
      </div>
    </>
  );

  const cls = `group/poster block w-full text-left rounded-xl rise-in ${className}`;
  const style = { "--i": index };

  if (href) {
    return (
      <Link href={href} className={cls} style={style}>
        {body}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={`${cls} cursor-pointer`} style={style}>
      {body}
    </button>
  );
}

export function PosterSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="aspect-[2/3] rounded-xl bg-white/[0.05] animate-pulse" />
      <div className="space-y-2 px-0.5 pt-3">
        <div className="h-3 w-3/4 rounded bg-white/[0.05] animate-pulse" />
        <div className="h-3 w-1/3 rounded bg-white/[0.05] animate-pulse" />
      </div>
    </div>
  );
}

/** Responsive grid shared by every poster grid in the app. */
export const POSTER_GRID =
  "grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:grid-cols-4 md:gap-x-4 lg:grid-cols-5 xl:grid-cols-6";
