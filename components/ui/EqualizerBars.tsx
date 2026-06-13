import { cn } from "@/lib/utils";

export function EqualizerBars({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-4 items-end gap-[2px]", className)}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className="w-[3px] origin-bottom animate-eq rounded-sm bg-brand"
          style={{ height: "100%", animationDelay: `${i * 0.18}s` }}
        />
      ))}
    </div>
  );
}
