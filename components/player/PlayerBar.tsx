"use client";

import { useState } from "react";
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  Volume1,
  VolumeX,
  Mic2,
  ListMusic,
  MonitorSpeaker,
} from "lucide-react";
import { usePlayer } from "@/store/player";
import { cn, formatTime } from "@/lib/utils";
import { Cover } from "@/components/ui/Cover";
import { LikeButton } from "@/components/ui/LikeButton";
import { Slider } from "@/components/ui/Slider";
import Link from "next/link";

export function PlayerBar() {
  const current = usePlayer((s) => s.current);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const progress = usePlayer((s) => s.progress);
  const duration = usePlayer((s) => s.duration);
  const shuffle = usePlayer((s) => s.shuffle);
  const repeat = usePlayer((s) => s.repeat);
  const volume = usePlayer((s) => s.volume);
  const muted = usePlayer((s) => s.muted);

  const [scrub, setScrub] = useState<number | null>(null);

  const togglePlay = usePlayer((s) => s.togglePlay);
  const next = usePlayer((s) => s.next);
  const prev = usePlayer((s) => s.prev);
  const seek = usePlayer((s) => s.seek);
  const setVolume = usePlayer((s) => s.setVolume);
  const toggleMute = usePlayer((s) => s.toggleMute);
  const toggleShuffle = usePlayer((s) => s.toggleShuffle);
  const cycleRepeat = usePlayer((s) => s.cycleRepeat);

  const dur = duration || current?.duration || 0;
  const pos = scrub ?? progress;

  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <footer className="col-span-2 row-start-2 flex items-center justify-between gap-4 px-4">
      {/* Left: track info */}
      <div className="flex min-w-0 items-center gap-3 md:w-[30%]">
        {current ? (
          <>
            <Cover albumId={current.albumId} src={current.artworkUrl} className="h-14 w-14" />
            <div className="min-w-0">
              <Link
                href={`/album/${current.albumId}`}
                className="block truncate text-sm font-medium text-white hover:underline"
              >
                {current.title}
              </Link>
              <Link
                href={`/artist/${current.artistId}`}
                className="block truncate text-xs text-sub hover:text-white hover:underline"
              >
                {current.artist}
              </Link>
            </div>
            <LikeButton trackId={current.id} className="ml-2" />
          </>
        ) : (
          <div className="text-sm text-faint">Nothing playing</div>
        )}
      </div>

      {/* Center: controls */}
      <div className="flex max-w-[722px] flex-1 flex-col items-center gap-2">
        <div className="flex items-center gap-5">
          <button
            onClick={toggleShuffle}
            aria-label="Shuffle"
            className={cn("transition hover:text-white", shuffle ? "text-brand" : "text-sub")}
          >
            <Shuffle size={18} />
          </button>
          <button onClick={() => prev()} aria-label="Previous" className="text-sub transition hover:text-white">
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="grid h-8 w-8 place-items-center rounded-full bg-white text-black transition hover:scale-105"
          >
            {isPlaying ? (
              <Pause size={16} fill="black" strokeWidth={0} />
            ) : (
              <Play size={16} fill="black" strokeWidth={0} className="ml-[1px]" />
            )}
          </button>
          <button onClick={() => next()} aria-label="Next" className="text-sub transition hover:text-white">
            <SkipForward size={20} fill="currentColor" />
          </button>
          <button
            onClick={cycleRepeat}
            aria-label="Repeat"
            className={cn("transition hover:text-white", repeat !== "off" ? "text-brand" : "text-sub")}
          >
            {repeat === "one" ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </button>
        </div>

        <div className="flex w-full items-center gap-2">
          <span className="w-10 text-right text-[11px] tabular-nums text-sub">
            {formatTime(pos)}
          </span>
          <Slider
            value={pos}
            max={dur}
            step={1}
            ariaLabel="Seek"
            onValueChange={(v) => setScrub(v)}
            onValueCommit={(v) => {
              seek(v);
              setScrub(null);
            }}
          />
          <span className="w-10 text-[11px] tabular-nums text-sub">{formatTime(dur)}</span>
        </div>
      </div>

      {/* Right: volume */}
      <div className="flex items-center justify-end gap-3 md:w-[30%]">
        <Link href="/queue" aria-label="Queue" className="hidden text-sub hover:text-white md:block">
          <ListMusic size={18} />
        </Link>
        <Mic2 size={18} className="hidden text-sub md:block" />
        <MonitorSpeaker size={18} className="hidden text-sub md:block" />
        <button onClick={toggleMute} aria-label="Mute" className="text-sub hover:text-white">
          <VolumeIcon size={18} />
        </button>
        <div className="hidden w-24 md:block">
          <Slider
            value={muted ? 0 : volume}
            max={1}
            step={0.01}
            ariaLabel="Volume"
            onValueChange={(v) => setVolume(v)}
          />
        </div>
      </div>
    </footer>
  );
}
