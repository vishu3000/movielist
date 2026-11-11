import { useState, useEffect, useCallback } from "react";
import tmdbApi from "../../services/tmdbApi";
import { Header, MovieGridLayout } from "@/components";
import Head from "next/head";
import { IconClock, IconDeviceTv, IconFlame, IconStar } from "@tabler/icons-react";
import PageIntro from "@/components/ui/PageIntro";
import SegmentedTabs from "@/components/ui/SegmentedTabs";

const TABS = [
  {
    id: "airing_today",
    label: "Airing Today",
    description: "Fresh episodes on air right now",
    icon: IconClock,
  },
  {
    id: "top_rated",
    label: "Top Rated",
    description: "The highest-rated shows of all time",
    icon: IconStar,
  },
  {
    id: "popular",
    label: "Popular",
    description: "Everyone's talking about these shows",
    icon: IconFlame,
  },
  {
    id: "on_the_air",
    label: "On The Air",
    description: "Currently running series",
    icon: IconDeviceTv,
  },
];

export default function TVSeriesHub() {
  const [activeTab, setActiveTab] = useState("airing_today");
  const [tvShows, setTvShows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const activeTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  useEffect(() => {
    setCurrentPage(1);
    setTvShows([]);
    setHasMore(true);
    fetchTVShows(activeTab, 1);
  }, [activeTab]);

  const fetchTVShows = async (category, page = 1, append = false) => {
    try {
      if (page === 1) setIsLoading(true);
      else setIsLoadingMore(true);
      setError(null);

      if (!process.env.NEXT_PUBLIC_MOVIE_API_KEY) {
        throw new Error("TMDB API key is missing. Please add NEXT_PUBLIC_MOVIE_API_KEY to your .env.local file");
      }

      const data = await tmdbApi.getTVShowsByCategory(category, page, "tv");

      if (data && data.length > 0) {
        if (append) setTvShows((prev) => [...prev, ...data]);
        else setTvShows(data);
        setHasMore(data.length === 20);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Error fetching TV shows:", err);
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
      await fetchTVShows(activeTab, nextPage, true);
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
        <title>TV Series Hub - {activeTabConfig.label} Shows | Veflix</title>
        <meta name="description" content={`${activeTabConfig.description} - Discover TV series on Veflix.`} />
        <meta name="keywords" content="TV shows, TV series, airing today, top rated TV shows, popular TV series, on air, Veflix" />
        <meta property="og:title" content={`TV Series Hub - ${activeTabConfig.label} | Veflix`} />
        <meta property="og:description" content={activeTabConfig.description} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`TV Series - ${activeTabConfig.label} | Veflix`} />
        <meta name="twitter:description" content={activeTabConfig.description} />
      </Head>

      <div className="min-h-screen bg-background text-white">
        <Header />

        <PageIntro
          title="TV Series"
          description={activeTabConfig.description}
          backdrop={
            tvShows[0]?.backdrop_path
              ? `https://image.tmdb.org/t/p/w1280${tvShows[0].backdrop_path}`
              : null
          }
          aside={
            tvShows.length > 0 && !isLoading ? (
              <span className="tabular-nums">{tvShows.length}+ titles</span>
            ) : null
          }
        />

        {/* Category switcher, sticky under the header */}
        <div className="sticky top-16 z-30 border-b border-white/[0.06] bg-background/85 backdrop-blur-md">
          <div className="shell py-3">
            <SegmentedTabs
              label="TV categories"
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
            movies={tvShows}
            isLoading={isLoading}
            error={error}
            isLoadingMore={isLoadingMore}
            platform="tv"
          />
        </div>
      </div>
    </>
  );
}
