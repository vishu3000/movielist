import { useState, useEffect, useCallback } from "react";
import { IconDeviceTv, IconMovie, IconSearch } from "@tabler/icons-react";
import PosterCard, { PosterSkeleton, POSTER_GRID } from "@/components/ui/PosterCard";
import SegmentedTabs from "@/components/ui/SegmentedTabs";
import StateMessage, { btnPrimary, btnGhost } from "@/components/ui/StateMessage";
import { useRouter } from "next/router";
import Head from "next/head";
import tmdbApi from "../services/tmdbApi";
import Header from "../components/Header";

export default function SearchResults() {
  const router = useRouter();
  const { q: query, type: searchType = "multi" } = router.query;
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentType, setCurrentType] = useState(searchType);

  const performSearch = useCallback(async () => {
    if (!query) return;

    setIsLoading(true);
    try {
      let searchResults = [];

      if (currentType === "multi") {
        searchResults = await tmdbApi.multiSearch(query);
        // Filter out people and only show movies and TV shows
        searchResults = searchResults.filter(
          (item) => item.media_type === "movie" || item.media_type === "tv"
        );
      } else if (currentType === "movie") {
        searchResults = await tmdbApi.searchMovies(query);
        searchResults = searchResults.map((item) => ({
          ...item,
          media_type: "movie",
        }));
      } else if (currentType === "tv") {
        searchResults = await tmdbApi.searchTVShows(query);
        searchResults = searchResults.map((item) => ({
          ...item,
          media_type: "tv",
        }));
      }

      setResults(searchResults);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query, currentType]);

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [performSearch]);

  const handleTypeChange = (type) => {
    setCurrentType(type);
    router.push(`/search?q=${encodeURIComponent(query)}&type=${type}`);
  };

  const handleResultClick = (result) => {
    if (result.media_type === "tv") {
      router.push(`/tvdetails/${result.id}`);
    } else {
      router.push(`/moviedetails/${result.id}`);
    }
  };

  // Generate JSON-LD schema for search results
  const generateSearchResultsSchema = (query, results, searchType) => {
    const schema = {
      "@context": "https://schema.org",
      "@type": "SearchResultsPage",
      name: `Search Results for "${query}"`,
      description: `Search results for "${query}" in ${
        searchType === "movie"
          ? "movies"
          : searchType === "tv"
          ? "TV shows"
          : "movies and TV shows"
      }`,
      url: `/search?q=${encodeURIComponent(query)}&type=${searchType}`,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: results.length,
        itemListElement: results.slice(0, 10).map((result, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": result.media_type === "movie" ? "Movie" : "TVSeries",
            name: result.title || result.name,
            description: result.overview,
            image: result.poster_path
              ? `https://image.tmdb.org/t/p/w500${result.poster_path}`
              : null,
            datePublished: result.release_date || result.first_air_date,
            url:
              result.media_type === "movie"
                ? `/moviedetails/${result.id}`
                : `/tvdetails/${result.id}`,
          },
        })),
      },
    };

    return schema;
  };

  if (!query) {
    return (
      <>
        <Head>
          <title>Search - Veflix</title>
        </Head>
        <div className="min-h-screen bg-background">
          <Header />
          <section className="shell pb-28 pt-28 md:pt-36">
            <h1 className="mb-8 text-4xl font-extrabold tracking-tight text-white md:text-6xl">Search</h1>
            <StateMessage
              icon={IconSearch}
              title="Search movies and TV shows"
              body="Use the search button in the header to find a title."
            />
          </section>
        </div>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Search Results for &quot;{query}&quot; - Veflix</title>
        {/* JSON-LD Search Results Schema */}
        {query && results.length > 0 && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                generateSearchResultsSchema(query, results, currentType)
              ),
            }}
          />
        )}
      </Head>
      <div className="min-h-screen bg-background">
        <Header />

        <section className="shell pb-6 pt-28 md:pt-36">
          <p className="mb-2 text-sm text-zinc-500">Search results for</p>
          <h1 className="text-4xl font-extrabold leading-[1.02] tracking-tight text-white text-balance break-words md:text-6xl">
            &ldquo;{query}&rdquo;
          </h1>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <SegmentedTabs
              label="Result type"
              tabs={[
                { id: "multi", label: "All" },
                { id: "movie", label: "Movies", icon: IconMovie },
                { id: "tv", label: "TV Shows", icon: IconDeviceTv },
              ]}
              active={currentType}
              onChange={handleTypeChange}
              className="w-fit"
            />
            {!isLoading && results.length > 0 && (
              <p className="text-sm tabular-nums text-zinc-500" aria-live="polite">
                {results.length} result{results.length !== 1 ? "s" : ""}
              </p>
            )}
          </div>
        </section>

        {/* Results */}
        <section className="shell pb-28 pt-4" aria-label="Results">
          {isLoading ? (
            <div className={POSTER_GRID} aria-busy="true" aria-label="Searching">
              {Array.from({ length: 12 }).map((_, i) => (
                <PosterSkeleton key={i} />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className={POSTER_GRID}>
              {results.map((result, i) => {
                const year = result.release_date
                  ? new Date(result.release_date).getFullYear()
                  : result.first_air_date
                  ? new Date(result.first_air_date).getFullYear()
                  : null;
                return (
                  <PosterCard
                    key={`${result.media_type}-${result.id}`}
                    onClick={() => handleResultClick(result)}
                    title={result.title || result.name}
                    image={result.poster_path ? `https://image.tmdb.org/t/p/w342${result.poster_path}` : null}
                    meta={[result.media_type === "tv" ? "TV Show" : "Movie", year].filter(Boolean).join(", ")}
                    rating={result.vote_average || null}
                    index={i % 20}
                  />
                );
              })}
            </div>
          ) : (
            <StateMessage
              icon={IconSearch}
              title="No results found"
              body="Try adjusting your search terms or browse our categories instead."
            >
              <button onClick={() => router.push("/moviehub")} className={btnPrimary}>
                Browse Movies
              </button>
              <button onClick={() => router.push("/tvserieshub")} className={btnGhost}>
                Browse TV Shows
              </button>
            </StateMessage>
          )}
        </section>
      </div>
    </>
  );
}
