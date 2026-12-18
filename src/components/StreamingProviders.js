import React, { useState } from "react";
import { IconExternalLink, IconDeviceTv, IconShoppingBag, IconTicket, IconWorld } from "@tabler/icons-react";
import tmdbApi from "../services/tmdbApi";
import { Section } from "./ui/Shelf";
import SafeImage from "@/components/ui/SafeImage";

const StreamingProviders = ({ streamingProviders, region = "IN" }) => {
  const [selectedRegion, setSelectedRegion] = useState(region);

  // Get available regions
  const availableRegions =
    tmdbApi.getAvailableStreamingRegions(streamingProviders);

  // Get providers for selected region
  const regionProviders = tmdbApi.getStreamingProvidersForRegion(
    streamingProviders,
    selectedRegion
  );

  const attribution = (text) => (
    <p className="mt-8 border-t border-white/[0.06] pt-4 text-xs text-zinc-500">{text}</p>
  );

  if (!regionProviders.available) {
    return (
      <Section title="Where to Watch" id="watch-heading">
        <p className="text-sm text-zinc-400">Streaming information not available for this movie.</p>
        {attribution(streamingProviders?.attribution || "Powered by JustWatch")}
      </Section>
    );
  }

  const regionNames = {
    US: "United States",
    GB: "United Kingdom",
    CA: "Canada",
    AU: "Australia",
    DE: "Germany",
    FR: "France",
    ES: "Spain",
    IT: "Italy",
    JP: "Japan",
    IN: "India",
    BR: "Brazil",
    MX: "Mexico",
    // Add more regions as needed
  };

  // Only proceed if the selected region is in our supported regions
  if (!regionNames[selectedRegion]) {
    return (
      <Section title="Where to Watch" id="watch-heading">
        <p className="text-sm text-zinc-400">
          Region &quot;{selectedRegion}&quot; is not supported for streaming information.
        </p>
        {attribution(streamingProviders?.attribution || "Powered by JustWatch")}
      </Section>
    );
  }

  // Get the maximum number of providers across all columns
  const maxProviders = Math.max(
    regionProviders.streaming.length,
    regionProviders.buy.length,
    regionProviders.rent.length
  );

  const groups = [
    { key: "streaming", label: "Stream", Icon: IconDeviceTv, items: regionProviders.streaming },
    { key: "buy", label: "Purchase", Icon: IconShoppingBag, items: regionProviders.buy },
    { key: "rent", label: "Rent", Icon: IconTicket, items: regionProviders.rent },
  ];

  const regionSelect =
    availableRegions.length > 1 ? (
      <label className="flex items-center gap-2 text-sm text-zinc-400">
        <IconWorld size={16} stroke={1.75} aria-hidden="true" />
        <span className="sr-only">Region</span>
        <select
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
          className="h-9 rounded-lg border border-white/10 bg-surface px-3 text-sm text-white focus:border-white/40 focus:outline-none cursor-pointer"
        >
          {availableRegions
            .filter((regionCode) => regionNames[regionCode])
            .map((regionCode) => (
              <option key={regionCode} value={regionCode}>
                {regionNames[regionCode]}
              </option>
            ))}
        </select>
      </label>
    ) : null;

  return (
    <Section title="Where to Watch" id="watch-heading" action={regionSelect}>
      {maxProviders > 0 ? (
        <div className="grid gap-8 md:grid-cols-3 md:gap-6">
          {groups.map(({ key, label, Icon, items }) => (
            <div key={key}>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-300">
                <Icon size={16} stroke={1.75} className="text-zinc-500" aria-hidden="true" />
                {label}
              </h3>
              {items.length > 0 ? (
                <ul className="space-y-2">
                  {items.map((provider) => (
                    <li
                      key={provider.id}
                      className="flex items-center gap-3 rounded-xl bg-surface p-2.5 ring-1 ring-inset ring-white/[0.06]"
                    >
                      <SafeImage
                        src={provider.logo}
                        alt=""
                        width={36}
                        height={36}
                        className="flex-shrink-0 rounded-lg"
                        fallback={
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-surface-raised text-sm font-semibold text-zinc-400"
                          >
                            {provider.name?.charAt(0) || "?"}
                          </span>
                        }
                      />
                      <span className="text-sm font-medium text-zinc-100">{provider.name}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl border border-dashed border-white/10 px-4 py-5 text-sm text-zinc-500">
                  Not available for this region
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-zinc-400">Not available for this region</p>
      )}

      {/* JustWatch Link */}
      {regionProviders.link && (
        <a
          href={regionProviders.link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-zinc-300 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60"
        >
          View more details on JustWatch
          <IconExternalLink size={15} stroke={1.75} aria-hidden="true" />
        </a>
      )}

      {/* Attribution */}
      {attribution(regionProviders.attribution)}
    </Section>
  );
};

export default StreamingProviders;
