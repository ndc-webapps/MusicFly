"use client";

import { useEffect, useState } from "react";
import { getCoverUrl } from "./covers";
import { dominantColor } from "./color";

export function useCoverUrl(albumId: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    if (!albumId) {
      setUrl(null);
      return;
    }
    getCoverUrl(albumId).then((u) => {
      if (active) setUrl(u);
    });
    return () => {
      active = false;
    };
  }, [albumId]);
  return url;
}

export function useHeaderColor(albumId?: string, directUrl?: string): string {
  const [color, setColor] = useState("#404040");
  useEffect(() => {
    let active = true;
    const run = async () => {
      let u: string | null = directUrl ?? null;
      if (!u && albumId) u = await getCoverUrl(albumId);
      if (!u) {
        if (active) setColor("#404040");
        return;
      }
      const c = await dominantColor(u);
      if (active) setColor(c);
    };
    run();
    return () => {
      active = false;
    };
  }, [albumId, directUrl]);
  return color;
}
