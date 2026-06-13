"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Search, Library, Plus, Heart, Music2 } from "lucide-react";
import { cn, pluralize } from "@/lib/utils";
import { useLibrary } from "@/store/library";
import { useUI } from "@/store/ui";
import { Cover } from "@/components/ui/Cover";

function NavLink({
  href,
  icon: Icon,
  label,
  active,
}: {
  href: string;
  icon: typeof Home;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-4 px-2 py-1 font-bold transition",
        active ? "text-white" : "text-sub hover:text-white"
      )}
    >
      <Icon size={24} strokeWidth={active ? 2.4 : 2} />
      {label}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const playlists = useLibrary((s) => s.playlists);
  const albums = useLibrary((s) => s.albums);
  const liked = useLibrary((s) => s.liked);
  const createPlaylist = useLibrary((s) => s.createPlaylist);
  const openImport = useUI((s) => s.openImport);

  const handleCreate = async () => {
    const n = playlists.length + 1;
    const id = await createPlaylist(`My Playlist #${n}`);
    router.push(`/playlist/${id}`);
  };

  return (
    <nav className="row-start-1 flex h-full flex-col gap-2">
      {/* Top nav card */}
      <div className="rounded-lg bg-card px-3 py-3">
        <Link href="/" className="mb-4 flex items-center gap-2 px-2 pt-1">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-brand text-black">
            <Music2 size={18} fill="black" strokeWidth={0} />
          </div>
          <span className="text-lg font-black tracking-tight">MusicFly</span>
        </Link>
        <div className="flex flex-col gap-3">
          <NavLink href="/" icon={Home} label="Home" active={pathname === "/"} />
          <NavLink
            href="/search"
            icon={Search}
            label="Search"
            active={pathname.startsWith("/search")}
          />
        </div>
      </div>

      {/* Library card */}
      <div className="flex min-h-0 flex-1 flex-col rounded-lg bg-card">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => router.push("/library")}
            className="flex items-center gap-3 font-bold text-sub transition hover:text-white"
          >
            <Library size={24} />
            Your Library
          </button>
          <div className="flex items-center gap-1">
            <button
              onClick={openImport}
              title="Import music"
              className="grid h-8 w-8 place-items-center rounded-full text-sub transition hover:bg-white/10 hover:text-white"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {/* Liked Songs pinned row */}
          <Link
            href="/liked"
            className={cn(
              "flex items-center gap-3 rounded-md p-2 transition hover:bg-white/10",
              pathname === "/liked" && "bg-white/10"
            )}
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-gradient-to-br from-indigo-500 to-violet-300">
              <Heart size={20} fill="white" className="text-white" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-white">Liked Songs</p>
              <p className="truncate text-xs text-sub">Playlist · {pluralize(liked.length, "song")}</p>
            </div>
          </Link>

          {/* Create playlist */}
          <button
            onClick={handleCreate}
            className="mt-1 flex w-full items-center gap-3 rounded-md p-2 text-left transition hover:bg-white/10"
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-elevated text-sub">
              <Plus size={20} />
            </div>
            <p className="font-medium text-sub">Create playlist</p>
          </button>

          {/* User playlists */}
          {playlists.map((pl) => (
            <Link
              key={pl.id}
              href={`/playlist/${pl.id}`}
              className={cn(
                "flex items-center gap-3 rounded-md p-2 transition hover:bg-white/10",
                pathname === `/playlist/${pl.id}` && "bg-white/10"
              )}
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-elevated text-faint">
                <Music2 size={18} />
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-white">{pl.name}</p>
                <p className="truncate text-xs text-sub">
                  Playlist · {pluralize(pl.trackIds.length, "song")}
                </p>
              </div>
            </Link>
          ))}

          {/* Albums */}
          {albums.map((al) => (
            <Link
              key={al.id}
              href={`/album/${al.id}`}
              className={cn(
                "flex items-center gap-3 rounded-md p-2 transition hover:bg-white/10",
                pathname === `/album/${al.id}` && "bg-white/10"
              )}
            >
              <Cover albumId={al.id} className="h-12 w-12" />
              <div className="min-w-0">
                <p className="truncate font-medium text-white">{al.title}</p>
                <p className="truncate text-xs text-sub">Album · {al.artist}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
