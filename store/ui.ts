"use client";

import { create } from "zustand";
import { importEntries, type ImportEntry, type ImportProgress } from "@/lib/metadata";
import { useLibrary } from "./library";

interface UIState {
  importOpen: boolean;
  importing: boolean;
  progress: ImportProgress | null;
  lastImported: number | null;

  openImport: () => void;
  closeImport: () => void;
  runImport: (entries: ImportEntry[]) => Promise<void>;
}

export const useUI = create<UIState>((set, get) => ({
  importOpen: false,
  importing: false,
  progress: null,
  lastImported: null,

  openImport: () => set({ importOpen: true, lastImported: null }),
  closeImport: () => {
    if (!get().importing) set({ importOpen: false, progress: null });
  },

  runImport: async (entries) => {
    if (entries.length === 0) return;
    set({
      importOpen: true,
      importing: true,
      lastImported: null,
      progress: { total: entries.length, done: 0, current: "", imported: 0 },
    });
    const count = await importEntries(entries, (p) => set({ progress: p }));
    await useLibrary.getState().refresh();
    set({ importing: false, lastImported: count, progress: null });
  },
}));
