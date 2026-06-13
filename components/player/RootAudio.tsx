"use client";

import { useEffect, useRef } from "react";
import { usePlayer } from "@/store/player";
import { audio } from "@/lib/audio";

export function RootAudio() {
  const ref = useRef<HTMLAudioElement>(null);
  const currentUrl = usePlayer((s) => s.currentUrl);
  const isPlaying = usePlayer((s) => s.isPlaying);
  const volume = usePlayer((s) => s.volume);
  const muted = usePlayer((s) => s.muted);

  useEffect(() => {
    audio.set(ref.current);
    return () => audio.set(null);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (el && currentUrl && el.src !== currentUrl) {
      el.src = currentUrl;
      el.load();
    }
  }, [currentUrl]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !currentUrl) return;
    if (isPlaying) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isPlaying, currentUrl]);

  useEffect(() => {
    const el = ref.current;
    if (el) el.volume = muted ? 0 : volume;
  }, [volume, muted]);

  return (
    <audio
      ref={ref}
      onTimeUpdate={(e) => usePlayer.getState().setProgress(e.currentTarget.currentTime)}
      onLoadedMetadata={(e) => usePlayer.getState().setDuration(e.currentTarget.duration)}
      onEnded={() => usePlayer.getState().next(true)}
    />
  );
}
