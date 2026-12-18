import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Header from "../components/Header";
import Link from "next/link";
import {
  IconPencil,
  IconCamera,
  IconCheck,
  IconX,
  IconLoader2,
  IconLogout,
  IconBookmark,
  IconPlayerPlay,
  IconPlayerPlayFilled,
  IconAlertTriangle,
} from "@tabler/icons-react";
import PosterCard, { PosterSkeleton, POSTER_GRID } from "../components/ui/PosterCard";
import StateMessage, { btnPrimary, btnGhost } from "../components/ui/StateMessage";
import SafeImage from "../components/ui/SafeImage";

const toPosterUrl = (p) =>
  !p ? null : p.startsWith("http") ? p : `https://image.tmdb.org/t/p/w342${p}`;

function Avatar({ name, image, size = "lg" }) {
  const sizeClass =
    size === "lg" ? "w-24 h-24 text-3xl md:w-28 md:h-28" : "w-10 h-10 text-base";

  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";

  // Initials show when there's no photo or it fails to load.
  return (
    <SafeImage
      plain
      src={image}
      alt={name ?? "Profile photo"}
      className={`${sizeClass} rounded-full object-cover ring-1 ring-white/15 flex-shrink-0`}
      fallback={
        <div
          className={`${sizeClass} rounded-full bg-zinc-700 flex items-center justify-center font-bold text-white select-none ring-1 ring-white/15 flex-shrink-0`}
        >
          {initials}
        </div>
      }
    />
  );
}

function EmptyTrailerHistory() {
  return (
    <StateMessage
      icon={IconPlayerPlay}
      title="No trailers watched yet"
      body="Play trailers on movie and TV show pages to build your watch history."
    >
      <Link href="/" className={btnPrimary}>
        Browse Content
      </Link>
    </StateMessage>
  );
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function EmptyWatchlist() {
  return (
    <StateMessage
      icon={IconBookmark}
      title="Your list is empty"
      body="Add movies and TV shows to your watchlist and they'll appear here."
    >
      <Link href="/" className={btnPrimary}>
        Browse Content
      </Link>
    </StateMessage>
  );
}

function resizeImageToDataURL(file, maxPx = 200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new globalThis.Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = maxPx;
        canvas.height = maxPx;
        const ctx = canvas.getContext("2d");
        // Crop to square from center before scaling
        const min = Math.min(img.width, img.height);
        const sx = (img.width - min) / 2;
        const sy = (img.height - min) / 2;
        ctx.drawImage(img, sx, sy, min, min, 0, 0, maxPx, maxPx);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Profile() {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  const [watchlist, setWatchlist] = useState([]);
  const [wlLoading, setWlLoading] = useState(true);
  const [wlError, setWlError] = useState(null);

  const [trailerHistory, setTrailerHistory] = useState([]);
  const [thLoading, setThLoading] = useState(true);
  const [thError, setThError] = useState(null);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editImage, setEditImage] = useState(null); // base64 data URI or null
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
    }
  }, [status, router]);

  useEffect(() => {
    const loadWatchlist = async () => {
      if (status !== "authenticated") return;
      try {
        setWlLoading(true);
        const res = await fetch("/api/watchlist");
        if (!res.ok) throw new Error("Failed to load watchlist");
        const data = await res.json();
        setWatchlist(Array.isArray(data.items) ? data.items : []);
      } catch (e) {
        setWlError(e);
      } finally {
        setWlLoading(false);
      }
    };
    loadWatchlist();
  }, [status]);

  useEffect(() => {
    const loadTrailerHistory = async () => {
      if (status !== "authenticated") return;
      try {
        setThLoading(true);
        const res = await fetch("/api/trailerHistory");
        if (!res.ok) throw new Error("Failed to load trailer history");
        const data = await res.json();
        setTrailerHistory(Array.isArray(data.items) ? data.items : []);
      } catch (e) {
        setThError(e);
      } finally {
        setThLoading(false);
      }
    };
    loadTrailerHistory();
  }, [status]);

  const handleClearHistory = async () => {
    const prev = trailerHistory;
    setTrailerHistory([]);
    try {
      const res = await fetch("/api/trailerHistory", { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to clear history");
    } catch {
      setTrailerHistory(prev);
    }
  };

  const handleRemove = async (item) => {
    const prev = watchlist;
    setWatchlist((w) => w.filter((i) => i.id !== item.id));
    try {
      const params = new URLSearchParams({
        tmdbId: String(item.tmdbId),
        mediaType: item.mediaType,
      });
      const res = await fetch(`/api/watchlist?${params.toString()}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove");
    } catch {
      setWatchlist(prev);
    }
  };

  const handleEditStart = () => {
    setEditName(session.user.name ?? "");
    setEditImage(null);
    setSaveError(null);
    setEditing(true);
  };

  const handleEditCancel = () => {
    setEditing(false);
    setEditName("");
    setEditImage(null);
    setSaveError(null);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSaveError("Image too large, please choose a smaller file.");
      return;
    }
    setSaveError(null);
    try {
      const dataUrl = await resizeImageToDataURL(file);
      setEditImage(dataUrl);
    } catch {
      setSaveError("Could not process image, please try another file.");
    }
  };

  const handleSave = async () => {
    const trimmedName = editName.trim();
    if (!trimmedName) {
      setSaveError("Name cannot be empty.");
      return;
    }
    if (trimmedName.length > 60) {
      setSaveError("Name must be 60 characters or fewer.");
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const body = { name: trimmedName };
      if (editImage !== null) body.image = editImage;
      const res = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message ?? "Failed to save changes");
      }
      await res.json();
      await update(); // triggers jwt callback which re-fetches from DB
      setEditing(false);
      setEditImage(null);
    } catch (e) {
      setSaveError(e.message ?? "Failed to save changes, please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-background" aria-busy="true" aria-label="Loading profile">
        <Header />
        <div className="shell pt-32">
          <div className="flex items-end gap-6">
            <div className="h-24 w-24 rounded-full bg-white/[0.06] animate-pulse md:h-28 md:w-28" />
            <div className="space-y-3 pb-2">
              <div className="h-10 w-64 rounded-lg bg-white/[0.06] animate-pulse" />
              <div className="h-4 w-40 rounded bg-white/[0.04] animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  const movieCount = watchlist.filter((i) => i.mediaType === "movie").length;
  const tvCount = watchlist.filter((i) => i.mediaType === "tv").length;

  const sectionHead = (Icon, title, extra) => (
    <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
      <Icon size={20} stroke={1.75} className="text-zinc-500" aria-hidden="true" />
      <h2 className="text-xl font-semibold tracking-tight text-white md:text-2xl">{title}</h2>
      {extra}
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-white">
      <Header />

      {/* Profile header */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="shell relative pb-10 pt-28 md:pt-36">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
            {/* Avatar, clickable overlay in edit mode */}
            <div className="relative group flex-shrink-0 self-start sm:self-auto">
              <Avatar
                name={editing ? editName : session.user.name}
                image={editing ? (editImage ?? session.user.image) : session.user.image}
                size="lg"
              />
              {editing && (
                <>
                  <label
                    htmlFor="avatar-upload"
                    className="absolute inset-0 rounded-full bg-black/60 flex flex-col items-center justify-center gap-1 cursor-pointer opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200"
                    aria-label="Change profile photo"
                  >
                    <IconCamera className="w-6 h-6 text-white" />
                    <span className="text-xs text-white font-medium">Change</span>
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleFileChange}
                  />
                </>
              )}
            </div>

            {/* Name + email, or the edit form */}
            <div className="min-w-0 flex-1">
              {editing ? (
                <div className="max-w-md">
                  <label htmlFor="edit-name" className="mb-2 block text-sm font-medium text-zinc-300">
                    Display name
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={60}
                    autoFocus
                    aria-invalid={saveError ? "true" : undefined}
                    aria-describedby="edit-name-help"
                    className="h-12 w-full rounded-lg border border-white/15 bg-surface px-4 text-xl font-semibold text-white focus:border-white/50 focus:outline-none"
                  />
                  {saveError ? (
                    <p id="edit-name-help" className="mt-2 text-sm text-red-400" role="alert">
                      {saveError}
                    </p>
                  ) : (
                    <p id="edit-name-help" className="mt-2 text-sm text-zinc-500">
                      Up to 60 characters. Hover your photo to change it.
                    </p>
                  )}
                  <div className="mt-4 flex items-center gap-2">
                    <button onClick={handleSave} disabled={saving} className={`${btnPrimary} h-10`}>
                      {saving ? (
                        <IconLoader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <IconCheck className="w-4 h-4" />
                      )}
                      {saving ? "Saving..." : "Save"}
                    </button>
                    <button onClick={handleEditCancel} disabled={saving} className={`${btnGhost} h-10`}>
                      <IconX className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <h1 className="truncate text-4xl font-extrabold leading-[1.05] tracking-tight text-white md:text-5xl">
                      {session.user.name}
                    </h1>
                    <button
                      onClick={handleEditStart}
                      aria-label="Edit profile"
                      className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <IconPencil className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">{session.user.email}</p>
                </>
              )}
            </div>

            {/* Sign out, hidden during edit mode */}
            {!editing && (
              <button
                onClick={() => signOut({ callbackUrl: "/auth/login" })}
                className={`${btnGhost} h-10 self-start sm:self-auto`}
              >
                <IconLogout size={16} stroke={1.75} aria-hidden="true" />
                Sign out
              </button>
            )}
          </div>

          {/* Stats */}
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {[
              { label: "Watchlist", value: watchlist.length },
              { label: "Movies", value: movieCount },
              { label: "TV Shows", value: tvCount },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="text-[13px] text-zinc-500">{stat.label}</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-white">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* My List */}
      <section className="shell py-12" aria-label="My List">
        {sectionHead(
          IconBookmark,
          "My List",
          !wlLoading && !wlError && watchlist.length > 0 && (
            <span className="ml-auto text-sm tabular-nums text-zinc-500">
              {watchlist.length} title{watchlist.length !== 1 ? "s" : ""}
            </span>
          )
        )}

        {wlLoading && (
          <div className={POSTER_GRID} aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <PosterSkeleton key={i} />
            ))}
          </div>
        )}

        {wlError && !wlLoading && (
          <StateMessage
            icon={IconAlertTriangle}
            tone="error"
            title="Failed to load your list"
            body="Please try refreshing the page."
          />
        )}

        {!wlLoading && !wlError && watchlist.length === 0 && <EmptyWatchlist />}

        {!wlLoading && !wlError && watchlist.length > 0 && (
          <div className={POSTER_GRID}>
            {watchlist.map((item, i) => (
              <PosterCard
                key={item.id}
                href={item.mediaType === "tv" ? `/tvdetails/${item.tmdbId}` : `/moviedetails/${item.tmdbId}`}
                title={item.title}
                image={toPosterUrl(item.poster || item.backdrop)}
                meta={item.mediaType === "tv" ? "TV Show" : "Movie"}
                onRemove={() => handleRemove(item)}
                removeLabel="Remove from watchlist"
                index={i % 20}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recently Watched Trailers */}
      <section className="shell border-t border-white/[0.06] pb-28 pt-12" aria-label="Recently Watched">
        {sectionHead(
          IconPlayerPlay,
          "Recently Watched",
          !thLoading && !thError && trailerHistory.length > 0 && (
            <>
              <span className="text-sm tabular-nums text-zinc-500">
                {trailerHistory.length} trailer{trailerHistory.length !== 1 ? "s" : ""}
              </span>
              <button
                onClick={handleClearHistory}
                className="ml-auto rounded-md text-sm font-medium text-zinc-400 transition-colors hover:text-white cursor-pointer"
              >
                Clear history
              </button>
            </>
          )
        )}

        {thLoading && (
          <div className={POSTER_GRID} aria-busy="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <PosterSkeleton key={i} />
            ))}
          </div>
        )}

        {thError && !thLoading && (
          <StateMessage
            icon={IconAlertTriangle}
            tone="error"
            title="Failed to load trailer history"
            body="Please try refreshing the page."
          />
        )}

        {!thLoading && !thError && trailerHistory.length === 0 && <EmptyTrailerHistory />}

        {!thLoading && !thError && trailerHistory.length > 0 && (
          <div className={POSTER_GRID}>
            {trailerHistory.map((item, i) => (
              <PosterCard
                key={item.id}
                href={item.mediaType === "tv" ? `/tvdetails/${item.tmdbId}` : `/moviedetails/${item.tmdbId}`}
                title={item.title}
                image={toPosterUrl(item.poster)}
                meta={timeAgo(item.watchedAt)}
                index={i % 20}
                badge={
                  item.completed ? (
                    <span className="flex items-center gap-1 rounded bg-background/85 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white ring-1 ring-white/15 backdrop-blur-sm">
                      <IconCheck size={11} stroke={2.5} aria-hidden="true" />
                      Watched
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                      <IconPlayerPlayFilled size={9} aria-hidden="true" />
                      Continue
                    </span>
                  )
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
