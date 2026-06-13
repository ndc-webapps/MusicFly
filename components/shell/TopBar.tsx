"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUI } from "@/store/ui";

export function TopBar({ solid }: { solid: boolean }) {
  const router = useRouter();
  const openImport = useUI((s) => s.openImport);

  return (
    <div
      className={cn(
        "sticky top-0 z-30 flex items-center justify-between px-6 py-3 transition-colors duration-200",
        solid ? "bg-base/80 backdrop-blur" : "bg-transparent"
      )}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={() => router.back()}
          aria-label="Go back"
          className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={() => router.forward()}
          aria-label="Go forward"
          className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white transition hover:bg-black/80"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={openImport}
          className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black transition hover:scale-105"
        >
          Import music
        </button>
        <div className="grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white">
          <User size={18} />
        </div>
      </div>
    </div>
  );
}
