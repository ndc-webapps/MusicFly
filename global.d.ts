// Browser File System Access API typings (partial — not yet in lib.dom for all targets)
interface Window {
  showDirectoryPicker?: (options?: any) => Promise<any>;
  showOpenFilePicker?: (options?: any) => Promise<any[]>;
}

interface DataTransferItem {
  webkitGetAsEntry?: () => any;
}
