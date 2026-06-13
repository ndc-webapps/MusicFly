import { db } from "./db";
import type { Track } from "./types";
import { audiusStreamUrl } from "./audius";

// Pluggable audio backend. All UI talks to this interface only, so the source
// (local files, a preview API, a self-hosted stream, etc.) can be swapped
// without touching components.
export interface TrackSource {
  getStreamUrl(track: Track): Promise<string>;
  getCoverArt(track: Track): Promise<string | null>;
}

async function resolveFile(track: Track): Promise<File | Blob | null> {
  const rec = await db.files.get(track.fileKey);
  if (!rec) return null;

  if (rec.handle) {
    const handle = rec.handle as any;
    try {
      let perm = await handle.queryPermission?.({ mode: "read" });
      if (perm !== "granted") {
        perm = await handle.requestPermission?.({ mode: "read" });
      }
      if (perm !== "granted") return null;
      return await handle.getFile();
    } catch {
      return null;
    }
  }

  return rec.blob ?? null;
}

export const LocalFileSource: TrackSource = {
  async getStreamUrl(track) {
    const file = await resolveFile(track);
    if (!file) throw new Error("Audio file is no longer available");
    return URL.createObjectURL(file);
  },

  async getCoverArt(track) {
    const rec = await db.art.get(track.albumId);
    return rec ? URL.createObjectURL(rec.blob) : null;
  },
};

export const AudiusSource: TrackSource = {
  async getStreamUrl(track) {
    if (!track.streamId) throw new Error("Missing stream id");
    return audiusStreamUrl(track.streamId);
  },
  async getCoverArt(track) {
    return track.artworkUrl ?? null;
  },
};

export const JamendoSource: TrackSource = {
  async getStreamUrl(track) {
    if (!track.streamUrl) throw new Error("Missing stream url");
    return track.streamUrl;
  },
  async getCoverArt(track) {
    return track.artworkUrl ?? null;
  },
};

// Dispatches to the correct backend based on the track's source.
export async function resolveStreamUrl(track: Track): Promise<string> {
  if (track.source === "audius") return AudiusSource.getStreamUrl(track);
  if (track.source === "jamendo") return JamendoSource.getStreamUrl(track);
  return LocalFileSource.getStreamUrl(track);
}
