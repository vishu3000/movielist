import Image from "next/image";
import { useCallback, useState } from "react";

/**
 * next/image (or a plain <img> with `plain`) that swaps to `fallback` when there is no src
 * or the image fails to load, so a broken poster never shows the browser's broken-image icon.
 * `fallback` should fill the same box the image would; pass null for decorative images.
 */
export default function SafeImage({ src, alt, fallback = null, plain = false, onError, ...props }) {
  // Remember which src failed, so a new src automatically gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = failedSrc != null && failedSrc === src;

  const handleError = (e) => {
    setFailedSrc(src);
    onError?.(e);
  };

  // A plain <img> can fail before React hydrates and attaches onError; catch that on mount.
  // (next/image already replays early errors itself.)
  const plainRef = useCallback(
    (img) => {
      if (img && img.complete && img.naturalWidth === 0) setFailedSrc(src);
    },
    [src]
  );

  if (!src || failed) return fallback;

  if (plain) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img ref={plainRef} src={src} alt={alt} onError={handleError} {...props} />;
  }
  return <Image src={src} alt={alt} onError={handleError} {...props} />;
}
