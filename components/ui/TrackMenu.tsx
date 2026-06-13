"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal, Plus, Check } from "lucide-react";
import { useLibrary } from "@/store/library";

export function TrackMenu({ trackId }: { trackId: string }) {
  const playlists = useLibrary((s) => s.playlists);
  const addToPlaylist = useLibrary((s) => s.addToPlaylist);
  const createPlaylist = useLibrary((s) => s.createPlaylist);
  const liked = useLibrary((s) => s.liked).includes(trackId);
  const toggleLike = useLibrary((s) => s.toggleLike);

  const newPlaylistWithTrack = async () => {
    const id = await createPlaylist(`My Playlist #${playlists.length + 1}`);
    await addToPlaylist(id, trackId);
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          aria-label="More options"
          className="text-faint opacity-0 transition hover:scale-110 hover:text-white group-hover:opacity-100 data-[state=open]:opacity-100"
        >
          <MoreHorizontal size={18} />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          onClick={(e) => e.stopPropagation()}
          className="z-50 max-h-80 min-w-[220px] overflow-y-auto rounded-md bg-elevated p-1 text-sm shadow-2xl"
        >
          <DropdownMenu.Item
            onSelect={() => toggleLike(trackId)}
            className="flex cursor-pointer items-center justify-between rounded px-3 py-2 outline-none hover:bg-white/10"
          >
            {liked ? "Remove from Liked Songs" : "Save to Liked Songs"}
            {liked && <Check size={16} className="text-brand" />}
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-white/10" />
          <DropdownMenu.Label className="px-3 py-1 text-xs uppercase tracking-wide text-faint">
            Add to playlist
          </DropdownMenu.Label>
          <DropdownMenu.Item
            onSelect={newPlaylistWithTrack}
            className="flex cursor-pointer items-center gap-2 rounded px-3 py-2 outline-none hover:bg-white/10"
          >
            <Plus size={16} /> New playlist
          </DropdownMenu.Item>
          {playlists.map((pl) => (
            <DropdownMenu.Item
              key={pl.id}
              onSelect={() => addToPlaylist(pl.id, trackId)}
              className="cursor-pointer truncate rounded px-3 py-2 outline-none hover:bg-white/10"
            >
              {pl.name}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
