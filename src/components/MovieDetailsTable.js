import React from "react";
import { Section } from "./ui/Shelf";

const MovieDetailsTable = ({ movie, tvShow }) => {
  const isTVShow = !!tvShow;
  const data = isTVShow ? tvShow : movie;

  const formatCurrency = (amount) => {
    if (!amount || amount === 0) return "N/A";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatList = (arr, key, max = 3) => {
    if (!arr || arr.length === 0) return "N/A";
    return arr.slice(0, max).map((i) => (key ? i[key] : i)).join(", ");
  };

  const rows = isTVShow
    ? [
        { label: "Status", value: data.status || "N/A" },
        { label: "Seasons", value: data.number_of_seasons || "N/A" },
        { label: "Episodes", value: data.number_of_episodes || "N/A" },
        { label: "Episode Runtime", value: data.duration || "N/A" },
        { label: "First Aired", value: formatDate(data.first_air_date) },
        { label: "Last Aired", value: formatDate(data.last_air_date) },
        { label: "Networks", value: formatList(data.networks, "name") },
        { label: "Production", value: formatList(data.production_companies, "name") },
        { label: "Languages", value: formatList(data.spoken_languages, "english_name") || data.original_language?.toUpperCase() || "N/A" },
        { label: "Score", value: data.vote_average ? `${data.vote_average.toFixed(1)} / 10` : "N/A" },
        { label: "Type", value: data.type || "N/A" },
        { label: "In Production", value: data.in_production ? "Yes" : "No" },
      ]
    : [
        { label: "Runtime", value: data.duration || "N/A" },
        { label: "Release Date", value: formatDate(data.release_date) },
        { label: "Budget", value: formatCurrency(data.budget) },
        { label: "Revenue", value: formatCurrency(data.revenue) },
        { label: "Production", value: formatList(data.production_companies, "name") },
        { label: "Languages", value: formatList(data.spoken_languages, "english_name") || data.original_language?.toUpperCase() || "N/A" },
        { label: "Score", value: data.vote_average ? `${data.vote_average.toFixed(1)} / 10` : "N/A" },
        { label: "Votes", value: data.vote_count ? data.vote_count.toLocaleString() : "N/A" },
      ];

  const filteredRows = rows.filter((r) => r.value !== "N/A");

  if (filteredRows.length === 0) return null;

  // The first facts carry the most weight; show them large, the rest as a list.
  const featured = filteredRows.slice(0, 4);
  const rest = filteredRows.slice(4);

  return (
    <Section title={isTVShow ? "Series Details" : "Film Details"} id="details-heading">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {featured.map((row) => (
          <div
            key={row.label}
            className="rounded-xl bg-surface px-5 py-5 ring-1 ring-inset ring-white/[0.06]"
          >
            <dt className="text-[13px] text-zinc-500">{row.label}</dt>
            <dd className="mt-2 text-lg font-semibold leading-snug tracking-tight text-white tabular-nums md:text-xl">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      {rest.length > 0 && (
        <dl className="mt-8 grid gap-x-12 gap-y-5 sm:grid-cols-2">
          {rest.map((row) => (
            <div key={row.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-4 text-sm">
              <dt className="text-zinc-500">{row.label}</dt>
              <dd className="font-medium leading-snug text-zinc-100">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Section>
  );
};

export default MovieDetailsTable;
