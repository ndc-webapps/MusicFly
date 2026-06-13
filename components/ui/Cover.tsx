"use client";

import { Music2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCoverUrl } from "@/lib/hooks";

export function Cover({
  albumId,
  src,
  alt,
  className,
  rounded = "rounded-md",
}: {
  albumId?: string;
  src?: string;
  alt?: string;
  className?: string;
  rounded?: string;
}) {
  // A direct URL (remote artwork) takes precedence; otherwise load the local blob.
  const localUrl = useCoverUrl(src ? undefined : albumId);
  const url = src ?? localUrl;

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden bg-elevated",
        rounded,
        className
      )}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt ?? ""} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <Music2 className="h-2/5 w-2/5 text-faint" />
      )}
    </div>
  );
}
