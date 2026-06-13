"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import type { Track } from "@/lib/types";
import { usePlayer } from "@/store/player";
import { cn, formatTime } from "@/lib/utils";
import { Cover } from "./Cover";
import { LikeButton } from "./LikeButton";
import { EqualizerBars } from "./EqualizerBars";
import { TrackMenu } from "./TrackMenu";

export function TrackRow({
  track,
  index,
  context,
  contextLabel,
  showCover = false,
  showAlbum = true,
}: {
  track: Track;
  index: number;
  context: Track[];
  contextLabel?: string;
  showCover?: boolean;
  showAlbum?: boolean;
}) {
  const playContext = usePlayer((s) => s.playContext);
  const currentId = usePlayer((s) => s.current?.id);
  const isPlaying = usePlayer((s) => s.isPlaying);

  const isCurrent = currentId === track.id;
  const isActive = isCurrent && isPlaying;

  const play = () => {
    if (isCurrent) {
      usePlayer.getState().togglePlay();
    } else {
      playContext(context, index, contextLabel);
    }
  };

  return (
    <div
      onDoubleClick={play}
      className={cn(
        "group grid items-center gap-3 rounded-md px-4 py-2 text-sm text-sub hover:bg-white/10",
        showAlbum
          ? "grid-cols-[16px_4fr_3fr_minmax(72px,1fr)]"
          : "grid-cols-[16px_1fr_minmax(72px,1fr)]"
      )}
    >
      {/* index / play */}
      <div className="flex w-4 items-center justify-center">
        {isActive ? (
          <EqualizerBars className="h-3.5" />
        ) : (
          <>
            <span className={cn("tabular-nums group-hover:hidden", isCurrent && "text-brand")}>
              {index + 1}
            </span>
            <button
              onClick={play}
              aria-label={`Play ${track.title}`}
              className="hidden text-white group-hover:block"
            >
              <Play size={14} fill="currentColor" strokeWidth={0} />
            </button>
          </>
        )}
      </div>

      {/* title */}
      <div className="flex min-w-0 items-center gap-3">
        {showCover && <Cover albumId={track.albumId} src={track.artworkUrl} className="h-10 w-10" />}
        <div className="min-w-0">
          <p className={cn("truncate font-medium text-white", isCurrent && "text-brand")}>
            {track.title}
          </p>
          <Link
            href={`/artist/${track.artistId}`}
            onClick={(e) => e.stopPropagation()}
            className="truncate text-[13px] text-sub hover:text-white hover:underline"
          >
            {track.artist}
          </Link>
        </div>
      </div>

      {/* album */}
      {showAlbum && (
        <Link
          href={`/album/${track.albumId}`}
          onClick={(e) => e.stopPropagation()}
          className="truncate text-[13px] hover:text-white hover:underline"
        >
          {track.album}
        </Link>
      )}

      {/* like + duration + menu */}
      <div className="flex items-center justify-end gap-3">
        <LikeButton
          trackId={track.id}
          size={16}
          className="opacity-0 group-hover:opacity-100"
        />
        <span className="w-10 text-right tabular-nums">{formatTime(track.duration)}</span>
        <TrackMenu trackId={track.id} />
      </div>
    </div>
  );
}
