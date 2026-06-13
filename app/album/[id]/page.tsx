"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useMemo } from "react";
import { useLibrary } from "@/store/library";
import { useHeaderColor } from "@/lib/hooks";
import { Cover } from "@/components/ui/Cover";
import { CollectionView } from "@/components/CollectionView";
import { formatTime, pluralize } from "@/lib/utils";

export default function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const loaded = useLibrary((s) => s.loaded);
  const albums = useLibrary((s) => s.albums);
  const allTracks = useLibrary((s) => s.tracks);
  const color = useHeaderColor(id);

  const album = useMemo(() => albums.find((a) => a.id === id), [albums, id]);
  const tracks = useMemo(
    () =>
      allTracks
        .filter((t) => t.albumId === id)
        .sort((a, b) => (a.trackNo ?? 0) - (b.trackNo ?? 0)),
    [allTracks, id]
  );

  if (loaded && !album) {
    return <div className="px-6 pt-[72px] text-sub">Album not found.</div>;
  }
  if (!album) return <div className="px-6 pt-[72px]" />;

  const totalSeconds = tracks.reduce((sum, t) => sum + t.duration, 0);

  return (
    <CollectionView
      eyebrow="Album"
      title={album.title}
      color={color}
      cover={<Cover albumId={album.id} className="h-full w-full shadow-2xl" />}
      meta={
        <>
          <Link href={`/artist/${album.artistId}`} className="font-bold hover:underline">
            {album.artist}
          </Link>
          {album.year && <span className="mx-1">· {album.year}</span>}
          <span className="mx-1">· {pluralize(tracks.length, "song")},</span>
          <span className="ml-1 text-sub">{formatTime(totalSeconds)}</span>
        </>
      }
      tracks={tracks}
      contextLabel={album.title}
      showAlbum={false}
    />
  );
}
