"use client";

import * as RSlider from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export function Slider({
  value,
  max,
  step = 1,
  onValueChange,
  onValueCommit,
  className,
  ariaLabel,
}: {
  value: number;
  max: number;
  step?: number;
  onValueChange?: (v: number) => void;
  onValueCommit?: (v: number) => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <RSlider.Root
      className={cn("group relative flex h-3 w-full touch-none select-none items-center", className)}
      value={[Math.min(value, max || 0)]}
      max={max || 1}
      step={step}
      onValueChange={(v) => onValueChange?.(v[0])}
      onValueCommit={(v) => onValueCommit?.(v[0])}
    >
      <RSlider.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-white/30">
        <RSlider.Range className="absolute h-full rounded-full bg-white group-hover:bg-brand" />
      </RSlider.Track>
      <RSlider.Thumb
        aria-label={ariaLabel}
        className="block h-3 w-3 rounded-full bg-white opacity-0 shadow transition-opacity focus:outline-none group-hover:opacity-100 data-[state]:opacity-100"
      />
    </RSlider.Root>
  );
}
