"use client";

import { Cover } from "./Cover";
import { PlayButton } from "./PlayButton";
import { usePlayer } from "@/store/player";
import type { Track } from "@/lib/types";

export function TrackCard({
  track,
  context,
  contextLabel,
}: {
  track: Track;
  context: Track[];
  contextLabel?: string;
}) {
  const currentId = usePlayer((s) => s.current?.id);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const playContext = usePlayer((s) => s.playContext);
  const isCurrent = currentId === track.id;

  const play = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCurrent) {
      usePlayer.getState().togglePlay();
    } else {
      const i = context.findIndex((t) => t.id === track.id);
      playContext(context, i < 0 ? 0 : i, contextLabel);
    }
  };

  return (
    <div
      onClick={play}
      role="button"
      tabIndex={0}
      className="group flex cursor-pointer flex-col gap-3 rounded-lg bg-card p-3 transition hover:bg-cardhover"
    >
      <div className="relative">
        <Cover
          src={track.artworkUrl}
          albumId={track.albumId}
          alt={track.title}
          className="aspect-square w-full shadow-lg"
        />
        <PlayButton
          playing={isCurrent && isPlaying}
          onClick={play}
          size="md"
          className="absolute bottom-2 right-2 translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
        />
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold">{track.title}</p>
        <p className="mt-1 truncate text-sm text-sub">{track.artist}</p>
      </div>
    </div>
  );
}
