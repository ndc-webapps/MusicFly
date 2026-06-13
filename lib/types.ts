export type TrackSourceKind = "local" | "audius" | "jamendo";

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumId: string;
  artistId: string;
  trackNo?: number;
  year?: number;
  genre?: string;
  duration: number; // seconds
  hasArt: boolean;
  addedAt: number;
  playCount: number;
  fileKey: string; // key into the `files` table (local source)
  source?: TrackSourceKind; // defaults to "local"
  streamId?: string; // remote id used by streaming sources (e.g. Audius)
  streamUrl?: string; // direct CDN stream URL (e.g. Jamendo)
  artworkUrl?: string; // remote cover art URL (streaming sources)
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  year?: number;
  trackIds: string[];
  addedAt: number;
}

export interface Artist {
  id: string;
  name: string;
  albumIds: string[];
  trackIds: string[];
}

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  trackIds: string[];
  createdAt: number;
}

export type RepeatMode = "off" | "all" | "one";
