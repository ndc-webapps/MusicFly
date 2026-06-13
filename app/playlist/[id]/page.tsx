"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Trash2, ListMusic } from "lucide-react";
import { useLibrary } from "@/store/library";
import { useHeaderColor } from "@/lib/hooks";
import { CollectionView } from "@/components/CollectionView";
import { Cover } from "@/components/ui/Cover";
import { formatTime, pluralize } from "@/lib/utils";
import type { Track } from "@/lib/types";

export default function PlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const loaded = useLibrary((s) => s.loaded);
  const playlists = useLibrary((s) => s.playlists);
  const allTracks = useLibrary((s) => s.tracks);
  const renamePlaylist = useLibrary((s) => s.renamePlaylist);
  const deletePlaylist = useLibrary((s) => s.deletePlaylist);

  const playlist = useMemo(() => playlists.find((p) => p.id === id), [playlists, id]);
  const tracks = useMemo(() => {
    if (!playlist) return [] as Track[];
    return playlist.trackIds
      .map((tid) => allTracks.find((t) => t.id === tid))
      .filter((t): t is Track => Boolean(t));
  }, [playlist, allTracks]);

  const firstAlbum = tracks[0]?.albumId;
  const color = useHeaderColor(firstAlbum);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");

  if (loaded && !playlist) {
    return <div className="px-6 pt-[72px] text-sub">Playlist not found.</div>;
  }
  if (!playlist) return <div className="px-6 pt-[72px]" />;

  const totalSeconds = tracks.reduce((sum, t) => sum + t.duration, 0);

  const cover = firstAlbum ? (
    // reuse album art of the first track for the playlist cover
    <Cover albumId={firstAlbum} className="h-full w-full shadow-2xl" />
  ) : (
    <div className="grid h-full w-full place-items-center rounded bg-gradient-to-br from-violet-600 to-fuchsia-400 shadow-2xl">
      <ListMusic className="h-1/3 w-1/3 text-white" />
    </div>
  );

  const submitRename = () => {
    if (name.trim()) renamePlaylist(playlist.id, name.trim());
    setEditing(false);
  };

  return (
    <CollectionView
      eyebrow="Playlist"
      title={playlist.name}
      color={color}
      cover={cover}
      meta={
        <>
          {tracks.length > 0 && (
            <>
              <span>{pluralize(tracks.length, "song")},</span>
              <span className="ml-1 text-sub">{formatTime(totalSeconds)}</span>
            </>
          )}
          {tracks.length === 0 && <span className="text-sub">Empty playlist</span>}
        </>
      }
      tracks={tracks}
      contextLabel={playlist.name}
      showAlbum
      actions={
        <div className="flex items-center gap-4">
          {editing ? (
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={submitRename}
              onKeyDown={(e) => e.key === "Enter" && submitRename()}
              placeholder={playlist.name}
              className="rounded bg-elevated px-3 py-1.5 text-sm outline-none ring-1 ring-white/20"
            />
          ) : (
            <button
              onClick={() => {
                setName(playlist.name);
                setEditing(true);
              }}
              className="text-sm font-semibold text-sub hover:text-white"
            >
              Rename
            </button>
          )}
          <button
            onClick={() => {
              deletePlaylist(playlist.id);
              router.push("/");
            }}
            aria-label="Delete playlist"
            className="text-sub transition hover:text-white"
          >
            <Trash2 size={20} />
          </button>
        </div>
      }
    />
  );
}
