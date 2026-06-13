import { AUDIO_EXT, type ImportEntry } from "./metadata";

function extOf(name: string): string {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

function isAudio(name: string): boolean {
  return AUDIO_EXT.includes(extOf(name));
}

// ---- File System Access API: pick a directory and walk it recursively ----
export async function pickDirectory(): Promise<ImportEntry[] | null> {
  if (typeof window === "undefined" || !window.showDirectoryPicker) return null;
  let dir: any;
  try {
    dir = await window.showDirectoryPicker({ id: "musicfly-library", mode: "read" });
  } catch {
    return null; // user cancelled
  }
  const entries: ImportEntry[] = [];
  await walkDirectory(dir, entries);
  return entries;
}

async function walkDirectory(dir: any, out: ImportEntry[]): Promise<void> {
  for await (const handle of dir.values()) {
    if (handle.kind === "file") {
      if (!isAudio(handle.name)) continue;
      try {
        const file = await handle.getFile();
        out.push({ file, handle });
      } catch {
        /* ignore unreadable files */
      }
    } else if (handle.kind === "directory") {
      await walkDirectory(handle, out);
    }
  }
}

// ---- <input type=file> fallback ----
export function filesToEntries(fileList: FileList | File[]): ImportEntry[] {
  return Array.from(fileList)
    .filter((f) => isAudio(f.name))
    .map((file) => ({ file }));
}

// ---- Drag & drop: recurse dropped directory entries ----
export async function dataTransferToEntries(dt: DataTransfer): Promise<ImportEntry[]> {
  const items = Array.from(dt.items || []);
  const roots = items
    .map((it) => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null))
    .filter(Boolean);

  if (roots.length === 0) {
    // No directory support — fall back to flat file list.
    return filesToEntries(dt.files);
  }

  const out: ImportEntry[] = [];
  for (const entry of roots) {
    await walkEntry(entry, out);
  }
  return out;
}

function walkEntry(entry: any, out: ImportEntry[]): Promise<void> {
  return new Promise((resolve) => {
    if (entry.isFile) {
      entry.file(
        (file: File) => {
          if (isAudio(file.name)) out.push({ file });
          resolve();
        },
        () => resolve()
      );
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      const all: any[] = [];
      const readBatch = () => {
        reader.readEntries(async (batch: any[]) => {
          if (batch.length === 0) {
            for (const child of all) {
              await walkEntry(child, out);
            }
            resolve();
          } else {
            all.push(...batch);
            readBatch();
          }
        }, () => resolve());
      };
      readBatch();
    } else {
      resolve();
    }
  });
}
