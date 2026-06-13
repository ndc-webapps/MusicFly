import type { ReactNode } from "react";

export function Hero({
  color,
  eyebrow,
  title,
  meta,
  cover,
}: {
  color: string;
  eyebrow: string;
  title: string;
  meta: ReactNode;
  cover: ReactNode;
}) {
  return (
    <div
      className="flex items-end gap-6 px-6 pb-6 pt-24"
      style={{
        background: `linear-gradient(to bottom, ${color}, ${color}cc 60%, rgba(18,18,18,0.6))`,
      }}
    >
      <div className="h-44 w-44 shrink-0 shadow-2xl md:h-56 md:w-56">{cover}</div>
      <div className="min-w-0 pb-2">
        <p className="text-xs font-bold uppercase tracking-wide">{eyebrow}</p>
        <h1 className="mt-2 line-clamp-3 text-4xl font-black tracking-tight md:text-6xl md:leading-[1.1]">
          {title}
        </h1>
        <div className="mt-4 flex items-center gap-1 text-sm text-white/90">{meta}</div>
      </div>
    </div>
  );
}
