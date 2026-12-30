// what: what the fake native layer was asked to do, for tests to read and steer.
export const deletedFiles: string[] = [];

export const fakeNative = {
  moved: [] as string[],
  downloaded: [] as string[],
  released: 0,
  width: 4000,
  height: 3000,
  resizeTo: null as { width?: number; height?: number } | null,
  failSave: false,
  listing: [] as (number | null)[],
  folderExists: true,
  listFails: false,
  hangDownload: false,
  finishDownload: null as (() => void) | null,
  reset() {
    deletedFiles.length = 0;
    this.moved.length = 0;
    this.downloaded.length = 0;
    this.released = 0;
    this.width = 4000;
    this.height = 3000;
    this.resizeTo = null;
    this.failSave = false;
    this.listing = [];
    this.folderExists = true;
    this.listFails = false;
    this.hangDownload = false;
    this.finishDownload = null;
  },
};
