import { db } from "./db";

// Caches object URLs for album art so we create each blob URL only once.
const cache = new Map<string, string | null>();
const pending = new Map<string, Promise<string | null>>();

export async function getCoverUrl(albumId: string): Promise<string | null> {
  if (cache.has(albumId)) return cache.get(albumId)!;
  if (pending.has(albumId)) return pending.get(albumId)!;

  const p = (async () => {
    const rec = await db.art.get(albumId);
    const url = rec ? URL.createObjectURL(rec.blob) : null;
    cache.set(albumId, url);
    pending.delete(albumId);
    return url;
  })();

  pending.set(albumId, p);
  return p;
}

export function invalidateCovers() {
  for (const url of cache.values()) {
    if (url) URL.revokeObjectURL(url);
  }
  cache.clear();
  pending.clear();
}
