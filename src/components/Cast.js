import Image from "next/image";
import Link from "next/link";
import Shelf from "./ui/Shelf";

const Cast = ({ cast }) => {
  if (!cast || cast.length === 0) return null;

  return (
    <Shelf title="Cast" id="cast-heading" step={300}>
      {cast.map((actor, index) => (
        <Link
          href={`/person?id=${actor.id}`}
          key={actor.id || index}
          className="group/person w-32 flex-shrink-0 snap-start rounded-xl md:w-36"
        >
          <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-surface ring-1 ring-inset ring-white/[0.06] transition-[box-shadow,transform] duration-300 group-hover/person:-translate-y-1 group-hover/person:ring-white/25">
            {actor.profileImage ? (
              <Image
                src={actor.profileImage}
                alt={actor.name}
                fill
                sizes="144px"
                className="object-cover object-top grayscale-[35%] transition-[filter,transform] duration-500 group-hover/person:scale-[1.04] group-hover/person:grayscale-0"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-surface-raised">
                <span className="text-3xl font-bold text-zinc-500">
                  {actor.name?.charAt(0) || "?"}
                </span>
              </div>
            )}
          </div>
          <p className="mt-2.5 px-0.5 text-[13px] font-medium leading-snug text-zinc-100 line-clamp-1 group-hover/person:text-white">
            {actor.name}
          </p>
          {actor.character && (
            <p className="px-0.5 text-[12px] leading-snug text-zinc-500 line-clamp-1">
              {actor.character}
            </p>
          )}
        </Link>
      ))}
    </Shelf>
  );
};

export default Cast;
