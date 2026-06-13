"use client";

import Link from "next/link";
import { Cover } from "./Cover";
import type { AudiusPlaylist } from "@/lib/audius";

export function PlaylistCard({ playlist }: { playlist: AudiusPlaylist }) {
  return (
    <Link
      href={`/online/playlist/${playlist.id}`}
      className="group flex flex-col gap-3 rounded-lg bg-card p-3 transition hover:bg-cardhover"
    >
      <Cover src={playlist.artworkUrl} alt={playlist.name} className="aspect-square w-full shadow-lg" />
      <div className="min-w-0">
        <p className="truncate font-semibold">{playlist.name}</p>
        <p className="mt-1 truncate text-sm text-sub">By {playlist.user}</p>
      </div>
    </Link>
  );
}
