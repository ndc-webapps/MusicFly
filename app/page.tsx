"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  audiusTrending,
  audiusFeaturedPlaylists,
  type AudiusPlaylist,
} from "@/lib/audius";
import { jamendoPopular, jamendoEnabled } from "@/lib/jamendo";
import type { Track } from "@/lib/types";
import { SectionGrid } from "@/components/ui/SectionGrid";
import { TrackCard } from "@/components/ui/TrackCard";
import { PlaylistCard } from "@/components/ui/PlaylistCard";
import { AlbumCard } from "@/components/ui/AlbumCard";
import { useLibrary } from "@/store/library";
import { greeting } from "@/lib/utils";

const GENRES = ["Electronic", "Hip-Hop/Rap", "Pop"];

export default function HomePage() {
  const [trending, setTrending] = useState<Track[] | null>(null);
  const [playlists, setPlaylists] = useState<AudiusPlaylist[]>([]);
  const [genreRows, setGenreRows] = useState<Record<string, Track[]>>({});
  const [jamendoTracks, setJamendoTracks] = useState<Track[]>([]);
  const [error, setError] = useState(false);
  const localAlbums = useLibrary((s) => s.albums);

  useEffect(() => {
    let active = true;
    audiusTrending(undefined, 18)
      .then((t) => active && setTrending(t))
      .catch(() => {
        if (active) {
          setError(true);
          setTrending([]);
        }
      });
    audiusFeaturedPlaylists(12)
      .then((p) => active && setPlaylists(p))
      .catch(() => {});
    GENRES.forEach((g) =>
      audiusTrending(g, 12)
        .then((t) => active && setGenreRows((prev) => ({ ...prev, [g]: t })))
        .catch(() => {})
    );
    if (jamendoEnabled) {
      jamendoPopular(12)
        .then((t) => active && setJamendoTracks(t))
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="px-6 pt-[72px]">
      <h1 className="mb-6 text-3xl font-black tracking-tight">{greeting()}</h1>

      {trending === null && (
        <div className="flex items-center gap-2 py-10 text-sub">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading music…
        </div>
      )}

      {error && trending?.length === 0 && (
        <p className="py-6 text-sub">
          Couldn&apos;t reach the music service. Check your connection and refresh.
        </p>
      )}

      {trending && trending.length > 0 && (
        <SectionGrid title="Trending now">
          {trending.slice(0, 12).map((t) => (
            <TrackCard key={t.id} track={t} context={trending} contextLabel="Trending" />
          ))}
        </SectionGrid>
      )}

      {playlists.length > 0 && (
        <div className="mt-8">
          <SectionGrid title="Featured playlists">
            {playlists.map((p) => (
              <PlaylistCard key={p.id} playlist={p} />
            ))}
          </SectionGrid>
        </div>
      )}

      {GENRES.map((g) =>
        genreRows[g] && genreRows[g].length > 0 ? (
          <div className="mt-8" key={g}>
            <SectionGrid title={g}>
              {genreRows[g].slice(0, 12).map((t) => (
                <TrackCard key={t.id} track={t} context={genreRows[g]} contextLabel={g} />
              ))}
            </SectionGrid>
          </div>
        ) : null
      )}

      {jamendoTracks.length > 0 && (
        <div className="mt-8">
          <SectionGrid title="Fresh on Jamendo">
            {jamendoTracks.map((t) => (
              <TrackCard key={t.id} track={t} context={jamendoTracks} contextLabel="Jamendo" />
            ))}
          </SectionGrid>
        </div>
      )}

      {localAlbums.length > 0 && (
        <div className="mt-10">
          <SectionGrid title="From your library" href="/library">
            {localAlbums.slice(0, 12).map((a) => (
              <AlbumCard key={a.id} album={a} />
            ))}
          </SectionGrid>
        </div>
      )}
    </div>
  );
}
