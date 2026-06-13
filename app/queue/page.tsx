"use client";

import { useMemo } from "react";
import { usePlayer } from "@/store/player";
import { TrackRow } from "@/components/ui/TrackRow";
import { TrackList } from "@/components/ui/TrackList";

export default function QueuePage() {
  const queue = usePlayer((s) => s.queue);
  const index = usePlayer((s) => s.index);
  const current = usePlayer((s) => s.current);

  const upcoming = useMemo(() => queue.slice(index + 1), [queue, index]);

  return (
    <div className="px-6 pt-[72px]">
      <h1 className="mb-6 text-3xl font-black tracking-tight">Queue</h1>

      {!current && <p className="text-sub">Nothing in the queue. Play something to get started.</p>}

      {current && (
        <>
          <h2 className="mb-2 text-lg font-bold">Now playing</h2>
          <div className="mb-8">
            <TrackRow track={current} index={index} context={queue} showAlbum />
          </div>

          {upcoming.length > 0 && (
            <>
              <h2 className="mb-2 text-lg font-bold">Next up</h2>
              <TrackList tracks={upcoming} contextLabel="Queue" showAlbum />
            </>
          )}
        </>
      )}
    </div>
  );
}
