import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import { IconSearch, IconPhoto, IconStarFilled } from "@tabler/icons-react";
import tmdbApi from "../services/tmdbApi";

export default function SearchBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchType, setSearchType] = useState("multi"); // 'multi', 'movie', 'tv'
  const [validation, setValidation] = useState("");
  const searchRef = useRef(null);
  const router = useRouter();

  // Close search when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Search function with debouncing
  const performSearch = useCallback(async () => {
    if (!query.trim()) {
      return;
    }

    setIsLoading(true);
    try {
      let searchResults = [];

      if (searchType === "multi") {
        // Search both movies and TV shows
        const [movieResults, tvResults] = await Promise.all([
          tmdbApi.searchMovies(query),
          tmdbApi.searchTVShows(query),
        ]);

        // Combine and sort by popularity
        searchResults = [
          ...movieResults.map((item) => ({ ...item, media_type: "movie" })),
          ...tvResults.map((item) => ({ ...item, media_type: "tv" })),
        ].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      } else if (searchType === "movie") {
        searchResults = await tmdbApi.searchMovies(query);
      } else if (searchType === "tv") {
        searchResults = await tmdbApi.searchTVShows(query);
      }

      setResults(searchResults.slice(0, 10)); // Limit to 10 results
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query, searchType]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim().length >= 2) {
        performSearch();
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, searchType, performSearch]);

  const handleResultClick = (result) => {
    setIsOpen(false);
    setQuery("");

    if (result.media_type === "tv") {
      router.push(`/tvdetails/${result.id}`);
    } else {
      router.push(`/moviedetails/${result.id}`);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setValidation("Please enter at least 2 characters");
      setIsOpen(true);
      return;
    }
    setValidation("");
    router.push(`/search?q=${encodeURIComponent(trimmed)}&type=${searchType}`);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={searchRef}>
      {/* Search Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${
          isOpen ? "bg-white/10 text-white" : "text-zinc-300 hover:bg-white/5 hover:text-white"
        }`}
        aria-label="Search"
        aria-expanded={isOpen}
      >
        <IconSearch size={20} stroke={1.75} aria-hidden="true" />
      </button>

      {/* Search Dropdown */}
      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-white/10 bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
          <form onSubmit={handleSearchSubmit} className="p-3">
            <label htmlFor="header-search" className="sr-only">
              Search movies and TV shows
            </label>
            <div className="mb-3 flex items-center gap-2">
              <input
                id="header-search"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (validation) setValidation("");
                }}
                placeholder="Search movies, TV shows..."
                aria-invalid={validation ? "true" : undefined}
                className={`h-10 min-w-0 flex-1 rounded-lg border bg-background px-3 text-sm text-white placeholder:text-zinc-500 transition-colors ${
                  validation
                    ? "border-accent focus:border-accent"
                    : "border-white/10 focus:border-white/40"
                } focus:outline-none`}
                autoFocus
              />
              <button
                type="submit"
                className="h-10 rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98] cursor-pointer"
              >
                Search
              </button>
            </div>

            {validation && (
              <div
                className="-mt-1 mb-3 text-sm text-red-400"
                role="alert"
                aria-live="polite"
              >
                {validation}
              </div>
            )}

            {/* Search Type Tabs */}
            <div className="flex gap-1 rounded-lg bg-background p-1">
              {[
                { key: "multi", label: "All" },
                { key: "movie", label: "Movies" },
                { key: "tv", label: "TV Shows" },
              ].map((type) => (
                <button
                  key={type.key}
                  type="button"
                  onClick={() => setSearchType(type.key)}
                  aria-pressed={searchType === type.key}
                  className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                    searchType === type.key
                      ? "bg-surface-raised text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </form>

          {/* Search Results */}
          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="space-y-1 border-t border-white/[0.06] p-3" aria-busy="true" aria-label="Searching">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-1">
                    <div className="h-[60px] w-10 flex-shrink-0 rounded bg-white/[0.06] animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-2/3 rounded bg-white/[0.06] animate-pulse" />
                      <div className="h-3 w-1/3 rounded bg-white/[0.06] animate-pulse" />
                    </div>
                  </div>
                ))}
              </div>
            ) : results.length > 0 ? (
              <div className="border-t border-white/[0.06] p-1.5">
                {results.map((result) => (
                  <div
                    key={`${result.media_type}-${result.id}`}
                    onClick={() => handleResultClick(result)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-white/5"
                  >
                    <div className="h-[60px] w-10 flex-shrink-0 overflow-hidden rounded">
                      {result.poster_path ? (
                        <Image
                          src={`https://image.tmdb.org/t/p/w92${result.poster_path}`}
                          alt={result.title || result.name}
                          width={48}
                          height={72}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-surface-raised">
                          <IconPhoto size={18} stroke={1.5} className="text-zinc-600" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-medium text-white">
                        {result.title || result.name}
                      </h4>
                      <div className="mt-0.5 flex items-center gap-3 text-xs text-zinc-400">
                        <span>
                          {result.media_type === "tv" ? "TV Show" : "Movie"}
                        </span>
                        {result.release_date && (
                          <span className="tabular-nums">
                            {new Date(result.release_date).getFullYear()}
                          </span>
                        )}
                        {result.vote_average > 0 && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <IconStarFilled size={11} className="text-accent" aria-hidden="true" />
                            {result.vote_average.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : query.length >= 2 ? (
              <div className="border-t border-white/[0.06] p-6 text-center text-sm text-zinc-400">
                No results found for &quot;{query}&quot;
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
