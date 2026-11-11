import { useState, useEffect, useCallback } from "react";
import tmdbApi from "../../services/tmdbApi";
import { Header, MovieGridLayout } from "@/components";
import { useRouter } from "next/router";
import Head from "next/head";
import { IconCalendarEvent, IconChevronRight, IconFlame, IconPlayerPlay, IconStar } from "@tabler/icons-react";
import PageIntro from "@/components/ui/PageIntro";
import SegmentedTabs from "@/components/ui/SegmentedTabs";

const CATEGORY_CONFIG = {
  popular: {
    label: "Popular",
    description: "What everyone's watching right now",
    icon: IconFlame,
  },
  top_rated: {
    label: "Top Rated",
    description: "Critically acclaimed and audience favorites",
    icon: IconStar,
  },
  upcoming: {
    label: "Upcoming",
    description: "Coming soon to theaters near you",
    icon: IconCalendarEvent,
  },
  now_playing: {
    label: "Now Playing",
    description: "In theaters this week",
    icon: IconPlayerPlay,
  },
};

const PLATFORM_LABELS = { movie: "Movies", tv: "TV Shows" };

export default function MovieList() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const router = useRouter();
  const { query } = router;
  const category = query.category || "popular";
  const platform = query.platform || "movie";

  const activeConfig = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.popular;

  useEffect(() => {
    const pageFromUrl = parseInt(query.page) || 1;
    setCurrentPage(pageFromUrl);
    setMovies([]);
    setHasMore(true);
  }, [category, query.page]);

  const fetchMovies = useCallback(
    async (page = 1, append = false) => {
      try {
        if (page === 1) setIsLoading(true);
        else setIsLoadingMore(true);
        setError(null);

        if (!process.env.NEXT_PUBLIC_MOVIE_API_KEY) {
          throw new Error("TMDB API key is missing.");
        }

        const data = await tmdbApi.getMoviesByCategory(category, page, platform);

        if (data && data.length > 0) {
          if (append) setMovies((prev) => [...prev, ...data]);
          else setMovies(data);
          setHasMore(data.length === 20);
        } else {
          setHasMore(false);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [category, platform]
  );

  useEffect(() => {
    if (currentPage === 1) fetchMovies();
  }, [currentPage, fetchMovies]);

  const loadMore = useCallback(async () => {
    if (!isLoadingMore && hasMore) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      await fetchMovies(nextPage, true);
    }
  }, [currentPage, isLoadingMore, hasMore, fetchMovies]);

  const handleScroll = useCallback(() => {
    if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 500) {
      loadMore();
    }
  }, [loadMore]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const handleCategoryChange = (cat) => {
    router.push({ pathname: router.pathname, query: { ...query, category: cat, page: 1 } }, undefined, { shallow: true });
  };

  const platformLabel = PLATFORM_LABELS[platform] || "Movies";
  const pageTitle = `${activeConfig.label} ${platformLabel}`;
  const description = `${activeConfig.description} - Browse ${pageTitle.toLowerCase()} on Veflix.`;

  const generateMovieListSchema = () => ({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: pageTitle,
    description,
    url: `/movielist?category=${category}&platform=${platform}`,
    numberOfItems: movies.length,
    itemListElement: movies.slice(0, 20).map((movie, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": platform === "tv" ? "TVSeries" : "Movie",
        name: movie.title || movie.name,
        description: movie.overview,
        image: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : null,
        datePublished: movie.release_date || movie.first_air_date,
        aggregateRating: movie.vote_average
          ? { "@type": "AggregateRating", ratingValue: movie.vote_average, bestRating: 10, worstRating: 0 }
          : null,
        url: platform === "tv" ? `/tvdetails/${movie.id}` : `/moviedetails/${movie.id}`,
      },
    })),
  });

  return (
    <>
      <Head>
        <title>{pageTitle} | Veflix</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={`${pageTitle.toLowerCase()}, movies, streaming, entertainment, Veflix`} />
        <meta property="og:title" content={`${pageTitle} | Veflix`} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        {movies.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(generateMovieListSchema()) }}
          />
        )}
      </Head>

      <div className="min-h-screen bg-background text-white">
        <Header />

        <PageIntro
          title={pageTitle}
          description={activeConfig.description}
          backdrop={
            movies[0]?.backdrop_path
              ? `https://image.tmdb.org/t/p/w1280${movies[0].backdrop_path}`
              : null
          }
          aside={
            movies.length > 0 && !isLoading ? (
              <span className="tabular-nums">{movies.length}+ titles</span>
            ) : null
          }
          breadcrumb={
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500">
              <button
                onClick={() => router.push("/")}
                className="transition-colors hover:text-white cursor-pointer"
              >
                Home
              </button>
              <IconChevronRight size={12} stroke={2} aria-hidden="true" />
              <span className="text-zinc-300">{platformLabel}</span>
            </nav>
          }
        />

        {/* Category switcher, sticky under the header */}
        <div className="sticky top-16 z-30 border-b border-white/[0.06] bg-background/85 backdrop-blur-md">
          <div className="shell py-3">
            <SegmentedTabs
              label="Categories"
              tabs={Object.entries(CATEGORY_CONFIG).map(([id, c]) => ({ id, label: c.label, icon: c.icon }))}
              active={category}
              onChange={handleCategoryChange}
              className="w-fit"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="shell pb-28 pt-8 md:pt-10">
          <MovieGridLayout
            movies={movies}
            isLoading={isLoading}
            error={error}
            isLoadingMore={isLoadingMore}
            platform={platform}
          />
        </div>
      </div>
    </>
  );
}
