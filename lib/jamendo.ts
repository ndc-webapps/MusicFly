import type { Track } from "./types";

// Jamendo hosts full-length tracks released under Creative Commons / open
// licenses and provides a free public API. Each app needs its own client_id
// (instant, free signup, no approval wait): https://devportal.jamendo.com/signup
// Set NEXT_PUBLIC_JAMENDO_CLIENT_ID in .env.local to enable this source. If it
// isn't set, all functions below resolve to empty results so the rest of the
// app keeps working without it.
const CLIENT_ID = process.env.NEXT_PUBLIC_JAMENDO_CLIENT_ID;
const BASE = "https://api.jamendo.com/v3.0";

export const jamendoEnabled = !!CLIENT_ID;

function mapTrack(t: any): Track {
  return {
    id: `jamendo:${t.id}`,
    title: t.name ?? "Untitled",
    artist: t.artist_name ?? "Unknown Artist",
    album: t.album_name || "Jamendo",
    albumId: `jamendo-album:${t.album_id ?? t.artist_id ?? "x"}`,
    artistId: `jamendo:${t.artist_id ?? "x"}`,
    duration: t.duration ?? 0,
    hasArt: !!t.image,
    addedAt: 0,
    playCount: 0,
    fileKey: "",
    source: "jamendo",
    streamId: String(t.id),
    streamUrl: t.audio || undefined,
    artworkUrl: t.image || undefined,
  };
}

async function getTracks(params: Record<string, string>): Promise<Track[]> {
  if (!CLIENT_ID) return [];
  const url = new URL(`${BASE}/tracks/`);
  url.searchParams.set("client_id", CLIENT_ID);
  url.searchParams.set("format", "json");
  url.searchParams.set("audioformat", "mp32");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Jamendo /tracks -> ${res.status}`);
  const json = await res.json();
  return (json.results || []).filter((t: any) => t.audio).map(mapTrack);
}

export async function jamendoSearchTracks(query: string, limit = 20): Promise<Track[]> {
  return getTracks({ search: query, limit: String(limit) });
}

export async function jamendoPopular(limit = 20): Promise<Track[]> {
  return getTracks({ order: "popularity_month", limit: String(limit) });
}
