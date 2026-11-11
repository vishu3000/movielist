import { IconAlertTriangle, IconMovieOff } from "@tabler/icons-react";
import { getTMDBImageUrl, IMAGE_CONFIG } from "../../config/imageConfig";
import PosterCard, { PosterSkeleton, POSTER_GRID } from "./ui/PosterCard";
import StateMessage from "./ui/StateMessage";

function isRecent(movie) {
  return (
    movie.release_date &&
    (new Date() - new Date(movie.release_date)) / (1000 * 60 * 60 * 24) < 30
  );
}

export default function MovieGridLayout({
  movies,
  isLoading,
  error,
  isLoadingMore,
  platform,
  title,
  count,
}) {
  if (error) {
    return (
      <StateMessage
        icon={IconAlertTriangle}
        tone="error"
        title="Something went wrong"
        body={error}
      />
    );
  }

  if (isLoading) {
    return (
      <div className={POSTER_GRID} aria-busy="true" aria-label="Loading titles">
        {Array.from({ length: 18 }).map((_, i) => (
          <PosterSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <StateMessage
        icon={IconMovieOff}
        title="Nothing here yet"
        body="Check back later for new titles."
      />
    );
  }

  return (
    <div>
      {(title || count) && (
        <div className="mb-6 flex items-center justify-between">
          {title && <h2 className="text-lg font-semibold text-white">{title}</h2>}
          {count && <span className="text-sm text-zinc-500">{count} titles</span>}
        </div>
      )}

      <div className={POSTER_GRID}>
        {movies.map((movie, i) => {
          const name = movie.title || movie.original_title || movie.name;
          const year = (movie.release_date || movie.first_air_date || "").slice(0, 4);
          return (
            <PosterCard
              key={`${movie.id}-${name}`}
              href={`/${platform}details/${movie.id}`}
              title={name}
              image={
                movie.poster_path
                  ? getTMDBImageUrl(movie.poster_path, IMAGE_CONFIG.SIZES.POSTER.SMALL)
                  : null
              }
              meta={year}
              rating={movie.vote_average || null}
              index={i % 20}
              badge={
                isRecent(movie) ? (
                  <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                    New
                  </span>
                ) : null
              }
            />
          );
        })}
      </div>

      {isLoadingMore && (
        <div className={`${POSTER_GRID} mt-7`} aria-busy="true" aria-label="Loading more titles">
          {Array.from({ length: 12 }).map((_, i) => (
            <PosterSkeleton key={`more-${i}`} />
          ))}
        </div>
      )}
    </div>
  );
}
