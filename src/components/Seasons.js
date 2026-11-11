import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { IconChevronDown, IconCheck, IconPlayerPlayFilled } from "@tabler/icons-react";
import TMDBApi from "../services/tmdbApi";
import { Section } from "./ui/Shelf";

const Seasons = ({ tvShow, msid }) => {
  const [selectedSeason, setSelectedSeason] = useState(null);
  const [seasonDetails, setSeasonDetails] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [visibleEpisodes, setVisibleEpisodes] = useState(10);
  const [expandedEpisode, setExpandedEpisode] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (tvShow?.seasons?.length > 0) {
      setSelectedSeason(tvShow.seasons[0]);
    }
  }, [tvShow]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!selectedSeason || !msid) return;
    setSeasonDetails(null);
    setVisibleEpisodes(10);
    setExpandedEpisode(null);
    TMDBApi.getSeasonDetails(msid, selectedSeason.season_number)
      .then(setSeasonDetails)
      .catch(console.error);
  }, [selectedSeason, msid]);

  if (!tvShow?.seasons?.length) return null;

  const contentRating = tvShow.content_ratings?.results?.[0]?.rating || "TV-MA";

  const seasonPicker = (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsDropdownOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={isDropdownOpen}
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-surface px-4 text-sm font-medium text-white transition-colors hover:border-white/25 cursor-pointer"
      >
        {selectedSeason?.name || "Season 1"}
        <IconChevronDown
          size={16}
          stroke={2}
          className={`text-zinc-400 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isDropdownOpen && (
        <div
          role="listbox"
          className="absolute right-0 top-full z-[60] mt-2 max-h-80 min-w-[200px] overflow-y-auto rounded-xl border border-white/10 bg-surface p-1 shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
        >
          {tvShow.seasons.map((season) => {
            const isSel = selectedSeason?.id === season.id;
            return (
              <button
                key={season.id}
                role="option"
                aria-selected={isSel}
                onClick={() => { setSelectedSeason(season); setIsDropdownOpen(false); }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
                  isSel ? "bg-white/[0.06] font-semibold text-white" : "text-zinc-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {season.name}
                {isSel && <IconCheck size={15} stroke={2} className="text-accent" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <Section title="Episodes" id="episodes-heading" action={seasonPicker}>
      <div className="-mt-3 mb-6 flex items-center gap-2 text-sm text-zinc-500">
        <span className="rounded border border-white/15 px-1.5 py-px text-[11px] font-medium text-zinc-300">
          {contentRating}
        </span>
        {selectedSeason && <span>{selectedSeason.name}</span>}
        {seasonDetails?.episodes && (
          <span className="tabular-nums">{seasonDetails.episodes.length} episodes</span>
        )}
      </div>

      {/* Episodes */}
      {seasonDetails?.episodes ? (
        <ol className="grid gap-x-8 gap-y-2 lg:grid-cols-2">
          {seasonDetails.episodes.slice(0, visibleEpisodes).map((episode) => {
            const isExpanded = expandedEpisode === episode.id;
            return (
              <li key={episode.id}>
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedEpisode(isExpanded ? null : episode.id)}
                  className="group/ep flex w-full items-start gap-4 rounded-xl p-3 text-left transition-colors duration-200 hover:bg-white/[0.04] cursor-pointer"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video w-36 flex-shrink-0 overflow-hidden rounded-lg bg-surface ring-1 ring-inset ring-white/[0.06] md:w-44">
                    {episode.still_path ? (
                      <Image
                        src={`https://image.tmdb.org/t/p/w300${episode.still_path}`}
                        alt=""
                        fill
                        className="object-cover transition-transform duration-500 group-hover/ep:scale-[1.04]"
                        sizes="176px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-surface-raised">
                        <IconPlayerPlayFilled size={18} className="text-zinc-600" aria-hidden="true" />
                      </div>
                    )}
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-background/80 px-1.5 py-px text-[11px] font-semibold tabular-nums text-white backdrop-blur-sm">
                      E{episode.episode_number}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold leading-snug text-zinc-100 line-clamp-1 group-hover/ep:text-white">
                        {episode.name}
                      </h3>
                      {episode.runtime ? (
                        <span className="flex-shrink-0 pt-px text-xs tabular-nums text-zinc-500">
                          {episode.runtime}m
                        </span>
                      ) : null}
                    </div>
                    <p className={`mt-1 text-[13px] leading-relaxed text-zinc-400 ${isExpanded ? "" : "line-clamp-2"}`}>
                      {episode.overview || "No description available."}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      ) : selectedSeason ? (
        <div className="grid gap-x-8 gap-y-2 lg:grid-cols-2" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-start gap-4 p-3">
              <div className="aspect-video w-36 flex-shrink-0 rounded-lg bg-white/[0.05] animate-pulse md:w-44" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3 w-2/3 rounded bg-white/[0.05] animate-pulse" />
                <div className="h-3 w-full rounded bg-white/[0.04] animate-pulse" />
                <div className="h-3 w-3/4 rounded bg-white/[0.04] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {seasonDetails?.episodes && visibleEpisodes < seasonDetails.episodes.length && (
        <div className="mt-6 flex">
          <button
            onClick={(e) => { e.stopPropagation(); setVisibleEpisodes((v) => v + 10); }}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-white/30 hover:bg-white/5 cursor-pointer"
          >
            <IconChevronDown size={16} stroke={2} aria-hidden="true" />
            Show more episodes
          </button>
        </div>
      )}
    </Section>
  );
};

export default Seasons;
