import type { Track } from "./types";

const APP = "MusicFly";

// Audius is a decentralized streaming network. We resolve a discovery host once,
// then hit its public REST API. No API key or login required.
let hostPromise: Promise<string> | null = null;

async function getHost(): Promise<string> {
  if (!hostPromise) {
    hostPromise = (async () => {
      try {
        const res = await fetch("https://api.audius.co");
        const json = await res.json();
        const hosts: string[] = json.data || [];
        if (hosts.length) return hosts[Math.floor(Math.random() * hosts.length)];
      } catch {
        /* fall through */
      }
      return "https://discoveryprovider.audius.co";
    })();
  }
  return hostPromise;
}

function pickArt(art?: Record<string, string>): string | undefined {
  if (!art) return undefined;
  return art["480x480"] || art["1000x1000"] || art["150x150"];
}

export interface AudiusPlaylist {
  id: string;
  name: string;
  user: string;
  trackCount: number;
  artworkUrl?: string;
}

export interface AudiusArtist {
  id: string;
  name: string;
  handle: string;
  artworkUrl?: string;
}

function mapTrack(t: any): Track {
  return {
    id: `audius:${t.id}`,
    title: t.title ?? "Untitled",
    artist: t.user?.name ?? "Unknown Artist",
    album: t.genre || "Audius",
    albumId: `audius-user:${t.user?.id ?? "x"}`,
    artistId: `audius:${t.user?.id ?? "x"}`,
    duration: t.duration ?? 0,
    hasArt: !!pickArt(t.artwork),
    addedAt: 0,
    playCount: t.play_count ?? 0,
    fileKey: "",
    source: "audius",
    streamId: String(t.id),
    artworkUrl: pickArt(t.artwork),
  };
}

function mapPlaylist(p: any): AudiusPlaylist {
  return {
    id: String(p.id),
    name: p.playlist_name ?? p.name ?? "Playlist",
    user: p.user?.name ?? "Unknown",
    trackCount: p.track_count ?? 0,
    artworkUrl: pickArt(p.artwork),
  };
}

function mapArtist(u: any): AudiusArtist {
  return {
    id: String(u.id),
    name: u.name ?? u.handle ?? "Artist",
    handle: u.handle ?? "",
    artworkUrl: pickArt(u.profile_picture),
  };
}

async function getJson(path: string, params: Record<string, string> = {}): Promise<any> {
  const host = await getHost();
  const url = new URL(`${host}/v1${path}`);
  url.searchParams.set("app_name", APP);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Audius ${path} -> ${res.status}`);
  return res.json();
}

export async function audiusStreamUrl(id: string): Promise<string> {
  const host = await getHost();
  return `${host}/v1/tracks/${id}/stream?app_name=${APP}`;
}

export async function audiusTrending(genre?: string, limit = 20): Promise<Track[]> {
  const params: Record<string, string> = { limit: String(limit) };
  if (genre) params.genre = genre;
  const json = await getJson("/tracks/trending", params);
  return (json.data || []).map(mapTrack);
}

export async function audiusFeaturedPlaylists(limit = 12): Promise<AudiusPlaylist[]> {
  const json = await getJson("/playlists/trending", { limit: String(limit) });
  return (json.data || []).map(mapPlaylist);
}

export async function audiusSearchTracks(query: string): Promise<Track[]> {
  const json = await getJson("/tracks/search", { query });
  return (json.data || []).map(mapTrack);
}

export async function audiusSearchPlaylists(query: string): Promise<AudiusPlaylist[]> {
  const json = await getJson("/playlists/search", { query });
  return (json.data || []).map(mapPlaylist);
}

export async function audiusSearchArtists(query: string): Promise<AudiusArtist[]> {
  const json = await getJson("/users/search", { query });
  return (json.data || []).map(mapArtist);
}

export async function audiusPlaylist(
  id: string
): Promise<{ playlist: AudiusPlaylist | null; tracks: Track[] }> {
  const [meta, tracksJson] = await Promise.all([
    getJson(`/playlists/${id}`).catch(() => null),
    getJson(`/playlists/${id}/tracks`).catch(() => ({ data: [] })),
  ]);
  const playlist = meta?.data?.[0] ? mapPlaylist(meta.data[0]) : null;
  const tracks = (tracksJson.data || []).map(mapTrack);
  return { playlist, tracks };
}
