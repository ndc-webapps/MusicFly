"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { PlayerBar } from "@/components/player/PlayerBar";
import { RootAudio } from "@/components/player/RootAudio";
import { ImportDialog } from "@/components/ImportDialog";
import { useLibrary } from "@/store/library";
import { useUI } from "@/store/ui";
import { usePlayer } from "@/store/player";
import { dataTransferToEntries } from "@/lib/import-sources";
import { Music4 } from "lucide-react";

export function AppShell({ children }: { children: ReactNode }) {
  const load = useLibrary((s) => s.load);
  const runImport = useUI((s) => s.runImport);
  const [solid, setSolid] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);

  useEffect(() => {
    load();
  }, [load]);

  // Global keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
        return;
      }
      const player = usePlayer.getState();
      switch (e.code) {
        case "Space":
          e.preventDefault();
          player.togglePlay();
          break;
        case "ArrowRight":
          if (e.shiftKey) player.next();
          else player.seek(Math.min((player.duration || 0), player.progress + 5));
          break;
        case "ArrowLeft":
          if (e.shiftKey) player.prev();
          else player.seek(Math.max(0, player.progress - 5));
          break;
        case "ArrowUp":
          e.preventDefault();
          player.setVolume(player.volume + 0.05);
          break;
        case "ArrowDown":
          e.preventDefault();
          player.setVolume(player.volume - 0.05);
          break;
        case "KeyM":
          player.toggleMute();
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className="grid h-screen grid-cols-1 gap-2 bg-black p-2 md:grid-cols-[280px_1fr]"
      style={{ gridTemplateRows: "1fr 88px" }}
      onDragEnter={(e) => {
        e.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => {
        dragDepth.current -= 1;
        if (dragDepth.current <= 0) setDragging(false);
      }}
      onDrop={async (e) => {
        e.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        const entries = await dataTransferToEntries(e.dataTransfer);
        runImport(entries);
      }}
    >
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <main
        onScroll={(e) => setSolid(e.currentTarget.scrollTop > 64)}
        className="relative col-start-1 row-start-1 overflow-y-auto rounded-lg bg-base md:col-start-2"
      >
        <TopBar solid={solid} />
        <div className="-mt-[60px] min-h-full pb-10">{children}</div>
      </main>

      <PlayerBar />
      <RootAudio />
      <ImportDialog />

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-[60] grid place-items-center bg-black/70 backdrop-blur">
          <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-brand px-16 py-12">
            <Music4 className="h-12 w-12 text-brand" />
            <p className="text-xl font-bold">Drop to import</p>
            <p className="text-sm text-sub">Folders and audio files welcome</p>
          </div>
        </div>
      )}
    </div>
  );
}
