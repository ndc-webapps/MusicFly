"use client";

import Link from "next/link";
import { useState } from "react";
import { useLibrary } from "@/store/library";
import { AlbumCard } from "@/components/ui/AlbumCard";
import { Cover } from "@/components/ui/Cover";
import { TrackList } from "@/components/ui/TrackList";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, pluralize } from "@/lib/utils";

type Tab = "Playlists" | "Albums" | "Artists" | "Songs";
const TABS: Tab[] = ["Playlists", "Albums", "Artists", "Songs"];

export default function LibraryPage() {
  const loaded = useLibrary((s) => s.loaded);
  const tracks = useLibrary((s) => s.tracks);
  const albums = useLibrary((s) => s.albums);
  const artists = useLibrary((s) => s.artists);
  const playlists = useLibrary((s) => s.playlists);
  const [tab, setTab] = useState<Tab>("Albums");

  if (loaded && tracks.length === 0) {
    return (
      <div className="px-6 pt-[72px]">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="px-6 pt-[72px]">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-black tracking-tight">Your Library</h1>
      </div>

      <div className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition",
              tab === t ? "bg-white text-black" : "bg-elevated text-white hover:bg-cardhover"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Albums" && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {albums.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      )}

      {tab === "Artists" && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {artists.map((artist) => (
            <Link
              key={artist.id}
              href={`/artist/${artist.id}`}
              className="flex flex-col items-center gap-3 rounded-lg bg-card p-4 text-center transition hover:bg-cardhover"
            >
              <Cover albumId={artist.albumIds[0] ?? ""} className="aspect-square w-full" rounded="rounded-full" />
              <div>
                <p className="truncate font-semibold">{artist.name}</p>
                <p className="text-sm text-sub">Artist</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {tab === "Playlists" && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {playlists.length === 0 && <p className="text-sub">No playlists yet.</p>}
          {playlists.map((pl) => (
            <Link
              key={pl.id}
              href={`/playlist/${pl.id}`}
              className="flex flex-col gap-3 rounded-lg bg-card p-3 transition hover:bg-cardhover"
            >
              {pl.trackIds[0] ? (
                <Cover
                  albumId={tracks.find((t) => t.id === pl.trackIds[0])?.albumId ?? ""}
                  className="aspect-square w-full"
                />
              ) : (
                <div className="aspect-square w-full rounded-md bg-gradient-to-br from-violet-600 to-fuchsia-400" />
              )}
              <div>
                <p className="truncate font-semibold">{pl.name}</p>
                <p className="text-sm text-sub">{pluralize(pl.trackIds.length, "song")}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {tab === "Songs" && <TrackList tracks={tracks} contextLabel="Your Library" showCover />}
    </div>
  );
}
