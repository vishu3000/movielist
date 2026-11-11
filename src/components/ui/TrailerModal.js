import { useEffect, useRef } from "react";
import { IconX, IconMovieOff } from "@tabler/icons-react";

let ytApiReady = false;
let ytApiLoading = false;
const ytReadyCallbacks = [];

function loadYouTubeApi(cb) {
  if (ytApiReady) { cb(); return; }
  ytReadyCallbacks.push(cb);
  if (ytApiLoading) return;
  ytApiLoading = true;
  window.onYouTubeIframeAPIReady = () => {
    ytApiReady = true;
    ytReadyCallbacks.forEach((fn) => fn());
    ytReadyCallbacks.length = 0;
  };
  const script = document.createElement("script");
  script.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(script);
}

function extractVideoId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  return match?.[1] ?? null;
}

const TrailerModal = ({ isOpen, onClose, trailerUrl, movieTitle, onCompleted }) => {
  const playerContainerRef = useRef(null);
  const playerRef = useRef(null);

  // Block body scroll when open
  useEffect(() => {
    const handleEsc = (e) => { if (e.keyCode === 27) onClose(); };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Create/destroy YT player when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch (_) {}
        playerRef.current = null;
      }
      return;
    }

    const videoId = extractVideoId(trailerUrl);
    if (!videoId || !playerContainerRef.current) return;

    loadYouTubeApi(() => {
      if (!playerContainerRef.current) return;
      // Clear previous content
      playerContainerRef.current.innerHTML = "";
      const div = document.createElement("div");
      playerContainerRef.current.appendChild(div);

      playerRef.current = new window.YT.Player(div, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (event) => {
            // YT.PlayerState.ENDED === 0
            if (event.data === 0 && onCompleted) {
              onCompleted();
            }
          },
        },
      });
    });

    return () => {
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch (_) {}
        playerRef.current = null;
      }
    };
  }, [isOpen, trailerUrl, onCompleted]);

  if (!isOpen) return null;

  const videoId = extractVideoId(trailerUrl);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${movieTitle} trailer`}
    >
      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm hero-rise" onClick={onClose} />

      <div className="relative w-full max-w-6xl hero-rise">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 className="truncate text-base font-semibold text-white md:text-lg">
            {movieTitle} <span className="font-normal text-zinc-400">Trailer</span>
          </h2>
          <button
            onClick={onClose}
            className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
            aria-label="Close modal"
          >
            <IconX size={20} stroke={2} aria-hidden="true" />
          </button>
        </div>

        <div className="relative w-full overflow-hidden rounded-xl bg-black shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10" style={{ paddingBottom: "56.25%" }}>
          {videoId ? (
            <div
              ref={playerContainerRef}
              className="absolute top-0 left-0 w-full h-full"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface text-center">
              <IconMovieOff size={40} stroke={1.5} className="text-zinc-500" aria-hidden="true" />
              <p className="text-base text-zinc-300">Trailer not available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrailerModal;
