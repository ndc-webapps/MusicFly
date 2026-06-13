"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLibrary } from "@/store/library";

export function LikeButton({
  trackId,
  size = 18,
  className,
}: {
  trackId: string;
  size?: number;
  className?: string;
}) {
  const liked = useLibrary((s) => s.liked).includes(trackId);
  const toggleLike = useLibrary((s) => s.toggleLike);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleLike(trackId);
      }}
      aria-label={liked ? "Remove from Liked Songs" : "Save to Liked Songs"}
      className={cn(
        "transition hover:scale-105",
        liked ? "text-brand" : "text-faint hover:text-white",
        className
      )}
    >
      <Heart size={size} fill={liked ? "currentColor" : "none"} />
    </button>
  );
}
