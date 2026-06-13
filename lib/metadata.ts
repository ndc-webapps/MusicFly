import { db } from "./db";
import type { Track } from "./types";
import { slug } from "./utils";

export const AUDIO_EXT = ["mp3", "flac", "m4a", "aac", "ogg", "opus", "wav"];

export interface ImportEntry {
  file: File;
  handle?: FileSystemFileHandle;
}

export interface ImportProgress {
  total: number;
  done: number;
  current: string;
  imported: number;
}

function extOf(name: string): string {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

async function stableId(name: string, size: number, lastModified: number): Promise<string> {
  const data = new TextEncoder().encode(`${name}|${size}|${lastModified}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 20);
}

function probeDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const el = document.createElement("audio");
    el.preload = "metadata";
    const url = URL.createObjectURL(file);
    const cleanup = () => URL.revokeObjectURL(url);
    el.onloadedmetadata = () => {
      const d = el.duration;
      cleanup();
      resolve(isFinite(d) ? d : 0);
    };
    el.onerror = () => {
      cleanup();
      resolve(0);
    };
    el.src = url;
  });
}

export async function importEntries(
  entries: ImportEntry[],
  onProgress?: (p: ImportProgress) => void
): Promise<number> {
  const audioEntries = entries.filter((e) => AUDIO_EXT.includes(extOf(e.file.name)));
  let done = 0;
  let imported = 0;

  for (const entry of audioEntries) {
    onProgress?.({ total: audioEntries.length, done, current: entry.file.name, imported });
    try {
      const added = await importOne(entry.file, entry.handle);
      if (added) imported++;
    } catch (err) {
      console.warn("Failed to import", entry.file.name, err);
    }
    done++;
  }

  onProgress?.({ total: audioEntries.length, done, current: "", imported });
  return imported;
}

async function importOne(file: File, handle?: FileSystemFileHandle): Promise<boolean> {
  const id = await stableId(file.name, file.size, file.lastModified);

  // Skip if already in the library.
  if (await db.tracks.get(id)) return false;

  let title = file.name.replace(/\.[^.]+$/, "");
  let artist = "Unknown Artist";
  let album = "Unknown Album";
  let trackNo: number | undefined;
  let year: number | undefined;
  let genre: string | undefined;
  let duration = 0;
  let picture: Blob | null = null;

  try {
    const mm = await import("music-metadata");
    const meta = await mm.parseBlob(file, { duration: true });
    const c = meta.common;
    if (c.title) title = c.title;
    if (c.artist) artist = c.artist;
    if (c.albumartist) artist = c.albumartist || artist;
    if (c.artist) artist = c.artist; // track artist wins for display
    if (c.album) album = c.album;
    trackNo = c.track?.no ?? undefined;
    year = c.year ?? undefined;
    genre = c.genre?.[0];
    duration = meta.format.duration ?? 0;
    const pic = c.picture?.[0];
    if (pic) {
      picture = new Blob([pic.data as BlobPart], { type: pic.format || "image/jpeg" });
    }
  } catch {
    // music-metadata couldn't parse this file — fall back to filename + probe.
  }

  if (!duration) {
    duration = await probeDuration(file).catch(() => 0);
  }

  const artistId = slug(artist);
  const albumId = slug(`${artist}-${album}`);
  const now = Date.now();

  const track: Track = {
    id,
    title,
    artist,
    album,
    albumId,
    artistId,
    trackNo,
    year,
    genre,
    duration,
    hasArt: !!picture,
    addedAt: now,
    playCount: 0,
    fileKey: id,
  };

  await db.transaction(
    "rw",
    [db.tracks, db.albums, db.artists, db.art, db.files],
    async () => {
      await db.tracks.put(track);
      await db.files.put({
        id,
        name: file.name,
        handle: handle,
        blob: handle ? undefined : file,
      });

      if (picture && !(await db.art.get(albumId))) {
        await db.art.put({ id: albumId, blob: picture });
      }

      const existingAlbum = await db.albums.get(albumId);
      if (existingAlbum) {
        if (!existingAlbum.trackIds.includes(id)) {
          existingAlbum.trackIds.push(id);
          await db.albums.put(existingAlbum);
        }
      } else {
        await db.albums.put({
          id: albumId,
          title: album,
          artist,
          artistId,
          year,
          trackIds: [id],
          addedAt: now,
        });
      }

      const existingArtist = await db.artists.get(artistId);
      if (existingArtist) {
        if (!existingArtist.trackIds.includes(id)) existingArtist.trackIds.push(id);
        if (!existingArtist.albumIds.includes(albumId)) existingArtist.albumIds.push(albumId);
        await db.artists.put(existingArtist);
      } else {
        await db.artists.put({
          id: artistId,
          name: artist,
          albumIds: [albumId],
          trackIds: [id],
        });
      }
    }
  );

  return true;
}
