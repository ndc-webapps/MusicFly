"use client";

import { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Folder, Files, X, Loader2, CheckCircle2 } from "lucide-react";
import { useUI } from "@/store/ui";
import { pickDirectory, filesToEntries } from "@/lib/import-sources";

export function ImportDialog() {
  const { importOpen, importing, progress, lastImported, closeImport, runImport } = useUI();
  const fileInput = useRef<HTMLInputElement>(null);

  const handleFolder = async () => {
    const entries = await pickDirectory();
    if (entries && entries.length) {
      await runImport(entries);
    } else if (entries === null) {
      // No File System Access API — fall back to the file picker.
      fileInput.current?.click();
    }
  };

  const pct =
    progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <Dialog.Root open={importOpen} onOpenChange={(o) => !o && closeImport()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-elevated p-6 shadow-2xl focus:outline-none">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-xl font-bold">Import music</Dialog.Title>
            {!importing && (
              <Dialog.Close className="text-sub hover:text-white" aria-label="Close">
                <X size={20} />
              </Dialog.Close>
            )}
          </div>
          <Dialog.Description className="mt-1 text-sm text-sub">
            Add your own audio files. Tags and cover art are read automatically.
          </Dialog.Description>

          {importing ? (
            <div className="mt-6">
              <div className="flex items-center gap-2 text-sm">
                <Loader2 className="h-4 w-4 animate-spin text-brand" />
                <span className="truncate">{progress?.current || "Reading files…"}</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-sub">
                {progress?.done ?? 0} / {progress?.total ?? 0} processed
              </p>
            </div>
          ) : lastImported !== null ? (
            <div className="mt-6 flex flex-col items-center gap-2 py-4 text-center">
              <CheckCircle2 className="h-10 w-10 text-brand" />
              <p className="font-semibold">
                {lastImported > 0
                  ? `Imported ${lastImported} track${lastImported === 1 ? "" : "s"}`
                  : "No new tracks found"}
              </p>
              <Dialog.Close className="mt-2 rounded-full bg-white px-6 py-2 font-bold text-black hover:scale-105">
                Done
              </Dialog.Close>
            </div>
          ) : (
            <div className="mt-6 grid gap-3">
              <button
                onClick={handleFolder}
                className="flex items-center gap-3 rounded-lg border border-white/10 bg-card p-4 text-left transition hover:border-brand hover:bg-cardhover"
              >
                <Folder className="h-6 w-6 text-brand" />
                <div>
                  <p className="font-semibold">Select a folder</p>
                  <p className="text-xs text-sub">Scans subfolders for audio files</p>
                </div>
              </button>
              <button
                onClick={() => fileInput.current?.click()}
                className="flex items-center gap-3 rounded-lg border border-white/10 bg-card p-4 text-left transition hover:border-brand hover:bg-cardhover"
              >
                <Files className="h-6 w-6 text-brand" />
                <div>
                  <p className="font-semibold">Select files</p>
                  <p className="text-xs text-sub">Pick individual tracks</p>
                </div>
              </button>
              <p className="mt-1 text-center text-xs text-faint">
                Tip: you can also drag &amp; drop a folder anywhere.
              </p>
            </div>
          )}

          <input
            ref={fileInput}
            type="file"
            accept="audio/*,.flac,.m4a,.opus,.ogg,.wav"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) runImport(filesToEntries(e.target.files));
              e.target.value = "";
            }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
