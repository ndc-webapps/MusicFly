"use client";

import { useMemo } from "react";
import { Heart } from "lucide-react";
import { useLibrary } from "@/store/library";
import { CollectionView } from "@/components/CollectionView";
import { formatTime, pluralize } from "@/lib/utils";
import type { Track } from "@/lib/types";

export default function LikedPage() {
  const liked = useLibrary((s) => s.liked);
  const allTracks = useLibrary((s) => s.tracks);

  const tracks = useMemo(
    () =>
      liked
        .map((id) => allTracks.find((t) => t.id === id))
        .filter((t): t is Track => Boolean(t)),
    [liked, allTracks]
  );

  const totalSeconds = tracks.reduce((sum, t) => sum + t.duration, 0);

  return (
    <CollectionView
      eyebrow="Playlist"
      title="Liked Songs"
      color="#3f1a78"
      cover={
        <div className="grid h-full w-full place-items-center rounded bg-gradient-to-br from-indigo-600 to-violet-300 shadow-2xl">
          <Heart className="h-1/3 w-1/3 text-white" fill="white" />
        </div>
      }
      meta={
        tracks.length > 0 ? (
          <>
            <span>{pluralize(tracks.length, "song")},</span>
            <span className="ml-1 text-sub">{formatTime(totalSeconds)}</span>
          </>
        ) : (
          <span className="text-sub">Songs you like will appear here</span>
        )
      }
      tracks={tracks}
      contextLabel="Liked Songs"
      showAlbum
      showCover
    />
  );
}
