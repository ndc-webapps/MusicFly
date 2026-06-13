"use client";

import { useEffect, useMemo, useState } from "react";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import {
  audiusSearchTracks,
  audiusSearchPlaylists,
  type AudiusPlaylist,
} from "@/lib/audius";
import { jamendoSearchTracks } from "@/lib/jamendo";
import type { Track } from "@/lib/types";
import { TrackList } from "@/components/ui/TrackList";
import { TrackCard } from "@/components/ui/TrackCard";
import { PlaylistCard } from "@/components/ui/PlaylistCard";
import { useLibrary } from "@/store/library";

const BROWSE: { label: string; color: string }[] = [
  { label: "Pop", color: "#e8115b" },
  { label: "Hip-Hop/Rap", color: "#1e3264" },
  { label: "Electronic", color: "#148a08" },
  { label: "Dubstep", color: "#8d67ab" },
  { label: "House", color: "#e91429" },
  { label: "Techno", color: "#ba5d07" },
  { label: "R&B/Soul", color: "#477d95" },
  { label: "Rock", color: "#777777" },
  { label: "Lo-Fi", color: "#0d73ec" },
  { label: "Ambient", color: "#b06239" },
];

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [playlists, setPlaylists] = useState<AudiusPlaylist[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const libraryTracks = useLibrary((s) => s.tracks);

  useEffect(() => {
    const query = q.trim();
    if (!query) {
      setTracks([]);
      setPlaylists([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const [a, j, p] = await Promise.all([
          audiusSearchTracks(query),
          jamendoSearchTracks(query),
          audiusSearchPlaylists(query),
        ]);
        setTracks([...a, ...j]);
        setPlaylists(p);
      } catch {
        setTracks([]);
        setPlaylists([]);
      } finally {
        setLoading(false);
        setSearched(true);
      }
    }, 350);
    return () => clearTimeout(handle);
  }, [q]);

  const localMatches = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    return libraryTracks
      .filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.artist.toLowerCase().includes(query) ||
          t.album.toLowerCase().includes(query)
      )
      .slice(0, 8);
  }, [q, libraryTracks]);

  return (
    <div className="px-6 pt-[72px]">
      <div className="relative mb-8 max-w-md">
        <SearchIcon
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-black"
          size={20}
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="What do you want to listen to?"
          className="w-full rounded-full bg-white py-3 pl-11 pr-4 font-medium text-black placeholder:text-neutral-500 focus:outline-none"
        />
      </div>

      {!q.trim() && (
        <>
          <h2 className="mb-4 text-2xl font-bold">Browse all</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {BROWSE.map((b) => (
              <button
                key={b.label}
                onClick={() => setQ(b.label)}
                className="relative h-28 overflow-hidden rounded-lg p-4 text-left text-lg font-bold transition hover:brightness-110"
                style={{ backgroundColor: b.color }}
              >
                {b.label}
              </button>
            ))}
          </div>
        </>
      )}

      {loading && (
        <div className="flex items-center gap-2 py-10 text-sub">
          <Loader2 className="h-5 w-5 animate-spin" /> Searching…
        </div>
      )}

      {!loading && q.trim() && (
        <div className="space-y-10">
          {tracks.length > 0 && (
            <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
              <div>
                <h2 className="mb-4 text-2xl font-bold">Top result</h2>
                <TrackCard track={tracks[0]} context={tracks} contextLabel="Search" />
              </div>
              <div>
                <h2 className="mb-4 text-2xl font-bold">Songs</h2>
                <TrackList
                  tracks={tracks.slice(0, 8)}
                  contextLabel="Search"
                  showCover
                  showAlbum={false}
                />
              </div>
            </div>
          )}

          {localMatches.length > 0 && (
            <div>
              <h2 className="mb-4 text-2xl font-bold">From your library</h2>
              <TrackList
                tracks={localMatches}
                contextLabel="Search"
                showCover
                showAlbum
              />
            </div>
          )}

          {playlists.length > 0 && (
            <div>
              <h2 className="mb-4 text-2xl font-bold">Playlists</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                {playlists.map((p) => (
                  <PlaylistCard key={p.id} playlist={p} />
                ))}
              </div>
            </div>
          )}

          {searched &&
            tracks.length === 0 &&
            playlists.length === 0 &&
            localMatches.length === 0 && (
              <p className="text-sub">No results found for &ldquo;{q}&rdquo;.</p>
            )}
        </div>
      )}
    </div>
  );
}
