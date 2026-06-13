"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { audiusPlaylist, type AudiusPlaylist } from "@/lib/audius";
import type { Track } from "@/lib/types";
import { CollectionView } from "@/components/CollectionView";
import { Cover } from "@/components/ui/Cover";
import { useHeaderColor } from "@/lib/hooks";
import { formatTime, pluralize } from "@/lib/utils";

export default function OnlinePlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<{ playlist: AudiusPlaylist | null; tracks: Track[] } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    audiusPlaylist(id)
      .then((d) => active && setData(d))
      .catch(() => active && setData({ playlist: null, tracks: [] }));
    return () => {
      active = false;
    };
  }, [id]);

  const color = useHeaderColor(undefined, data?.playlist?.artworkUrl);

  if (!data) {
    return (
      <div className="flex items-center gap-2 px-6 pt-[72px] text-sub">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading playlist…
      </div>
    );
  }
  if (!data.playlist) {
    return <div className="px-6 pt-[72px] text-sub">Playlist not found.</div>;
  }

  const total = data.tracks.reduce((sum, t) => sum + t.duration, 0);

  return (
    <CollectionView
      eyebrow="Playlist"
      title={data.playlist.name}
      color={color}
      cover={<Cover src={data.playlist.artworkUrl} className="h-full w-full shadow-2xl" />}
      meta={
        <>
          <span className="font-bold">{data.playlist.user}</span>
          <span className="mx-1">· {pluralize(data.tracks.length, "song")},</span>
          <span className="ml-1 text-sub">{formatTime(total)}</span>
        </>
      }
      tracks={data.tracks}
      contextLabel={data.playlist.name}
      showAlbum={false}
      showCover
    />
  );
}
