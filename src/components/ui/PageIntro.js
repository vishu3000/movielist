import SafeImage from "@/components/ui/SafeImage";

/**
 * Editorial page header for browse pages (hubs, lists, search, filmography).
 * A faded backdrop from the first result gives each page a real image
 * without any extra data fetching.
 */
export default function PageIntro({ title, description, backdrop, aside, breadcrumb, children }) {
  return (
    <section className="relative overflow-hidden">
      {backdrop && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <SafeImage
            key={backdrop}
            src={backdrop}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[center_30%] opacity-35 hero-rise"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/60" />
        </div>
      )}

      <div className="shell relative pb-8 pt-28 md:pb-10 md:pt-36">
        {breadcrumb && <div className="mb-5">{breadcrumb}</div>}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-extrabold leading-[1.02] tracking-tight text-white text-balance md:text-6xl">
              {title}
            </h1>
            {description && (
              <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-zinc-400 md:text-base">
                {description}
              </p>
            )}
          </div>
          {aside && <div className="flex-shrink-0 text-sm text-zinc-400">{aside}</div>}
        </div>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
