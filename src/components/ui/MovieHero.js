import Image from "next/image";
import { Genre } from "../index";
import { useEffect, useState } from "react";
import {
  IconPlayerPlayFilled,
  IconPlus,
  IconCheck,
  IconLoader2,
  IconStarFilled,
  IconMovie,
} from "@tabler/icons-react";

const MovieHero = ({ movie, onTrailerClick }) => {
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const res = await fetch("/api/watchlist");
        if (!res.ok) return;
        const data = await res.json();
        const items = Array.isArray(data.items) ? data.items : [];
        const exists = items.some(
          (i) => i.tmdbId === String(movie.id) && i.mediaType === "movie"
        );
        if (!cancelled) setAdded(exists);
      } catch (_) {}
    };
    if (movie?.id) check();
    return () => { cancelled = true; };
  }, [movie?.id]);

  const handleAddToList = async () => {
    if (adding || added) return;
    setAdding(true);
    try {
      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tmdbId: movie.id,
          mediaType: "movie",
          title: movie.title,
          poster: movie.poster,
          backdrop: movie.backdrop,
        }),
      });
      if (res.status === 401) { window.location.href = "/auth/login"; return; }
      if (!res.ok) throw new Error("Failed");
      setAdded(true);
    } catch {
      alert("Failed to add to list. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  const score = movie.rating_score;

  return (
    <section className="relative w-full overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0" aria-hidden="true">
        {movie.backdrop ? (
          <img
            src={movie.backdrop}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[center_20%] hero-rise"
          />
        ) : (
          <div className="absolute inset-0 bg-surface" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/75 to-background/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-background/50" />
      </div>

      {/* Content */}
      <div className="shell relative z-10 flex min-h-[78dvh] items-end pb-14 pt-32 md:min-h-[86dvh] md:pb-20">
        <div className="grid w-full items-end gap-10 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
          {/* Poster, desktop only */}
          <div className="hidden lg:block">
            <div className="relative aspect-[2/3] overflow-hidden rounded-xl shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
              {movie.poster ? (
                <Image
                  src={movie.poster}
                  alt={movie.title}
                  fill
                  sizes="272px"
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-surface-raised">
                  <IconMovie size={48} stroke={1.25} className="text-zinc-600" aria-hidden="true" />
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="min-w-0 max-w-3xl hero-rise">
            {/* Metadata row */}
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-zinc-300">
              {score > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-white">
                  <IconStarFilled size={14} className="text-accent" aria-hidden="true" />
                  {score.toFixed(1)}
                </span>
              )}
              {movie.year && <span className="tabular-nums">{movie.year}</span>}
              {movie.duration && <span>{movie.duration}</span>}
              {movie.rating && (
                <span className="rounded border border-white/25 px-1.5 py-px text-[11px] font-medium leading-4 text-zinc-200">
                  {movie.rating}
                </span>
              )}
              {movie.quality && (
                <span className="rounded bg-white/10 px-1.5 py-px text-[11px] font-semibold leading-4 tracking-wide text-white">
                  {movie.quality}
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="mb-5 text-4xl font-extrabold leading-[1.02] tracking-tight text-white text-balance md:text-6xl">
              {movie.title}
            </h1>

            {/* Description */}
            {movie.description && (
              <p className="mb-6 max-w-[60ch] text-[15px] leading-relaxed text-zinc-300 line-clamp-4 md:text-base">
                {movie.description}
              </p>
            )}

            {/* Genres */}
            <div className="mb-8">
              <Genre genres={movie.genres} />
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3">
              {movie.trailer && (
                <button
                  onClick={onTrailerClick}
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-zinc-950 transition-[background-color,transform] duration-200 hover:bg-zinc-200 active:scale-[0.98] cursor-pointer sm:text-base"
                >
                  <IconPlayerPlayFilled size={20} aria-hidden="true" />
                  Play Trailer
                </button>
              )}
              <button
                onClick={handleAddToList}
                disabled={adding || added}
                aria-live="polite"
                className={`inline-flex h-12 items-center gap-2 rounded-lg px-6 text-sm font-semibold ring-1 ring-inset backdrop-blur-md transition-[background-color,transform,box-shadow] duration-200 active:scale-[0.98] cursor-pointer disabled:cursor-default sm:text-base ${
                  added
                    ? "bg-white/10 text-white ring-white/20"
                    : "bg-white/15 text-white ring-white/15 hover:bg-white/25"
                }`}
              >
                {added ? (
                  <>
                    <IconCheck size={20} stroke={2} className="text-accent" aria-hidden="true" />
                    In My List
                  </>
                ) : adding ? (
                  <>
                    <IconLoader2 size={20} stroke={2} className="animate-spin" aria-hidden="true" />
                    Adding...
                  </>
                ) : (
                  <>
                    <IconPlus size={20} stroke={2} aria-hidden="true" />
                    My List
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MovieHero;
