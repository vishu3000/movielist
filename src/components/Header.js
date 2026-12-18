import Image from "next/image";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import SearchBar from "./SearchBar";
import SafeImage from "@/components/ui/SafeImage";

function MiniAvatar({ name, image }) {
  const initials = name
    ? name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";
  const fallback = (
    <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-bold text-white select-none ring-1 ring-white/15 flex-shrink-0">
      {initials}
    </div>
  );

  return (
    <SafeImage
      plain
      src={image}
      alt={name ?? "Profile"}
      className="w-8 h-8 rounded-full object-cover ring-1 ring-white/15 flex-shrink-0"
      fallback={fallback}
    />
  );
}

export default function Header() {
  const { data: session, status } = useSession();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/auth/login" });
  };

  const { pathname } = useRouter();
  const navLink = (href) =>
    `relative py-1 text-sm font-medium transition-colors duration-200 after:absolute after:-bottom-[18px] after:left-0 after:h-0.5 after:w-full after:rounded-full after:transition-transform after:duration-300 ${
      pathname.startsWith(href)
        ? "text-white after:scale-x-100 after:bg-accent"
        : "text-zinc-400 hover:text-white after:scale-x-0 after:bg-white/40"
    }`;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        scrolled
          ? "bg-background/95 backdrop-blur-md shadow-[0_1px_0_rgba(255,255,255,0.06)]"
          : "bg-gradient-to-b from-background/90 via-background/30 to-transparent"
      }`}
    >
      <div className="shell flex h-16 items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-8">
          <Link href="/" className="-ml-2 flex items-center">
            <Image
              src="/veflix.png"
              alt="Veflix"
              className="h-20 w-20 -my-2"
              width={100}
              height={100}
              priority
            />
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/moviehub" className={navLink("/moviehub")} aria-current={pathname.startsWith("/moviehub") ? "page" : undefined}>
              Movies
            </Link>
            <Link href="/tvserieshub" className={navLink("/tvserieshub")} aria-current={pathname.startsWith("/tvserieshub") ? "page" : undefined}>
              TV Shows
            </Link>
            {session && (
              <Link href="/profile" className={navLink("/profile")} aria-current={pathname.startsWith("/profile") ? "page" : undefined}>
                My List
              </Link>
            )}
            {session?.user?.isAdmin && (
              <Link href="/admin" className={navLink("/admin")} aria-current={pathname.startsWith("/admin") ? "page" : undefined}>
                Admin
              </Link>
            )}
          </nav>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3 md:gap-4">
          <SearchBar />

          {status === "loading" ? (
            <div className="h-9 w-20 rounded-lg bg-white/10 animate-pulse" />
          ) : session ? (
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                className="flex items-center gap-2 group"
                aria-label="My profile"
              >
                <MiniAvatar
                  name={session.user.name}
                  image={session.user.image}
                />
                <span className="text-zinc-300 text-sm hidden md:block truncate max-w-[120px] group-hover:text-white transition-colors duration-200">
                  {session.user.name}
                </span>
              </Link>
              <button
                onClick={handleSignOut}
                className="h-9 rounded-lg border border-white/15 px-3.5 text-sm font-medium text-zinc-200 transition-[background-color,border-color,transform] duration-200 hover:border-white/30 hover:bg-white/5 active:scale-[0.98] cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-accent-hover active:scale-[0.98]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
