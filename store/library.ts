"use client";

import { create } from "zustand";
import { db, getMeta, setMeta } from "@/lib/db";
import type { Album, Artist, Playlist, Track } from "@/lib/types";
import { invalidateCovers } from "@/lib/covers";

const LIKED_KEY = "liked";
const RECENT_KEY = "recentlyPlayed";
const MAX_RECENT = 30;

interface LibraryState {
  loaded: boolean;
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
  liked: string[];
  recent: string[];

  load: () => Promise<void>;
  refresh: () => Promise<void>;

  trackById: (id: string) => Track | undefined;
  albumById: (id: string) => Album | undefined;
  artistById: (id: string) => Artist | undefined;
  playlistById: (id: string) => Playlist | undefined;

  isLiked: (id: string) => boolean;
  toggleLike: (id: string) => Promise<void>;
  pushRecent: (id: string) => Promise<void>;

  createPlaylist: (name: string) => Promise<string>;
  renamePlaylist: (id: string, name: string) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addToPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  removeFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  reorderPlaylist: (playlistId: string, trackIds: string[]) => Promise<void>;
}

export const useLibrary = create<LibraryState>((set, get) => ({
  loaded: false,
  tracks: [],
  albums: [],
  artists: [],
  playlists: [],
  liked: [],
  recent: [],

  load: async () => {
    if (get().loaded) return;
    await get().refresh();
    set({ loaded: true });
  },

  refresh: async () => {
    const [tracks, albums, artists, playlists, liked, recent] = await Promise.all([
      db.tracks.toArray(),
      db.albums.toArray(),
      db.artists.toArray(),
      db.playlists.toArray(),
      getMeta<string[]>(LIKED_KEY, []),
      getMeta<string[]>(RECENT_KEY, []),
    ]);
    invalidateCovers();
    tracks.sort((a, b) => b.addedAt - a.addedAt);
    albums.sort((a, b) => b.addedAt - a.addedAt);
    playlists.sort((a, b) => b.createdAt - a.createdAt);
    set({ tracks, albums, artists, playlists, liked, recent });
  },

  trackById: (id) => get().tracks.find((t) => t.id === id),
  albumById: (id) => get().albums.find((a) => a.id === id),
  artistById: (id) => get().artists.find((a) => a.id === id),
  playlistById: (id) => get().playlists.find((p) => p.id === id),

  isLiked: (id) => get().liked.includes(id),

  toggleLike: async (id) => {
    const liked = get().liked.slice();
    const idx = liked.indexOf(id);
    if (idx >= 0) liked.splice(idx, 1);
    else liked.unshift(id);
    set({ liked });
    await setMeta(LIKED_KEY, liked);
  },

  pushRecent: async (id) => {
    const recent = [id, ...get().recent.filter((r) => r !== id)].slice(0, MAX_RECENT);
    set({ recent });
    await setMeta(RECENT_KEY, recent);
  },

  createPlaylist: async (name) => {
    const id = `pl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const playlist: Playlist = { id, name, trackIds: [], createdAt: Date.now() };
    await db.playlists.put(playlist);
    set({ playlists: [playlist, ...get().playlists] });
    return id;
  },

  renamePlaylist: async (id, name) => {
    const pl = get().playlistById(id);
    if (!pl) return;
    const updated = { ...pl, name };
    await db.playlists.put(updated);
    set({ playlists: get().playlists.map((p) => (p.id === id ? updated : p)) });
  },

  deletePlaylist: async (id) => {
    await db.playlists.delete(id);
    set({ playlists: get().playlists.filter((p) => p.id !== id) });
  },

  addToPlaylist: async (playlistId, trackId) => {
    const pl = get().playlistById(playlistId);
    if (!pl || pl.trackIds.includes(trackId)) return;
    const updated = { ...pl, trackIds: [...pl.trackIds, trackId] };
    await db.playlists.put(updated);
    set({ playlists: get().playlists.map((p) => (p.id === playlistId ? updated : p)) });
  },

  removeFromPlaylist: async (playlistId, trackId) => {
    const pl = get().playlistById(playlistId);
    if (!pl) return;
    const updated = { ...pl, trackIds: pl.trackIds.filter((t) => t !== trackId) };
    await db.playlists.put(updated);
    set({ playlists: get().playlists.map((p) => (p.id === playlistId ? updated : p)) });
  },

  reorderPlaylist: async (playlistId, trackIds) => {
    const pl = get().playlistById(playlistId);
    if (!pl) return;
    const updated = { ...pl, trackIds };
    await db.playlists.put(updated);
    set({ playlists: get().playlists.map((p) => (p.id === playlistId ? updated : p)) });
  },
}));
