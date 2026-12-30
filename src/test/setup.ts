// what: native imports need a runtime; tests replace the storage and file boundaries before importing modules.
import { mock } from "bun:test";

import { deletedFiles, fakeNative } from "./deleted-files";

await mock.module("@/lib/storage", () => ({ persist: () => undefined }));

// why: React Native defines __DEV__ for every bundle; tests run as a release build would.
Object.assign(globalThis, { __DEV__: false });

class FakeFile {
  uri: string;
  constructor(...parts: (string | { uri: string })[]) {
    this.uri = parts.map(part => (typeof part === "string" ? part : part.uri).replace(/\/$/, "")).join("/");
  }
  size: number | null = 0;
  get exists() {
    return true;
  }
  delete() {
    deletedFiles.push(this.uri);
  }
  move(target: FakeFile) {
    fakeNative.moved.push(`${this.uri} -> ${target.uri}`);
    return Promise.resolve();
  }
  static downloadFileAsync(url: string, destination: FakeFile) {
    fakeNative.downloaded.push(`${url} -> ${destination.uri}`);
    if (!fakeNative.hangDownload) return Promise.resolve(destination);
    return new Promise<FakeFile>(resolve => {
      fakeNative.finishDownload = () => resolve(destination);
    });
  }
}
class FakeDirectory extends FakeFile {
  create = () => undefined;
  override get exists() {
    return fakeNative.folderExists;
  }
  list = () => {
    if (fakeNative.listFails) throw new Error("unreadable");
    return fakeNative.listing.map(size => Object.assign(new FakeFile("file:///data/document/photos/x.jpg"), { size }));
  };
}

await mock.module("expo-file-system", () => ({
  File: FakeFile,
  Directory: FakeDirectory,
  Paths: { document: new FakeDirectory("file:///data/document"), cache: new FakeDirectory("file:///data/cache") },
}));

const fakeRef = (width: number, height: number) => ({
  width,
  height,
  release: () => {
    fakeNative.released++;
  },
  saveAsync: () =>
    fakeNative.failSave
      ? Promise.reject(new Error("save failed"))
      : Promise.resolve({ uri: "file:///data/cache/out.jpg" }),
});

await mock.module("expo-image-manipulator", () => ({
  ImageManipulator: {
    manipulate: () => {
      const context = {
        release: () => {
          fakeNative.released++;
        },
        resize: (size: { width?: number; height?: number }) => {
          fakeNative.resizeTo = size;
          return context;
        },
        renderAsync: () =>
          Promise.resolve(
            fakeNative.resizeTo === null
              ? fakeRef(fakeNative.width, fakeNative.height)
              : fakeRef(fakeNative.resizeTo.width ?? 0, fakeNative.resizeTo.height ?? 0)
          ),
      };
      return context;
    },
  },
  SaveFormat: { JPEG: "jpeg" },
}));
