import React from "react";
import Link from "next/link";
import { IconChevronRight, IconMovieOff } from "@tabler/icons-react";
import { IMAGE_CONFIG, getTMDBImageUrl } from "../../config/imageConfig";
import Shelf, { Section } from "./ui/Shelf";
import PosterCard from "./ui/PosterCard";
import StateMessage from "./ui/StateMessage";

const KnownFor = ({ knownWorks, personId }) => {
  if (!knownWorks || knownWorks.length === 0) {
    return (
      <Section title="Known For" id="known-for-heading">
        <StateMessage icon={IconMovieOff} title="No known works found" />
      </Section>
    );
  }

  return (
    <Shelf
      title="Known For"
      id="known-for-heading"
      action={
        <Link
          href={`/person/featuring?id=${personId}`}
          className="flex items-center gap-0.5 rounded-md text-sm font-medium text-zinc-400 transition-colors hover:text-white"
        >
          See all
          <IconChevronRight size={14} stroke={2} aria-hidden="true" />
        </Link>
      }
    >
      {knownWorks.slice(0, 20).map((work, index) => (
        <div key={`${work.id}-${index}`} className="w-36 flex-shrink-0 snap-start md:w-44">
          <PosterCard
            href={`/${work.media_type === "movie" ? "moviedetails" : "tvdetails"}/${work.id}`}
            title={work.title || work.name}
            image={
              work.poster_path
                ? getTMDBImageUrl(work.poster_path, IMAGE_CONFIG.SIZES.POSTER.MEDIUM)
                : null
            }
            meta={work.character || (work.media_type === "movie" ? "Movie" : "TV")}
            sizes="176px"
            index={index}
          />
        </div>
      ))}
    </Shelf>
  );
};

export default KnownFor;
