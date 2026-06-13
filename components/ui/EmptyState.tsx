"use client";

import { FolderPlus } from "lucide-react";
import { useUI } from "@/store/ui";

export function EmptyState({
  title = "Your library is empty",
  hint = "Import a folder of your own audio files to get started.",
}: {
  title?: string;
  hint?: string;
}) {
  const openImport = useUI((s) => s.openImport);
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <div className="mb-6 grid h-20 w-20 place-items-center rounded-full bg-elevated">
        <FolderPlus className="h-9 w-9 text-sub" />
      </div>
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-2 max-w-sm text-sub">{hint}</p>
      <button
        onClick={openImport}
        className="mt-6 rounded-full bg-brand px-8 py-3 font-bold text-black transition hover:scale-105 hover:bg-brand-hover"
      >
        Import music
      </button>
    </div>
  );
}
