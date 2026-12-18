import Link from "next/link";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import { IconMovie, IconDeviceTv, IconHeart, IconChartBar } from "@tabler/icons-react";

function Tab({ href, label, Icon, active }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex flex-col items-center gap-1 px-5 py-2 transition-colors duration-200 ${
        active ? "text-white" : "text-zinc-500 hover:text-zinc-300"
      }`}
    >
      <Icon size={24} stroke={1.75} aria-hidden="true" />
      <span className="text-[11px] font-medium">{label}</span>
      {active && (
        <span className="absolute top-0 h-0.5 w-6 rounded-full bg-accent" />
      )}
    </Link>
  );
}

export default function BottomNav() {
  const { data: session } = useSession();
  const { pathname } = useRouter();

  const isActive = (href) => pathname.startsWith(href);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.06] bg-background/95 backdrop-blur-md md:hidden">
      <div className="flex h-16 items-center justify-around">
        <Tab href="/moviehub" label="Movies" Icon={IconMovie} active={isActive("/moviehub")} />
        <Tab href="/tvserieshub" label="TV Shows" Icon={IconDeviceTv} active={isActive("/tvserieshub")} />
        {/* My List, only when logged in */}
        {session && (
          <Tab href="/profile" label="My List" Icon={IconHeart} active={isActive("/profile")} />
        )}
        {session?.user?.isAdmin && (
          <Tab href="/admin" label="Admin" Icon={IconChartBar} active={isActive("/admin")} />
        )}
      </div>
    </nav>
  );
}
