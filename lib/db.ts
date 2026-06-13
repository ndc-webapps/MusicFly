import Dexie, { type Table } from "dexie";
import type { Track, Album, Artist, Playlist } from "./types";

export interface ArtRecord {
  id: string; // albumId
  blob: Blob;
}

export interface FileRecord {
  id: string; // track id
  name: string;
  handle?: FileSystemFileHandle; // present when imported via File System Access API
  blob?: Blob; // present when imported via <input> / drag-drop
}

export interface MetaRecord {
  key: string;
  value: unknown;
}

class MusicDB extends Dexie {
  tracks!: Table<Track, string>;
  albums!: Table<Album, string>;
  artists!: Table<Artist, string>;
  playlists!: Table<Playlist, string>;
  art!: Table<ArtRecord, string>;
  files!: Table<FileRecord, string>;
  meta!: Table<MetaRecord, string>;

  constructor() {
    super("musicfly");
    this.version(1).stores({
      tracks: "id, album, artist, albumId, artistId, addedAt",
      albums: "id, artistId, addedAt",
      artists: "id",
      playlists: "id, createdAt",
      art: "id",
      files: "id",
      meta: "key",
    });
  }
}

export const db = new MusicDB();

export async function getMeta<T>(key: string, fallback: T): Promise<T> {
  const rec = await db.meta.get(key);
  return rec ? (rec.value as T) : fallback;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  await db.meta.put({ key, value });
}
