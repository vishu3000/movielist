import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { IconPlayerPlayFilled, IconInfoCircle } from "@tabler/icons-react";
import SafeImage from "@/components/ui/SafeImage";

const SLIDE_MS = 9000;

const GENRE_MAP = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  99: "Documentary", 18: "Drama", 10751: "Family", 14: "Fantasy", 36: "History",
  27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance",
  878: "Sci-Fi", 10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western",
};

export default function HomepageHero({ movies = [] }) {
  const [current, setCurrent] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);

  const next = useCallback(() => {
    setImageLoaded(false);
    setCurrent((c) => (c + 1) % movies.length);
  }, [movies.length]);

  useEffect(() => {
    if (movies.length === 0) return;
    const timer = setInterval(next, SLIDE_MS);
    return () => clearInterval(timer);
  }, [movies.length, next]);

  if (movies.length === 0) return null;

  const movie = movies[current];
  const matchScore = movie.vote_average ? Math.round(movie.vote_average * 10) : null;
  const year = movie.release_date?.slice(0, 4);
  const genres = movie.genre_ids?.slice(0, 3).map((id) => GENRE_MAP[id]).filter(Boolean) || [];
  const backdropFor = (m) =>
    m.backdrop_path ? `https://image.tmdb.org/t/p/w1280${m.backdrop_path}` : null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Trending today"
      className="relative h-[88dvh] min-h-[560px] overflow-hidden bg-background"
    >
      {/* Backdrops: all slides stacked and cross-faded, so a slide change never flashes to black */}
      {movies.map((m, i) => {
        const src = backdropFor(m);
        if (!src) return null;
        const active = i === current;
        return (
          <div
            key={m.id}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${
              active ? "opacity-100" : "opacity-0"
            }`}
          >
            <SafeImage
              src={src}
              alt={active ? m.title : ""}
              fill
              className={`object-cover object-[center_25%] transition-transform duration-[9000ms] ease-linear ${
                active ? "scale-100" : "scale-[1.04]"
              }`}
              priority={i === 0}
              onLoad={active ? () => setImageLoaded(true) : undefined}
              sizes="100vw"
            />
          </div>
        );
      })}

      {/* Scrims: left for copy legibility, bottom to blend into the rows */}
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/55 to-transparent md:via-background/40" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-background/40" />

      {/* Content */}
      <div className="shell relative z-10 flex h-full flex-col justify-end pb-24 md:pb-28">
        <div key={movie.id} className="max-w-xl hero-rise">
          {/* Meta */}
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-300">
            {matchScore && (
              <span className="font-semibold text-white">{matchScore}% Match</span>
            )}
            {year && <span>{year}</span>}
            <span className="rounded border border-white/25 px-1.5 py-px text-[11px] font-medium leading-4 text-zinc-200">
              HD
            </span>
            {genres.length > 0 && (
              <span className="text-zinc-400">{genres.join(", ")}</span>
            )}
          </div>

          {/* Title */}
          <h1 className="mb-4 text-4xl font-extrabold leading-[1.02] tracking-tight text-white text-balance md:text-6xl">
            {movie.title}
          </h1>

          {/* Overview */}
          <p className="mb-8 max-w-[52ch] text-[15px] leading-relaxed text-zinc-300 line-clamp-3 md:text-base">
            {movie.overview}
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/moviedetails/${movie.id}`}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-zinc-950 transition-[background-color,transform] duration-200 hover:bg-zinc-200 active:scale-[0.98] sm:h-12 sm:px-7 sm:text-base"
            >
              <IconPlayerPlayFilled size={20} aria-hidden="true" />
              Play
            </Link>
            <Link
              href={`/moviedetails/${movie.id}`}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-white/15 px-6 text-sm font-semibold text-white backdrop-blur-md ring-1 ring-inset ring-white/15 transition-[background-color,transform] duration-200 hover:bg-white/25 active:scale-[0.98] sm:h-12 sm:px-7 sm:text-base"
            >
              <IconInfoCircle size={20} stroke={1.75} aria-hidden="true" />
              More Info
            </Link>
          </div>
        </div>
      </div>

      {/* Age rating, right edge (hidden on mobile to avoid overlap) */}
      <div className="absolute bottom-28 right-0 z-10 hidden sm:block">
        <div className="border-l-2 border-zinc-400 bg-background/40 py-1.5 pl-3 pr-8 backdrop-blur-sm">
          <span className="text-sm font-medium text-zinc-200">
            {movie.adult ? "18+" : "All Ages"}
          </span>
        </div>
      </div>

      {/* Slide indicator: the active segment fills over the slide duration */}
      {movies.length > 1 && (
        <div className="shell absolute inset-x-0 bottom-10 z-10 flex items-center gap-1.5">
          {movies.map((m, i) => (
            <button
              key={m.id}
              onClick={() => { setImageLoaded(false); setCurrent(i); }}
              className="group flex h-6 cursor-pointer items-center"
              aria-label={`Feature ${i + 1}`}
              aria-current={i === current ? "true" : undefined}
            >
              <span
                className={`relative block h-[3px] overflow-hidden rounded-full transition-[width,background-color] duration-300 ${
                  i === current ? "w-10 bg-white/25" : "w-5 bg-white/25 group-hover:bg-white/50"
                }`}
              >
                {i === current && (
                  <span
                    key={current}
                    className="absolute inset-0 origin-left rounded-full bg-white"
                    style={{ animation: `hero-progress ${SLIDE_MS}ms linear both` }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
