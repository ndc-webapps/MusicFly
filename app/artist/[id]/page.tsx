"use client";

import { useParams } from "next/navigation";
import { useMemo } from "react";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { useHeaderColor } from "@/lib/hooks";
import { Hero } from "@/components/ui/Hero";
import { Cover } from "@/components/ui/Cover";
import { PlayButton } from "@/components/ui/PlayButton";
import { TrackList } from "@/components/ui/TrackList";
import { SectionGrid } from "@/components/ui/SectionGrid";
import { AlbumCard } from "@/components/ui/AlbumCard";
import { pluralize } from "@/lib/utils";

export default function ArtistPage() {
  const { id } = useParams<{ id: string }>();
  const loaded = useLibrary((s) => s.loaded);
  const artists = useLibrary((s) => s.artists);
  const albums = useLibrary((s) => s.albums);
  const allTracks = useLibrary((s) => s.tracks);
  const playContext = usePlayer((s) => s.playContext);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const currentArtist = usePlayer((s) => s.current?.artistId);

  const artist = useMemo(() => artists.find((a) => a.id === id), [artists, id]);
  const artistTracks = useMemo(
    () => allTracks.filter((t) => t.artistId === id),
    [allTracks, id]
  );
  const popular = useMemo(
    () =>
      [...artistTracks]
        .sort((a, b) => b.playCount - a.playCount || b.addedAt - a.addedAt)
        .slice(0, 5),
    [artistTracks]
  );
  const artistAlbums = useMemo(() => albums.filter((a) => a.artistId === id), [albums, id]);
  const color = useHeaderColor(artist?.albumIds[0]);

  if (loaded && !artist) {
    return <div className="px-6 pt-[72px] text-sub">Artist not found.</div>;
  }
  if (!artist) return <div className="px-6 pt-[72px]" />;

  const playingHere = isPlaying && currentArtist === id;

  return (
    <div>
      <Hero
        color={color}
        eyebrow="Artist"
        title={artist.name}
        cover={
          <Cover
            albumId={artist.albumIds[0] ?? ""}
            className="h-full w-full shadow-2xl"
            rounded="rounded-full"
          />
        }
        meta={
          <span className="text-sub">
            {pluralize(artistTracks.length, "song")} · {pluralize(artistAlbums.length, "album")}
          </span>
        }
      />

      <div
        className="px-6 pb-6 pt-6"
        style={{ background: `linear-gradient(to bottom, ${color}66, rgba(18,18,18,1) 260px)` }}
      >
        <div className="mb-6">
          <PlayButton
            size="lg"
            playing={playingHere}
            onClick={() => {
              if (playingHere) usePlayer.getState().togglePlay();
              else playContext(artistTracks, 0, artist.name);
            }}
          />
        </div>

        <h2 className="mb-3 text-2xl font-bold">Popular</h2>
        <TrackList tracks={popular} contextLabel={artist.name} showAlbum showCover />

        {artistAlbums.length > 0 && (
          <div className="mt-8">
            <SectionGrid title="Discography">
              {artistAlbums.map((album) => (
                <AlbumCard key={album.id} album={album} />
              ))}
            </SectionGrid>
          </div>
        )}
      </div>
    </div>
  );
}
