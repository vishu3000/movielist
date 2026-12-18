import { useState, useEffect } from "react";
import Link from "next/link";
import Head from "next/head";
import { Header } from "../../components";
import { getTMDBImageUrl, IMAGE_CONFIG } from "../../../config/imageConfig";
import { useRouter } from "next/router";
import tmdbApi from "../../services/tmdbApi";
import { KnownFor } from "../../components";
import { IconExternalLink, IconUser } from "@tabler/icons-react";
import PageSkeleton from "@/components/ui/PageSkeleton";
import { Section } from "@/components/ui/Shelf";
import { btnGhost } from "@/components/ui/StateMessage";
import SafeImage from "@/components/ui/SafeImage";

export default function PersonPage() {
  const router = useRouter();
  const { id } = router.query;
  const [personData, setPersonData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [bioExpanded, setBioExpanded] = useState(false);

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
        <Head><title>Loading... | Veflix</title></Head>
        <PageSkeleton variant="person" />
      </>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getAge = (birthday) => {
    if (!birthday) return null;
    const birthDate = new Date(birthday);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const getGenderText = (gender) => {
    if (gender === 1) return "Female";
    if (gender === 2) return "Male";
    return null;
  };

  const generatePersonSchema = (p) => ({
    "@context": "https://schema.org",
    "@type": "Person",
    name: p.name,
    description: p.biography,
    image: p.profile_path ? `https://image.tmdb.org/t/p/original${p.profile_path}` : null,
    birthDate: p.birthday,
    birthPlace: p.place_of_birth ? { "@type": "Place", name: p.place_of_birth } : null,
    gender: getGenderText(p.gender),
    jobTitle: p.known_for_department,
    url: `/person/${p.id}`,
    sameAs: p.imdb_id ? `https://www.imdb.com/name/${p.imdb_id}` : null,
    homepage: p.homepage,
    alternateName: p.also_known_as || [],
  });

  const age = getAge(personData.birthday);
  const gender = getGenderText(personData.gender);

  const stats = [
    personData.known_for_department && { label: "Known For", value: personData.known_for_department },
    personData.birthday && { label: "Born", value: `${formatDate(personData.birthday)}${age ? ` (age ${age})` : ""}` },
    personData.place_of_birth && { label: "Birthplace", value: personData.place_of_birth },
    gender && { label: "Gender", value: gender },
    personData.popularity && { label: "Popularity", value: personData.popularity.toFixed(1) },
  ].filter(Boolean);

  const BIO_LIMIT = 400;
  const biography = personData.biography || "";
  const bioTruncated = biography.length > BIO_LIMIT && !bioExpanded;

  return (
    <>
      <Head>
        <title>{personData.name} - Biography & Filmography | Veflix</title>
        <meta name="description" content={`Learn about ${personData.name}, ${personData.known_for_department}. ${biography.substring(0, 150)}...`} />
        <meta name="keywords" content={`${personData.name}, actor, actress, director, producer, filmography, biography, Veflix`} />
        <meta property="og:title" content={`${personData.name} - Biography & Filmography | Veflix`} />
        <meta property="og:description" content={`Learn about ${personData.name}, ${personData.known_for_department}.`} />
        <meta property="og:type" content="profile" />
        {personData.profile_path && (
          <meta property="og:image" content={`https://image.tmdb.org/t/p/w500${personData.profile_path}`} />
        )}
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(generatePersonSchema(personData)) }}
        />
      </Head>

      <div className="min-h-screen bg-background">
        <Header />

        {/* Hero */}
        <section className="relative overflow-hidden">
          {personData.profile_path && (
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <SafeImage
                plain
                src={getTMDBImageUrl(personData.profile_path, IMAGE_CONFIG.SIZES.PROFILE.LARGE)}
                alt=""
                className="h-full w-full scale-110 object-cover object-top opacity-25 blur-3xl"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/70 to-background" />
            </div>
          )}

          <div className="shell relative pb-10 pt-28 md:pt-36">
            <div className="grid items-end gap-8 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-12">
              {/* Portrait */}
              <div className="relative aspect-[3/4] w-44 overflow-hidden rounded-xl bg-surface shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10 md:w-full">
                <SafeImage
                  src={getTMDBImageUrl(personData.profile_path, IMAGE_CONFIG.SIZES.PROFILE.LARGE)}
                  alt={personData.name}
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 768px) 176px, 272px"
                  priority
                  fallback={
                    <div className="flex h-full w-full items-center justify-center bg-surface-raised">
                      <IconUser size={56} stroke={1.25} className="text-zinc-600" aria-hidden="true" />
                    </div>
                  }
                />
              </div>

              {/* Info */}
              <div className="min-w-0 hero-rise">
                {personData.known_for_department && (
                  <p className="mb-3 text-sm font-medium text-accent">{personData.known_for_department}</p>
                )}
                <h1 className="text-4xl font-extrabold leading-[1.02] tracking-tight text-white text-balance md:text-6xl">
                  {personData.name}
                </h1>

                {/* Facts */}
                <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3 lg:max-w-3xl">
                  {stats.map((stat) => (
                    <div key={stat.label}>
                      <dt className="text-[13px] text-zinc-500">{stat.label}</dt>
                      <dd className="mt-1 text-sm font-medium leading-snug text-zinc-100">{stat.value}</dd>
                    </div>
                  ))}
                </dl>

                {/* Links */}
                {(personData.imdb_id || personData.homepage) && (
                  <div className="mt-8 flex flex-wrap gap-3">
                    {personData.imdb_id && (
                      <a
                        href={`https://www.imdb.com/name/${personData.imdb_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${btnGhost} h-10`}
                      >
                        IMDb
                        <IconExternalLink size={15} stroke={1.75} aria-hidden="true" />
                      </a>
                    )}
                    {personData.homepage && (
                      <a
                        href={personData.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${btnGhost} h-10`}
                      >
                        Official Site
                        <IconExternalLink size={15} stroke={1.75} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Biography */}
        {biography && (
          <Section title="Biography" id="bio-heading">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
              <div>
                <p className="max-w-[68ch] whitespace-pre-line text-[15px] leading-[1.75] text-zinc-300">
                  {bioTruncated ? biography.slice(0, BIO_LIMIT) + "..." : biography}
                </p>
                {biography.length > BIO_LIMIT && (
                  <button
                    onClick={() => setBioExpanded((v) => !v)}
                    aria-expanded={bioExpanded}
                    className="mt-4 rounded-md text-sm font-semibold text-white underline decoration-accent decoration-2 underline-offset-[6px] transition-colors hover:text-zinc-300 cursor-pointer"
                  >
                    {bioExpanded ? "Show less" : "Read more"}
                  </button>
                )}
              </div>

              {/* Also Known As */}
              {personData.also_known_as?.length > 0 && (
                <aside>
                  <h3 className="mb-3 text-sm font-semibold text-zinc-300">Also Known As</h3>
                  <ul className="flex flex-wrap gap-2">
                    {personData.also_known_as.slice(0, 8).map((name, index) => (
                      <li
                        key={index}
                        className="rounded bg-white/[0.05] px-2.5 py-1 text-[13px] text-zinc-400 ring-1 ring-inset ring-white/[0.06]"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
            </div>
          </Section>
        )}

        {/* Known For */}
        <div className="pb-24">
          <KnownFor knownWorks={personData.known_works} personId={id} />
        </div>
      </div>
    </>
  );
}
