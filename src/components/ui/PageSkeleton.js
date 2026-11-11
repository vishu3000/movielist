import Header from "../Header";

/** Loading state for detail/person pages: same shape as the real hero. */
export default function PageSkeleton({ variant = "title" }) {
  return (
    <div className="min-h-screen bg-background" aria-busy="true" aria-label="Loading">
      <Header />
      <div className="shell flex min-h-[78dvh] items-end pb-14 pt-32 md:min-h-[86dvh] md:pb-20">
        <div className="grid w-full items-end gap-10 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
          <div
            className={`hidden rounded-xl bg-white/[0.05] animate-pulse lg:block ${
              variant === "person" ? "aspect-[3/4]" : "aspect-[2/3]"
            }`}
          />
          <div className="space-y-4">
            <div className="h-4 w-48 rounded bg-white/[0.05] animate-pulse" />
            <div className="h-12 w-3/4 max-w-xl rounded-lg bg-white/[0.06] animate-pulse md:h-16" />
            <div className="space-y-2 pt-2">
              <div className="h-3.5 w-full max-w-2xl rounded bg-white/[0.04] animate-pulse" />
              <div className="h-3.5 w-5/6 max-w-xl rounded bg-white/[0.04] animate-pulse" />
              <div className="h-3.5 w-2/3 max-w-lg rounded bg-white/[0.04] animate-pulse" />
            </div>
            <div className="flex gap-3 pt-4">
              <div className="h-12 w-40 rounded-lg bg-white/[0.07] animate-pulse" />
              <div className="h-12 w-32 rounded-lg bg-white/[0.05] animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
