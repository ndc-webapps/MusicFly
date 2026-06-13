"use client";

import { create } from "zustand";
import type { RepeatMode, Track } from "@/lib/types";
import { resolveStreamUrl } from "@/lib/source";
import { audio } from "@/lib/audio";
import { shuffleInPlace } from "@/lib/utils";
import { db } from "@/lib/db";
import { useLibrary } from "./library";

interface PlayerState {
  queue: Track[];
  original: Track[];
  index: number;
  current: Track | null;
  currentUrl: string | null;
  contextLabel: string;

  isPlaying: boolean;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  progress: number;
  duration: number;

  playContext: (tracks: Track[], startIndex: number, label?: string) => Promise<void>;
  togglePlay: () => void;
  next: (auto?: boolean) => Promise<void>;
  prev: () => Promise<void>;
  seek: (time: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setProgress: (t: number) => void;
  setDuration: (d: number) => void;
  _load: (index: number, play: boolean) => Promise<void>;
}

async function bumpPlayCount(id: string) {
  const t = await db.tracks.get(id);
  if (t) {
    t.playCount = (t.playCount || 0) + 1;
    await db.tracks.put(t);
  }
  useLibrary.getState().pushRecent(id);
}

export const usePlayer = create<PlayerState>((set, get) => ({
  queue: [],
  original: [],
  index: -1,
  current: null,
  currentUrl: null,
  contextLabel: "",
  isPlaying: false,
  volume: 0.8,
  muted: false,
  shuffle: false,
  repeat: "off",
  progress: 0,
  duration: 0,

  playContext: async (tracks, startIndex, label = "") => {
    if (tracks.length === 0) return;
    const { shuffle } = get();
    let queue = tracks.slice();
    let index = startIndex;

    if (shuffle) {
      const start = tracks[startIndex];
      const rest = shuffleInPlace(tracks.filter((_, i) => i !== startIndex));
      queue = [start, ...rest];
      index = 0;
    }

    set({ queue, original: tracks.slice(), index, contextLabel: label });
    await get()._load(index, true);
  },

  _load: async (index, play) => {
    const track = get().queue[index];
    if (!track) return;
    const previous = get().currentUrl;
    let url: string;
    try {
      url = await resolveStreamUrl(track);
    } catch (err) {
      console.warn("Cannot play track", track.title, err);
      // Try to skip forward to a playable track.
      if (index + 1 < get().queue.length) {
        await get()._load(index + 1, play);
      }
      return;
    }
    // Only object URLs (local files) need to be revoked; remote URLs are plain links.
    if (previous && previous.startsWith("blob:")) URL.revokeObjectURL(previous);
    set({
      current: track,
      currentUrl: url,
      index,
      isPlaying: play,
      progress: 0,
    });
    bumpPlayCount(track.id);
  },

  togglePlay: () => {
    if (!get().current) return;
    set({ isPlaying: !get().isPlaying });
  },

  next: async (auto = false) => {
    const { queue, index, repeat } = get();
    if (auto && repeat === "one") {
      const el = audio.el;
      if (el) {
        el.currentTime = 0;
        el.play().catch(() => {});
      }
      return;
    }
    let nextIndex = index + 1;
    if (nextIndex >= queue.length) {
      if (repeat === "all") {
        nextIndex = 0;
      } else {
        set({ isPlaying: false });
        return;
      }
    }
    await get()._load(nextIndex, true);
  },

  prev: async () => {
    const el = audio.el;
    if (el && el.currentTime > 3) {
      el.currentTime = 0;
      return;
    }
    const prevIndex = Math.max(0, get().index - 1);
    await get()._load(prevIndex, true);
  },

  seek: (time) => {
    const el = audio.el;
    if (el) el.currentTime = time;
    set({ progress: time });
  },

  setVolume: (v) => {
    const vol = Math.min(1, Math.max(0, v));
    set({ volume: vol, muted: vol === 0 });
  },

  toggleMute: () => set({ muted: !get().muted }),

  toggleShuffle: () => {
    const { shuffle, original, current } = get();
    const turningOn = !shuffle;
    if (turningOn) {
      if (current) {
        const rest = shuffleInPlace(original.filter((t) => t.id !== current.id));
        set({ shuffle: true, queue: [current, ...rest], index: 0 });
      } else {
        set({ shuffle: true });
      }
    } else {
      // Restore original order, keep current track position.
      const index = current ? original.findIndex((t) => t.id === current.id) : -1;
      set({ shuffle: false, queue: original.slice(), index: index < 0 ? 0 : index });
    }
  },

  cycleRepeat: () => {
    const order: RepeatMode[] = ["off", "all", "one"];
    const next = order[(order.indexOf(get().repeat) + 1) % order.length];
    set({ repeat: next });
  },

  setProgress: (t) => set({ progress: t }),
  setDuration: (d) => set({ duration: d }),
}));
