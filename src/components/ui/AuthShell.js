import Image from "next/image";
import Link from "next/link";
import { IconBookmark, IconPlayerPlay, IconDeviceTv } from "@tabler/icons-react";

const FEATURES = [
  { Icon: IconBookmark, text: "Keep a list of what to watch next" },
  { Icon: IconPlayerPlay, text: "Pick up trailers where you left off" },
  { Icon: IconDeviceTv, text: "See where every title is streaming" },
];

/**
 * Split-screen frame for sign in / register.
 * TODO(image): the brand panel would be stronger with a real cinematic photo
 * (about 1200x1600) in /public. Until then it uses the logo on a lit panel.
 */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-[100dvh] bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Brand panel, desktop only */}
      <aside className="relative hidden overflow-hidden border-r border-white/[0.06] bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-1/4 -top-1/4 h-[80%] w-[90%] rounded-full bg-[radial-gradient(closest-side,rgba(229,9,20,0.22),transparent)] blur-2xl"
        />
        <Link href="/" className="relative -ml-3 w-fit">
          <Image src="/veflix.png" alt="Veflix" width={120} height={120} className="h-24 w-24" priority />
        </Link>
        <div className="relative max-w-md">
          <p className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white">
            Movies and TV, all in one place.
          </p>
          <ul className="mt-8 space-y-4">
            {FEATURES.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] text-zinc-300">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] ring-1 ring-inset ring-white/10">
                  <Icon size={17} stroke={1.75} className="text-white" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-zinc-500">Film and TV data provided by TMDB.</p>
      </aside>

      {/* Form column */}
      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <Link href="/" className="-ml-2 mb-8 inline-block lg:hidden">
            <Image src="/veflix.png" alt="Veflix" width={96} height={96} className="h-20 w-20" priority />
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-sm text-zinc-400">{footer}</div>}
        </div>
      </main>
    </div>
  );
}

export const authInput =
  "h-12 w-full rounded-lg border border-white/15 bg-surface px-4 text-[15px] text-white placeholder:text-zinc-500 transition-colors focus:border-white/50 focus:outline-none";
export const authLabel = "mb-2 block text-sm font-medium text-zinc-200";
