"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Cover } from "./Cover";
import { PlayButton } from "./PlayButton";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import type { Album } from "@/lib/types";

export function AlbumCard({ album }: { album: Album }) {
  const allTracks = useLibrary((s) => s.tracks);
  const playContext = usePlayer((s) => s.playContext);
  const currentAlbum = usePlayer((s) => s.current?.albumId);
  const isPlaying = usePlayer((s) => s.isPlaying);

  const tracks = useMemo(
    () =>
      allTracks
        .filter((t) => t.albumId === album.id)
        .sort((a, b) => (a.trackNo ?? 0) - (b.trackNo ?? 0)),
    [allTracks, album.id]
  );

  const isCurrent = currentAlbum === album.id;

  const play = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isCurrent) {
      usePlayer.getState().togglePlay();
    } else {
      playContext(tracks, 0, album.title);
    }
  };

  return (
    <Link
      href={`/album/${album.id}`}
      className="group relative flex flex-col gap-3 rounded-lg bg-card p-3 transition hover:bg-cardhover"
    >
      <div className="relative">
        <Cover albumId={album.id} alt={album.title} className="aspect-square w-full shadow-lg" />
        <PlayButton
          playing={isCurrent && isPlaying}
          onClick={play}
          size="md"
          className="absolute bottom-2 right-2 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        />
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold">{album.title}</p>
        <p className="mt-1 truncate text-sm text-sub">{album.artist}</p>
      </div>
    </Link>
  );
}
