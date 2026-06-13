"use client";

import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export function PlayButton({
  playing = false,
  onClick,
  size = "lg",
  className,
}: {
  playing?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  size?: "lg" | "md" | "sm";
  className?: string;
}) {
  const dims =
    size === "lg" ? "h-14 w-14" : size === "md" ? "h-12 w-12" : "h-10 w-10";
  const icon = size === "lg" ? 24 : size === "md" ? 22 : 18;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={playing ? "Pause" : "Play"}
      className={cn(
        "grid place-items-center rounded-full bg-brand text-black shadow-xl transition hover:scale-105 hover:bg-brand-hover active:scale-100",
        dims,
        className
      )}
    >
      {playing ? (
        <Pause size={icon} fill="black" strokeWidth={0} />
      ) : (
        <Play size={icon} fill="black" strokeWidth={0} className="ml-[2px]" />
      )}
    </button>
  );
}
