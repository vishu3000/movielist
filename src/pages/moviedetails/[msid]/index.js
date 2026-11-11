import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Head from "next/head";
import { IconMovieOff } from "@tabler/icons-react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import StateMessage, { btnPrimary } from "@/components/ui/StateMessage";
import TMDBApi from "../../../services/tmdbApi";
import {
  Header,
  Cast,
  TrailerModal,
  StreamingProviders,
  MoreLikeThis,
  MovieHero,
  MovieDetailsTable,
} from "../../../components";

const MovieDetails = () => {
  const router = useRouter();
  const { msid } = router.query;
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isTrailerModalOpen, setIsTrailerModalOpen] = useState(false);

  const handleTrailerClick = () => {
    setIsTrailerModalOpen(true);
    fetch("/api/trailerHistory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tmdbId: String(movie.id),
        mediaType: "movie",
        title: movie.title,
        poster: movie.poster ?? null,
      }),
    }).catch(() => {});
  };

  useEffect(() => {
    const fetchMovie = async () => {
      if (!msid) return;
      setLoading(true);
      setError(null);
      try {
        const movieData = await TMDBApi.getMovieById(msid);
        if (movieData) setMovie(movieData);
        else setError("Movie not found");
      } catch (err) {
        console.error("Error fetching movie:", err);
        setError("Failed to load movie data");
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
  }, [msid]);

  if (loading) {
    return (
      <>
        <Head><title>Loading... | Veflix</title></Head>
        <PageSkeleton />
      </>
    );
  }

  if (error || !movie) {
    return (
      <>
        <Head>
          <title>Movie Not Found | Veflix</title>
          <meta name="description" content="The requested movie could not be found." />
        </Head>
        <div className="min-h-screen bg-background">
          <Header />
          <div className="shell pt-36">
            <StateMessage icon={IconMovieOff} title={error || "Movie not found"} body="It may have been removed, or the link is wrong.">
              <button onClick={() => router.push("/")} className={btnPrimary}>
                Back to Home
              </button>
            </StateMessage>
          </div>
        </div>
      </>
    );
  }

  const generateMovieSchema = (movie) => {
    if (!movie) return null;
    return {
      "@context": "https://schema.org",
      "@type": "Movie",
      name: movie.title,
      description: movie.overview,
      image: movie.poster_path ? `https://image.tmdb.org/t/p/original${movie.poster_path}` : null,
      datePublished: movie.release_date,
      duration: movie.runtime ? `PT${movie.runtime}M` : null,
      genre: movie.genres?.map((genre) => genre.name) || [],
      aggregateRating: movie.vote_average
        ? { "@type": "AggregateRating", ratingValue: movie.vote_average, ratingCount: movie.vote_count, bestRating: 10, worstRating: 0 }
        : null,
      director: movie.crew?.filter((p) => p.job === "Director").map((p) => ({ "@type": "Person", name: p.name })) || [],
      actor: movie.cast?.slice(0, 10).map((p) => ({ "@type": "Person", name: p.name, url: `/person/${p.id}` })) || [],
      productionCompany: movie.production_companies?.map((c) => ({ "@type": "Organization", name: c.name })) || [],
      countryOfOrigin: movie.production_countries?.map((c) => c.name) || [],
      language: movie.spoken_languages?.map((l) => l.name) || [],
      contentRating: movie.adult ? "R" : "PG",
      url: `/moviedetails/${movie.id}`,
    };
  };

  return (
    <>
      <Head>
        <title>{movie.title} ({movie.release_date?.split("-")[0]}) | Veflix</title>
        <meta name="description" content={`${movie.overview || `Watch ${movie.title} online.`} ${movie.runtime ? `Runtime: ${movie.runtime} minutes.` : ""} ${movie.vote_average ? `Rating: ${movie.vote_average}/10.` : ""}`} />
        <meta name="keywords" content={`${movie.title}, movie, ${movie.genres?.map((g) => g.name).join(", ") || ""}, streaming, Veflix`} />
        <meta property="og:title" content={`${movie.title} (${movie.release_date?.split("-")[0]}) | Veflix`} />
        <meta property="og:description" content={movie.overview || `Watch ${movie.title} online.`} />
        <meta property="og:type" content="video.movie" />
        {movie.poster_path && <meta property="og:image" content={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${movie.title} (${movie.release_date?.split("-")[0]}) | Veflix`} />
        <meta name="twitter:description" content={movie.overview || `Watch ${movie.title} online.`} />
        {movie && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(generateMovieSchema(movie)) }}
          />
        )}
      </Head>

      <div className="min-h-screen bg-background">
        <Header />

        <MovieHero movie={movie} onTrailerClick={handleTrailerClick} />

        {/* Cast */}
        {movie.cast?.length > 0 && (
          <Cast cast={movie.cast} />
        )}

        {/* Details */}
        <MovieDetailsTable movie={movie} />

        {/* Streaming Providers */}
        {movie.streamingProviders?.available && (
          <>
            <StreamingProviders streamingProviders={movie.streamingProviders} />
          </>
        )}

        {/* More Like This */}
        {movie.moreLikeThis?.length > 0 && (
          <>
            <MoreLikeThis movies={movie.moreLikeThis} />
          </>
        )}

        <div className="pb-24" />

        <TrailerModal
          isOpen={isTrailerModalOpen}
          onClose={() => setIsTrailerModalOpen(false)}
          trailerUrl={movie?.trailer}
          movieTitle={movie?.title}
          onCompleted={() => {
            fetch("/api/trailerHistory", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ tmdbId: String(movie.id), mediaType: "movie" }),
            }).catch(() => {});
          }}
        />
      </div>
    </>
  );
};

export default MovieDetails;
