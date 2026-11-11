import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import Head from "next/head";
import { Header } from "../../../components";
import { getTMDBImageUrl, IMAGE_CONFIG } from "../../../../config/imageConfig";
import { useRouter } from "next/router";
import tmdbApi from "../../../services/tmdbApi";
import { IconChevronRight, IconMovieOff, IconUser } from "@tabler/icons-react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import PosterCard, { POSTER_GRID } from "@/components/ui/PosterCard";
import StateMessage from "@/components/ui/StateMessage";

export default function PersonFeaturingPage() {
  const router = useRouter();
  const { id } = router.query;

  const [personData, setPersonData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    tmdbApi.getPersonById(id).then((data) => {
      setPersonData(data);
      setIsLoading(false);
    });
  }, [id]);

  if (isLoading || !personData) {
    return (
      <>
        <Head>
          <title>Loading... | Veflix</title>
        </Head>
        <PageSkeleton variant="person" />
      </>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return "Unknown";
    return new Date(dateString).getFullYear();
  };

  const getMediaTypeLabel = (mediaType) => {
    return mediaType === "movie" ? "Movie" : "TV Show";
  };

  const getWorkLink = (work) => {
    if (work.media_type === "movie") {
      return `/moviedetails/${work.id}`;
    } else {
      return `/tvdetails/${work.id}`;
    }
  };

  return (
    <>
      <Head>
        <title>{personData.name} - Filmography & Works | Veflix</title>
        <meta
          name="description"
          content={`Explore ${
            personData.name
          }'s complete filmography featuring ${
            personData.known_works?.length || 0
          } movies and TV shows. Discover their best works and career highlights.`}
        />
        <meta
          name="keywords"
          content={`${personData.name}, filmography, movies, TV shows, works, career, acting, directing, Veflix`}
        />
        <meta
          property="og:title"
          content={`${personData.name} - Filmography & Works | Veflix`}
        />
        <meta
          property="og:description"
          content={`Explore ${
            personData.name
          }'s complete filmography featuring ${
            personData.known_works?.length || 0
          } movies and TV shows.`}
        />
        <meta property="og:type" content="profile" />
        {personData.profile_path && (
          <meta
            property="og:image"
            content={`https://image.tmdb.org/t/p/w500${personData.profile_path}`}
          />
        )}
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content={`${personData.name} - Filmography & Works | Veflix`}
        />
        <meta
          name="twitter:description"
          content={`Explore ${personData.name}'s complete filmography.`}
        />
      </Head>
      <div className="min-h-screen bg-background">
        <Header />

        {/* Header */}
        <section className="shell pb-8 pt-28 md:pt-36">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-zinc-500">
            <Link href={`/person?id=${personData.id}`} className="rounded transition-colors hover:text-white">
              {personData.name}
            </Link>
            <IconChevronRight size={12} stroke={2} aria-hidden="true" />
            <span className="text-zinc-300">Filmography</span>
          </nav>

          <div className="flex flex-col gap-6 md:flex-row md:items-end">
            <div className="relative aspect-[3/4] w-24 flex-shrink-0 overflow-hidden rounded-xl bg-surface ring-1 ring-white/10 md:w-32">
              {personData.profile_path ? (
                <Image
                  src={getTMDBImageUrl(personData.profile_path, IMAGE_CONFIG.SIZES.PROFILE.LARGE)}
                  alt={personData.name}
                  fill
                  className="object-cover object-top"
                  sizes="128px"
                  priority
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-surface-raised">
                  <IconUser size={36} stroke={1.25} className="text-zinc-600" aria-hidden="true" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="mb-2 text-sm font-medium text-accent">
                Known for {personData.known_for_department}
              </p>
              <h1 className="text-4xl font-extrabold leading-[1.02] tracking-tight text-white text-balance md:text-6xl">
                {personData.name}
              </h1>
              {personData.biography && (
                <p className="mt-4 max-w-[68ch] text-[15px] leading-relaxed text-zinc-400 line-clamp-3">
                  {personData.biography}
                </p>
              )}
            </div>
          </div>

          {/* Counts */}
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/[0.06] pt-6">
            {[
              { label: "Total Works", value: personData.known_works?.length || 0 },
              { label: "Movies", value: personData.known_works?.filter((w) => w.media_type === "movie").length || 0 },
              { label: "TV Shows", value: personData.known_works?.filter((w) => w.media_type === "tv").length || 0 },
              { label: "Popularity", value: Math.round(personData.popularity || 0) },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="text-[13px] text-zinc-500">{stat.label}</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-white">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Works Grid */}
        <section className="shell pb-28 pt-4" aria-label="Works">
          {!personData.known_works || personData.known_works.length === 0 ? (
            <StateMessage icon={IconMovieOff} title="No works found" />
          ) : (
            <div className={POSTER_GRID}>
              {personData.known_works.map((work, i) => (
                <PosterCard
                  key={`${work.media_type}-${work.id}`}
                  href={getWorkLink(work)}
                  title={work.title}
                  image={
                    work.poster_path
                      ? getTMDBImageUrl(work.poster_path, IMAGE_CONFIG.SIZES.POSTER.MEDIUM)
                      : null
                  }
                  meta={
                    work.character
                      ? `as ${work.character}`
                      : `${getMediaTypeLabel(work.media_type)}, ${formatDate(work.release_date)}`
                  }
                  index={i % 20}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
