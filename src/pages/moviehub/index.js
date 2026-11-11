import { useState, useEffect, useCallback } from "react";
import tmdbApi from "../../services/tmdbApi";
import { Header, MovieGridLayout } from "@/components";
import Head from "next/head";
import { IconCalendarEvent, IconFlame, IconPlayerPlay, IconStar } from "@tabler/icons-react";
import PageIntro from "@/components/ui/PageIntro";
import SegmentedTabs from "@/components/ui/SegmentedTabs";

const TABS = [
  {
    id: "upcoming",
    label: "Upcoming",
    description: "Coming soon to theaters near you",
    icon: IconCalendarEvent,
  },
  {
    id: "top_rated",
    label: "Top Rated",
    description: "Critically acclaimed and audience favorites",
    icon: IconStar,
  },
  {
    id: "popular",
    label: "Popular",
    description: "What everyone's watching right now",
    icon: IconFlame,
  },
  {
    id: "now_playing",
    label: "Now Playing",
    description: "In theaters this week",
    icon: IconPlayerPlay,
  },
];

export default function MovieHub() {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const activeTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  useEffect(() => {
    setCurrentPage(1);
    setMovies([]);
    setHasMore(true);
    fetchMovies(activeTab, 1);
  }, [activeTab]);

  const fetchMovies = async (category, page = 1, append = false) => {
    try {
      if (page === 1) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      if (!process.env.NEXT_PUBLIC_MOVIE_API_KEY) {
        throw new Error("TMDB API key is missing. Please add NEXT_PUBLIC_MOVIE_API_KEY to your .env.local file");
      }

      const data = await tmdbApi.getMoviesByCategory(category, page);

      if (data && data.length > 0) {
        if (append) setMovies((prev) => [...prev, ...data]);
        else setMovies(data);
        setHasMore(data.length === 20);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Error fetching movies:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  const loadMore = useCallback(async () => {
    if (!isLoadingMore && hasMore) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      await fetchMovies(activeTab, nextPage, true);
    }
  }, [currentPage, isLoadingMore, hasMore, activeTab]);

  const handleScroll = useCallback(() => {
    if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 500) {
      loadMore();
    }
  }, [loadMore]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  return (
    <>
      <Head>
        <title>Movie Hub - {activeTabConfig.label} Movies | Veflix</title>
        <meta name="description" content={`${activeTabConfig.description} - Explore movies on Veflix.`} />
        <meta name="keywords" content="movies, upcoming movies, top rated movies, popular movies, now playing, Veflix" />
        <meta property="og:title" content={`Movie Hub - ${activeTabConfig.label} | Veflix`} />
        <meta property="og:description" content={activeTabConfig.description} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`Movies - ${activeTabConfig.label} | Veflix`} />
        <meta name="twitter:description" content={activeTabConfig.description} />
      </Head>

      <div className="min-h-screen bg-background text-white">
        <Header />

        <PageIntro
          title="Movies"
          description={activeTabConfig.description}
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
        />

        {/* Category switcher, sticky under the header */}
        <div className="sticky top-16 z-30 border-b border-white/[0.06] bg-background/85 backdrop-blur-md">
          <div className="shell py-3">
            <SegmentedTabs
              label="Movie categories"
              tabs={TABS}
              active={activeTab}
              onChange={setActiveTab}
              className="w-fit"
            />
          </div>
        </div>

        {/* Content */}
        <div className="shell pb-28 pt-8 md:pt-10">
          <MovieGridLayout
            movies={movies}
            isLoading={isLoading}
            error={error}
            isLoadingMore={isLoadingMore}
            platform="movie"
          />
        </div>
      </div>
    </>
  );
}
