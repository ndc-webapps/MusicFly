"use client";

import type { ReactNode } from "react";
import { Hero } from "./ui/Hero";
import { TrackList } from "./ui/TrackList";
import { PlayButton } from "./ui/PlayButton";
import { usePlayer } from "@/store/player";
import type { Track } from "@/lib/types";

export function CollectionView({
  eyebrow,
  title,
  color,
  cover,
  meta,
  tracks,
  contextLabel,
  showAlbum = true,
  showCover = false,
  actions,
}: {
  eyebrow: string;
  title: string;
  color: string;
  cover: ReactNode;
  meta: ReactNode;
  tracks: Track[];
  contextLabel?: string;
  showAlbum?: boolean;
  showCover?: boolean;
  actions?: ReactNode;
}) {
  const playContext = usePlayer((s) => s.playContext);
  const currentId = usePlayer((s) => s.current?.id);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const playingHere = isPlaying && tracks.some((t) => t.id === currentId);

  const onPlay = () => {
    if (playingHere) {
      usePlayer.getState().togglePlay();
    } else if (tracks.length) {
      playContext(tracks, 0, contextLabel);
    }
  };

  return (
    <div>
      <Hero color={color} eyebrow={eyebrow} title={title} meta={meta} cover={cover} />
      <div
        className="px-6 pb-6 pt-6"
        style={{
          background: `linear-gradient(to bottom, ${color}66, rgba(18,18,18,1) 260px)`,
        }}
      >
        <div className="mb-6 flex items-center gap-6">
          <PlayButton size="lg" playing={playingHere} onClick={onPlay} />
          {actions}
        </div>
        {tracks.length > 0 ? (
          <TrackList
            tracks={tracks}
            contextLabel={contextLabel}
            showAlbum={showAlbum}
            showCover={showCover}
          />
        ) : (
          <p className="py-12 text-center text-sub">No songs here yet.</p>
        )}
      </div>
    </div>
  );
}
