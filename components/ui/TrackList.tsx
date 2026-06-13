"use client";

import { Clock } from "lucide-react";
import { TrackRow } from "./TrackRow";
import type { Track } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TrackList({
  tracks,
  contextLabel,
  showAlbum = true,
  showCover = false,
}: {
  tracks: Track[];
  contextLabel?: string;
  showAlbum?: boolean;
  showCover?: boolean;
}) {
  return (
    <div>
      <div
        className={cn(
          "mb-2 grid items-center gap-3 border-b border-white/10 px-4 pb-2 text-xs uppercase tracking-wide text-sub",
          showAlbum
            ? "grid-cols-[16px_4fr_3fr_minmax(72px,1fr)]"
            : "grid-cols-[16px_1fr_minmax(72px,1fr)]"
        )}
      >
        <div className="text-center">#</div>
        <div>Title</div>
        {showAlbum && <div>Album</div>}
        <div className="flex justify-end pr-1">
          <Clock size={16} />
        </div>
      </div>
      {tracks.map((track, i) => (
        <TrackRow
          key={track.id}
          track={track}
          index={i}
          context={tracks}
          contextLabel={contextLabel}
          showAlbum={showAlbum}
          showCover={showCover}
        />
      ))}
    </div>
  );
}
